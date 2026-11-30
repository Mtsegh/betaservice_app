from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsUserAccountOwner(BasePermission):
    """
    Check if authenticated user is owner of the profile
    """

    def has_object_permission(self, request, view, obj):
        return obj.user == request.user or request.user.is_staff


class IsOrderCustomerOrProviderOwner(BasePermission):
    """
    Check if authenticated user is involved in order or not
    """

    def has_object_permission(self, request, view, obj):
        return obj.customer == request.user or obj.provider == request.user or request.user.is_staff


class IsOwnerOrReadOnly(BasePermission):
    """
    If authenticated user not user Owner allow read only
    """

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        return obj.user == request.user or request.user.is_staff


class IsReviewOwnerOrReadOnly(BasePermission):
    """
    If authenticated user is not the review owner allow read only
    """

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        return obj.reviewer == request.user or request.user.is_staff


class IsUserAddressOwner(BasePermission):
    """
    Check if authenticated user is owner of the address
    """

    def has_permission(self, request, view):
        return request.user.is_authenticated is True

    def has_object_permission(self, request, view, obj):
        return obj.user == request.user or request.user.is_staff

class IsUserAdminOrStaff(BasePermission):
    """Allow only authenticated staff.

    This guards staff-only collections such as the unfiltered service list.
    Public read-only access belongs on the separate public list endpoint, not
    here, so every method requires staff membership.
    """

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_staff)