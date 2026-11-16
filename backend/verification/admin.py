from django.contrib import admin

from .models import (
    ProviderVerification,
    VerificationAttempt,
    VerificationAuditLog,
    WebhookEvent,
)


class VerificationAttemptInline(admin.TabularInline):
    model = VerificationAttempt
    extra = 0
    readonly_fields = (
        "customer_ref",
        "ninja_session_id",
        "status",
        "outcome",
        "score",
        "face_score",
        "completed_at",
        "created_at",
    )
    can_delete = False


class VerificationAuditLogInline(admin.TabularInline):
    model = VerificationAuditLog
    extra = 0
    readonly_fields = (
        "from_status",
        "to_status",
        "source",
        "actor",
        "reason",
        "event_id",
        "created_at",
    )
    can_delete = False


@admin.register(ProviderVerification)
class ProviderVerificationAdmin(admin.ModelAdmin):
    list_display = (
        "provider_email",
        "provider_name",
        "status",
        "outcome",
        "attempts",
        "score",
        "face_score",
        "verified_at",
        "manual_decision_at",
        "updated_at",
    )
    list_filter = ("status", "outcome", "created_at", "updated_at")
    search_fields = (
        "provider__profile__user__email",
        "provider__profile__user__first_name",
        "provider__profile__user__last_name",
        "ninja_session_id",
    )
    readonly_fields = (
        "id",
        "status",
        "outcome",
        "score",
        "face_score",
        "attempts",
        "verified_at",
        "created_at",
        "updated_at",
    )
    inlines = [VerificationAttemptInline, VerificationAuditLogInline]
    actions = ["approve_selected", "reject_selected"]

    def provider_email(self, obj):
        return obj.provider.profile.user.email

    provider_email.short_description = "Email"

    def provider_name(self, obj):
        return obj.provider.profile.user.get_full_name()

    provider_name.short_description = "Name"

    @admin.action(description="Approve selected verifications")
    def approve_selected(self, request, queryset):
        from .services import manual_decision

        count = 0
        for verification in queryset:
            if verification.status in (
                verification.Status.VERIFIED,
                verification.Status.NEEDS_REVIEW,
                verification.Status.REJECTED,
            ):
                continue
            manual_decision(
                verification,
                verification.Status.VERIFIED,
                request.user,
                reason="Approved via admin",
            )
            count += 1
        self.message_user(request, f"Approved {count} verification(s).")

    @admin.action(description="Reject selected verifications")
    def reject_selected(self, request, queryset):
        from .services import manual_decision

        count = 0
        for verification in queryset:
            manual_decision(
                verification,
                verification.Status.REJECTED,
                request.user,
                reason="Rejected via admin",
            )
            count += 1
        self.message_user(request, f"Rejected {count} verification(s).")


@admin.register(WebhookEvent)
class WebhookEventAdmin(admin.ModelAdmin):
    list_display = ("event_id", "event_type", "received_at")
    list_filter = ("event_type", "received_at")
    search_fields = ("event_id",)
    readonly_fields = ("event_id", "event_type", "received_at")
    can_delete = False
