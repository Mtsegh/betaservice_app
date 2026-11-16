"""Email helpers report the provider's outcome to their callers."""

from unittest import mock

from django.contrib.auth import get_user_model
from django.core import mail
from django.test import TestCase

from accounts.emails import EmailResult, send_email_verification, send_test_email

User = get_user_model()


class EmailResultTestCase(TestCase):
    def test_successful_send_returns_a_sent_result(self):
        result = send_test_email("probe@example.com")

        self.assertIsInstance(result, EmailResult)
        self.assertTrue(result.sent)
        self.assertIsNone(result.error)
        self.assertEqual(result.to, "probe@example.com")
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, ["probe@example.com"])

    def test_failed_send_returns_the_provider_error(self):
        with mock.patch(
            "accounts.emails.EmailMultiAlternatives.send",
            side_effect=RuntimeError("brevo is down"),
        ), self.assertLogs("accounts.emails", level="ERROR"):
            result = send_test_email("probe@example.com")

        self.assertFalse(result.sent)
        self.assertEqual(result.to, "probe@example.com")
        self.assertIn("RuntimeError", result.error)
        self.assertIn("brevo is down", result.error)

    def test_verification_helper_returns_a_result(self):
        user = User.objects.create(
            email="verify-result@example.com", first_name="Ver", last_name="Ify"
        )

        result = send_email_verification(user)

        self.assertTrue(result.sent)
        self.assertEqual(result.to, "verify-result@example.com")
