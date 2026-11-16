"""Configuration selector for config.settings.

When `DJANGO_ENV` is "prod" load the production settings, otherwise fall back to
development. The WSGI/ASGI entrypoints already default to `config.settings`.
"""

import os

env = os.environ.get("DJANGO_ENV", "dev").lower()

if env == "prod":
    from .prod import *  # noqa: F401,F403
else:
    from .dev import *  # noqa: F401,F403
