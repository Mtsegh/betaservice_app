from django.urls import path

from .views import (
    NearbyProvidersAPIView,
    ProviderProfileAPIView,
    ProviderSearchAPIView,
    PublicProviderDetailAPIView,
    RetrieveUpdateProviderProfileAPIView,
)

urlpatterns = [
    path('', ProviderProfileAPIView.as_view(), name='provider-profile'),
    path('me/', RetrieveUpdateProviderProfileAPIView.as_view(), name='provider-profile-me'),
    path('search/', ProviderSearchAPIView.as_view(), name='provider-search'),
    path('nearby/', NearbyProvidersAPIView.as_view(), name='provider-nearby'),
    path('<int:pk>/', PublicProviderDetailAPIView.as_view(), name='provider-detail'),
]
