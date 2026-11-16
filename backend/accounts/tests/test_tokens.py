"""JWT obtain/refresh endpoints and cookie handling."""

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


class TokenEndpointTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create(email="token@example.com", first_name="To", last_name="Ken")
        self.user.set_password("strong-pass-123")
        self.user.save()

    def test_obtain_pair_returns_access_and_refresh(self):
        resp = self.client.post(
            "/api/auth/token/",
            {"email": "token@example.com", "password": "strong-pass-123"},
            format="json",
        )
        self.assertEqual(resp.status_code, 200)
        self.assertIn("access", resp.data)
        self.assertIn("refresh", resp.data)

    def test_obtain_pair_rejects_wrong_password(self):
        resp = self.client.post(
            "/api/auth/token/",
            {"email": "token@example.com", "password": "nope"},
            format="json",
        )
        self.assertEqual(resp.status_code, 401)

    def test_refresh_returns_new_access(self):
        refresh = str(RefreshToken.for_user(self.user))
        resp = self.client.post("/api/auth/token/refresh/", {"refresh": refresh}, format="json")
        self.assertEqual(resp.status_code, 200)
        self.assertIn("access", resp.data)

    def test_refresh_rejects_invalid_token(self):
        resp = self.client.post("/api/auth/token/refresh/", {"refresh": "not-a-token"}, format="json")
        self.assertEqual(resp.status_code, 401)

    def test_refresh_reads_refresh_token_from_cookie(self):
        refresh = str(RefreshToken.for_user(self.user))
        self.client.cookies["refresh"] = refresh

        # The browser cannot send a body: the refresh token is HttpOnly.
        resp = self.client.post("/api/auth/token/refresh/")

        self.assertEqual(resp.status_code, 200)
        self.assertIn("access", resp.data)
        self.assertNotIn("refresh", resp.data)  # HttpOnly tokens stay out of the payload
        self.assertIn("access", resp.cookies)
        self.assertIn("refresh", resp.cookies)

    def test_refresh_rotates_and_blacklists_previous_refresh_token(self):
        refresh = str(RefreshToken.for_user(self.user))
        self.client.cookies["refresh"] = refresh

        resp = self.client.post("/api/auth/token/refresh/")

        self.assertEqual(resp.status_code, 200)
        rotated = resp.cookies["refresh"].value
        self.assertNotEqual(rotated, refresh)
        with self.assertRaises(TokenError):
            RefreshToken(refresh)

    def test_refresh_without_cookie_or_body_is_rejected(self):
        resp = self.client.post("/api/auth/token/refresh/")
        self.assertEqual(resp.status_code, 401)

    def test_refresh_for_deleted_account_is_rejected_and_clears_cookies(self):
        self.client.cookies["refresh"] = str(RefreshToken.for_user(self.user))
        self.user.delete()

        resp = self.client.post("/api/auth/token/refresh/")

        self.assertEqual(resp.status_code, 401)
        self.assertIn("detail", resp.data)
        # The dead session must not keep replaying its cookies.
        self.assertEqual(resp.cookies["access"].value, "")
        self.assertEqual(resp.cookies["refresh"].value, "")

    def test_refreshed_access_cookie_authenticates_requests(self):
        self.client.cookies["refresh"] = str(RefreshToken.for_user(self.user))

        refresh_resp = self.client.post("/api/auth/token/refresh/")
        self.assertEqual(refresh_resp.status_code, 200)

        # The test client keeps the cookies set by the refresh response.
        user_resp = self.client.get("/api/auth/user/")
        self.assertEqual(user_resp.status_code, 200)
        self.assertEqual(user_resp.data.get("email"), self.user.email)
