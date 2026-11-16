from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken
from profiles.models import Profile
from providers.models import ProviderProfile
from reviews.models import Review

User = get_user_model()


class ReviewsAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        # reviewer
        self.user = User.objects.create(email="rev@example.com", first_name="Rev", last_name="One")
        self.user.set_password("revpass")
        self.user.save()
        self.profile = Profile.objects.create(user=self.user)

        # provider user
        self.provider_user = User.objects.create(email="prov@example.com", first_name="Prov", last_name="Two")
        self.provider_user.set_password("provpass")
        self.provider_user.save()
        self.provider_profile_obj = Profile.objects.create(user=self.provider_user)
        self.provider, _ = ProviderProfile.objects.get_or_create(profile=self.provider_profile_obj)

        # other user
        self.other = User.objects.create(email="other@example.com", first_name="Other", last_name="Three")
        self.other.set_password("otherpass")
        self.other.save()
        self.other_profile = Profile.objects.create(user=self.other)

    def auth(self, user):
        access = RefreshToken.for_user(user).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

    def test_create_review_success(self):
        self.auth(self.user)
        payload = {"provider": self.provider.pk, "rating": 4, "comment": "Great"}
        resp = self.client.post("/api/reviews/", payload, format="json")
        self.assertIn(resp.status_code, (201, 200))
        self.assertTrue(Review.objects.filter(reviewer=self.user, provider=self.provider).exists())

    def test_create_review_updates_existing(self):
        # create initial review
        Review.objects.create(reviewer=self.user, provider=self.provider, rating=3, comment="ok")
        self.auth(self.user)
        payload = {"provider": self.provider.pk, "rating": 5, "comment": "actually great"}
        resp = self.client.post("/api/reviews/", payload, format="json")
        self.assertIn(resp.status_code, (200, 201))
        review = Review.objects.get(reviewer=self.user, provider=self.provider)
        self.assertEqual(review.rating, 5)
        self.assertEqual(review.comment, "actually great")

    def test_create_review_invalid_rating(self):
        self.auth(self.user)
        payload = {"provider": self.provider.pk, "rating": 9, "comment": "bad rating"}
        resp = self.client.post("/api/reviews/", payload, format="json")
        self.assertEqual(resp.status_code, 400)

    def test_delete_review_owner_allowed_other_forbidden(self):
        review = Review.objects.create(reviewer=self.user, provider=self.provider, rating=4)
        # other user cannot delete
        self.auth(self.other)
        resp = self.client.delete(f"/api/reviews/{review.pk}/")
        self.assertEqual(resp.status_code, 403)

        # owner can delete
        self.auth(self.user)
        resp2 = self.client.delete(f"/api/reviews/{review.pk}/")
        self.assertIn(resp2.status_code, (204, 200))
        self.assertFalse(Review.objects.filter(pk=review.pk).exists())

    def test_partial_update_by_non_owner_forbidden(self):
        review = Review.objects.create(reviewer=self.user, provider=self.provider, rating=2)
        self.auth(self.other)
        resp = self.client.patch(f"/api/reviews/{review.pk}/", {"rating": 5}, format="json")
        self.assertEqual(resp.status_code, 403)


class ReviewEdgeTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create(email="edge-rev@example.com", first_name="Edge", last_name="Rev")
        self.user_profile = Profile.objects.create(user=self.user)

        self.provider_user = User.objects.create(email="edge-prov@example.com", first_name="Edge", last_name="Prov")
        self.provider_profile_obj = Profile.objects.create(user=self.provider_user)
        self.provider = ProviderProfile.objects.create(profile=self.provider_profile_obj)

        self.other = User.objects.create(email="edge-other@example.com", first_name="Edge", last_name="Other")
        self.other_profile = Profile.objects.create(user=self.other)

    def auth(self, user):
        access = RefreshToken.for_user(user).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

    def test_list_requires_authentication(self):
        resp = self.client.get("/api/reviews/")
        self.assertEqual(resp.status_code, 401)

    def test_list_is_paginated(self):
        Review.objects.create(reviewer=self.user, provider=self.provider, rating=4)
        self.auth(self.other)
        resp = self.client.get("/api/reviews/")
        self.assertEqual(resp.status_code, 200)
        self.assertIn("results", resp.data)
        self.assertEqual(resp.data["count"], 1)

    def test_retrieve_review(self):
        review = Review.objects.create(reviewer=self.user, provider=self.provider, rating=3)
        self.auth(self.user)
        resp = self.client.get(f"/api/reviews/{review.pk}/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data["rating"], 3)

    def test_owner_can_patch_review(self):
        review = Review.objects.create(reviewer=self.user, provider=self.provider, rating=2)
        self.auth(self.user)
        resp = self.client.patch(f"/api/reviews/{review.pk}/", {"rating": 5}, format="json")
        self.assertEqual(resp.status_code, 200)
        review.refresh_from_db()
        self.assertEqual(review.rating, 5)

    def test_reviewer_cannot_be_spoofed(self):
        self.auth(self.other)
        resp = self.client.post(
            "/api/reviews/",
            {"provider": self.provider.pk, "rating": 4, "comment": "nice", "reviewer": self.user.pk},
            format="json",
        )
        self.assertIn(resp.status_code, (200, 201))
        review = Review.objects.get(provider=self.provider)
        self.assertEqual(review.reviewer, self.other)

    def test_provider_cannot_review_own_listing(self):
        self.auth(self.provider_user)
        resp = self.client.post(
            "/api/reviews/", {"provider": self.provider.pk, "rating": 5}, format="json"
        )
        self.assertEqual(resp.status_code, 400)
        self.assertFalse(
            Review.objects.filter(reviewer=self.provider_user, provider=self.provider).exists()
        )

    def test_zero_rating_is_rejected(self):
        self.auth(self.user)
        resp = self.client.post(
            "/api/reviews/", {"provider": self.provider.pk, "rating": 0}, format="json"
        )
        self.assertEqual(resp.status_code, 400)

    def test_rating_above_five_is_rejected(self):
        self.auth(self.user)
        resp = self.client.post(
            "/api/reviews/", {"provider": self.provider.pk, "rating": 6}, format="json"
        )
        self.assertEqual(resp.status_code, 400)

    def test_comment_over_500_characters_is_rejected(self):
        self.auth(self.user)
        resp = self.client.post(
            "/api/reviews/",
            {"provider": self.provider.pk, "rating": 4, "comment": "x" * 501},
            format="json",
        )
        self.assertEqual(resp.status_code, 400)

    def test_comment_is_trimmed(self):
        self.auth(self.user)
        resp = self.client.post(
            "/api/reviews/",
            {"provider": self.provider.pk, "rating": 4, "comment": "  Great  "},
            format="json",
        )
        self.assertIn(resp.status_code, (200, 201))
        review = Review.objects.get(reviewer=self.user, provider=self.provider)
        self.assertEqual(review.comment, "Great")

    def test_invalid_provider_is_rejected(self):
        self.auth(self.user)
        resp = self.client.post(
            "/api/reviews/", {"provider": 999999, "rating": 4}, format="json"
        )
        self.assertEqual(resp.status_code, 400)

    def test_comment_is_optional(self):
        self.auth(self.user)
        resp = self.client.post(
            "/api/reviews/", {"provider": self.provider.pk, "rating": 4}, format="json"
        )
        self.assertIn(resp.status_code, (200, 201))
        review = Review.objects.get(reviewer=self.user, provider=self.provider)
        self.assertEqual(review.comment, "")

    def test_unauthenticated_create_and_delete_are_rejected(self):
        review = Review.objects.create(reviewer=self.user, provider=self.provider, rating=4)
        create = self.client.post(
            "/api/reviews/", {"provider": self.provider.pk, "rating": 5}, format="json"
        )
        self.assertEqual(create.status_code, 401)
        delete = self.client.delete(f"/api/reviews/{review.pk}/")
        self.assertEqual(delete.status_code, 401)
