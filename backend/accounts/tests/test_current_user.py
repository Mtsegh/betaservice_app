"""Current-user payload: profile and addresses."""

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from profiles.models import Address, LocalGovernment, Profile, State, Town

User = get_user_model()


class CurrentUserPayloadTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create(email="payload@example.com", first_name="Pay", last_name="Load")
        self.profile = Profile.objects.create(user=self.user, account_type=Profile.PROVIDER)

    def test_current_user_exposes_profile_and_addresses(self):
        self.client.force_authenticate(self.user)
        resp = self.client.get("/api/auth/user/")
        self.assertEqual(resp.status_code, 200)
        self.assertNotIn("user_type", resp.data)
        self.assertEqual(resp.data["profile"]["account_type"], "provider")
        self.assertEqual(resp.data["addresses"], [])

    def test_current_user_returns_null_profile_when_missing(self):
        lonely = User.objects.create(email="lonely@example.com", first_name="Lon", last_name="Ly")
        self.client.force_authenticate(lonely)
        resp = self.client.get("/api/auth/user/")
        self.assertEqual(resp.status_code, 200)
        self.assertIsNone(resp.data["profile"])

    def test_addresses_include_living_address(self):
        state = State.objects.create(name="Testland", code="TL")
        lga = LocalGovernment.objects.create(name="North LGA", code="TL_north", state=state)
        town = Town.objects.create(name="River Town", code="river_TL_north", lga=lga)
        Address.objects.create(
            user=self.profile,
            address_type=Address.SHIPPING,
            state=state,
            lga=lga,
            town=town,
            street_address="1 Market Road",
            apartment_address="Room 2",
        )
        self.client.force_authenticate(self.user)
        resp = self.client.get("/api/auth/user/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(len(resp.data["addresses"]), 1)
        self.assertEqual(resp.data["addresses"][0]["address_type"], "S")
        self.assertEqual(resp.data["addresses"][0]["street_address"], "1 Market Road")
