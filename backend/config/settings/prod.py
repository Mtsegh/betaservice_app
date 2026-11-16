"""Production settings. Selected via DJANGO_ENV=prod."""

from django.conf import settings

from .base import *  # noqa: F401,F403
from .base import (
    ANYMAIL,
    DEFAULT_FROM_EMAIL,
    REST_FRAMEWORK,
    SITE_URL,
    env,
    env_list,
)

DEBUG = False

# Everything should come from the environment in production.
ALLOWED_HOSTS = env_list("DJANGO_ALLOWED_HOSTS")

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_REFERRER_POLICY = "same-origin"
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True

# Behind a reverse proxy every request shares the proxy's IP, so global
# throttling is only meaningful here, where NUM_PROXIES lets DRF read the real
# client address.
REST_FRAMEWORK = {
    **REST_FRAMEWORK,
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "anon": env("DJANGO_THROTTLE_ANON", default="60/min"),
        "user": env("DJANGO_THROTTLE_USER", default="240/min"),
        "auth": env("DJANGO_THROTTLE_AUTH", default="10/min"),
    },
}

# Email goes through Brevo's HTTP API. A missing key is a deploy mistake, so
# fail at boot rather than silently dropping every message. Runtime provider
# failures are caught and logged in accounts/emails.py.
EMAIL_BACKEND = env(
    "DJANGO_EMAIL_BACKEND",
    default="anymail.backends.brevo.EmailBackend",
)

if not ANYMAIL["BREVO_API_KEY"]:
    raise RuntimeError("BREVO_API_KEY must be set in production.")
if not DEFAULT_FROM_EMAIL or "@betaservice.local" in DEFAULT_FROM_EMAIL:
    raise RuntimeError(
        "DJANGO_DEFAULT_FROM_EMAIL must be a sender verified in Brevo."
    )
if SITE_URL.startswith(("http://localhost", "http://127.0.0.1")):
    raise RuntimeError(
        "DJANGO_SITE_URL must be the public frontend origin in production."
    )

# Ninja live-mode must be fully configured before boot.
if getattr(settings, "NINJA_ENABLED", False):
    _ninja_required = [
        "NINJA_SECRET_KEY",
        "NINJA_KYC_FLOW_ID",
        "NINJA_WEBHOOK_SECRET",
    ]
    _ninja_missing = [
        name for name in _ninja_required
        if not getattr(settings, name, None)
    ]
    if _ninja_missing:
        raise RuntimeError(
            "Ninja live mode requires: " + ", ".join(_ninja_missing)
        )

# Cloudinary must be configured in production because provider profile photos
# are uploaded directly to Cloudinary and there is no local fallback.
if not getattr(settings, "CLOUDINARY_ENABLED", False):
    raise RuntimeError(
        "Cloudinary credentials must be set in production (CLOUDINARY_URL, "
        "or CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET)."
    )
