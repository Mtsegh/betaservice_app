"""Management commands for verification."""

from django.conf import settings
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Check Ninja verification configuration."

    def handle(self, *args, **options):
        required = [
            "NINJA_BASE_URL",
            "NINJA_SECRET_KEY",
            "NINJA_KYC_FLOW_ID",
            "NINJA_WEBHOOK_SECRET",
        ]
        missing = [name for name in required if not getattr(settings, name, None)]
        if missing:
            self.stdout.write(
                self.style.WARNING(
                    f"Ninja not configured: missing {', '.join(missing)}"
                )
            )
        else:
            self.stdout.write(
                self.style.SUCCESS("Ninja verification is configured.")
            )
        self.stdout.write(f"Base URL: {getattr(settings, 'NINJA_BASE_URL', '')}")
        self.stdout.write(f"Sandbox: {getattr(settings, 'NINJA_SANDBOX', False)}")
        self.stdout.write(f"Flow ID: {getattr(settings, 'NINJA_KYC_FLOW_ID', '')}")
