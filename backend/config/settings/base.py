"""
Base Django settings shared by all environments.

Environment-specific modules (dev.py, prod.py) import from here. Configuration
is read from the environment (and an optional .env file) so that no secrets
live in source control.
"""

import os
from datetime import timedelta
from pathlib import Path

import environ

# backend/ (config/settings/base.py -> settings -> config -> backend)
BASE_DIR = Path(__file__).resolve().parent.parent.parent

# Loads .env into os.environ once; variables already set in the real
# environment take precedence.
environ.Env.read_env(BASE_DIR / ".env")


def env(key, default=None):
    val = os.getenv(key, default)
    if val is None:
        raise ValueError(f"Missing env variable: {key}")
    return val


def env_bool(key, default=None):
    return str(env(key, default)).strip().lower() in {"1", "true", "yes", "on"}


def env_int(key, default=None):
    return int(env(key, default))


def env_float(key, default=None):
    return float(env(key, default))


def env_list(key, default=None):
    val = env(key, default)
    if isinstance(val, (list, tuple)):
        return list(val)
    return [item.strip() for item in str(val).split(",") if item.strip()]


def env_db(key, default=None):
    return environ.Env.db_url_config(env(key, default))


SECRET_KEY = env("DJANGO_SECRET_KEY", default="django-insecure-dev-only-change-me")
DEBUG = env_bool("DJANGO_DEBUG", False)
ALLOWED_HOSTS = env_list("DJANGO_ALLOWED_HOSTS", ["localhost", "127.0.0.1"])

# Application definition
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    # Third-party apps
    "corsheaders",
    "rest_framework",
    "rest_framework_simplejwt.token_blacklist",
    "dj_rest_auth",
    "dj_rest_auth.registration",
    "allauth",
    "allauth.account",
    "allauth.socialaccount",
    "allauth.socialaccount.providers.google",
    "rest_framework_simplejwt",
    "phonenumber_field",
    "cloudinary",
    "anymail",
    # Local apps
    "accounts",
    "profiles",
    "providers",
    "reviews",
    "services",
    "verification",
]

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=10),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "SIGNING_KEY": SECRET_KEY,
}

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "allauth.account.middleware.AccountMiddleware",
]

CORS_ALLOWED_ORIGINS = env_list("DJANGO_CORS_ALLOWED_ORIGINS", ["http://localhost:5173", "http://10.233.242.32:5173/"])
CSRF_TRUSTED_ORIGINS = env_list("DJANGO_CSRF_TRUSTED_ORIGINS", ["http://localhost:5173", "http://10.233.242.32:5173/"])
CSRF_COOKIE_SECURE = not DEBUG
SESSION_COOKIE_SECURE = not DEBUG
CORS_ALLOW_CREDENTIALS = True

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

DATABASES = {
    "default": env_db(
        "DATABASE_URL",
        "postgres://betaservice:betaservice@localhost:5432/betaservice",
    )
}

# --------------------------------------------------------------------------- #
# Cache                                                                       #
# --------------------------------------------------------------------------- #
# Redis when REDIS_URL is set (production), otherwise an in-process cache so
# local development and tests need no extra service.
REDIS_URL = env("REDIS_URL", default="")

if REDIS_URL:
    CACHES = {
        "default": {
            "BACKEND": "django_redis.cache.RedisCache",
            "LOCATION": REDIS_URL,
            "KEY_PREFIX": env("DJANGO_ENV", default="dev"),
            "TIMEOUT": 300,
            "OPTIONS": {
                # A Redis outage degrades to uncached queries instead of
                # turning every page into a 500.
                "IGNORE_EXCEPTIONS": True,
                "SOCKET_CONNECT_TIMEOUT": 2,
                "SOCKET_TIMEOUT": 2,
            },
        }
    }
    DJANGO_REDIS_LOG_IGNORED_EXCEPTIONS = True
else:
    CACHES = {
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        }
    }

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "accounts.authentication.PublicJWTCookieAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticated",
    ],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    # "PAGE_SIZE": 20,
    # Global throttles are enabled in prod.py. The per-view "auth" scope below
    # is always on, so login/register/reset are rate limited in every
    # environment without slowing down the rest of development.
    "DEFAULT_THROTTLE_RATES": {
        "anon": env("DJANGO_THROTTLE_ANON", default="120/min"),
        "user": env("DJANGO_THROTTLE_USER", default="480/min"),
        "auth": env("DJANGO_THROTTLE_AUTH", default="30/min"),
        "verification_start": env("DJANGO_THROTTLE_VERIFICATION_START", default="10/min"),
    },
    # Read the client IP from X-Forwarded-For, one proxy deep.
    "NUM_PROXIES": env_int("DJANGO_NUM_PROXIES", 1),
}

REST_AUTH = {
    "USE_JWT": True,
    "JWT_AUTH_COOKIE": "access",
    "JWT_AUTH_REFRESH_COOKIE": "refresh",
    "JWT_AUTH_HTTPONLY": True,
    "JWT_AUTH_SECURE": not DEBUG,
    "JWT_AUTH_SAMESITE": "Lax",
    "JWT_AUTH_COOKIE_USE_CSRF": True,
    "LOGIN_SERIALIZER": "accounts.serializers.LoginSerializer",
    "REGISTER_SERIALIZER": "accounts.serializers.SignUpSerializer",
    "TOKEN_MODEL": None,
    "SESSION_LOGIN": False,
}

AUTH_USER_MODEL = "accounts.User"
ACCOUNT_EMAIL_VERIFICATION = "none"
ACCOUNT_USER_MODEL_USERNAME_FIELD = None
ACCOUNT_LOGIN_METHODS = {"email"}
ACCOUNT_SIGNUP_FIELDS = ["email*", "password1*", "password2*"]

SITE_URL = env("DJANGO_SITE_URL", "http://localhost:5173/")

# --------------------------------------------------------------------------- #
# Ninja hosted-KYC verification                                               #
# --------------------------------------------------------------------------- #
# All secrets live in server env vars only. Ninja refuses secret-key calls
# that carry a browser Origin header, so all Ninja calls are server-side.
VERIFICATION_ENABLED = env_bool("VERIFICATION_ENABLED", default=False)

NINJA_ENABLED = env_bool("NINJA_ENABLED", default=bool(env("NINJA_SECRET_KEY", default="")))
NINJA_BASE_URL = env("NINJA_BASE_URL", default="https://api.sandbox.ninja.boucloud.io")
NINJA_SANDBOX = env_bool("NINJA_SANDBOX", default="sandbox" in NINJA_BASE_URL)
NINJA_SECRET_KEY = env("NINJA_SECRET_KEY", default="")
NINJA_KYC_FLOW_ID = env("NINJA_KYC_FLOW_ID", default="")
NINJA_WEBHOOK_SECRET = env("NINJA_WEBHOOK_SECRET", default="")
NINJA_MAX_ATTEMPTS = env_int("NINJA_MAX_ATTEMPTS", 3)
NINJA_HTTP_TIMEOUT = env_int("NINJA_HTTP_TIMEOUT", 15)

# Email. The provider is selected by EMAIL_BACKEND: console in development,
# Brevo over Anymail's HTTP API in production (see prod.py).
EMAIL_BACKEND = env(
    "DJANGO_EMAIL_BACKEND",
    default="django.core.mail.backends.console.EmailBackend",
)
EMAIL_HOST = env("EMAIL_HOST", default="localhost")
EMAIL_PORT = env_int("EMAIL_PORT", 587)
EMAIL_USE_TLS = env_bool("EMAIL_USE_TLS", True)
EMAIL_HOST_USER = env("EMAIL_HOST_USER", default="")
EMAIL_HOST_PASSWORD = env("EMAIL_HOST_PASSWORD", default="")
# Bound a slow SMTP handshake so a stuck mail server cannot hang a request.
EMAIL_TIMEOUT = env_int("EMAIL_TIMEOUT", 10)
DEFAULT_FROM_EMAIL = env(
    "DJANGO_DEFAULT_FROM_EMAIL", default="Betaservice <mtseghcontent@gmail.com>"
)
# Reset links are valid for one hour rather than Django's three day default.
PASSWORD_RESET_TIMEOUT = env_int("PASSWORD_RESET_TIMEOUT", 3600)

# Anymail settings for the Brevo backend. They are inert unless that backend is
# selected, so development never needs the package configured.
ANYMAIL = {
    "BREVO_API_KEY": env("BREVO_API_KEY", default=""),
    # Anymail ignores Django's EMAIL_TIMEOUT and uses this value instead.
    "REQUESTS_TIMEOUT": env_float("BREVO_REQUESTS_TIMEOUT", 10),
}

# Internationalization
LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

# Static and media files
STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
MEDIA_URL = "media/"
MEDIA_ROOT = BASE_DIR / "media"

# Cloudinary media storage. profile_photo is uploaded straight to Cloudinary via
# cloudinary.models.CloudinaryField, not through Django's file storage, so there
# is no STORAGES override here. Credentials live in env only.
CLOUDINARY_URL = env("CLOUDINARY_URL", default="")
CLOUDINARY = {
    "cloud_name": env("CLOUDINARY_CLOUD_NAME", default=""),
    "api_key": env("CLOUDINARY_API_KEY", default=""),
    "api_secret": env("CLOUDINARY_API_SECRET", default=""),
    "secure": True,
}
CLOUDINARY_FOLDER = env("CLOUDINARY_FOLDER", default="")


def _cloudinary_value_configured(value):
    """Treat empty and angle-bracket placeholder values as not configured.

    The example file documents ``cloudinary://<API_KEY>:<API_SECRET>@<CLOUD_NAME>``.
    A plain non-empty check would accept that placeholder as a real credential
    and let production boot with uploads that cannot work.
    """
    text = str(value or "").strip()
    return bool(text) and "<" not in text and ">" not in text


# The SDK reads settings.CLOUDINARY first, then CLOUDINARY_URL from the
# environment (already loaded from .env by environ.Env above).
CLOUDINARY_ENABLED = bool(
    _cloudinary_value_configured(CLOUDINARY_URL)
    or all(
        _cloudinary_value_configured(CLOUDINARY[name])
        for name in ("cloud_name", "api_key", "api_secret")
    )
)

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
