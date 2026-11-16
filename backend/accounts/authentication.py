from django.contrib.auth import get_user_model
from dj_rest_auth.jwt_auth import CookieTokenRefreshSerializer, JWTCookieAuthentication
from rest_framework.exceptions import AuthenticationFailed

User = get_user_model()


class PublicJWTCookieAuthentication(JWTCookieAuthentication):
    """JWT cookie authentication that treats invalid or expired tokens as anonymous.

    The access token lives in an HttpOnly cookie shared by all frontend API
    calls, including public ones (provider discovery, geo lookups, service list).
    When a user signs out or the token expires, a stale cookie can still be sent
    with public requests; failing authentication there would surface as a 401 and
    hide public content from signed-out visitors. Invalid tokens are therefore
    treated as "no credentials" so view-level AllowAny permissions decide access.
    """

    def authenticate(self, request):
        try:
            return super().authenticate(request)
        except AuthenticationFailed:
            return None


class SafeCookieTokenRefreshSerializer(CookieTokenRefreshSerializer):
    """Treat a refresh token for a deleted account as an invalid session.

    simplejwt looks the token's user up with ``objects.get`` and lets
    ``User.DoesNotExist`` escape, which Django turns into a 500. A refresh token
    whose account no longer exists is just another invalid token, so answer with
    a 401 instead.
    """

    def validate(self, attrs):
        try:
            return super().validate(attrs)
        except User.DoesNotExist:
            raise AuthenticationFailed(
                self.error_messages["no_active_account"],
                "no_active_account",
            )
