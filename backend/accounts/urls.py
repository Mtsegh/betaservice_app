from django.urls import path
from rest_framework_simplejwt import views as jwt_views

from .views import (
    ChangePassAPIView,
    CookieTokenRefreshView,
    ForgotPassAPIView,
    LoginAPIView,
    LogoutAPIView,
    ResendVerificationAPIView,
    ResetPassAPIView,
    SignUpAPIView,
    UserAPIView,
    VerifyEmailAPIView,
    csrf_view,
    test_view,
)

urlpatterns = [
    path('register/', SignUpAPIView.as_view(), name='register'),
    path('login/', LoginAPIView.as_view(), name='login'),
    path('logout/', LogoutAPIView.as_view(), name='logout'),
    path('user/', UserAPIView.as_view(), name='user-detail'),
    path('user/verify-email/', VerifyEmailAPIView.as_view(), name='verify-email'),
    path('resend-verification/', ResendVerificationAPIView.as_view(), name='resend-verification'),
    path('change-password/', ChangePassAPIView.as_view(), name='change-password'),
    path('forgot-password/', ForgotPassAPIView.as_view(), name='forgot-password'),
    path('reset-password/', ResetPassAPIView.as_view(), name='reset-password'),
    path('csrf/', csrf_view),
    path('token/', jwt_views.TokenObtainPairView.as_view(), name='token_obtain_pair'),
    # Reads the refresh token from the HttpOnly cookie and writes the rotated
    # access/refresh pair back as cookies (ROTATE_REFRESH_TOKENS is enabled).
    path('token/refresh/', CookieTokenRefreshView.as_view(), name='token_refresh'),
    path('test-email/', test_view), # temporary route will be deleted after use
]