"""Email verification links and resending them."""

from unittest import mock

from allauth.account.models import EmailAddress
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core import mail
from django.core.cache import cache
from django.test import TestCase
from django.utils.http import urlsafe_base64_encode
from rest_framework.test import APIClient

User = get_user_model()


class VerifyEmailTestCase(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.user = User.objects.create(email="verify@example.com", first_name="Ver", last_name="Ify")
        self.user.set_password("strong-pass-123")
        self.user.save()
        self.email_address = EmailAddress.objects.create(
            user=self.user, email=self.user.email, primary=True, verified=False
        )
        self.uid = urlsafe_base64_encode(str(self.user.pk).encode())

    def test_missing_params_are_rejected(self):
        resp = self.client.get("/api/auth/user/verify-email/")
        self.assertEqual(resp.status_code, 400)

    def test_invalid_token_is_rejected(self):
        resp = self.client.get(
            "/api/auth/user/verify-email/", {"uid": self.uid, "token": "bogus"}
        )
        self.assertEqual(resp.status_code, 400)

    def test_valid_token_verifies_active_user(self):
        token = default_token_generator.make_token(self.user)
        resp = self.client.get(
            "/api/auth/user/verify-email/", {"uid": self.uid, "token": token}
        )
        self.assertEqual(resp.status_code, 200)
        self.user.refresh_from_db()
        self.email_address.refresh_from_db()
        self.assertTrue(self.user.is_active)
        self.assertTrue(self.email_address.verified)

    def test_valid_token_activates_inactive_user(self):
        inactive = User.objects.create(
            email="inactive@example.com", first_name="In", last_name="Active", is_active=False
        )
        inactive.set_password("strong-pass-123")
        inactive.save()
        address = EmailAddress.objects.create(
            user=inactive, email=inactive.email, primary=True, verified=False
        )
        uid = urlsafe_base64_encode(str(inactive.pk).encode())
        token = default_token_generator.make_token(inactive)

        resp = self.client.get("/api/auth/user/verify-email/", {"uid": uid, "token": token})

        self.assertEqual(resp.status_code, 200)
        inactive.refresh_from_db()
        address.refresh_from_db()
        self.assertTrue(inactive.is_active)
        self.assertTrue(address.verified)


class ResendVerificationTestCase(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.pending = User.objects.create(
            email="pending@example.com", first_name="Pen", last_name="Ding", is_active=False
        )
        self.pending.set_password("strong-pass-123")
        self.pending.save()
        self.active = User.objects.create(
            email="active@example.com", first_name="Ac", last_name="Tive"
        )
        self.active.set_password("strong-pass-123")
        self.active.save()

    def resend(self, email):
        return self.client.post(
            "/api/auth/resend-verification/", {"email": email}, format="json"
        )

    def test_pending_account_gets_a_new_link(self):
        resp = self.resend("pending@example.com")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, ["pending@example.com"])
        self.assertIn("/verify-email?uid=", mail.outbox[0].body)
        # The response must not confirm whether the account exists.
        self.assertNotIn("pending@example.com", str(resp.data))

    def test_verified_account_gets_no_email(self):
        resp = self.resend("active@example.com")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(len(mail.outbox), 0)

    def test_unknown_account_gets_the_same_response(self):
        pending_resp = self.resend("pending@example.com")
        unknown_resp = self.resend("ghost@example.com")
        self.assertEqual(pending_resp.status_code, unknown_resp.status_code)
        self.assertEqual(pending_resp.data, unknown_resp.data)
        self.assertEqual(len(mail.outbox), 1)

    def test_missing_email_is_rejected(self):
        resp = self.client.post("/api/auth/resend-verification/", {}, format="json")
        self.assertEqual(resp.status_code, 400)
        self.assertIn("email", resp.data)

    def test_mail_failure_does_not_break_the_request(self):
        with mock.patch(
            "accounts.emails.EmailMultiAlternatives.send",
            side_effect=Exception("brevo is down"),
        ):
            resp = self.resend("pending@example.com")
        self.assertEqual(resp.status_code, 200)
        self.assertIn("detail", resp.data)

    def test_mail_failure_is_logged(self):
        with mock.patch(
            "accounts.emails.EmailMultiAlternatives.send",
            side_effect=Exception("brevo is down"),
        ), self.assertLogs("accounts", level="WARNING") as logs:
            resp = self.resend("pending@example.com")

        self.assertEqual(resp.status_code, 200)
        # The response stays generic, so the failure is only visible in logs.
        self.assertIn("detail", resp.data)
        output = "\n".join(logs.output)
        self.assertIn("Verification email resend failed", output)
        self.assertIn("brevo is down", output)
