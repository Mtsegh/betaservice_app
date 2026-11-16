from django.urls import path
from .views import (
    BillingAddressAPIView,
    CreateProfileAPIView,
    LGAsListAPIView,
    RetrieveUpdateAddressShippingAPIView,
    RetrieveUpdateBillingAddressAPIView,
    RetrieveUpdateProfileAPIView,
    ShippingAddressAPIView,
    StatesListAPIView,
    TownsListAPIView,
)

urlpatterns = [
    path('', CreateProfileAPIView.as_view(), name='create-profile'),
    path('<int:pk>/', RetrieveUpdateProfileAPIView.as_view(), name='user-profile'),
    path('billing-address/', BillingAddressAPIView.as_view(), name='billing-address'),
    path('billing-address/<int:pk>/', RetrieveUpdateBillingAddressAPIView.as_view(), name='billing-address-detail'),
    path('shipping-address/', ShippingAddressAPIView.as_view(), name='shipping-address'),
    path('shipping-address/<int:pk>/', RetrieveUpdateAddressShippingAPIView.as_view(), name='shipping-address-detail'),
    path('geo/states/', StatesListAPIView.as_view(), name='geo-states'),
    path('geo/lgas/', LGAsListAPIView.as_view(), name='geo-lgas'),
    path('geo/towns/', TownsListAPIView.as_view(), name='geo-towns'),
]
