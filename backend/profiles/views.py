import re

from django.core.cache import cache
from rest_framework.permissions import AllowAny, IsAuthenticated
from accounts.permissions import IsOwnerOrReadOnly
from config.cache_utils import cacheable
from .serializers import (
    ProfileSerializer,
    BillingAddressSerializer,
    ShippingAddressSerializer,
)
from rest_framework.generics import (
    CreateAPIView,
    ListAPIView,
    RetrieveUpdateAPIView,
    RetrieveUpdateDestroyAPIView,
)
from rest_framework.serializers import ModelSerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.exceptions import NotFound, ValidationError

from .models import Address, LocalGovernment, State, Town

from .models import Profile


class CreateProfileAPIView(CreateAPIView):
    permission_classes = (IsAuthenticated,)
    queryset = Profile.objects.all()
    serializer_class = ProfileSerializer

    def perform_create(self, serializer):
        if Profile.objects.filter(user=self.request.user).exists():
            raise ValidationError({"detail": "You already have a profile."})
        serializer.save(user=self.request.user)


class RetrieveUpdateProfileAPIView(RetrieveUpdateAPIView):
    queryset = Profile.objects.all()
    permission_classes = (IsOwnerOrReadOnly,)
    serializer_class = ProfileSerializer


class BillingAddressAPIView(APIView):
    permission_classes = (IsAuthenticated,)

    def get_profile(self, request):
        try:
            return Profile.objects.get(user=request.user)
        except Profile.DoesNotExist:
            raise NotFound("No profile found. Create your profile first.")

    def get(self, request):
        profile = self.get_profile(request)
        billing_addresses = profile.addresses.filter(address_type="B")
        serializer = BillingAddressSerializer(billing_addresses, many=True)
        return Response(serializer.data)

    def post(self, request):
        profile = self.get_profile(request)
        serializer = BillingAddressSerializer(data=request.data, context={"request": request})
        if serializer.is_valid():
            serializer.save(user=profile, address_type=Address.BILLING)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)


class ShippingAddressAPIView(BillingAddressAPIView):
    """List/create the user's shipping (living) address of type S."""

    def get(self, request):
        profile = self.get_profile(request)
        shipping_addresses = profile.addresses.filter(address_type=Address.SHIPPING)
        serializer = ShippingAddressSerializer(shipping_addresses, many=True)
        return Response(serializer.data)

    def post(self, request):
        profile = self.get_profile(request)
        serializer = ShippingAddressSerializer(data=request.data, context={"request": request})
        if serializer.is_valid():
            serializer.save(user=profile, address_type=Address.SHIPPING)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)


class RetrieveUpdateBillingAddressAPIView(RetrieveUpdateDestroyAPIView):
    permission_classes = (IsAuthenticated,)
    serializer_class = BillingAddressSerializer
    queryset = Address.objects.all()

    def get_queryset(self):
        profile = getattr(self.request.user, "profile", None)
        if profile is None:
            return Address.objects.none()
        return Address.objects.filter(user=profile, address_type=Address.BILLING)

    def perform_update(self, serializer):
        serializer.save(user=self.request.user.profile)


class RetrieveUpdateAddressShippingAPIView(RetrieveUpdateDestroyAPIView):
    permission_classes = (IsAuthenticated,)
    serializer_class = ShippingAddressSerializer
    queryset = Address.objects.all()

    def get_queryset(self):
        profile = getattr(self.request.user, "profile", None)
        if profile is None:
            return Address.objects.none()
        return Address.objects.filter(user=profile, address_type=Address.SHIPPING)

    def perform_update(self, serializer):
        serializer.save(user=self.request.user.profile)


# ---------------------------------------------------------------- #
# Public geo lookups for the location step (and later for search)   #
# ---------------------------------------------------------------- #

GEO_CACHE_TTL = 60 * 60 * 24  # Seeded reference data, refreshed by TTL only.


def _key_part(value):
    """Keep cache keys portable: letters, digits, dashes and underscores only."""
    return re.sub(r"[^A-Za-z0-9_-]", "_", value or "all")[:100] or "all"


class CachedListMixin:
    """Serve a public list endpoint from the cache, falling back to the DB."""

    cache_ttl = GEO_CACHE_TTL

    def cache_key(self):
        raise NotImplementedError

    def list(self, request, *args, **kwargs):
        key = self.cache_key()
        data = cache.get(key)
        if data is None:
            data = cacheable(super().list(request, *args, **kwargs).data)
            cache.set(key, data, self.cache_ttl)
        return Response(data)


class StateSerializer(ModelSerializer):
    class Meta:
        model = State
        fields = ("id", "name", "code")


class LocalGovernmentSerializer(ModelSerializer):
    class Meta:
        model = LocalGovernment
        fields = ("id", "name", "code", "state")


class TownSerializer(ModelSerializer):
    class Meta:
        model = Town
        fields = ("id", "name", "code", "lga")


class StatesListAPIView(CachedListMixin, ListAPIView):
    permission_classes = (AllowAny,)
    serializer_class = StateSerializer
    queryset = State.objects.all()
    pagination_class = None

    def get_queryset(self):
        return State.objects.all().order_by("name")

    def cache_key(self):
        return "geo:states"


class LGAsListAPIView(CachedListMixin, ListAPIView):
    permission_classes = (AllowAny,)
    serializer_class = LocalGovernmentSerializer
    pagination_class = None

    def get_queryset(self):
        queryset = LocalGovernment.objects.all().order_by("name")
        state = self.request.query_params.get("state")
        if state:
            queryset = queryset.filter(state__code=state)
        return queryset

    def cache_key(self):
        return f"geo:lgas:{_key_part(self.request.query_params.get('state'))}"


class TownsListAPIView(CachedListMixin, ListAPIView):
    permission_classes = (AllowAny,)
    serializer_class = TownSerializer
    pagination_class = None

    def get_queryset(self):
        queryset = Town.objects.all().order_by("name")
        lga = self.request.query_params.get("lga")
        if lga:
            queryset = queryset.filter(lga__code=lga)
        return queryset

    def cache_key(self):
        return f"geo:towns:{_key_part(self.request.query_params.get('lga'))}"
