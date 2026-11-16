from .models import Review
from rest_framework import serializers


class ReviewSerializer(serializers.ModelSerializer):
    """
    Serializer class to serialize the user Review model
    """

    reviewer_name = serializers.CharField(source="reviewer.get_full_name", read_only=True)
    provider_name = serializers.CharField(source="provider.profile.user.get_full_name", read_only=True)
    rating = serializers.IntegerField(min_value=1, max_value=5)

    class Meta:
        model = Review
        fields = "__all__"
        read_only_fields = ["reviewer"]

    def validate_comment(self, value):
        return value.strip()

    def validate(self, attrs):
        request = self.context.get("request")
        user = getattr(request, "user", None)
        provider = attrs.get("provider") or getattr(self.instance, "provider", None)

        if (
            user is not None
            and user.is_authenticated
            and provider is not None
            and provider.profile.user_id == user.pk
        ):
            raise serializers.ValidationError(
                {"provider": "You cannot review your own provider listing."}
            )

        return attrs
