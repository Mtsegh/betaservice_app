"""Development settings. Selected via DJANGO_ENV=dev (the default)."""

from .base import *  # noqa: F401,F403

DEBUG = True

ALLOWED_HOSTS = ["*"]

# Static/media are served by Django in development (see config/urls.py).
# Email falls back to the console backend unless EMAIL_* variables are set.