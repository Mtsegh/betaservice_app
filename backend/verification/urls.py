from django.urls import path

from .views import StartVerificationView, VerificationStatusView
from .webhook import ninja_webhook

app_name = "verification"

urlpatterns = [
    path(
        "providers/me/verification/",
        VerificationStatusView.as_view(),
        name="verification-status",
    ),
    path(
        "providers/me/verification/start/",
        StartVerificationView.as_view(),
        name="verification-start",
    ),
    path("webhooks/ninja/", ninja_webhook, name="ninja-webhook"),
]
