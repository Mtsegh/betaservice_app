from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from accounts.models import PhoneNumber
from profiles.models import Address, LocalGovernment, Profile, State, Town
from providers.models import ProviderProfile
from reviews.models import Review
from verification.models import ProviderVerification

User = get_user_model()


class ProvidersAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create(email="prov@example.com", first_name="Prov", last_name="One")
        self.user.set_password("provpass")
        self.user.save()
        self.profile = Profile.objects.create(user=self.user, account_type=Profile.PROVIDER)

        self.other = User.objects.create(email="anon@example.com", first_name="Anon", last_name="Two")
        self.other.set_password("anonpass")
        self.other.save()
        # other user intentionally left without a profile to test failure modes

    def auth(self, user):
        access = RefreshToken.for_user(user).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

    def test_create_provider_profile_authenticated(self):
        self.auth(self.user)
        payload = {"verified": True, "availability": True}
        resp = self.client.post("/api/provider-profiles/", payload, format="json")
        self.assertIn(resp.status_code, (201, 200))
        # provider profile should be created and linked to user's profile
        self.assertTrue(ProviderProfile.objects.filter(profile=self.profile).exists())

    def test_create_provider_profile_anonymous_or_without_profile_fails(self):
        # anonymous create likely attempts to access request.user.profile and will error
        resp = self.client.post("/api/provider-profiles/", {"verified": True}, format="json")
        # Expect 500 or 401 depending on middleware/permission; at minimum should not create
        self.assertNotEqual(resp.status_code, 201)
        self.assertFalse(ProviderProfile.objects.filter(profile__user=self.other).exists())

    def test_create_provider_profile_when_user_has_no_profile_raises(self):
        # login as other (who has no profile) to ensure code path that tries to access user.profile fails gracefully
        self.auth(self.other)
        resp = self.client.post("/api/provider-profiles/", {"verified": True}, format="json")
        self.assertNotEqual(resp.status_code, 201)


from services.models import Service


class ProviderProfileAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.customer = User.objects.create(email="cust@example.com", first_name="Cust", last_name="One")
        self.customer_profile = Profile.objects.create(user=self.customer, account_type=Profile.CUSTOMER)

        self.provider = User.objects.create(email="prov2@example.com", first_name="Prov", last_name="Two")
        self.provider_profile = Profile.objects.create(user=self.provider, account_type=Profile.PROVIDER)

        self.orphan = User.objects.create(email="orphan@example.com", first_name="Orp", last_name="Han")

        self.service = Service.objects.create(service_name="Plumbing", description="Pipes and drains")
        self.other_service = Service.objects.create(service_name="Painting", description="Walls")

    def test_requires_authentication(self):
        resp = self.client.post("/api/provider-profiles/", {"services": [self.service.pk]}, format="json")
        self.assertIn(resp.status_code, (401, 403))

    def test_customer_cannot_create_provider_profile(self):
        self.client.force_authenticate(self.customer)
        resp = self.client.post("/api/provider-profiles/", {"services": [self.service.pk], "is_available": True}, format="json")
        self.assertEqual(resp.status_code, 403)
        self.assertFalse(ProviderProfile.objects.filter(profile=self.customer_profile).exists())

    def test_provider_creates_listing_with_services_and_availability(self):
        self.client.force_authenticate(self.provider)
        resp = self.client.post(
            "/api/provider-profiles/",
            {"services": [self.service.pk, self.other_service.pk], "is_available": True, "verified": True},
            format="json",
        )
        self.assertEqual(resp.status_code, 201)
        listing = ProviderProfile.objects.get(profile=self.provider_profile)
        self.assertTrue(listing.is_available)
        self.assertFalse(listing.verified)
        self.assertEqual(list(listing.services.all().order_by("id")), [self.service, self.other_service])

    def test_user_without_profile_gets_clean_error(self):
        self.client.force_authenticate(self.orphan)
        resp = self.client.post("/api/provider-profiles/", {}, format="json")
        self.assertEqual(resp.status_code, 400)

    def test_duplicate_listing_rejected(self):
        ProviderProfile.objects.create(profile=self.provider_profile)
        self.client.force_authenticate(self.provider)
        resp = self.client.post("/api/provider-profiles/", {}, format="json")
        self.assertEqual(resp.status_code, 400)

    def test_retrieve_and_update_own_listing(self):
        listing = ProviderProfile.objects.create(profile=self.provider_profile, is_available=False)
        self.client.force_authenticate(self.provider)

        detail = self.client.get("/api/provider-profiles/me/")
        self.assertEqual(detail.status_code, 200)
        self.assertIn("is_available", detail.data)
        self.assertEqual(detail.data["is_available"], False)

        patched = self.client.patch("/api/provider-profiles/me/", {"is_available": True}, format="json")
        self.assertEqual(patched.status_code, 200)
        listing.refresh_from_db()
        self.assertTrue(listing.is_available)

    def test_me_requires_authentication(self):
        resp = self.client.get("/api/provider-profiles/me/")
        self.assertIn(resp.status_code, (401, 403))




class ProviderProfileEdgeTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.provider = User.objects.create(email="edge-prov@example.com", first_name="Edge", last_name="Prov")
        self.provider_profile = Profile.objects.create(user=self.provider, account_type=Profile.PROVIDER)

        self.reviewer = User.objects.create(email="edge-rev@example.com", first_name="Edge", last_name="Rev")
        self.reviewer_profile = Profile.objects.create(user=self.reviewer)

    def test_me_returns_404_without_provider_profile(self):
        self.client.force_authenticate(self.provider)
        resp = self.client.get("/api/provider-profiles/me/")
        self.assertEqual(resp.status_code, 404)

    def test_read_only_fields_cannot_be_written(self):
        listing = ProviderProfile.objects.create(profile=self.provider_profile, is_available=False)
        self.client.force_authenticate(self.provider)
        resp = self.client.patch(
            "/api/provider-profiles/me/",
            {
                "is_available": True,
                "verified": True,
                "is_sponsored": True,
                "last_seen": "2020-01-01T00:00:00Z",
            },
            format="json",
        )
        self.assertEqual(resp.status_code, 200)
        listing.refresh_from_db()
        self.assertTrue(listing.is_available)
        self.assertFalse(listing.verified)
        self.assertFalse(listing.is_sponsored)
        self.assertIsNone(listing.last_seen)

    def test_invalid_service_id_is_rejected(self):
        self.client.force_authenticate(self.provider)
        resp = self.client.post(
            "/api/provider-profiles/", {"services": [999999]}, format="json"
        )
        self.assertEqual(resp.status_code, 400)

    def test_stats_reflect_reviews(self):
        listing = ProviderProfile.objects.create(profile=self.provider_profile)
        Review.objects.create(reviewer=self.reviewer, provider=listing, rating=4, comment="good")
        self.client.force_authenticate(self.provider)
        resp = self.client.get("/api/provider-profiles/me/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data["stats"]["total_reviews"], 1)
        self.assertEqual(resp.data["stats"]["average_rating"], 4.0)


class PublicProviderSearchAPITestCase(TestCase):
    """Public provider search behaviour required by the MVP design."""

    def setUp(self):
        self.client = APIClient()
        self.service = Service.objects.create(service_name="Plumbing", description="Pipes and drains", verified=True)
        self.other_service = Service.objects.create(service_name="Painting", description="Walls", verified=True)
        self.unrelated_service = Service.objects.create(service_name="Yoga", description="Stretch and relax.", verified=True)

        self.state = State.objects.create(name="Edo", code="ED")
        self.lga = LocalGovernment.objects.create(name="Oredo", code="ED-OR", state=self.state)
        self.town = Town.objects.create(name="Benin City", code="ED-OR-BEN", lga=self.lga)

        self.provider_user = User.objects.create(
            email="search-prov@example.com", first_name="Search", last_name="Prov"
        )
        self.provider_profile = Profile.objects.create(
            user=self.provider_user, account_type=Profile.PROVIDER
        )
        self.listing = ProviderProfile.objects.create(
            profile=self.provider_profile, is_available=True, verified=True
        )
        ProviderVerification.objects.create(
            provider=self.listing,
            status=ProviderVerification.Status.VERIFIED,
            outcome="verified",
        )
        self.listing.services.set([self.service])

        Address.objects.create(
            user=self.provider_profile,
            address_type=Address.SHIPPING,
            default=False,
            country="NG",
            state=self.state,
            lga=self.lga,
            town=self.town,
            street_address="12 Demo Street",
            apartment_address="",
        )

    def search_url(self, params=None):
        return f"/api/provider-profiles/search/?{params}" if params else "/api/provider-profiles/search/"

    def test_anonymous_can_search(self):
        resp = self.client.get(
            self.search_url(f"service={self.service.pk}&state=ED"),
        )
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["count"], 1)

    def test_public_search_ignores_invalid_access_cookie(self):
        # A stale/expired access cookie must not turn public discovery into a 401.
        self.client.cookies["access"] = "invalid-access-token"
        resp = self.client.get(
            self.search_url(f"service={self.service.pk}&state=ED"),
        )
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["count"], 1)

    def test_search_results_do_not_expose_contact_details(self):
        # Contact details are only exposed on the detail endpoint.
        resp = self.client.get(
            self.search_url(f"service={self.service.pk}&state=ED"),
        )
        self.assertEqual(resp.status_code, 200)
        results = resp.json()["results"]
        self.assertEqual(len(results), 1)
        self.assertNotIn("email", results[0])
        self.assertNotIn("phone_number", results[0])

    def test_service_and_state_are_required(self):
        resp = self.client.get(self.search_url(f"state={self.state.code}"))
        self.assertEqual(resp.status_code, 400)

        resp = self.client.get(self.search_url(f"service={self.service.pk}"))
        self.assertEqual(resp.status_code, 400)

    def test_provider_appears_for_offered_service_only(self):
        other_listing = ProviderProfile.objects.create(
            profile=Profile.objects.create(
                user=User.objects.create(email="search-prov2@example.com", first_name="Other", last_name="Prov"),
                account_type=Profile.PROVIDER,
            ),
        )
        other_listing.services.set([self.other_service])
        Address.objects.create(
            user=other_listing.profile,
            address_type=Address.SHIPPING,
            default=False,
            country="NG",
            state=self.state,
            lga=self.lga,
            town=self.town,
            street_address="13 Demo Street",
            apartment_address="",
        )

        resp = self.client.get(self.search_url(f"service={self.service.pk}&state=ED"))
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["count"], 1)
        self.assertEqual(resp.json()["results"][0]["id"], self.listing.pk)

    def test_location_filters_by_hierarchy(self):
        other_state = State.objects.create(name="Lagos", code="LG")
        resp = self.client.get(self.search_url(f"service={self.service.pk}&state=LG"))
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["count"], 0)

        resp = self.client.get(self.search_url(f"service={self.service.pk}&state=ED&lga=ED-OR&town=ED-OR-BEN"))
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["count"], 1)

        resp = self.client.get(self.search_url(f"service={self.service.pk}&state=ED&town=ED-OR-BEN"))
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["count"], 1)

    def test_invalid_lga_and_service_are_rejected(self):
        resp = self.client.get(self.search_url(f"service={self.service.pk}&state=ED&lga=NOPE"))
        self.assertEqual(resp.status_code, 400)

        resp = self.client.get(self.search_url("service=999999&state=ED"))
        self.assertEqual(resp.status_code, 400)

    def test_sponsored_provider_ranks_first(self):
        sponsored_listing = ProviderProfile.objects.create(
            profile=Profile.objects.create(
                user=User.objects.create(email="search-spon@example.com", first_name="Sponsor", last_name="Pro"),
                account_type=Profile.PROVIDER,
            ),
            verified=True,
            is_sponsored=True,
            is_available=True,
        )
        ProviderVerification.objects.create(
            provider=sponsored_listing,
            status=ProviderVerification.Status.VERIFIED,
            outcome="verified",
        )
        sponsored_listing.services.set([self.service])
        Address.objects.create(
            user=sponsored_listing.profile,
            address_type=Address.SHIPPING,
            default=False,
            country="NG",
            state=self.state,
            lga=self.lga,
            town=self.town,
            street_address="14 Demo Street",
            apartment_address="",
        )

        resp = self.client.get(self.search_url(f"service={self.service.pk}&state=ED"))
        self.assertEqual(resp.status_code, 200)
        results = resp.json()["results"]
        self.assertEqual(len(results), 2)
        self.assertEqual(results[0]["id"], sponsored_listing.pk)
        self.assertTrue(results[0]["is_sponsored"])

    def test_unverified_providers_rank_below_verified(self):
        # Unverified providers appear in search but rank below verified ones.
        unverified_listing = ProviderProfile.objects.create(
            profile=Profile.objects.create(
                user=User.objects.create(email="search-unverified@example.com", first_name="Unverified", last_name="Prov"),
                account_type=Profile.PROVIDER,
            ),
            verified=False,
            is_available=True,
        )
        unverified_listing.services.set([self.service])
        Address.objects.create(
            user=unverified_listing.profile,
            address_type=Address.SHIPPING,
            default=False,
            country="NG",
            state=self.state,
            lga=self.lga,
            town=self.town,
            street_address="15 Demo Street",
            apartment_address="",
        )

        resp = self.client.get(self.search_url(f"service={self.service.pk}&state=ED"))
        self.assertEqual(resp.status_code, 200)
        results = resp.json()["results"]
        self.assertEqual(len(results), 2)
        self.assertEqual(results[0]["id"], self.listing.pk)
        self.assertTrue(results[0]["verified"])
        self.assertEqual(results[1]["id"], unverified_listing.pk)
        self.assertFalse(results[1]["verified"])

    def test_no_reviews_returns_null_average_and_zero_count(self):
        resp = self.client.get(self.search_url(f"service={self.service.pk}&state=ED"))
        self.assertEqual(resp.status_code, 200)
        results = resp.json()["results"]
        self.assertEqual(len(results), 1)
        self.assertIsNone(results[0]["stats"]["average_rating"])
        self.assertEqual(results[0]["stats"]["total_reviews"], 0)

    def test_empty_result_returns_empty_list(self):
        resp = self.client.get(self.search_url(f"service={self.unrelated_service.pk}&state=ED"))
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["count"], 0)
        self.assertEqual(resp.json()["results"], [])

    def test_search_is_paginated(self):
        # All providers appear regardless of verification status.
        for index in range(3):
            another = ProviderProfile.objects.create(
                profile=Profile.objects.create(
                    user=User.objects.create(email=f"search-page{index}@example.com", first_name="Page", last_name="Prov"),
                    account_type=Profile.PROVIDER,
                ),
            )
            another.services.set([self.service])
            Address.objects.create(
                user=another.profile,
                address_type=Address.SHIPPING,
                default=False,
                country="NG",
                state=self.state,
                lga=self.lga,
                town=self.town,
                street_address=f"16 Demo Street {index}",
                apartment_address="",
            )

        resp = self.client.get(self.search_url(f"service={self.service.pk}&state=ED&page=1&page_size=2"))
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data["count"], 4)
        self.assertEqual(len(data["results"]), 2)
        self.assertIsNotNone(data["next"])
        self.assertIsNone(data["previous"])


class PublicProviderDetailAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.service = Service.objects.create(service_name="Plumbing", description="Pipes and drains", verified=True)
        self.state = State.objects.create(name="Edo", code="ED")
        self.lga = LocalGovernment.objects.create(name="Oredo", code="ED-OR", state=self.state)
        self.town = Town.objects.create(name="Benin City", code="ED-OR-BEN", lga=self.lga)

        self.provider_user = User.objects.create(
            email="detail-prov@example.com", first_name="Detail", last_name="Prov"
        )
        PhoneNumber.objects.create(user=self.provider_user, phone_number="+2348012345678", security_code="123456", is_verified=True)
        self.provider_profile = Profile.objects.create(
            user=self.provider_user, account_type=Profile.PROVIDER, bio="Plumber and electrician."
        )
        self.listing = ProviderProfile.objects.create(
            profile=self.provider_profile, is_available=True, verified=True
        )
        ProviderVerification.objects.create(
            provider=self.listing,
            status=ProviderVerification.Status.VERIFIED,
            outcome="verified",
        )
        self.listing.services.set([self.service])

        Address.objects.create(
            user=self.provider_profile,
            address_type=Address.SHIPPING,
            default=False,
            country="NG",
            state=self.state,
            lga=self.lga,
            town=self.town,
            street_address="12 Demo Street",
            apartment_address="",
        )

        self.reviewer = User.objects.create(
            email="detail-rev@example.com", first_name="Ngozi", last_name="Iwu"
        )
        Review.objects.create(reviewer=self.reviewer, provider=self.listing, rating=5, comment="Great plumber.")

    def test_detail_is_public_and_returns_public_fields(self):
        resp = self.client.get(f"/api/provider-profiles/{self.listing.pk}/")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data["name"], "Detail Prov")
        self.assertEqual(data["services"][0]["service_name"], "Plumbing")
        self.assertEqual(data["location"]["town"]["name"], "Benin City")
        self.assertIn("reviews", data)
        self.assertEqual(len(data["reviews"]), 1)
        self.assertEqual(data["reviews"][0]["rating"], 5)

    def test_detail_exposes_provider_email(self):
        resp = self.client.get(f"/api/provider-profiles/{self.listing.pk}/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["email"], "detail-prov@example.com")

    def test_detail_returns_phone_number_when_provider_has_one(self):
        resp = self.client.get(f"/api/provider-profiles/{self.listing.pk}/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["phone_number"], "+2348012345678")

    def test_detail_returns_null_phone_number_when_provider_has_none(self):
        no_phone_user = User.objects.create(email="detail-nophone@example.com", first_name="No", last_name="Phone")
        no_phone_profile = Profile.objects.create(user=no_phone_user, account_type=Profile.PROVIDER)
        no_phone_listing = ProviderProfile.objects.create(profile=no_phone_profile, is_available=True, verified=True)
        ProviderVerification.objects.create(
            provider=no_phone_listing,
            status=ProviderVerification.Status.VERIFIED,
            outcome="verified",
        )

        resp = self.client.get(f"/api/provider-profiles/{no_phone_listing.pk}/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["email"], "detail-nophone@example.com")
        self.assertIsNone(resp.json()["phone_number"])

    def test_detail_limits_reviews_to_latest_five(self):
        for index in range(6):
            extra_reviewer = User.objects.create(
                email=f"detail-extra{index}@example.com",
                first_name=f"Extra{index}",
                last_name="Rev",
            )
            Review.objects.create(
                reviewer=extra_reviewer,
                provider=self.listing,
                rating=4,
                comment=f"Review {index}",
            )

        resp = self.client.get(f"/api/provider-profiles/{self.listing.pk}/")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(len(data["reviews"]), 5)
        self.assertEqual(data["stats"]["total_reviews"], 7)

    def test_detail_marks_review_as_mine_for_author(self):
        access = RefreshToken.for_user(self.reviewer).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

        resp = self.client.get(f"/api/provider-profiles/{self.listing.pk}/")
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(resp.json()["reviews"][0]["is_mine"])

    def test_detail_does_not_mark_review_as_mine_for_anonymous(self):
        resp = self.client.get(f"/api/provider-profiles/{self.listing.pk}/")
        self.assertEqual(resp.status_code, 200)
        self.assertFalse(resp.json()["reviews"][0]["is_mine"])

    def test_detail_is_public_for_anonymous(self):
        resp = self.client.get(f"/api/provider-profiles/{self.listing.pk}/")
        self.assertEqual(resp.status_code, 200)

    def test_detail_is_public_with_invalid_access_cookie(self):
        self.client.cookies["access"] = "invalid-access-token"
        resp = self.client.get(f"/api/provider-profiles/{self.listing.pk}/")
        self.assertEqual(resp.status_code, 200)

    def test_detail_not_found_for_unknown_id(self):
        resp = self.client.get("/api/provider-profiles/999999/")
        self.assertEqual(resp.status_code, 404)

    def test_detail_unverified_returns_contact_details(self):
        unverified_user = User.objects.create(email="detail-unverified@example.com", first_name="Unverified", last_name="Prov")
        unverified_profile = Profile.objects.create(user=unverified_user, account_type=Profile.PROVIDER)
        unverified_listing = ProviderProfile.objects.create(profile=unverified_profile, is_available=True, verified=False)
        unverified_listing.services.set([self.service])
        Address.objects.create(
            user=unverified_profile,
            address_type=Address.SHIPPING,
            default=False,
            country="NG",
            state=self.state,
            lga=self.lga,
            town=self.town,
            street_address="20 Demo Street",
            apartment_address="",
        )

        resp = self.client.get(f"/api/provider-profiles/{unverified_listing.pk}/")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertFalse(data["verified"])
        self.assertEqual(data["email"], "detail-unverified@example.com")
        self.assertIsNone(data["phone_number"])

    def test_detail_does_not_expose_private_data(self):
        resp = self.client.get(f"/api/provider-profiles/{self.listing.pk}/")
        data = resp.json()
        self.assertIn("email", data)
        self.assertNotIn("street_address", data)


class NearbyProvidersAPITestCase(TestCase):
    """Providers ranked by closeness to the customer's living address."""

    def setUp(self):
        self.client = APIClient()
        self.state = State.objects.create(name="Edo", code="ED")
        self.other_state = State.objects.create(name="Lagos", code="LG")
        self.lga = LocalGovernment.objects.create(name="Oredo", code="ED-OR", state=self.state)
        self.other_lga = LocalGovernment.objects.create(name="Ikeja", code="LG-IK", state=self.other_state)
        self.town = Town.objects.create(name="Benin City", code="ED-OR-BEN", lga=self.lga)
        self.other_town = Town.objects.create(name="Ikeja City", code="LG-IK-CITY", lga=self.other_lga)

        # The customer whose saved address drives the nearby results.
        self.customer = User.objects.create(
            email="nearby-cust@example.com", first_name="Nearby", last_name="Cust"
        )
        self.customer_profile = Profile.objects.create(
            user=self.customer, account_type=Profile.CUSTOMER
        )
        Address.objects.create(
            user=self.customer_profile,
            address_type=Address.SHIPPING,
            default=False,
            country="NG",
            state=self.state,
            lga=self.lga,
            town=self.town,
            street_address="12 Demo Street",
            apartment_address="",
        )

        self.url = "/api/provider-profiles/nearby/"

    def _make_provider(self, email, *, state, lga, town, verified=True, is_available=True, is_sponsored=False):
        user = User.objects.create(email=email, first_name="Nearby", last_name="Prov")
        profile = Profile.objects.create(user=user, account_type=Profile.PROVIDER)
        listing = ProviderProfile.objects.create(
            profile=profile, verified=verified, is_available=is_available, is_sponsored=is_sponsored
        )
        Address.objects.create(
            user=profile,
            address_type=Address.SHIPPING,
            default=False,
            country="NG",
            state=state,
            lga=lga,
            town=town,
            street_address="1 Demo Street",
            apartment_address="",
        )
        return listing

    def test_anonymous_is_rejected(self):
        resp = self.client.get(self.url)
        self.assertIn(resp.status_code, (401, 403))

    def test_customer_without_address_is_rejected(self):
        no_address = User.objects.create(
            email="nearby-noaddr@example.com", first_name="No", last_name="Address"
        )
        Profile.objects.create(user=no_address, account_type=Profile.CUSTOMER)
        self.client.force_authenticate(no_address)
        resp = self.client.get(self.url)
        self.assertEqual(resp.status_code, 400)
        self.assertIn("detail", resp.data)

    def test_customer_without_profile_is_rejected(self):
        no_profile = User.objects.create(
            email="nearby-noprof@example.com", first_name="No", last_name="Profile"
        )
        self.client.force_authenticate(no_profile)
        resp = self.client.get(self.url)
        self.assertEqual(resp.status_code, 400)
        self.assertIn("detail", resp.data)

    def test_only_same_state_providers_returned(self):
        self._make_provider(
            "nearby-other-state@example.com",
            state=self.other_state,
            lga=self.other_lga,
            town=self.other_town,
        )
        self.client.force_authenticate(self.customer)
        resp = self.client.get(self.url)
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["count"], 0)
        self.assertEqual(resp.json()["results"], [])

    def test_same_town_provider_ranks_first(self):
        # Proximity beats sponsorship: an unverified same-town provider outranks
        # a sponsored provider in the same LGA but a different town.
        sponsored = self._make_provider(
            "nearby-sponsor@example.com",
            state=self.state,
            lga=self.lga,
            town=Town.objects.create(name="Uselu", code="ED-OR-USE", lga=self.lga),
            is_sponsored=True,
        )
        local = self._make_provider(
            "nearby-local@example.com",
            state=self.state,
            lga=self.lga,
            town=self.town,
            verified=False,
            is_sponsored=False,
        )
        self.client.force_authenticate(self.customer)
        resp = self.client.get(self.url)
        self.assertEqual(resp.status_code, 200)
        results = resp.json()["results"]
        self.assertEqual(len(results), 2)
        self.assertEqual(results[0]["id"], local.pk)
        self.assertFalse(results[0]["verified"])
        self.assertEqual(results[1]["id"], sponsored.pk)
        self.assertTrue(results[1]["is_sponsored"])

    def test_own_provider_listing_excluded(self):
        # A provider searching nearby does not see their own listing.
        provider = User.objects.create(
            email="nearby-provider@example.com", first_name="Nearby", last_name="Prov"
        )
        provider_profile = Profile.objects.create(
            user=provider, account_type=Profile.PROVIDER
        )
        own_listing = ProviderProfile.objects.create(
            profile=provider_profile, verified=True, is_available=True
        )
        Address.objects.create(
            user=provider_profile,
            address_type=Address.SHIPPING,
            default=False,
            country="NG",
            state=self.state,
            lga=self.lga,
            town=self.town,
            street_address="1 Demo Street",
            apartment_address="",
        )
        self.client.force_authenticate(provider)
        resp = self.client.get(self.url)
        self.assertEqual(resp.status_code, 200)
        ids = [result["id"] for result in resp.json()["results"]]
        self.assertNotIn(own_listing.pk, ids)

    def test_contact_details_not_exposed(self):
        self._make_provider(
            "nearby-contact@example.com",
            state=self.state,
            lga=self.lga,
            town=self.town,
        )
        self.client.force_authenticate(self.customer)
        resp = self.client.get(self.url)
        self.assertEqual(resp.status_code, 200)
        results = resp.json()["results"]
        self.assertEqual(len(results), 1)
        self.assertNotIn("email", results[0])
        self.assertNotIn("phone_number", results[0])

    def test_empty_result_returns_empty_list(self):
        self.client.force_authenticate(self.customer)
        resp = self.client.get(self.url)
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["count"], 0)
        self.assertEqual(resp.json()["results"], [])

    def test_results_are_paginated(self):
        for index in range(13):
            self._make_provider(
                f"nearby-page{index}@example.com",
                state=self.state,
                lga=self.lga,
                town=self.town,
            )
        self.client.force_authenticate(self.customer)
        resp = self.client.get(self.url + "?page=1&page_size=12")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data["count"], 13)
        self.assertEqual(len(data["results"]), 12)
        self.assertIsNotNone(data["next"])
        self.assertIsNone(data["previous"])

