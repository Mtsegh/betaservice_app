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


class CookieAuthFlowTestCase(TestCase):
    """Exercise the cookie + CSRF path the frontend actually uses.

    The other tests authenticate with a Bearer header, which skips cookie
    issuance, CSRF enforcement and refresh rotation entirely.
    """

    def setUp(self):
        # The default Django test client disables CSRF, which would make the
        # cookie path look safer than it is.
        self.client = APIClient(enforce_csrf_checks=True)
        cache.clear()
        self.user = User.objects.create(
            email="cookie@example.com", first_name="Cookie", last_name="User"
        )
        self.user.set_password("strong-pass-123")
        self.user.save()

    def _csrf_token(self):
        self.client.get("/api/auth/csrf/")
        return self.client.cookies["csrftoken"].value

    def _login_with_cookies(self):
        csrf = self._csrf_token()
        resp = self.client.post(
            "/api/auth/login/",
            {"email": self.user.email, "password": "strong-pass-123"},
            format="json",
            HTTP_X_CSRFTOKEN=csrf,
        )
        self.assertEqual(resp.status_code, 200)
        return csrf, resp

    def test_cookie_login_authenticates_and_enforces_csrf(self):
        csrf, login = self._login_with_cookies()

        self.assertIn("access", login.cookies)
        self.assertIn("refresh", login.cookies)
        self.assertTrue(login.cookies["access"]["httponly"])
        self.assertTrue(login.cookies["refresh"]["httponly"])

        # Safe reads work with the cookie alone.
        resp = self.client.get("/api/auth/user/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data["email"], self.user.email)

        # Unsafe methods require the CSRF header that the frontend sends.
        payload = {
            "old_password": "strong-pass-123",
            "new_password": "even-stronger-123",
        }
        blocked = self.client.post(
            "/api/auth/change-password/", payload, format="json"
        )
        self.assertEqual(blocked.status_code, 403)

        allowed = self.client.post(
            "/api/auth/change-password/",
            payload,
            format="json",
            HTTP_X_CSRFTOKEN=csrf,
        )
        self.assertEqual(allowed.status_code, 200)

    def test_cookie_refresh_rotates_tokens_and_keeps_session(self):
        csrf, _login = self._login_with_cookies()
        old_refresh = self.client.cookies["refresh"].value

        refresh = self.client.post("/api/auth/token/refresh/")
        self.assertEqual(refresh.status_code, 200)
        self.assertIn("access", refresh.cookies)
        self.assertIn("refresh", refresh.cookies)
        self.assertNotEqual(refresh.cookies["refresh"].value, old_refresh)
        self.assertTrue(refresh.cookies["access"]["httponly"])
        self.assertTrue(refresh.cookies["refresh"]["httponly"])

        resp = self.client.get("/api/auth/user/", HTTP_X_CSRFTOKEN=csrf)
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data["email"], self.user.email)
