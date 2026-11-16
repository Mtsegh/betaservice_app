import uuid

from django.conf import settings
from django.db import models


class ProviderVerification(models.Model):
    class Status(models.TextChoices):
        NOT_STARTED = "not_started"
        PENDING = "pending"
        VERIFIED = "verified"
        NEEDS_REVIEW = "needs_review"
        REJECTED = "rejected"

    # Non-strict enum mapped from every Ninja outcome; unknown outcomes go to
    # NEEDS_REVIEW, never REJECTED.
    OUTCOME_MAP = {
        "verified": Status.VERIFIED,
        "review": Status.NEEDS_REVIEW,
    }

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    provider = models.OneToOneField(
        "providers.ProviderProfile",
        on_delete=models.CASCADE,
        related_name="verification",
    )
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.NOT_STARTED
    )
    outcome = models.CharField(max_length=40, blank=True, default="")
    score = models.FloatField(null=True, blank=True)
    face_score = models.FloatField(null=True, blank=True)
    attempts = models.PositiveSmallIntegerField(default=0)
    verified_at = models.DateTimeField(null=True, blank=True)
    manual_decision_at = models.DateTimeField(null=True, blank=True)
    manual_decision_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="verification_decisions",
    )
    manual_reason = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self):
        return f"{self.provider.profile.user.get_full_name()} - {self.status}"

    def as_api_dict(self):
        """Provider-facing status response: no raw scores, no NIN, no session id."""
        from django.conf import settings
        return {
            "status": self.status,
            "outcome": self.outcome,
            "attempts": self.attempts,
            "max_attempts": getattr(settings, "NINJA_MAX_ATTEMPTS", 3),
            "verified_at": (
                self.verified_at.isoformat() if self.verified_at else None
            ),
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class VerificationAttempt(models.Model):
    class AttemptStatus(models.TextChoices):
        PENDING = "pending"
        COMPLETED = "completed"
        EXPIRED = "expired"
        CANCELLED = "cancelled"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    verification = models.ForeignKey(
        ProviderVerification,
        on_delete=models.CASCADE,
        related_name="verification_attempts",
    )
    customer_ref = models.CharField(max_length=64, unique=True)
    ninja_session_id = models.CharField(max_length=64, blank=True, default="")
    status = models.CharField(
        max_length=20, choices=AttemptStatus.choices, default=AttemptStatus.PENDING
    )
    outcome = models.CharField(max_length=40, blank=True, default="")
    score = models.FloatField(null=True, blank=True)
    face_score = models.FloatField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"attempt {self.customer_ref} -> {self.status}"


class VerificationAuditLog(models.Model):
    class Source(models.TextChoices):
        WEBHOOK = "webhook"
        API = "api"
        ADMIN = "admin"
        SYSTEM = "system"

    verification = models.ForeignKey(
        ProviderVerification,
        on_delete=models.CASCADE,
        related_name="audit_log",
    )
    attempt = models.ForeignKey(
        VerificationAttempt, null=True, blank=True, on_delete=models.SET_NULL
    )
    from_status = models.CharField(max_length=20, blank=True, default="")
    to_status = models.CharField(max_length=20, blank=True, default="")
    source = models.CharField(max_length=20, choices=Source.choices)
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="verification_audit_log_entries",
    )
    reason = models.TextField(blank=True, default="")
    event_id = models.CharField(max_length=64, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.from_status or '-'} -> {self.to_status or '-'} ({self.source})"


class WebhookEvent(models.Model):
    """Dedupe key for Ninja webhook events; event_id is stable across retries."""

    event_id = models.CharField(max_length=64, unique=True)
    event_type = models.CharField(max_length=64, blank=True, default="")
    verification = models.ForeignKey(
        ProviderVerification, null=True, blank=True, on_delete=models.CASCADE
    )
    attempt = models.ForeignKey(
        VerificationAttempt, null=True, blank=True, on_delete=models.SET_NULL
    )
    received_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-received_at"]

    def __str__(self):
        return self.event_id
