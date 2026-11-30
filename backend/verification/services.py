"""Verification state transitions and manual decisions.

All status changes go through these functions so every change is audited and
``ProviderProfile.verified`` stays in sync with the verification relation.
"""

import logging

from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils import timezone

from .models import (
    ProviderVerification,
    VerificationAttempt,
    VerificationAuditLog,
)

logger = logging.getLogger(__name__)
User = get_user_model()

MAX_ATTEMPTS = 3


def record_audit(verification, attempt, from_status, to_status, source,
                 actor=None, reason="", event_id=""):
    VerificationAuditLog.objects.create(
        verification=verification,
        attempt=attempt,
        from_status=from_status,
        to_status=to_status,
        source=source,
        actor=actor,
        reason=reason,
        event_id=event_id,
    )


def set_status(verification, to_status, attempt=None, source=VerificationAuditLog.Source.API,
               actor=None, reason=""):
    """Atomically transition a verification to ``to_status`` and audit it."""
    from_status = verification.status
    verification.status = to_status
    if to_status == ProviderVerification.Status.VERIFIED:
        verification.verified_at = timezone.now()
    verification.save()
    _sync_provider_verified(verification)
    record_audit(
        verification, attempt, from_status, to_status, source,
        actor=actor, reason=reason,
    )
    logger.info(
        "Verification %s: %s -> %s (source=%s, actor=%s)",
        verification.id, from_status, to_status, source,
        getattr(actor, "email", None) if actor else None,
    )
    return verification


def manual_decision(verification, to_status, actor, reason="", attempt=None):
    """Staff-initiated approve/reject.

    The manual-decision marker is written first in the same transaction. A
    late webhook only updates rows whose ``manual_decision_at`` is still null,
    so it cannot overwrite a human decision even on SQLite, where
    ``select_for_update`` does not provide row locking.
    """
    if to_status not in (
        ProviderVerification.Status.VERIFIED,
        ProviderVerification.Status.REJECTED,
    ):
        raise ValueError("Manual decisions can only approve or reject.")

    now = timezone.now()
    with transaction.atomic():
        ProviderVerification.objects.filter(pk=verification.pk).update(
            manual_decision_at=now,
            manual_decision_by=actor,
            manual_reason=reason,
            updated_at=now,
        )
        locked = ProviderVerification.objects.select_for_update().get(
            pk=verification.pk
        )
        set_status(
            locked,
            to_status,
            attempt=attempt,
            source=VerificationAuditLog.Source.ADMIN,
            actor=actor,
            reason=reason,
        )

    verification.refresh_from_db()
    return verification


def record_webhook_outcome(verification, attempt, outcome, score=None,
                           face_score=None, event_id=""):
    """Apply a Ninja webhook outcome to a verification attempt.

    Rules:
      * verified -> VERIFIED
      * review   -> NEEDS_REVIEW
      * anything else -> NEEDS_REVIEW (fail safe; never auto-reject)
      * a late webhook for a manually decided row is ignored
    """
    if verification.manual_decision_at is not None:
        logger.info(
            "Ignoring webhook for manually decided verification %s",
            verification.id,
        )
        return verification

    from_status = verification.status
    if outcome == "verified":
        to_status = ProviderVerification.Status.VERIFIED
    elif outcome == "review":
        to_status = ProviderVerification.Status.NEEDS_REVIEW
    else:
        # mismatch, not_found, underage, face_mismatch, liveness_failed, unknown
        to_status = ProviderVerification.Status.NEEDS_REVIEW

    now = timezone.now()
    updates = {
        "outcome": outcome,
        "score": score,
        "face_score": face_score,
        "status": to_status,
        "updated_at": now,
    }
    if to_status == ProviderVerification.Status.VERIFIED:
        updates["verified_at"] = now

    # Conditional update: a manual decision writes manual_decision_at first,
    # so a webhook that loaded the row earlier updates zero rows instead of
    # overwriting the human decision. This is the lock that SQLite can honour.
    updated = ProviderVerification.objects.filter(
        pk=verification.pk,
        manual_decision_at__isnull=True,
    ).update(**updates)
    if not updated:
        logger.info(
            "Ignoring webhook for manually decided verification %s",
            verification.id,
        )
        return verification

    verification.refresh_from_db()

    attempt.outcome = outcome
    attempt.score = score
    attempt.face_score = face_score
    attempt.status = VerificationAttempt.AttemptStatus.COMPLETED
    attempt.completed_at = timezone.now()
    attempt.save(update_fields=[
        "outcome", "score", "face_score", "status", "completed_at", "updated_at",
    ])

    record_audit(
        verification, attempt, from_status, to_status,
        source=VerificationAuditLog.Source.WEBHOOK,
        event_id=event_id,
        reason=f"Ninja outcome: {outcome}",
    )
    _sync_provider_verified(verification)
    logger.info(
        "Webhook outcome %s for verification %s: %s -> %s",
        outcome, verification.id, from_status, to_status,
    )
    return verification


def _sync_provider_verified(verification):
    """Keep ProviderProfile.verified in sync with verification status."""
    from providers.models import ProviderProfile
    provider = verification.provider
    target = verification.status == ProviderVerification.Status.VERIFIED
    if provider.verified != target:
        ProviderProfile.objects.filter(pk=provider.pk).update(verified=target)


def create_attempt(verification, customer_ref):
    return VerificationAttempt.objects.create(
        verification=verification,
        customer_ref=customer_ref,
        status=VerificationAttempt.AttemptStatus.PENDING,
    )
