import hashlib
import hmac
import json
import logging

from django.conf import settings
from django.db import IntegrityError, transaction
from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from .models import VerificationAttempt, WebhookEvent
from .services import record_webhook_outcome

logger = logging.getLogger(__name__)

OUTCOME_MAP = {"verified": "verified", "review": "needs_review"}

EVENT_TYPE = "verification.completed"


def _webhook_configured():
    """Verification must be enabled and the shared secret must be non-empty.

    Checking only the HMAC would accept a signature keyed by an empty secret,
    so a misconfigured deployment would let anyone forge a "verified" outcome.
    """
    return bool(
        getattr(settings, "VERIFICATION_ENABLED", False)
        and getattr(settings, "NINJA_WEBHOOK_SECRET", "")
    )


def _signature_ok(raw, received):
    secret = getattr(settings, "NINJA_WEBHOOK_SECRET", "")
    if not secret:
        return False
    expected = "hmac-sha256=" + hmac.new(
        secret.encode(), raw, hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(expected, received or "")


@csrf_exempt
@require_POST
def ninja_webhook(request):
    """Ninja hosted-KYC webhook.

    Plain Django view: skips DRF cookie/JWT auth and CSRF, which would reject
    Ninja's server-to-server call. The HMAC check authenticates it.
    """
    if not _webhook_configured():
        logger.warning("Ninja webhook rejected: verification is not configured")
        return HttpResponse(status=404)

    raw = request.body  # bytes as received; signature is over these exact bytes

    if not _signature_ok(raw, request.headers.get("X-Ninja-Signature", "")):
        logger.warning("Ninja webhook: invalid signature")
        return HttpResponse(status=401)

    try:
        payload = json.loads(raw)
    except (ValueError, json.JSONDecodeError):
        logger.warning("Ninja webhook: invalid JSON")
        return HttpResponse(status=400)

    event_type = payload.get("event", "")
    if event_type != EVENT_TYPE:
        return HttpResponse(status=200)

    event_id = payload.get("event_id")
    if not event_id:
        return HttpResponse(status=200)

    data = payload.get("data", {}) or {}

    # Wrong environment: ignore.
    if data.get("sandbox") != getattr(settings, "NINJA_SANDBOX", False):
        return HttpResponse(status=200)

    # Wrong flow: ignore.
    if data.get("flow_id") != getattr(settings, "NINJA_KYC_FLOW_ID", ""):
        return HttpResponse(status=200)

    customer_ref = data.get("customer_ref")
    verification_id = data.get("verification_id")

    try:
        with transaction.atomic():
            WebhookEvent.objects.create(
                event_id=event_id,
                event_type=event_type,
            )
            attempt = VerificationAttempt.objects.select_for_update().get(
                customer_ref=customer_ref
            )
            if attempt.ninja_session_id != verification_id:
                logger.warning(
                    "Webhook session id mismatch for attempt %s",
                    attempt.customer_ref,
                )
                return HttpResponse(status=200)
            verification = attempt.verification
            if verification.manual_decision_at is not None:
                logger.info(
                    "Webhook ignored for manually decided verification %s",
                    verification.id,
                )
                return HttpResponse(status=200)

            outcome = data.get("outcome", "")
            score = data.get("score")
            face_score = data.get("face_score")

            record_webhook_outcome(
                verification,
                attempt,
                outcome,
                score=score,
                face_score=face_score,
                event_id=event_id,
            )
    except (IntegrityError, VerificationAttempt.DoesNotExist):
        # Duplicate retry or unknown ref: still answer 2xx fast.
        pass

    return HttpResponse(status=200)
