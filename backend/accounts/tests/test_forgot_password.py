"""Forgot-password requests: enumeration safety and mail failures."""

from unittest import mock

from django.contrib.auth import get_user_model
from django.core import mail
from django.core.cache import cache
from django.test import TestCase
from rest_framework.test import APIClient

User = get_user_model()


class ForgotPasswordTestCase(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.user = User.objects.create(email="forgot@example.com", first_name="For", last_name="Got")
        self.user.set_password("strong-pass-123")
        self.user.save()

    def request_reset(self, identifier):
        return self.client.post(
            "/api/auth/forgot-password/", {"identifier": identifier}, format="json"
        )

    def test_missing_identifier_is_rejected(self):
        resp = self.client.post("/api/auth/forgot-password/", {}, format="json")
        self.assertEqual(resp.status_code, 400)

    def test_known_email_gets_generic_response_and_an_email(self):
        resp = self.request_reset("forgot@example.com")
        self.assertEqual(resp.status_code, 200)
        # The token must never come back in the response.
        self.assertNotIn("reset-password", str(resp.data))
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, ["forgot@example.com"])
        self.assertIn("/reset-password/", mail.outbox[0].body)
        self.assertIn("/reset-password/", mail.outbox[0].alternatives[0][0])

    def test_unknown_email_gets_the_same_response(self):
        known = self.request_reset("forgot@example.com")
        unknown = self.request_reset("ghost@example.com")
        self.assertEqual(unknown.status_code, 200)
        self.assertEqual(known.data, unknown.data)
        # Only the real account received mail.
        self.assertEqual(len(mail.outbox), 1)

    def test_inactive_account_gets_the_same_response(self):
        User.objects.create(
            email="sleeping@example.com", first_name="Sleep", last_name="Ing", is_active=False
        )
        resp = self.request_reset("sleeping@example.com")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(len(mail.outbox), 0)

    def test_unknown_phone_gets_the_same_response(self):
        resp = self.request_reset("+2348000000000")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(len(mail.outbox), 0)

    def test_malformed_identifier_does_not_error(self):
        resp = self.request_reset("not-a-phone")
        self.assertEqual(resp.status_code, 200)

    def test_mail_failure_does_not_break_the_request(self):
        with mock.patch(
            "accounts.emails.EmailMultiAlternatives.send",
            side_effect=Exception("brevo is down"),
        ):
            resp = self.request_reset("forgot@example.com")
        self.assertEqual(resp.status_code, 200)
        self.assertIn("detail", resp.data)

    def test_mail_failure_is_logged(self):
        with mock.patch(
            "accounts.emails.EmailMultiAlternatives.send",
            side_effect=Exception("brevo is down"),
        ), self.assertLogs("accounts", level="WARNING") as logs:
            resp = self.request_reset("forgot@example.com")

        self.assertEqual(resp.status_code, 200)
        # The response stays generic, so the failure is only visible in logs.
        self.assertIn("detail", resp.data)
        output = "\n".join(logs.output)
        self.assertIn("Password reset email failed", output)
        self.assertIn("brevo is down", output)
