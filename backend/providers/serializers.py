from rest_framework import serializers

from accounts.models import PhoneNumber
from profiles.models import Address, LocalGovernment, State, Town
from reviews.models import Review
from services.models import Service

from .models import ProviderProfile


class ProviderProfileSerializer(serializers.ModelSerializer):
    """
    Serializer class to serialize the user ProviderProfile model
    """

    stats = serializers.ReadOnlyField()

    class Meta:
        model = ProviderProfile
        fields = (
            "id",
            "services",
            "verified",
            "is_available",
            "is_sponsored",
            "last_seen",
            "stats",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("verified", "is_sponsored", "last_seen", "created_at", "updated_at")


class PublicServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ("id", "service_name")


class ProviderSearchQuerySerializer(serializers.Serializer):
    """Validates provider search query params.

    `service` must be an existing verified service; `state` is required and
    narrows results by the provider's living address. `lga` and `town` are
    optional and narrow progressively further.
    """

    service = serializers.PrimaryKeyRelatedField(
        queryset=Service.objects.filter(verified=True),
        required=True,
    )
    state = serializers.SlugRelatedField(
        queryset=State.objects.all(),
        slug_field="code",
        required=True,
    )
    lga = serializers.SlugRelatedField(
        queryset=LocalGovernment.objects.all(),
        slug_field="code",
        required=False,
        allow_null=True,
    )
    town = serializers.SlugRelatedField(
        queryset=Town.objects.all(),
        slug_field="code",
        required=False,
        allow_null=True,
    )

    def validate(self, attrs):
        state = attrs.get("state")
        lga = attrs.get("lga")
        town = attrs.get("town")

        if lga and lga.state_id != state.pk:
            raise serializers.ValidationError({"lga": "This local government does not belong to the selected state."})
        if town and lga and town.lga_id != lga.pk:
            raise serializers.ValidationError({"town": "This town does not belong to the selected local government."})
        if town and not lga and town.lga.state_id != state.pk:
            raise serializers.ValidationError({"town": "This town does not belong to the selected state."})

        return attrs


class PublicProviderSerializer(serializers.ModelSerializer):
    """Public provider card shape returned by the search and detail endpoints."""

    name = serializers.CharField(source="profile.user.get_full_name", read_only=True)
    bio = serializers.CharField(source="profile.bio", read_only=True)
    profile_photo = serializers.ImageField(source="profile.profile_photo", read_only=True)
    services = PublicServiceSerializer(many=True, read_only=True)
    location = serializers.SerializerMethodField()
    stats = serializers.SerializerMethodField()

    class Meta:
        model = ProviderProfile
        fields = (
            "id",
            "name",
            "profile_photo",
            "bio",
            "services",
            "location",
            "verified",
            "is_available",
            "is_sponsored",
            "stats",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("verified", "is_available", "is_sponsored", "created_at", "updated_at")

    def get_location(self, obj):
        address = obj.profile.addresses.filter(address_type=Address.SHIPPING).first()
        if address is None:
            return None
        return {
            "state": {"code": address.state.code, "name": address.state.name},
            "lga": {"code": address.lga.code, "name": address.lga.name},
            "town": {"code": address.town.code, "name": address.town.name},
        }

    def get_stats(self, obj):
        return {
            "average_rating": getattr(obj, "avg_rating", None),
            "total_reviews": getattr(obj, "total_reviews", 0) or 0,
        }


class PublicReviewSerializer(serializers.ModelSerializer):
    reviewer_name = serializers.SerializerMethodField()
    is_mine = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = ("id", "rating", "comment", "reviewer_name", "is_mine", "created_at")
        read_only_fields = ("id", "rating", "comment", "created_at")

    def get_reviewer_name(self, obj):
        first_name = (obj.reviewer.first_name or "").strip()
        last_initial = (obj.reviewer.last_name or "").strip()[:1].upper()
        reviewer_name = f"{first_name} {last_initial}".strip()
        return reviewer_name or "Anonymous"

    def get_is_mine(self, obj):
        request = self.context.get("request")
        user = getattr(request, "user", None)
        return bool(user is not None and user.is_authenticated and user.pk == obj.reviewer_id)


class PublicProviderDetailSerializer(PublicProviderSerializer):
    reviews = serializers.SerializerMethodField()
    email = serializers.SerializerMethodField()
    phone_number = serializers.SerializerMethodField()

    class Meta:
        model = ProviderProfile
        fields = (
            "id",
            "name",
            "profile_photo",
            "bio",
            "services",
            "location",
            "email",
            "phone_number",
            "verified",
            "is_available",
            "is_sponsored",
            "stats",
            "reviews",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("verified", "is_available", "is_sponsored", "created_at", "updated_at")

    def get_email(self, obj):
        return obj.profile.user.email

    def get_phone_number(self, obj):
        try:
            return str(obj.profile.user.phone.phone_number)
        except PhoneNumber.DoesNotExist:
            return None

    def get_reviews(self, obj):
        reviews = obj.reviews.all()[:5]
        return PublicReviewSerializer(reviews, many=True, context=self.context).data
