"""Completing a password reset with a token."""

from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.cache import cache
from django.test import TestCase
from django.utils.http import urlsafe_base64_encode
from rest_framework.test import APIClient

User = get_user_model()


class ResetPasswordTestCase(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.user = User.objects.create(email="reset@example.com", first_name="Re", last_name="Set")
        self.user.set_password("strong-pass-123")
        self.user.save()
        self.uid = urlsafe_base64_encode(str(self.user.pk).encode())

    def token(self):
        return default_token_generator.make_token(self.user)

    def test_missing_fields_are_rejected(self):
        resp = self.client.post("/api/auth/reset-password/", {"user_id": self.uid}, format="json")
        self.assertEqual(resp.status_code, 400)

    def test_invalid_token_is_rejected(self):
        resp = self.client.post(
            "/api/auth/reset-password/",
            {"user_id": self.uid, "field_type": "email", "token": "bogus", "new_password": "BrandNewPass456"},
            format="json",
        )
        self.assertEqual(resp.status_code, 400)

    def test_weak_new_password_is_rejected(self):
        resp = self.client.post(
            "/api/auth/reset-password/",
            {"user_id": self.uid, "field_type": "email", "token": self.token(), "new_password": "123"},
            format="json",
        )
        self.assertEqual(resp.status_code, 400)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("strong-pass-123"))

    def test_valid_token_resets_password_and_token_is_single_use(self):
        token = self.token()
        resp = self.client.post(
            "/api/auth/reset-password/",
            {"user_id": self.uid, "field_type": "email", "token": token, "new_password": "BrandNewPass456"},
            format="json",
        )
        self.assertEqual(resp.status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("BrandNewPass456"))

        reuse = self.client.post(
            "/api/auth/reset-password/",
            {"user_id": self.uid, "field_type": "email", "token": token, "new_password": "AnotherPass789"},
            format="json",
        )
        self.assertEqual(reuse.status_code, 400)

    def test_phone_reset_is_rejected_without_changing_the_password(self):
        # The phone branch used to skip token verification entirely.
        resp = self.client.post(
            "/api/auth/reset-password/",
            {
                "user_id": self.uid,
                "field_type": "phone",
                "token": "anything",
                "new_password": "BrandNewPass456",
            },
            format="json",
        )
        self.assertEqual(resp.status_code, 400)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("strong-pass-123"))

    def test_malformed_user_id_is_rejected(self):
        resp = self.client.post(
            "/api/auth/reset-password/",
            {"user_id": "!!!", "field_type": "email", "token": "abc", "new_password": "BrandNewPass456"},
            format="json",
        )
        self.assertEqual(resp.status_code, 400)
