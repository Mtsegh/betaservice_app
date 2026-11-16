"""Changing the password of a signed-in account."""

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


class ChangePasswordTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create(email="changer@example.com", first_name="Chan", last_name="Ger")
        self.user.set_password("strong-pass-123")
        self.user.save()

    def auth(self, user):
        access = RefreshToken.for_user(user).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

    def test_anonymous_is_rejected(self):
        resp = self.client.post(
            "/api/auth/change-password/",
            {"old_password": "strong-pass-123", "new_password": "BrandNewPass456"},
            format="json",
        )
        self.assertEqual(resp.status_code, 401)

    def test_wrong_old_password_is_rejected(self):
        self.auth(self.user)
        resp = self.client.post(
            "/api/auth/change-password/",
            {"old_password": "wrong-old-pass", "new_password": "BrandNewPass456"},
            format="json",
        )
        self.assertEqual(resp.status_code, 400)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("strong-pass-123"))

    def test_same_as_old_password_is_rejected(self):
        self.auth(self.user)
        resp = self.client.post(
            "/api/auth/change-password/",
            {"old_password": "strong-pass-123", "new_password": "strong-pass-123"},
            format="json",
        )
        self.assertEqual(resp.status_code, 400)

    def test_weak_new_password_is_rejected(self):
        self.auth(self.user)
        resp = self.client.post(
            "/api/auth/change-password/",
            {"old_password": "strong-pass-123", "new_password": "123"},
            format="json",
        )
        self.assertEqual(resp.status_code, 400)

    def test_valid_change_updates_password(self):
        self.auth(self.user)
        resp = self.client.post(
            "/api/auth/change-password/",
            {"old_password": "strong-pass-123", "new_password": "BrandNewPass456"},
            format="json",
        )
        self.assertEqual(resp.status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("BrandNewPass456"))
