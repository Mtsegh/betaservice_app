from django.test import TestCase, override_settings
from django.core.cache import cache
from django.core.management import call_command
from django.core.files.uploadedfile import SimpleUploadedFile
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken
from unittest.mock import patch
import cloudinary
from cloudinary.models import CloudinaryResource
from profiles.models import Address, LocalGovernment, Profile, State, Town

User = get_user_model()


class ProfilesAPITestCase(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_states")
        cls.user = User.objects.create(email="owner@example.com", first_name="Owner", last_name="One")
        cls.user.set_password("ownerpass")
        cls.user.save()
        # ensure profile exists
        cls.profile = Profile.objects.create(user=cls.user)
        cls.other = User.objects.create(email="other@example.com", first_name="Other", last_name="Two")
        cls.other.set_password("otherpass")
        cls.other.save()
        cls.other_profile = Profile.objects.create(user=cls.other)



    def setUp(self):
        self.client = APIClient()

    def auth(self, user):
        access = RefreshToken.for_user(user).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

    # def test_retrieve_profile_owner(self):
    #     self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token.key}")
    #     resp = self.client.get(f"/api/profiles/{self.profile.pk}/")
    #     self.assertEqual(resp.status_code, 200)
    #     self.assertIn("created_at", resp.data)

    # def test_retrieve_profile_anonymous_read_allowed(self):
    #     resp = self.client.get(f"/api/profiles/{self.profile.pk}/")
    #     # IsOwnerOrReadOnly allows safe methods for anonymous users
    #     self.assertEqual(resp.status_code, 200)

    # def test_update_profile_by_owner(self):
    #     self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token.key}")
    #     payload = {"bio": "Updated bio by owner"}
    #     resp = self.client.patch(f"/api/profiles/{self.profile.pk}/", payload, format="json")
    #     self.assertEqual(resp.status_code, 200)
    #     self.profile.refresh_from_db()
    #     self.assertEqual(self.profile.bio, "Updated bio by owner")

    # def test_update_profile_by_other_forbidden(self):
    #     self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.other_token.key}")
    #     payload = {"bio": "Malicious update"}
    #     resp = self.client.patch(f"/api/profiles/{self.profile.pk}/", payload, format="json")
    #     self.assertEqual(resp.status_code, 403)

    def test_create_shipping_address_by_owner(self):
        self.auth(self.user)
        payload = {
            "address_type": "S",
            "country": "NG",
            'state': "AB",
            "lga": "AB_aba_north",
            "town": "Ariaria_market_AB_aba_north",
            "street_address": "Opp. Wanhoo District",
            "apartment_address": "No. 1 Esu street",
            "postal_code": 520201,
            "longitude": "9018.7281",
            "latitude": "8923.8492"
        }
        resp = self.client.post(f"/api/profiles/shipping-address/", payload, format="json")
        self.assertIn(resp.status_code, (200, 201))

    
    def test_create_billing_address_by_owner(self):
        self.auth(self.user)
        payload = {
            "address_type": "B",
            "country": "NG",
            'state': "AB",
            "lga": "AB_aba_north",
            "town": "Ariaria_market_AB_aba_north",
            "street_address": "Opp. Wanhoo District",
            "apartment_address": "No. 1 Esu street",
            "postal_code": 520201,
            "longitude": "9018.7281",
            "latitude": "8923.8492"
        }
        resp = self.client.post(f"/api/profiles/billing-address/", payload, format="json")
        self.assertIn(resp.status_code, (200, 201))

    
    def test_get_billing_address_owner(self):
        self.auth(self.user)
        resp = self.client.get(f"/api/profiles/billing-address/", format="json")
        self.assertEqual(resp.status_code, 200) 
    
    def test_get_shipping_address_owner(self):
        self.auth(self.other)

        resp = self.client.get(f"/api/profiles/shipping-address/", format="json")
        self.assertEqual(resp.status_code, 200)
    

class ProfileSetupAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.new_user = User.objects.create(email="new@example.com", first_name="New", last_name="User")
        self.settled_user = User.objects.create(email="settled@example.com", first_name="Set", last_name="Tled")
        self.settled_profile = Profile.objects.create(user=self.settled_user, account_type=Profile.PROVIDER)

    def test_anonymous_cannot_create_profile(self):
        resp = self.client.post("/api/profiles/", {"account_type": "provider"}, format="json")
        self.assertIn(resp.status_code, (401, 403))

    def test_create_profile_sets_account_type_and_bio(self):
        self.client.force_authenticate(self.new_user)
        resp = self.client.post("/api/profiles/", {"account_type": "provider", "bio": "I fix pipes"}, format="json")
        self.assertEqual(resp.status_code, 201)
        profile = Profile.objects.get(user=self.new_user)
        self.assertEqual(profile.account_type, Profile.PROVIDER)
        self.assertEqual(profile.bio, "I fix pipes")

    def test_account_type_defaults_to_customer(self):
        self.client.force_authenticate(self.new_user)
        resp = self.client.post("/api/profiles/", {}, format="json")
        self.assertEqual(resp.status_code, 201)
        self.assertEqual(Profile.objects.get(user=self.new_user).account_type, Profile.CUSTOMER)

    def test_account_type_is_locked_after_create(self):
        self.client.force_authenticate(self.settled_user)
        resp = self.client.patch(
            f"/api/profiles/{self.settled_profile.pk}/",
            {"account_type": "customer"},
            format="json",
        )
        self.assertEqual(resp.status_code, 200)
        self.settled_profile.refresh_from_db()
        self.assertEqual(self.settled_profile.account_type, Profile.PROVIDER)

    def test_duplicate_profile_rejected(self):
        self.client.force_authenticate(self.settled_user)
        resp = self.client.post("/api/profiles/", {"account_type": "provider"}, format="json")
        self.assertEqual(resp.status_code, 400)

    def test_cannot_update_another_users_profile(self):
        self.client.force_authenticate(self.new_user)
        resp = self.client.patch(f"/api/profiles/{self.settled_profile.pk}/", {"bio": "hax"}, format="json")
        self.assertEqual(resp.status_code, 403)


class GeoLookupAPITestCase(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.state = State.objects.create(name="Testland", code="TL")
        cls.other_state = State.objects.create(name="Elsewhere", code="EL")
        cls.lga = LocalGovernment.objects.create(name="North LGA", code="TL_north", state=cls.state)
        cls.other_lga = LocalGovernment.objects.create(name="South LGA", code="EL_south", state=cls.other_state)
        cls.town = Town.objects.create(name="River Town", code="river_TL_north", lga=cls.lga)

    def setUp(self):
        # Geo responses are cached for a day, and the cache outlives a test.
        cache.clear()

    def test_states_are_public_and_sorted(self):
        resp = self.client.get("/api/profiles/geo/states/")
        self.assertEqual(resp.status_code, 200)
        names = [entry["name"] for entry in resp.data]
        self.assertEqual(names, sorted(names))
        self.assertIn("Testland", names)

    def test_lgas_filtered_by_state_code(self):
        resp = self.client.get("/api/profiles/geo/lgas/", {"state": "TL"})
        self.assertEqual(resp.status_code, 200)
        codes = [entry["code"] for entry in resp.data]
        self.assertIn("TL_north", codes)
        self.assertNotIn("EL_south", codes)

    def test_towns_filtered_by_lga_code(self):
        resp = self.client.get("/api/profiles/geo/towns/", {"lga": "TL_north"})
        self.assertEqual(resp.status_code, 200)
        codes = [entry["code"] for entry in resp.data]
        self.assertIn("river_TL_north", codes)


class GeoCacheTestCase(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.state = State.objects.create(name="Testland", code="TL")
        cls.other_state = State.objects.create(name="Elsewhere", code="EL")
        cls.lga = LocalGovernment.objects.create(name="North LGA", code="TL_north", state=cls.state)
        cls.other_lga = LocalGovernment.objects.create(name="South LGA", code="EL_south", state=cls.other_state)

    def setUp(self):
        cache.clear()

    def tearDown(self):
        cache.clear()

    def test_states_are_cached(self):
        self.assertIsNone(cache.get("geo:states"))
        self.client.get("/api/profiles/geo/states/")
        self.assertIsNotNone(cache.get("geo:states"))

    def test_lga_cache_is_scoped_by_state(self):
        self.client.get("/api/profiles/geo/lgas/", {"state": "TL"})
        self.client.get("/api/profiles/geo/lgas/", {"state": "EL"})

        self.assertIsNotNone(cache.get("geo:lgas:TL"))
        self.assertIsNotNone(cache.get("geo:lgas:EL"))

        tl_codes = [entry["code"] for entry in cache.get("geo:lgas:TL")]
        el_codes = [entry["code"] for entry in cache.get("geo:lgas:EL")]
        self.assertEqual(tl_codes, ["TL_north"])
        self.assertEqual(el_codes, ["EL_south"])

    def test_cached_response_is_reused_without_touching_the_database(self):
        self.client.get("/api/profiles/geo/lgas/", {"state": "TL"})
        # Deleting the row proves the next response comes from the cache rather
        # than a fresh query.
        LocalGovernment.objects.filter(code="TL_north").delete()

        with self.assertNumQueries(0):
            resp = self.client.get("/api/profiles/geo/lgas/", {"state": "TL"})
        self.assertEqual([entry["code"] for entry in resp.data], ["TL_north"])


class LivingAddressAPITestCase(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.state = State.objects.create(name="Testland", code="TL")
        cls.lga = LocalGovernment.objects.create(name="North LGA", code="TL_north", state=cls.state)
        cls.town = Town.objects.create(name="River Town", code="river_TL_north", lga=cls.lga)
        cls.mismatched_state = State.objects.create(name="Detach", code="DT")
        cls.mismatched_lga = LocalGovernment.objects.create(name="Far LGA", code="DT_far", state=cls.mismatched_state)

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create(email="living@example.com", first_name="Liv", last_name="Ing")
        self.profile = Profile.objects.create(user=self.user)
        self.client.force_authenticate(self.user)

    def _payload(self):
        return {
            "state": "TL",
            "lga": "TL_north",
            "town": "river_TL_north",
            "street_address": "1 Market Road",
            "apartment_address": "Room 2",
        }

    def test_create_saves_address_as_shipping(self):
        resp = self.client.post("/api/profiles/shipping-address/", self._payload(), format="json")
        self.assertEqual(resp.status_code, 201)
        address = Address.objects.get(user=self.profile, address_type=Address.SHIPPING)
        self.assertEqual(address.address_type, "S")
        self.assertEqual(address.town.code, "river_TL_north")

    def test_list_and_update_living_address(self):
        created = self.client.post("/api/profiles/shipping-address/", self._payload(), format="json")
        self.assertEqual(created.status_code, 201)

        listed = self.client.get("/api/profiles/shipping-address/")
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(len(listed.data), 1)

        updated = self.client.patch(
            f"/api/profiles/shipping-address/{created.data['id']}/",
            {"street_address": "2 New Road"},
            format="json",
        )
        self.assertEqual(updated.status_code, 200)
        address = Address.objects.get(pk=created.data["id"])
        self.assertEqual(address.street_address, "2 New Road")
        self.assertEqual(address.address_type, "S")

    def test_lga_must_belong_to_selected_state(self):
        payload = self._payload()
        payload["lga"] = "DT_far"
        resp = self.client.post("/api/profiles/shipping-address/", payload, format="json")
        self.assertEqual(resp.status_code, 400)


class ProfileAndAddressEdgeTestCase(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.state = State.objects.create(name="Testland", code="TL")
        cls.lga = LocalGovernment.objects.create(name="North LGA", code="TL_north", state=cls.state)
        cls.town = Town.objects.create(name="River Town", code="river_TL_north", lga=cls.lga)
        cls.other_state = State.objects.create(name="Elsewhere", code="EL")
        cls.other_lga = LocalGovernment.objects.create(name="Far LGA", code="EL_far", state=cls.other_state)
        cls.other_town = Town.objects.create(name="Far Town", code="far_EL_far", lga=cls.other_lga)

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create(email="edge-owner@example.com", first_name="Edge", last_name="Owner")
        self.profile = Profile.objects.create(user=self.user)
        self.other = User.objects.create(email="edge-other@example.com", first_name="Edge", last_name="Other")
        self.other_profile = Profile.objects.create(user=self.other)

    def auth(self, user):
        access = RefreshToken.for_user(user).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

    def make_address(self, profile, address_type, default=False, lga=None, town=None):
        return Address.objects.create(
            user=profile,
            address_type=address_type,
            default=default,
            state=self.state,
            lga=lga or self.lga,
            town=town or self.town,
            street_address="1 Market Road",
            apartment_address="Room 2",
        )

    def test_retrieve_own_profile(self):
        self.auth(self.user)
        resp = self.client.get(f"/api/profiles/{self.profile.pk}/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data["id"], self.profile.pk)

    def test_anonymous_can_read_profile(self):
        resp = self.client.get(f"/api/profiles/{self.profile.pk}/")
        self.assertEqual(resp.status_code, 200)

    def test_owner_updates_profile_bio(self):
        self.auth(self.user)
        resp = self.client.patch(f"/api/profiles/{self.profile.pk}/", {"bio": "Hi there"}, format="json")
        self.assertEqual(resp.status_code, 200)
        self.profile.refresh_from_db()
        self.assertEqual(self.profile.bio, "Hi there")

    def test_billing_address_detail_owner_crud(self):
        address = self.make_address(self.profile, Address.BILLING)
        self.auth(self.user)

        fetched = self.client.get(f"/api/profiles/billing-address/{address.pk}/")
        self.assertEqual(fetched.status_code, 200)

        patched = self.client.patch(
            f"/api/profiles/billing-address/{address.pk}/",
            {"street_address": "2 New Road"},
            format="json",
        )
        self.assertEqual(patched.status_code, 200)
        address.refresh_from_db()
        self.assertEqual(address.street_address, "2 New Road")

        deleted = self.client.delete(f"/api/profiles/billing-address/{address.pk}/")
        self.assertEqual(deleted.status_code, 204)
        self.assertFalse(Address.objects.filter(pk=address.pk).exists())

    def test_cross_user_cannot_access_address(self):
        address = self.make_address(self.profile, Address.BILLING)
        self.auth(self.other)

        fetch = self.client.get(f"/api/profiles/billing-address/{address.pk}/")
        self.assertEqual(fetch.status_code, 404)

        patch = self.client.patch(
            f"/api/profiles/billing-address/{address.pk}/",
            {"street_address": "hax"},
            format="json",
        )
        self.assertEqual(patch.status_code, 404)

        delete = self.client.delete(f"/api/profiles/billing-address/{address.pk}/")
        self.assertEqual(delete.status_code, 404)
        self.assertTrue(Address.objects.filter(pk=address.pk).exists())

    def test_address_type_is_enforced_on_detail_routes(self):
        shipping = self.make_address(self.profile, Address.SHIPPING)
        billing = self.make_address(self.profile, Address.BILLING)
        self.auth(self.user)

        wrong_billing_route = self.client.get(f"/api/profiles/billing-address/{shipping.pk}/")
        self.assertEqual(wrong_billing_route.status_code, 404)
        wrong_shipping_route = self.client.get(f"/api/profiles/shipping-address/{billing.pk}/")
        self.assertEqual(wrong_shipping_route.status_code, 404)

    def test_billing_lga_must_match_state(self):
        self.auth(self.user)
        payload = {
            "state": "TL",
            "lga": "EL_far",
            "town": "far_EL_far",
            "street_address": "1 Market Road",
            "apartment_address": "Room 2",
        }
        resp = self.client.post("/api/profiles/billing-address/", payload, format="json")
        self.assertEqual(resp.status_code, 400)

    def test_only_one_default_per_address_type(self):
        first = self.make_address(self.profile, Address.BILLING, default=True)
        self.make_address(self.profile, Address.BILLING, default=True)
        first.refresh_from_db()
        self.assertFalse(first.default)

    def test_get_providers_by_address_returns_same_area(self):
        area_address = self.make_address(self.profile, Address.BILLING)
        same_area = self.make_address(self.other_profile, Address.BILLING)
        far_away = self.make_address(
            self.other_profile,
            Address.BILLING,
            lga=self.other_lga,
            town=self.other_town,
        )
        matches = set(area_address.get_providers_by_address().values_list("pk", flat=True))
        self.assertIn(same_area.pk, matches)
        self.assertNotIn(far_away.pk, matches)


class ProfilePhotoCloudinaryTestCase(TestCase):
    """profile_photo is stored in Cloudinary and the API returns public URLs."""

    @classmethod
    def setUpTestData(cls):
        cls.user = User.objects.create(email="photo@example.com", first_name="Photo", last_name="User")
        cls.profile = Profile.objects.create(user=cls.user)

    def setUp(self):
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    # A 1x1 white PNG so DRF's ImageField validation accepts it.
    @staticmethod
    def _png_bytes():
        import io
        from PIL import Image

        buf = io.BytesIO()
        Image.new("RGB", (1, 1)).save(buf, format="PNG")
        return buf.getvalue()

    @override_settings(CLOUDINARY_ENABLED=True, CLOUDINARY_URL="cloudinary://key:secret@testcloud")
    @patch("cloudinary.uploader.upload_resource")
    def test_upload_returns_cloudinary_url(self, mock_upload):
        # override_settings changes settings.CLOUDINARY_URL but cloudinary's
        # internal config was loaded at import time, so configure it directly.
        cloudinary.config(
            cloud_name="testcloud", api_key="key", api_secret="secret", secure=True
        )
        # A real Cloudinary upload returns type/resource_type; without them
        # get_prep_value() returns None.
        mock_upload.return_value = CloudinaryResource(
            "profile/photos/avatar", format="jpg", type="upload", resource_type="image"
        )
        uploaded = SimpleUploadedFile("avatar.png", self._png_bytes(), content_type="image/png")
        resp = self.client.patch(
            f"/api/profiles/{self.profile.pk}/",
            {"profile_photo": uploaded},
            format="multipart",
        )
        self.assertEqual(resp.status_code, 200, resp.data)
        self.profile.refresh_from_db()
        self.assertEqual(self.profile.profile_photo.public_id, "profile/photos/avatar")
        self.assertTrue(resp.data["profile_photo"].startswith("https://res.cloudinary.com"))
        mock_upload.assert_called_once()

    @override_settings(CLOUDINARY_ENABLED=False)
    def test_upload_without_credentials_is_rejected(self):
        uploaded = SimpleUploadedFile("avatar.png", self._png_bytes(), content_type="image/png")
        resp = self.client.patch(
            f"/api/profiles/{self.profile.pk}/",
            {"profile_photo": uploaded},
            format="multipart",
        )
        self.assertEqual(resp.status_code, 400)
        self.assertIn("not configured", str(resp.data["profile_photo"]).lower())

    def test_clear_photo_returns_null(self):
        self.profile.profile_photo = CloudinaryResource(
            "profile/photos/old", format="jpg", type="upload", resource_type="image"
        )
        self.profile.save()
        # No file is being uploaded, so JSON is the right content type.
        resp = self.client.patch(
            f"/api/profiles/{self.profile.pk}/",
            {"profile_photo": None},
            format="json",
        )
        self.assertEqual(resp.status_code, 200, resp.data)
        self.assertIsNone(resp.data["profile_photo"])
        self.profile.refresh_from_db()
        self.assertFalse(bool(self.profile.profile_photo))
