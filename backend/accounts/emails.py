"""Transactional email helpers.

Everything here goes through Django's ``django.core.mail`` API, so this module
never imports the email provider. The provider is chosen by ``EMAIL_BACKEND``
(console in development, Brevo over Anymail in production).

Sending must never break the request that triggered it. Every send is wrapped
and returns an ``EmailResult`` instead of raising, so a Brevo outage, a bad API
key or a missing backend dependency cannot turn a signup or a password reset
into a 500. Callers get the outcome before they build their HTTP response.
"""

import logging
from dataclasses import dataclass

from django.conf import settings
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import EmailMultiAlternatives
from django.utils.html import escape
from django.utils.http import urlsafe_base64_encode

logger = logging.getLogger(__name__)


@dataclass(frozen=True, slots=True)
class EmailResult:
    """What happened to one send, including the provider's own error."""

    sent: bool
    to: str
    error: str | None = None


def _link(path: str) -> str:
    """Join SITE_URL and a frontend path without doubling or dropping slashes."""
    return f"{settings.SITE_URL.rstrip('/')}{path}"


def _deliver(to_email: str, subject: str, text_body: str, html_body: str) -> None:
    """Build and send one message, letting provider errors through."""
    message = EmailMultiAlternatives(
        subject=subject,
        body=text_body,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[to_email],
    )
    # Brevo drops the plain-text part when no HTML part is present, so send
    # both. Anymail's Brevo backend also rejects inline images, which is why
    # these messages only use plain HTML.
    message.attach_alternative(html_body, "text/html")
    message.send(fail_silently=False)


def _send(to_email: str, subject: str, text_body: str, html_body: str) -> EmailResult:
    try:
        _deliver(to_email, subject, text_body, html_body)
    except Exception as exc:
        logger.exception("Could not send %r email to %s", subject, to_email)
        return EmailResult(False, to_email, f"{type(exc).__name__}: {exc}")
    return EmailResult(True, to_email)


def send_password_reset(user) -> EmailResult:
    uid = urlsafe_base64_encode(str(user.pk).encode())
    token = default_token_generator.make_token(user)
    link = _link(f"/reset-password/{uid}/{token}")
    greeting = escape(user.first_name or "there")

    text_body = (
        f"Hi {user.first_name or 'there'},\n\n"
        "We received a request to reset your Betaservice password.\n"
        f"Open this link to choose a new one: {link}\n\n"
        "The link expires in one hour. If you did not ask for this, you can "
        "ignore this email and your password will stay the same.\n\n"
        "Betaservice"
    )
    html_body = f"""\
<p>Hi {greeting},</p>
<p>We received a request to reset your Betaservice password.</p>
<p><a href="{link}">Choose a new password</a></p>
<p>The link expires in one hour. If you did not ask for this, you can ignore
this email and your password will stay the same.</p>
<p>Betaservice</p>
"""
    return _send(user.email, "Reset your Betaservice password", text_body, html_body)


def send_email_verification(user) -> EmailResult:
    uid = urlsafe_base64_encode(str(user.pk).encode())
    token = default_token_generator.make_token(user)
    link = _link(f"/verify-email?uid={uid}&token={token}")
    greeting = escape(user.first_name or "there")

    text_body = (
        f"Hi {user.first_name or 'there'},\n\n"
        "Confirm your email address to finish setting up your Betaservice "
        f"account: {link}\n\n"
        "If you did not create an account, you can ignore this email.\n\n"
        "Betaservice"
    )
    html_body = f"""\
<p>Hi {greeting},</p>
<p>Confirm your email address to finish setting up your Betaservice account.</p>
<p><a href="{link}">Confirm my email</a></p>
<p>If you did not create an account, you can ignore this email.</p>
<p>Betaservice</p>
"""
    return _send(user.email, "Confirm your Betaservice email", text_body, html_body)


def send_test_email(to_email: str) -> EmailResult:
    """Send a one-off probe through whatever backend is configured.

    Unlike the transactional helpers this reports the provider's error, so a
    bad Brevo key or an unverified sender is visible immediately instead of
    only in the log.
    """
    subject = "This is a test email"
    text_body = "No be your Papa get this app oo!"
    html_body = f"<p>{escape(text_body)}</p>"
    return _send(to_email, subject, text_body, html_body)

