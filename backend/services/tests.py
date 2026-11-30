from django.test import TestCase
from django.core.cache import cache
from django.core.management import call_command
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from services.models import Service
from services.management.commands.seed_services import SERVICE_SEED_DATA

User = get_user_model()


class ServicesAPITestCase(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.verified_service = Service.objects.create(
            service_name="Plumbing", description="Pipes", verified=True
        )
        cls.unverified_service = Service.objects.create(
            service_name="Secret Service", description="Hidden", verified=False
        )

    def setUp(self):
        self.client = APIClient()
        cache.clear()

    def auth(self, user):
        access = RefreshToken.for_user(user).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

    def _result_names(self, resp):
        # The public list is a plain array; accept the paginated shape too so
        # the assertion survives if pagination is switched on later.
        data = resp.data["results"] if isinstance(resp.data, dict) else resp.data
        return [entry["service_name"] for entry in data]

    def test_public_list_is_open_and_hides_unverified(self):
        resp = self.client.get("/api/services/")
        self.assertEqual(resp.status_code, 200)
        names = self._result_names(resp)
        self.assertIn("Plumbing", names)
        self.assertNotIn("Secret Service", names)

    def test_all_list_requires_staff(self):
        anonymous = self.client.get("/api/services/all/")
        self.assertIn(anonymous.status_code, (401, 403))

        staff = User.objects.create_user(
            email="curator@example.com", password="strong-pass-123", is_staff=True
        )
        self.auth(staff)
        resp = self.client.get("/api/services/all/")
        self.assertEqual(resp.status_code, 200)
        names = self._result_names(resp)
        self.assertIn("Plumbing", names)
        self.assertIn("Secret Service", names)

    def test_create_requires_authentication(self):
        resp = self.client.post(
            "/api/services/all/",
            {"service_name": "Welding", "description": "Metal work"},
            format="json",
        )
        self.assertEqual(resp.status_code, 401)
        self.assertFalse(Service.objects.filter(service_name="Welding").exists())

    def test_create_forbidden_for_customer(self):
        customer = User.objects.create_user(email="customer@example.com", password="strong-pass-123")
        self.auth(customer)
        resp = self.client.post(
            "/api/services/all/",
            {"service_name": "Welding", "description": "Metal work"},
            format="json",
        )
        self.assertEqual(resp.status_code, 403)

    def test_create_allowed_for_staff(self):
        staff = User.objects.create_user(
            email="staff@example.com", password="strong-pass-123", is_staff=True
        )
        self.auth(staff)
        resp = self.client.post(
            "/api/services/all/",
            {"service_name": "Welding", "description": "Metal work"},
            format="json",
        )
        self.assertEqual(resp.status_code, 201)
        service = Service.objects.get(service_name="Welding")
        self.assertFalse(service.verified)


class ServicesCacheTestCase(TestCase):
    KEY = "services:verified:list"

    def setUp(self):
        cache.clear()
        self.client = APIClient()
        Service.objects.create(service_name="Plumbing", description="Pipes", verified=True)

    def tearDown(self):
        cache.clear()

    @staticmethod
    def names(resp):
        data = resp.data["results"] if isinstance(resp.data, dict) else resp.data
        return [entry["service_name"] for entry in data]

    def test_second_request_is_served_from_cache(self):
        first = self.client.get("/api/services/")
        self.assertEqual(first.status_code, 200)
        self.assertIsNotNone(cache.get(self.KEY))

        with self.assertNumQueries(0):
            second = self.client.get("/api/services/")
        self.assertEqual(second.data, first.data)

    def test_saving_a_service_invalidates_the_cache(self):
        self.client.get("/api/services/")
        self.assertIsNotNone(cache.get(self.KEY))

        Service.objects.create(service_name="Welding", description="Metal work", verified=True)
        self.assertIsNone(cache.get(self.KEY))

        self.assertIn("Welding", self.names(self.client.get("/api/services/")))

    def test_deleting_a_service_invalidates_the_cache(self):
        self.client.get("/api/services/")
        Service.objects.filter(service_name="Plumbing").delete()
        self.assertIsNone(cache.get(self.KEY))
        self.assertEqual(self.names(self.client.get("/api/services/")), [])


class SeedServicesCommandTestCase(TestCase):
    def test_seed_services_is_idempotent_and_verified(self):
        call_command("seed_services")
        self.assertEqual(Service.objects.count(), len(SERVICE_SEED_DATA))
        self.assertTrue(all(Service.objects.values_list("verified", flat=True)))

        call_command("seed_services")
        self.assertEqual(Service.objects.count(), len(SERVICE_SEED_DATA))
