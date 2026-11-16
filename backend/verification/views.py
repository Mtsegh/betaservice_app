from django.conf import settings
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from providers.models import ProviderProfile

from .client import (
    NinjaBadResponse,
    NinjaError,
    NinjaNotConfigured,
    NinjaUpstreamError,
    create_kyc_link,
    make_customer_ref,
    resend_link,
)
from .models import ProviderVerification, VerificationAttempt
from .serializers import VerificationStatusSerializer
from .services import create_attempt

MAX_ATTEMPTS = getattr(settings, "NINJA_MAX_ATTEMPTS", 3)


class VerificationStatusView(APIView):
    permission_classes = [IsAuthenticated]
    serializer_class = VerificationStatusSerializer

    def get(self, request):
        provider = _get_provider(request.user)
        if provider is None:
            return Response(
                {"detail": "Create your provider profile first."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        verification = ProviderVerification.objects.filter(
            provider=provider
        ).first()
        if verification is None:
            return Response(
                {
                    "enabled": settings.VERIFICATION_ENABLED,
                    "status": ProviderVerification.Status.NOT_STARTED,
                    "outcome": "",
                    "attempts": 0,
                    "max_attempts": MAX_ATTEMPTS,
                    "verified_at": None,
                    "updated_at": None,
                }
            )
        return Response(verification.as_api_dict() | {"enabled": settings.VERIFICATION_ENABLED})


class StartVerificationView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "verification_start"

    def post(self, request):
        if not settings.VERIFICATION_ENABLED:
            return Response(
                {"detail": "Identity verification is coming soon. Check back later."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        provider = _get_provider(request.user)
        if provider is None:
            return Response(
                {"detail": "Create your provider profile first."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = request.user
        if not getattr(user, "first_name", "").strip() or not getattr(
            user, "last_name", ""
        ).strip():
            return Response(
                {"detail": "Your profile needs a first and last name."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        verification, _ = ProviderVerification.objects.get_or_create(
            provider=provider,
            defaults={
                "status": ProviderVerification.Status.NOT_STARTED,
                "outcome": "",
                "attempts": 0,
            },
        )

        if verification.status == ProviderVerification.Status.VERIFIED:
            return Response({"status": "verified", "url": None})

        if verification.status == ProviderVerification.Status.NEEDS_REVIEW:
            return Response(
                {
                    "detail": "Your verification is in manual review. A team member will review it shortly.",
                    "status": "needs_review",
                },
                status=status.HTTP_409_CONFLICT,
            )

        if verification.attempts >= MAX_ATTEMPTS:
            return Response(
                {
                    "detail": "Attempt limit reached. Contact support.",
                    "status": "rejected",
                },
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        # Reuse an open pending link via Ninja resend instead of creating a new
        # attempt when one is still valid.
        open_attempt = (
            verification.verification_attempts.filter(
                status=VerificationAttempt.AttemptStatus.PENDING
            )
            .order_by("-created_at")
            .first()
        )
        if open_attempt is not None:
            try:
                url = resend_link(open_attempt.ninja_session_id)
            except NinjaError:
                url = None
            if url:
                return Response({"url": url})
            open_attempt.status = VerificationAttempt.AttemptStatus.EXPIRED
            open_attempt.save(update_fields=["status", "updated_at"])

        customer_ref = make_customer_ref()
        try:
            session_id, url = create_kyc_link(provider, customer_ref)
        except NinjaNotConfigured:
            return Response(
                {"detail": "Verification is not configured yet."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        except NinjaUpstreamError:
            return Response(
                {"detail": "Verification is temporarily unavailable."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        except NinjaBadResponse:
            return Response(
                {"detail": "Verification is temporarily unavailable."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        except NinjaError:
            return Response(
                {"detail": "Verification is temporarily unavailable."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        attempt = create_attempt(verification, customer_ref)
        attempt.ninja_session_id = session_id
        attempt.status = VerificationAttempt.AttemptStatus.PENDING
        attempt.save(update_fields=[
            "ninja_session_id", "status", "updated_at",
        ])

        verification.status = ProviderVerification.Status.PENDING
        verification.attempts += 1
        verification.save(update_fields=[
            "status", "attempts", "updated_at",
        ])

        return Response({"url": url})


def _get_provider(user):
    profile = getattr(user, "profile", None)
    if profile is None:
        return None
    try:
        return profile.provider_profile
    except ProviderProfile.DoesNotExist:
        return None
