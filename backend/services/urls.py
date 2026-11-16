from django.urls import path
from .views import (
    ListCreateServicesAPIView,
    ListServicesAPIView
)

urlpatterns = [
    path('', ListServicesAPIView.as_view(), name='services'),
    path('all/', ListCreateServicesAPIView.as_view(), name='all-services'),
]