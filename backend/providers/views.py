from django.shortcuts import get_object_or_404
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.generics import (
    CreateAPIView,
    ListAPIView,
    RetrieveAPIView,
    RetrieveUpdateAPIView,
)
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from profiles.models import Address, Profile

from .models import ProviderProfile
from .pagination import ProviderSearchPagination
from .search import nearby_providers, search_providers, with_review_stats
from .serializers import (
    ProviderProfileSerializer,
    ProviderSearchQuerySerializer,
    PublicProviderDetailSerializer,
    PublicProviderSerializer,
)


class ProviderProfileAPIView(CreateAPIView):
    queryset = ProviderProfile.objects.all()
    permission_classes = (IsAuthenticated,)
    serializer_class = ProviderProfileSerializer

    def create(self, request, *args, **kwargs):
        profile = self._get_profile(request)
        if ProviderProfile.objects.filter(profile=profile).exists():
            raise ValidationError({"detail": "You already have a provider profile."})
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=201, headers=headers)

    def perform_create(self, serializer):
        serializer.save(profile=self._get_profile(self.request))

    def _get_profile(self, request):
        try:
            profile = request.user.profile
        except Profile.DoesNotExist:
            raise ValidationError({"detail": "Create your profile first."})
        if profile.account_type != Profile.PROVIDER:
            raise PermissionDenied(
                "Only profiles registered as a provider can have a provider listing."
            )
        return profile


class RetrieveUpdateProviderProfileAPIView(RetrieveUpdateAPIView):
    permission_classes = (IsAuthenticated,)
    serializer_class = ProviderProfileSerializer

    def get_object(self):
        return get_object_or_404(ProviderProfile, profile__user=self.request.user)


class ProviderSearchAPIView(ListAPIView):
    """Public provider search filtered by service and location."""

    permission_classes = (AllowAny,)
    serializer_class = PublicProviderSerializer
    pagination_class = ProviderSearchPagination

    def get_queryset(self):
        query_serializer = ProviderSearchQuerySerializer(data=self.request.query_params)
        query_serializer.is_valid(raise_exception=True)
        validated_data = query_serializer.validated_data
        return search_providers(
            service_id=validated_data["service"].pk,
            state_code=validated_data["state"].code,
            lga_code=validated_data["lga"].code if validated_data.get("lga") else None,
            town_code=validated_data["town"].code if validated_data.get("town") else None,
        )


class NearbyProvidersAPIView(ListAPIView):
    """Providers closest to the customer's saved living address.

    Reads the customer's shipping address server-side and ranks providers by
    same town, then same local government area, then the rest of the state.
    Requires authentication and a saved living address.
    """

    permission_classes = (IsAuthenticated,)
    serializer_class = PublicProviderSerializer
    pagination_class = ProviderSearchPagination

    def get_queryset(self):
        try:
            profile = self.request.user.profile
        except Profile.DoesNotExist as exc:
            raise ValidationError({"detail": "Complete your profile to see nearby providers."}) from exc

        address = (
            profile.addresses.select_related("state", "lga", "town")
            .filter(address_type=Address.SHIPPING)
            .first()
        )
        if address is None:
            raise ValidationError({"detail": "Add your living address to see nearby providers."})

        return nearby_providers(
            state=address.state,
            lga=address.lga,
            town=address.town,
            exclude_user=self.request.user,
        )


class PublicProviderDetailAPIView(RetrieveAPIView):
    """Public single provider detail."""

    permission_classes = (AllowAny,)
    serializer_class = PublicProviderDetailSerializer

    def get_queryset(self):
        return with_review_stats(
            ProviderProfile.objects.select_related("profile__user").prefetch_related(
                "services",
                "reviews__reviewer",
            )
        )
