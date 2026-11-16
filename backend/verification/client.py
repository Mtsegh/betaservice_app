"""Ninja hosted-KYC client. All calls go server-side; the secret key never reaches the browser."""

import logging
import uuid

import requests
from django.conf import settings

logger = logging.getLogger(__name__)


class NinjaError(Exception):
    """Base error for Ninja integration failures."""

    pass


class NinjaNotConfigured(NinjaError):
    pass


class NinjaUpstreamError(NinjaError):
    pass


class NinjaBadResponse(NinjaError):
    pass


def _require_configured():
    missing = []
    for name in ("NINJA_SECRET_KEY", "NINJA_KYC_FLOW_ID", "NINJA_BASE_URL"):
        if not getattr(settings, name, None):
            missing.append(name)
    if missing:
        raise NinjaNotConfigured(
            f"Ninja not configured: missing {', '.join(missing)}"
        )


def _headers():
    return {
        "Authorization": f"Bearer {settings.NINJA_SECRET_KEY}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }


def create_kyc_link(provider_profile, customer_ref):
    """Create a one-time Ninja link for a provider.

    Returns (ninja_session_id, url). The url is returned once by Ninja; it must
    be passed straight to the client and never stored.
    """
    _require_configured()
    user = getattr(provider_profile, "profile", None)
    user = getattr(user, "user", None)
    full_name = getattr(user, "get_full_name", lambda: "")() or ""
    first_name = getattr(user, "first_name", "") or ""
    last_name = getattr(user, "last_name", "") or ""

    payload = {
        "customer_name": full_name,
        "customer_ref": str(customer_ref),
        "values": {
            "first_name": first_name,
            "last_name": last_name,
        },
    }

    try:
        r = requests.post(
            f"{settings.NINJA_BASE_URL}/api/flows/{settings.NINJA_KYC_FLOW_ID}/links",
            headers=_headers(),
            json=payload,
            timeout=getattr(settings, "NINJA_HTTP_TIMEOUT", 15),
        )
    except requests.RequestException as exc:
        logger.warning("Ninja link creation request failed: %s", exc)
        raise NinjaUpstreamError(str(exc)) from exc

    if r.status_code == 403:
        logger.warning("Ninja link creation refused: KYB may not be approved.")
        raise NinjaUpstreamError("Verification is temporarily unavailable.")
    if not r.ok:
        logger.warning("Ninja link creation failed: %s %s", r.status_code, r.text[:200])
        raise NinjaBadResponse(f"{r.status_code}: {r.text[:200]}")

    try:
        body = r.json()
    except ValueError as exc:
        raise NinjaBadResponse("Ninja returned an invalid response.") from exc

    session_id = body.get("id")
    url = body.get("url")
    if not session_id or not url:
        raise NinjaBadResponse("Ninja response missing link id or url.")

    return session_id, url


def resend_link(ninja_session_id):
    """Issue a fresh link URL for an existing session and cancel the old one."""
    _require_configured()
    try:
        r = requests.post(
            f"{settings.NINJA_BASE_URL}/api/verifications/{ninja_session_id}/resend",
            headers=_headers(),
            json={},
            timeout=getattr(settings, "NINJA_HTTP_TIMEOUT", 15),
        )
    except requests.RequestException as exc:
        logger.warning("Ninja link resend request failed: %s", exc)
        raise NinjaUpstreamError(str(exc)) from exc

    if r.status_code == 404:
        return None
    if not r.ok:
        logger.warning("Ninja link resend failed: %s %s", r.status_code, r.text[:200])
        raise NinjaBadResponse(f"{r.status_code}: {r.text[:200]}")

    try:
        body = r.json()
    except ValueError as exc:
        raise NinjaBadResponse("Ninja returned an invalid resend response.") from exc

    return body.get("url")


def make_customer_ref():
    return uuid.uuid4().hex
