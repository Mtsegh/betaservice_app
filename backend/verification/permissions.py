from rest_framework.permissions import BasePermission


class IsVerifiedProvider(BasePermission):
    """Grants access only to identity-verified providers.

    The badge means "identity verified", not "good at the job".
    """

    message = "Only identity-verified providers can do this."

    def has_permission(self, request, view):
        user = getattr(request, "user", None)
        if not user or not user.is_authenticated:
            return False
        profile = getattr(user, "profile", None)
        provider = getattr(profile, "provider_profile", None) if profile else None
        return bool(provider and provider.verified)

    def has_object_permission(self, request, view, obj):
        return self.has_permission(request, view)
