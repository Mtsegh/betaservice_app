from rest_framework import serializers
from django.utils.translation import gettext as _
from django.contrib.auth import get_user_model
from phonenumber_field.serializerfields import PhoneNumberField
from django_countries.serializers import CountryFieldMixin

from django.conf import settings

from .models import Profile, Address, State, LocalGovernment, Town
from providers.models import ProviderProfile
from providers.serializers import ProviderProfileSerializer


User = get_user_model()


class ProfilePhotoSerializerField(serializers.ImageField):
    """
    profile_photo is stored in Cloudinary. Responses always return the public
    Cloudinary URL (never a file object). Empty values return null.
    """

    def to_representation(self, value):
        if not value:
            return None
        url = getattr(value, "url", None)
        if url is None:
            return None
        request = self.context.get("request")
        if request is not None:
            return request.build_absolute_uri(url)
        return url

    def to_internal_value(self, data):
        # Clearing the photo needs no Cloudinary round-trip; only reject real
        # uploads when the server isn't configured.
        if data is None or data == "":
            return super().to_internal_value(data)
        if not settings.CLOUDINARY_ENABLED:
            raise serializers.ValidationError(
                "Photo uploads are not configured on this server."
            )
        return super().to_internal_value(data)


class ShippingAddressSerializer(CountryFieldMixin, serializers.ModelSerializer):
    """
    Serializer class to seralize address of type shipping

    For shipping address, automatically set address type to shipping
    """

    user = serializers.HiddenField(default=serializers.CurrentUserDefault())
    state = serializers.SlugRelatedField(queryset=State.objects.all(), slug_field="code")
    lga = serializers.SlugRelatedField(queryset=LocalGovernment.objects.all(), slug_field="code")
    town = serializers.SlugRelatedField(queryset=Town.objects.all(), slug_field="code")
    apartment_address = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")

    class Meta:
        model = Address
        fields = "__all__"
        read_only_fields = ("address_type",)

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation["address_type"] = "S"

        return representation

    def validate(self, attrs):
        state = attrs.get("state")
        lga = attrs.get("lga")
        town = attrs.get("town")

        if lga and lga.state != state:
            raise serializers.ValidationError({ "lga": "This lga does not belong to the selected state" })
        if town and town.lga != lga:
            raise serializers.ValidationError({ "town": "This town does not belong to the selected lga" })

        return attrs


class BillingAddressSerializer(CountryFieldMixin, serializers.ModelSerializer):
    """
    Serializer class to seralize address of type billing

    For billing address, automatically set address type to billing
    """

    user = serializers.HiddenField(default=serializers.CurrentUserDefault())
    state = serializers.SlugRelatedField(queryset=State.objects.all(), slug_field="code")
    lga = serializers.SlugRelatedField(queryset=LocalGovernment.objects.all(), slug_field="code")
    town = serializers.SlugRelatedField(queryset=Town.objects.all(), slug_field="code")
    apartment_address = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")

    class Meta:
        model = Address
        fields = "__all__"
        read_only_fields = ("address_type",)

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation["address_type"] = "B"

        return representation

    def validate(self, attrs):
        state = attrs.get("state")
        lga = attrs.get("lga")
        town = attrs.get("town")

        if lga and lga.state != state:
            raise serializers.ValidationError({ "lga": "This lga does not belong to the selected state" })
        if town and town.lga != lga:
            raise serializers.ValidationError({ "town": "This town does not belong to the selected lga" })

        return attrs

class ProfileSerializer(serializers.ModelSerializer):
    """
    Serializer class to serialize the user Profile model
    """

    provider_profile = serializers.SerializerMethodField(read_only=True)
    profile_photo = ProfilePhotoSerializerField(required=False, allow_null=True, default="")

    class Meta:
        model = Profile
        fields = (
            "id",
            "account_type",
            "bio",
            "birth_date",
            "profile_photo",
            "provider_profile",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("created_at", "updated_at")

    def update(self, instance, validated_data):
        # account_type is chosen once during setup and locked afterwards
        validated_data.pop("account_type", None)
        return super().update(instance, validated_data)

    def get_provider_profile(self, obj):
        try:
            provider_profile = obj.provider_profile
            return ProviderProfileSerializer(provider_profile).data
        except ProviderProfile.DoesNotExist:
            return None



class AddressReadOnlySerializer(CountryFieldMixin, serializers.ModelSerializer):
    """
    Serializer class to seralize Address model
    """

    user = serializers.CharField(source="user.user.get_full_name", read_only=True)
    state = serializers.SlugRelatedField(read_only=True, slug_field="code")
    lga = serializers.SlugRelatedField(read_only=True, slug_field="code")
    town = serializers.SlugRelatedField(read_only=True, slug_field="code")

    class Meta:
        model = Address
        fields = "__all__"

class RetrieveUpdateAddressSerializer(CountryFieldMixin, serializers.ModelSerializer):
    """
    Serializer class to seralize Address model
    """

    user = serializers.CharField(source="user.user.get_full_name", read_only=True)

    class Meta:
        model = Address
        fields = "__all__"