import hmac
import logging
import os

from allauth.account.models import EmailAddress
from dj_rest_auth.jwt_auth import get_refresh_view, unset_jwt_cookies
from dj_rest_auth.registration.views import RegisterView
from dj_rest_auth.views import LoginView, LogoutView, get_user_model
from django.conf import settings
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError as DjangoValidationError
from django.http import Http404, JsonResponse
from django.utils.http import urlsafe_base64_decode
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status, views
from rest_framework.generics import (
    RetrieveAPIView,
)
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle

from .authentication import SafeCookieTokenRefreshSerializer
from .emails import send_email_verification, send_password_reset, send_test_email
from .serializers import (
    ChangePassSerializer,
    LoginSerializer,
    SignUpSerializer,
    UserSerializer,
)

logger = logging.getLogger(__name__)

User = get_user_model()

# Returned for every password reset request, whether or not the account exists,
# so this endpoint cannot be used to enumerate users.
GENERIC_RESET_MESSAGE = (
    "If an account matches what you entered, we have sent password reset "
    "instructions to the email address on file."
)

INVALID_RESET_LINK = "Invalid or expired reset link."

INVALID_VERIFICATION_LINK = "Invalid or expired verification link."


@ensure_csrf_cookie
def csrf_view(request):
    return JsonResponse({"detail": "ok"})

# Create your views here.
class SignUpAPIView(RegisterView):
    authentication_classes = []
    permission_classes = [AllowAny]
    serializer_class = SignUpSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def perform_create(self, serializer):
        # Verification owns activation: the account cannot sign in until the
        # emailed link has been opened.
        user = serializer.save(self.request)
        user.is_active = False
        user.save(update_fields=["is_active"])
        # Non-blocking by design: signup still succeeds if Brevo is down, but
        # the outcome is captured before the response is built and a failure is
        # loud because the account is left unusable.
        self.email_result = send_email_verification(user)
        if not self.email_result.sent:
            logger.error(
                "Verification email failed for user %s: %s",
                user.pk,
                self.email_result.error,
            )
        return user

    def get_response_data(self, user):
        # An inactive account must not receive usable access or refresh tokens.
        data = {"detail": "Check your email to verify your account."}
        result = getattr(self, "email_result", None)
        # Local development only: keeps production responses unchanged while
        # making a failed verification send visible while testing Brevo.
        if settings.DEBUG and result is not None:
            data["email_sent"] = result.sent
            if result.error:
                data["email_error"] = result.error
        return data


class LoginAPIView(LoginView):
    authentication_classes = []
    permission_classes = [AllowAny]
    serializer_class = LoginSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"


class LogoutAPIView(LogoutView):
    authentication_classes = []
    permission_classes = [AllowAny]


class UserAPIView(RetrieveAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = (IsAuthenticated,)

    def get_object(self):
        return self.request.user


class CookieTokenRefreshView(get_refresh_view()):
    serializer_class = SafeCookieTokenRefreshSerializer

    def finalize_response(self, request, response, *args, **kwargs):
        # On failure, drop the stale cookies so the browser stops replaying a
        # refresh token that can never succeed.
        if response.status_code == status.HTTP_401_UNAUTHORIZED:
            unset_jwt_cookies(response)
        return super().finalize_response(request, response, *args, **kwargs)

class ChangePassAPIView(views.APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        serializer = ChangePassSerializer(data=request.data)

        if serializer.is_valid():
            if not user.check_password(serializer.validated_data['old_password']):
                return Response({'old_password': ['Wrong password.']}, status=status.HTTP_400_BAD_REQUEST)
            user.set_password(serializer.validated_data['new_password'])
            user.save()
            return Response({'detail': 'Password changed successfully.'}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ForgotPassAPIView(views.APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request):
        identifier = (request.data.get('identifier') or '').strip()
        if not identifier:
            return Response({'identifier': ['This field is required.']}, status=status.HTTP_400_BAD_REQUEST)

        # Same response for known, unknown and inactive accounts. The only
        # observable difference is that a real account gets an email.
        user, _field_type = checkIfEmailOrPhoneNumber(identifier)
        if user and user.is_active:
            result = send_password_reset(user)
            if result.sent:
                logger.info("Password reset email sent to user %s", user.pk)
            else:
                logger.warning(
                    "Password reset email failed for user %s: %s",
                    user.pk,
                    result.error,
                )

        return Response({'detail': GENERIC_RESET_MESSAGE}, status=status.HTTP_200_OK)


class ResetPassAPIView(views.APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request):
        uid = request.data.get('user_id')
        field_type = request.data.get('field_type')
        new_password = request.data.get('new_password')
        token = request.data.get('token')

        if not uid or not field_type or not token:
            return Response({'detail': 'Invalid request. Try refresh and try again.'}, status=status.HTTP_400_BAD_REQUEST)
        if not new_password:
            return Response({'detail': 'New password is required.'}, status=status.HTTP_400_BAD_REQUEST)

        # Only the email path verifies a token. The phone branch used to set a
        # new password without checking anything, which allowed account
        # takeover. SMS verification does not exist yet.
        if field_type != 'email':
            return Response({'detail': 'Password reset by phone is not available yet.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            decoded_uid = urlsafe_base64_decode(uid).decode()
            user = User.objects.get(pk=decoded_uid)
        except (User.DoesNotExist, ValueError, TypeError, UnicodeDecodeError, OverflowError):
            return Response({'detail': INVALID_RESET_LINK}, status=status.HTTP_400_BAD_REQUEST)

        if not user.is_active or not default_token_generator.check_token(user, token):
            return Response({'detail': INVALID_RESET_LINK}, status=status.HTTP_400_BAD_REQUEST)

        try:
            validate_password(new_password, user=user)
        except DjangoValidationError as exc:
            return Response({'new_password': list(exc.messages)}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save()
        return Response({'detail': 'Password reset successfully.'}, status=status.HTTP_200_OK)


def checkIfEmailOrPhoneNumber(identifier):
    """Return ``(user, field_type)`` for an email address or a phone number."""
    if '@' in identifier:
        return User.objects.filter(email__iexact=identifier).first(), 'email'

    try:
        return User.objects.filter(phone__phone_number=identifier).first(), 'phone'
    except Exception:
        # A malformed phone number is simply not an identifier we recognise.
        return None, 'phone'


class VerifyEmailAPIView(views.APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def get(self, request):
        uid = request.query_params.get('uid')
        token = request.query_params.get('token')

        if not uid or not token:
            return Response({'detail': 'Invalid request. Try refresh and try again.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            decoded_uid = urlsafe_base64_decode(uid).decode()
            user = User.objects.get(pk=decoded_uid)
        except (User.DoesNotExist, ValueError, TypeError, UnicodeDecodeError, OverflowError):
            return Response({'detail': INVALID_VERIFICATION_LINK}, status=status.HTTP_400_BAD_REQUEST)

        if not default_token_generator.check_token(user, token):
            return Response({'detail': INVALID_VERIFICATION_LINK}, status=status.HTTP_400_BAD_REQUEST)

        if not user.is_active:
            user.is_active = True
            user.save(update_fields=["is_active"])

        # Keep allauth's record in sync with the account itself.
        EmailAddress.objects.filter(user=user, email__iexact=user.email).update(verified=True)

        return Response({'detail': 'Email verified successfully.'}, status=status.HTTP_200_OK)


class ResendVerificationAPIView(views.APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request):
        email = (request.data.get('email') or '').strip()
        if not email:
            return Response(
                {'email': ['Enter the email address you signed up with.']},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # The same response is returned for unknown, verified and pending
        # accounts so this endpoint cannot be used to enumerate users.
        user = User.objects.filter(email__iexact=email).first()
        if user and not user.is_active:
            result = send_email_verification(user)
            if result.sent:
                logger.info("Verification email resent to user %s", user.pk)
            else:
                logger.warning(
                    "Verification email resend failed for user %s: %s",
                    user.pk,
                    result.error,
                )

        return Response(
            {'detail': 'If that account still needs verification, we have sent a new link.'},
            status=status.HTTP_200_OK,
        )

def _email_test_allowed(request) -> bool:
    """Allow the probe in local development, or with the shared token."""
    if settings.DEBUG:
        return True
    token = os.getenv("DJANGO_EMAIL_TEST_TOKEN", "")
    supplied = request.GET.get("token", "")
    return bool(token) and hmac.compare_digest(token, supplied)


def test_view(request):
    """Send one message through the configured backend to check delivery.

    Temporary: reachable when DEBUG is on, or with DJANGO_EMAIL_TEST_TOKEN when
    it is not. Delete this view and its URL once Brevo delivery is confirmed.
    """
    if not _email_test_allowed(request):
        raise Http404

    to_email = (request.GET.get("to") or "").strip()
    if "@" not in to_email:
        return JsonResponse(
            {"detail": "Pass ?to=you@example.com to choose the recipient."},
            status=400,
        )

    result = send_test_email(to_email)
    payload = {
        "sent": result.sent,
        "to": result.to,
        "from_email": settings.DEFAULT_FROM_EMAIL,
        "backend": settings.EMAIL_BACKEND,
        "brevo_key_configured": bool(
            getattr(settings, "ANYMAIL", {}).get("BREVO_API_KEY")
        ),
    }
    if result.error:
        # The provider's own message, e.g. a rejected sender or a bad key.
        payload["error"] = result.error
    return JsonResponse(payload, status=200 if result.sent else 502)
