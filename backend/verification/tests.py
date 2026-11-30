from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from profiles.models import Profile
from providers.models import ProviderProfile
from verification.client import NinjaError, NinjaUpstreamError
from verification.models import (
    ProviderVerification,
    VerificationAttempt,
    VerificationAuditLog,
    WebhookEvent,
)
from verification.services import (
    MAX_ATTEMPTS,
    manual_decision,
    record_webhook_outcome,
)

User = get_user_model()


def make_user(email="test@example.com", first_name="Test", last_name="User"):
    user = User.objects.create(email=email, first_name=first_name, last_name=last_name)
    user.set_password("pass1234")
    user.save()
    return user


def make_provider(user):
    profile = Profile.objects.create(user=user, account_type=Profile.PROVIDER)
    return ProviderProfile.objects.create(profile=profile, is_available=True)


def auth_client(user):
    client = APIClient()
    access = RefreshToken.for_user(user).access_token
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
    return client


@override_settings(VERIFICATION_ENABLED=True)
class VerificationStatusAPITest(TestCase):
    def setUp(self):
        self.user = make_user()
        self.provider = make_provider(self.user)
        self.client = auth_client(self.user)

    def test_status_requires_authentication(self):
        client = APIClient()
        resp = client.get("/api/providers/me/verification/")
        self.assertIn(resp.status_code, (401, 403))

    def test_status_not_started_when_no_verification(self):
        resp = self.client.get("/api/providers/me/verification/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data["status"], "not_started")
        self.assertEqual(resp.data["attempts"], 0)
        self.assertEqual(resp.data["max_attempts"], 3)

    def test_status_returns_verification_fields(self):
        ProviderVerification.objects.create(
            provider=self.provider,
            status=ProviderVerification.Status.VERIFIED,
            outcome="verified",
            score=0.95,
            face_score=96.0,
            attempts=1,
        )
        resp = self.client.get("/api/providers/me/verification/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data["status"], "verified")
        self.assertEqual(resp.data["outcome"], "verified")
        self.assertEqual(resp.data["attempts"], 1)
        self.assertEqual(resp.data["max_attempts"], 3)
        # Scores are not exposed to the provider
        self.assertNotIn("score", resp.data)
        self.assertNotIn("face_score", resp.data)

    def test_status_requires_provider_profile(self):
        user = make_user(email="noprov@example.com", first_name="No", last_name="Prov")
        client = auth_client(user)
        resp = client.get("/api/providers/me/verification/")
        self.assertEqual(resp.status_code, 400)


@override_settings(VERIFICATION_ENABLED=True)
class StartVerificationAPITest(TestCase):
    def setUp(self):
        self.user = make_user()
        self.provider = make_provider(self.user)
        self.client = auth_client(self.user)

    @patch("verification.views.create_kyc_link")
    def test_start_creates_link_and_attempt(self, mock_create):
        mock_create.return_value = ("vs_123", "https://ninja.ng/kyc/?t=abc")
        resp = self.client.post("/api/providers/me/verification/start/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data["url"], "https://ninja.ng/kyc/?t=abc")
        # Ninja was called without NIN/DOB/email
        _, kwargs = mock_create.call_args
        self.assertNotIn("nin", str(kwargs).lower())
        verification = ProviderVerification.objects.get(provider=self.provider)
        self.assertEqual(verification.status, "pending")
        self.assertEqual(verification.attempts, 1)
        self.assertEqual(verification.verification_attempts.count(), 1)

    @patch("verification.views.create_kyc_link")
    def test_start_when_already_verified(self, mock_create):
        ProviderVerification.objects.create(
            provider=self.provider,
            status=ProviderVerification.Status.VERIFIED,
            outcome="verified",
        )
        resp = self.client.post("/api/providers/me/verification/start/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data["status"], "verified")
        mock_create.assert_not_called()

    @patch("verification.views.create_kyc_link")
    def test_start_when_needs_review(self, mock_create):
        ProviderVerification.objects.create(
            provider=self.provider,
            status=ProviderVerification.Status.NEEDS_REVIEW,
            outcome="review",
        )
        resp = self.client.post("/api/providers/me/verification/start/")
        self.assertEqual(resp.status_code, 409)
        mock_create.assert_not_called()

    @patch("verification.views.create_kyc_link")
    def test_start_attempt_cap(self, mock_create):
        ProviderVerification.objects.create(
            provider=self.provider,
            status=ProviderVerification.Status.REJECTED,
            outcome="mismatch",
            attempts=MAX_ATTEMPTS,
        )
        resp = self.client.post("/api/providers/me/verification/start/")
        self.assertEqual(resp.status_code, 429)
        mock_create.assert_not_called()

    @patch("verification.views.create_kyc_link")
    def test_start_ninja_failure_returns_503(self, mock_create):
        mock_create.side_effect = NinjaUpstreamError("down")
        resp = self.client.post("/api/providers/me/verification/start/")
        self.assertEqual(resp.status_code, 503)
        # State must not have changed
        verification = ProviderVerification.objects.get(provider=self.provider)
        self.assertEqual(verification.status, "not_started")

    @patch("verification.views.create_kyc_link")
    def test_start_ninja_not_configured(self, mock_create):
        mock_create.side_effect = NinjaError("not configured")
        resp = self.client.post("/api/providers/me/verification/start/")
        self.assertEqual(resp.status_code, 503)

    def test_start_requires_names(self):
        user = make_user(email="noname@example.com", first_name="", last_name="")
        client = auth_client(user)
        resp = client.post("/api/providers/me/verification/start/")
        self.assertEqual(resp.status_code, 400)

    def test_start_requires_provider_profile(self):
        user = make_user(email="noprov2@example.com", first_name="No", last_name="Prov")
        client = auth_client(user)
        resp = client.post("/api/providers/me/verification/start/")
        self.assertEqual(resp.status_code, 400)


@override_settings(VERIFICATION_ENABLED=True)
class WebhookTest(TestCase):
    def setUp(self):
        self.user = make_user()
        self.provider = make_provider(self.user)
        self.verification = ProviderVerification.objects.create(
            provider=self.provider,
            status=ProviderVerification.Status.PENDING,
            attempts=0,
        )
        self.attempt = VerificationAttempt.objects.create(
            verification=self.verification,
            customer_ref="ref-123",
            ninja_session_id="vs_123",
            status=VerificationAttempt.AttemptStatus.PENDING,
        )

    def _signed_post(self, payload, secret="test-secret"):
        import json as _json
        raw = _json.dumps(payload).encode()
        sig = "hmac-sha256=" + __import__("hmac").new(
            secret.encode(), raw, __import__("hashlib").sha256
        ).hexdigest()
        return self.client.post(
            "/api/webhooks/ninja/",
            data=raw,
            content_type="application/json",
            HTTP_X_NINJA_SIGNATURE=sig,
        )

    def test_webhook_verified_outcome(self):
        with override_settings(
            NINJA_WEBHOOK_SECRET="test-secret",
            NINJA_KYC_FLOW_ID="vf_flow",
            NINJA_SANDBOX=False,
        ):
            resp = self._signed_post({
                "event": "verification.completed",
                "event_id": "evt_1",
                "data": {
                    "verification_id": "vs_123",
                    "flow_id": "vf_flow",
                    "customer_ref": "ref-123",
                    "status": "completed",
                    "outcome": "verified",
                    "score": 0.95,
                    "face_score": 96.0,
                    "sandbox": False,
                },
            })
        self.assertEqual(resp.status_code, 200)
        self.verification.refresh_from_db()
        self.assertEqual(self.verification.status, "verified")
        self.assertEqual(self.verification.outcome, "verified")
        self.provider.refresh_from_db()
        self.assertTrue(self.provider.verified)
        self.assertTrue(WebhookEvent.objects.filter(event_id="evt_1").exists())

    def test_webhook_review_outcome_goes_to_needs_review(self):
        with override_settings(
            NINJA_WEBHOOK_SECRET="test-secret",
            NINJA_KYC_FLOW_ID="vf_flow",
            NINJA_SANDBOX=False,
        ):
            resp = self._signed_post({
                "event": "verification.completed",
                "event_id": "evt_2",
                "data": {
                    "verification_id": "vs_123",
                    "flow_id": "vf_flow",
                    "customer_ref": "ref-123",
                    "status": "completed",
                    "outcome": "review",
                    "score": 0.75,
                    "sandbox": False,
                },
            })
        self.assertEqual(resp.status_code, 200)
        self.verification.refresh_from_db()
        self.assertEqual(self.verification.status, "needs_review")
        self.assertFalse(self.provider.verified)

    def test_webhook_unknown_outcome_goes_to_needs_review(self):
        with override_settings(
            NINJA_WEBHOOK_SECRET="test-secret",
            NINJA_KYC_FLOW_ID="vf_flow",
            NINJA_SANDBOX=False,
        ):
            resp = self._signed_post({
                "event": "verification.completed",
                "event_id": "evt_3",
                "data": {
                    "verification_id": "vs_123",
                    "flow_id": "vf_flow",
                    "customer_ref": "ref-123",
                    "status": "completed",
                    "outcome": "mismatch",
                    "sandbox": False,
                },
            })
        self.assertEqual(resp.status_code, 200)
        self.verification.refresh_from_db()
        # Fail safe: unknown outcome -> needs_review, never rejected
        self.assertEqual(self.verification.status, "needs_review")

    def test_webhook_invalid_signature(self):
        with override_settings(NINJA_WEBHOOK_SECRET="test-secret"):
            resp = self.client.post(
                "/api/webhooks/ninja/",
                data=b'{"event":"verification.completed"}',
                content_type="application/json",
                HTTP_X_NINJA_SIGNATURE="hmac-sha256=bad",
            )
        self.assertEqual(resp.status_code, 401)

    def test_webhook_rejected_when_secret_is_blank(self):
        # A blank secret would make an empty-key HMAC signature valid.
        with override_settings(NINJA_WEBHOOK_SECRET=""):
            resp = self._signed_post({
                "event": "verification.completed",
                "event_id": "evt_blank",
                "data": {
                    "verification_id": "vs_123",
                    "flow_id": "vf_flow",
                    "customer_ref": "ref-123",
                    "status": "completed",
                    "outcome": "verified",
                    "sandbox": False,
                },
            }, secret="")
        self.assertEqual(resp.status_code, 404)
        self.verification.refresh_from_db()
        self.assertEqual(self.verification.status, "pending")

    def test_webhook_wrong_environment_ignored(self):
        with override_settings(
            NINJA_WEBHOOK_SECRET="test-secret",
            NINJA_KYC_FLOW_ID="vf_flow",
            NINJA_SANDBOX=False,
        ):
            resp = self._signed_post({
                "event": "verification.completed",
                "event_id": "evt_4",
                "data": {
                    "verification_id": "vs_123",
                    "flow_id": "vf_flow",
                    "customer_ref": "ref-123",
                    "status": "completed",
                    "outcome": "verified",
                    "sandbox": True,  # wrong environment
                },
            }, secret="test-secret")
        self.assertEqual(resp.status_code, 200)
        self.verification.refresh_from_db()
        self.assertEqual(self.verification.status, "pending")

    def test_webhook_wrong_flow_ignored(self):
        with override_settings(
            NINJA_WEBHOOK_SECRET="test-secret",
            NINJA_KYC_FLOW_ID="vf_flow",
            NINJA_SANDBOX=False,
        ):
            resp = self._signed_post({
                "event": "verification.completed",
                "event_id": "evt_5",
                "data": {
                    "verification_id": "vs_123",
                    "flow_id": "vf_other",
                    "customer_ref": "ref-123",
                    "status": "completed",
                    "outcome": "verified",
                    "sandbox": False,
                },
            }, secret="test-secret")
        self.assertEqual(resp.status_code, 200)
        self.verification.refresh_from_db()
        self.assertEqual(self.verification.status, "pending")

    def test_webhook_duplicate_event_id(self):
        with override_settings(
            NINJA_WEBHOOK_SECRET="test-secret",
            NINJA_KYC_FLOW_ID="vf_flow",
            NINJA_SANDBOX=False,
        ):
            # First delivery
            self._signed_post({
                "event": "verification.completed",
                "event_id": "evt_dup",
                "data": {
                    "verification_id": "vs_123",
                    "flow_id": "vf_flow",
                    "customer_ref": "ref-123",
                    "status": "completed",
                    "outcome": "verified",
                    "sandbox": False,
                },
            }, secret="test-secret")
            # Duplicate delivery
            resp = self._signed_post({
                "event": "verification.completed",
                "event_id": "evt_dup",
                "data": {
                    "verification_id": "vs_123",
                    "flow_id": "vf_flow",
                    "customer_ref": "ref-123",
                    "status": "completed",
                    "outcome": "verified",
                    "sandbox": False,
                },
            }, secret="test-secret")
        self.assertEqual(resp.status_code, 200)
        self.verification.refresh_from_db()
        self.assertEqual(self.verification.status, "verified")
        self.assertEqual(WebhookEvent.objects.filter(event_id="evt_dup").count(), 1)

    def test_webhook_unknown_customer_ref(self):
        with override_settings(
            NINJA_WEBHOOK_SECRET="test-secret",
            NINJA_KYC_FLOW_ID="vf_flow",
            NINJA_SANDBOX=False,
        ):
            resp = self._signed_post({
                "event": "verification.completed",
                "event_id": "evt_6",
                "data": {
                    "verification_id": "vs_999",
                    "flow_id": "vf_flow",
                    "customer_ref": "unknown-ref",
                    "status": "completed",
                    "outcome": "verified",
                    "sandbox": False,
                },
            }, secret="test-secret")
        self.assertEqual(resp.status_code, 200)


class ServicesTest(TestCase):
    def setUp(self):
        self.user = make_user()
        self.provider = make_provider(self.user)
        self.verification = ProviderVerification.objects.create(
            provider=self.provider,
            status=ProviderVerification.Status.NOT_STARTED,
        )

    def test_manual_approve(self):
        manual_decision(
            self.verification,
            ProviderVerification.Status.VERIFIED,
            self.user,
            reason="Approved",
        )
        self.verification.refresh_from_db()
        self.provider.refresh_from_db()
        self.assertEqual(self.verification.status, "verified")
        self.assertTrue(self.provider.verified)
        self.assertTrue(
            VerificationAuditLog.objects.filter(
                verification=self.verification, to_status="verified"
            ).exists()
        )

    def test_manual_reject(self):
        manual_decision(
            self.verification,
            ProviderVerification.Status.REJECTED,
            self.user,
            reason="Rejected",
        )
        self.verification.refresh_from_db()
        self.provider.refresh_from_db()
        self.assertEqual(self.verification.status, "rejected")
        self.assertFalse(self.provider.verified)

    def test_webhook_ignored_after_manual_decision(self):
        manual_decision(
            self.verification,
            ProviderVerification.Status.VERIFIED,
            self.user,
        )
        attempt = VerificationAttempt.objects.create(
            verification=self.verification,
            customer_ref="ref-late",
            ninja_session_id="vs_late",
            status=VerificationAttempt.AttemptStatus.PENDING,
        )
        record_webhook_outcome(
            self.verification, attempt, "verified", score=0.99, face_score=99.0
        )
        self.verification.refresh_from_db()
        self.assertEqual(self.verification.status, "verified")
        self.assertEqual(self.verification.outcome, "")

    def test_late_webhook_cannot_overwrite_manual_rejection(self):
        # Simulate a webhook that loaded the row before the human decision.
        stale = ProviderVerification.objects.get(pk=self.verification.pk)
        manual_decision(
            self.verification,
            ProviderVerification.Status.REJECTED,
            self.user,
            reason="Rejected",
        )
        attempt = VerificationAttempt.objects.create(
            verification=self.verification,
            customer_ref="ref-late-reject",
            ninja_session_id="vs_late_reject",
            status=VerificationAttempt.AttemptStatus.PENDING,
        )
        record_webhook_outcome(
            stale, attempt, "verified", score=0.99, face_score=99.0
        )
        stale.refresh_from_db()
        self.assertEqual(stale.status, "rejected")
        self.assertEqual(stale.outcome, "")
        self.assertIsNotNone(stale.manual_decision_at)

    def test_webhook_does_not_count_a_second_attempt(self):
        self.verification.attempts = 1
        self.verification.status = ProviderVerification.Status.PENDING
        self.verification.save(update_fields=["attempts", "status"])
        attempt = VerificationAttempt.objects.create(
            verification=self.verification,
            customer_ref="ref-count",
            ninja_session_id="vs_count",
            status=VerificationAttempt.AttemptStatus.PENDING,
        )
        record_webhook_outcome(self.verification, attempt, "verified")
        self.verification.refresh_from_db()
        self.assertEqual(self.verification.attempts, 1)


@override_settings(VERIFICATION_ENABLED=False)
class VerificationDisabledAPITest(TestCase):
    def setUp(self):
        self.user = make_user()
        self.provider = make_provider(self.user)
        self.client = auth_client(self.user)

    def test_status_reports_enabled_false(self):
        resp = self.client.get("/api/providers/me/verification/")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data["enabled"], False)
        self.assertEqual(resp.data["status"], "not_started")

    def test_start_returns_503_coming_soon(self):
        resp = self.client.post("/api/providers/me/verification/start/")
        self.assertEqual(resp.status_code, 503)
        self.assertIn("coming soon", resp.data["detail"].lower())
