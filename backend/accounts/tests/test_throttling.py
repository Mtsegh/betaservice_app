"""Auth-scope throttling shared by login and password reset."""

from unittest import mock

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework.throttling import ScopedRateThrottle

User = get_user_model()


class AuthThrottleTestCase(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.user = User.objects.create(
            email="throttle@example.com", first_name="Throt", last_name="Tle"
        )
        self.user.set_password("strong-pass-123")
        self.user.save()

    def tearDown(self):
        cache.clear()

    def test_login_is_rate_limited(self):
        payload = {"email": "throttle@example.com", "password": "wrong-password"}

        # Patch the shared rate table rather than Django settings: DRF caches
        # the rates on the throttle class at import time.
        with mock.patch.dict(ScopedRateThrottle.THROTTLE_RATES, {"auth": "3/min"}):
            attempts = [
                self.client.post("/api/auth/login/", payload, format="json").status_code
                for _ in range(3)
            ]
            blocked = self.client.post("/api/auth/login/", payload, format="json")

        self.assertEqual(attempts, [400, 400, 400])
        self.assertEqual(blocked.status_code, 429)
        self.assertIn("Retry-After", blocked.headers)

    def test_forgot_password_shares_the_auth_limit(self):
        with mock.patch.dict(ScopedRateThrottle.THROTTLE_RATES, {"auth": "2/min"}):
            first = self.client.post(
                "/api/auth/forgot-password/",
                {"identifier": "throttle@example.com"},
                format="json",
            )
            second = self.client.post(
                "/api/auth/forgot-password/",
                {"identifier": "throttle@example.com"},
                format="json",
            )
            blocked = self.client.post(
                "/api/auth/forgot-password/",
                {"identifier": "throttle@example.com"},
                format="json",
            )

        self.assertEqual(first.status_code, 200)
        self.assertEqual(second.status_code, 200)
        self.assertEqual(blocked.status_code, 429)
