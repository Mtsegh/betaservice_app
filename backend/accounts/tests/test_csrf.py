"""CSRF cookie endpoint."""

from django.test import TestCase
from rest_framework.test import APIClient


class CsrfEndpointTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_csrf_endpoint_sets_cookie(self):
        resp = self.client.get("/api/auth/csrf/")
        self.assertEqual(resp.status_code, 200)
        self.assertIn("csrftoken", resp.cookies)
