"""Signup, login, logout and the authenticated-user guard."""

from unittest import mock

from django.contrib.auth import get_user_model
from django.core import mail
from django.core.cache import cache
from django.test import TestCase, override_settings
from rest_framework.test import APIClient
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


class AccountsAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        # Throttle counters live in the cache, which outlives a test.
        cache.clear()
        # create a user without using create_user helper (manager may be broken)
        self.user = User.objects.create(email="existing@example.com", first_name="Existing", last_name="User")
        self.user.set_password("strong-pass-123")
        self.user.save()

    def auth(self, user):
        access = RefreshToken.for_user(user).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

    def test_signup_success_with_email(self):
        payload = {
            "email": "newuser@example.com",
            "first_name": "New",
            "last_name": "User",
            "password1": "Newpass123",
            "password2": "Newpass123",
        }
        resp = self.client.post("/api/auth/register/", payload, format="json")
        self.assertIn(resp.status_code, (201, 200))
        self.assertTrue(User.objects.filter(email="newuser@example.com").exists())

    def test_signup_creates_an_inactive_account_and_sends_verification(self):
        payload = {
            "email": "pending@example.com",
            "first_name": "Pen",
            "last_name": "Ding",
            "password1": "Newpass123",
            "password2": "Newpass123",
        }
        resp = self.client.post("/api/auth/register/", payload, format="json")
        self.assertEqual(resp.status_code, 201)

        user = User.objects.get(email="pending@example.com")
        self.assertFalse(user.is_active)
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, ["pending@example.com"])
        self.assertIn("Confirm your Betaservice email", mail.outbox[0].subject)
        self.assertIn("/verify-email?uid=", mail.outbox[0].body)

        # No usable session is handed to an unverified account.
        self.assertNotIn("access", resp.data)
        self.assertNotIn("refresh", resp.data)
        self.assertNotIn("access", resp.cookies)
        self.assertNotIn("refresh", resp.cookies)

    @override_settings(DEBUG=True)
    def test_signup_reports_email_outcome_in_debug(self):
        payload = {
            "email": "debug@example.com",
            "first_name": "De",
            "last_name": "Bug",
            "password1": "Newpass123",
            "password2": "Newpass123",
        }
        resp = self.client.post("/api/auth/register/", payload, format="json")
        self.assertEqual(resp.status_code, 201)
        self.assertIs(resp.data["email_sent"], True)

    def test_signup_email_failure_is_logged(self):
        payload = {
            "email": "stuck@example.com",
            "first_name": "Stuck",
            "last_name": "Account",
            "password1": "Newpass123",
            "password2": "Newpass123",
        }
        with mock.patch(
            "accounts.emails.EmailMultiAlternatives.send",
            side_effect=Exception("brevo is down"),
        ), self.assertLogs("accounts", level="WARNING") as logs:
            resp = self.client.post("/api/auth/register/", payload, format="json")

        # The signup itself still succeeds, but the account is unusable.
        self.assertEqual(resp.status_code, 201)
        self.assertFalse(User.objects.get(email="stuck@example.com").is_active)
        output = "\n".join(logs.output)
        self.assertIn("Verification email failed", output)
        self.assertIn("brevo is down", output)

    def test_login_unverified_account_is_rejected_with_verification_message(self):
        user = User.objects.create(
            email="unverified@example.com", first_name="Un", last_name="Verified", is_active=False
        )
        user.set_password("strong-pass-123")
        user.save()

        resp = self.client.post(
            "/api/auth/login/",
            {"email": "unverified@example.com", "password": "strong-pass-123"},
            format="json",
        )
        self.assertEqual(resp.status_code, 400)
        self.assertIn("verify", str(resp.data).lower())
        self.assertNotIn("access", resp.cookies)

    def test_signup_fails_when_passwords_mismatch(self):
        # Use passwords that pass default validators but do not match to trigger mismatch branch
        payload = {
            "email": "mismatch@example.com",
            "first_name": "Mismatch",
            "last_name": "User",
            "password1": "ComplexPass123!",
            "password2": "ComplexPass123!!",
        }
        resp = self.client.post("/api/auth/register/", payload, format="json")
        self.assertEqual(resp.status_code, 400)
        # Accept either an explicit mismatch message or any password-related validation error
        self.assertTrue(
            "The two password fields" in str(resp.data) or "password" in str(resp.data).lower()
        )

    def test_signup_requires_email_or_phone(self):
        # Omit email and phone; registration should fail. DJ-REST-Auth/allauth may report field errors first,
        # so assert a 400 and that either the custom message or a missing-email field is present.
        payload = {
            "first_name": "NoContact",
            "last_name": "User",
            "password1": "ComplexPass123!",
            "password2": "ComplexPass123!",
        }
        resp = self.client.post("/api/auth/register/", payload, format="json")
        self.assertEqual(resp.status_code, 400)
        self.assertTrue(
            "Enter an email or a phone number" in str(resp.data)
            or "email" in resp.data
        )

    def test_signup_duplicate_email_fails(self):
        payload = {
            "email": "existing@example.com",
            "first_name": "Dup",
            "last_name": "User",
            "password1": "Newpass123",
            "password2": "Newpass123",
        }
        resp = self.client.post("/api/auth/register/", payload, format="json")
        self.assertEqual(resp.status_code, 400)

    def test_login_success_and_token_present(self):
        payload = {"email": "existing@example.com", "password": "strong-pass-123"}
        resp = self.client.post("/api/auth/login/", payload, format="json")
        # dj-rest-auth JWT login returns 200 and sets the access cookie
        self.assertEqual(resp.status_code, 200)
        self.assertIn("access", resp.cookies)
        self.assertIn("access", resp.data)

    def test_login_invalid_credentials(self):
        payload = {"email": "existing@example.com", "password": "wrongpass"}
        resp = self.client.post("/api/auth/login/", payload, format="json")
        self.assertEqual(resp.status_code, 400)

    def test_logout_blacklists_refresh_and_clears_cookies(self):
        refresh = RefreshToken.for_user(self.user)
        self.client.cookies["refresh"] = str(refresh)
        resp = self.client.post("/api/auth/logout/")
        self.assertEqual(resp.status_code, 200)
        # cookies are cleared and the refresh token is blacklisted
        self.assertEqual(resp.cookies["access"].value, "")
        self.assertEqual(resp.cookies["refresh"].value, "")
        with self.assertRaises(TokenError):
            RefreshToken(str(refresh))

    def test_user_detail_requires_auth(self):
        resp = self.client.get("/api/auth/user/")
        self.assertEqual(resp.status_code, 401)

        # with credentials
        self.auth(self.user)
        resp2 = self.client.get("/api/auth/user/")
        self.assertEqual(resp2.status_code, 200)
        self.assertEqual(resp2.data.get("email"), self.user.email)
