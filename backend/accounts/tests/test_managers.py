"""Custom user manager behaviour."""

from django.contrib.auth import get_user_model
from django.test import TestCase

User = get_user_model()


class UserManagerTestCase(TestCase):
    def test_create_user_requires_email(self):
        with self.assertRaises(ValueError):
            User.objects.create_user(email="", password="strong-pass-123")

    def test_create_user_normalizes_email_domain(self):
        user = User.objects.create_user(email="Mixed@EXAMPLE.com", password="strong-pass-123")
        self.assertEqual(user.email, "Mixed@example.com")
        self.assertTrue(user.check_password("strong-pass-123"))

    def test_create_superuser_sets_flags(self):
        admin = User.objects.create_superuser(email="admin@example.com", password="strong-pass-123")
        self.assertTrue(admin.is_staff)
        self.assertTrue(admin.is_superuser)

    def test_create_superuser_rejects_non_staff(self):
        with self.assertRaises(ValueError):
            User.objects.create_superuser(
                email="badadmin@example.com", password="strong-pass-123", is_staff=False
            )
