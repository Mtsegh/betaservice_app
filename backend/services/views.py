from django.core.cache import cache
from rest_framework.generics import (
    ListCreateAPIView,
    ListAPIView
)
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from accounts.permissions import IsUserAdminOrStaff
from config.cache_utils import cacheable

from .cache import SERVICES_CACHE_KEY, SERVICES_CACHE_TTL
from .serializers import ServiceSerializer, ListServiceSerializer
from .models import Service


class ListCreateServicesAPIView(ListCreateAPIView):
    permission_classes = (IsUserAdminOrStaff,)
    serializer_class = ServiceSerializer
    queryset = Service.objects.all()


class ListServicesAPIView(ListAPIView):
    permission_classes = (AllowAny,)
    serializer_class = ListServiceSerializer

    def get_queryset(self):
        return Service.objects.filter(verified=True)

    def list(self, request, *args, **kwargs):
        cached = cache.get(SERVICES_CACHE_KEY)
        if cached is not None:
            return Response(cached)

        data = cacheable(super().list(request, *args, **kwargs).data)
        cache.set(SERVICES_CACHE_KEY, data, SERVICES_CACHE_TTL)
        return Response(data)
