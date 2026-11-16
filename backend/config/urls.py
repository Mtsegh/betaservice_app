from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/profiles/', include('profiles.urls')),
    path('api/reviews/', include('reviews.urls')),
    path('api/provider-profiles/', include('providers.urls')),
    path('api/services/', include('services.urls')),
    path('api/', include('verification.urls')),  # /api/providers/me/verification/... + webhooks
]
