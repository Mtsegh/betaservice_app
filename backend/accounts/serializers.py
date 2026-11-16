from django.contrib.auth.password_validation import validate_password
from dj_rest_auth.registration.serializers import RegisterSerializer
from rest_framework import serializers, validators
from django.utils.translation import gettext as _
from django.contrib.auth import authenticate, get_user_model
from phonenumber_field.serializerfields import PhoneNumberField


from .models import PhoneNumber
from profiles.models import Profile
from profiles.serializers import AddressReadOnlySerializer, ProfileSerializer 

User = get_user_model()


class SignUpSerializer(RegisterSerializer):

    username = None
    email = serializers.EmailField(
        required=True,
        validators=[
            validators.UniqueValidator(queryset=User.objects.all(),
            message=_("Try login if you have already have an account."),),
        ],
    )
    phone_number = PhoneNumberField(
        required=False,
        write_only=True,
        validators=[
            validators.UniqueValidator(
                queryset=PhoneNumber.objects.all(),
                message=_("A user is already registered with this phone number."),
            )
        ],
    )
    first_name = serializers.CharField(required=True)
    last_name = serializers.CharField(required=True)

    def validate(self, validated_data):
        email = validated_data.get("email", None)
        phone_number = validated_data.get("phone_number", None)

        if not (email or phone_number):
            raise serializers.ValidationError(_("Enter an email or a phone number."))

        if validated_data["password1"] != validated_data["password2"]:
            raise serializers.ValidationError(
                _("The two password fields didn't match.")
            )

        return validated_data

    def get_cleaned_data_extra(self):
        return {
            "phone_number": self.validated_data.get("phone_number", ""),
            "first_name": self.validated_data.get("first_name", ""),
            "last_name": self.validated_data.get("last_name", ""),
        }

    def create_extra(self, user, validated_data):
        user.first_name = self.validated_data.get("first_name")
        user.last_name = self.validated_data.get("last_name")
        user.save()

        phone_number = validated_data.get("phone_number")

        if phone_number:
            PhoneNumber.objects.create(user=user, phone_number=phone_number)
            user.phone.save()

    def custom_signup(self, request, user):
        self.create_extra(user, self.get_cleaned_data_extra())


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(write_only=True, required=True)
    
    def validate(self, data):
        email = data.get("email")
        password = data.get("password")

        try:
            matched_user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise serializers.ValidationError("Invalid email or password.")

        authenticated_user = authenticate(username=matched_user.email, password=password)
        if not authenticated_user:
            # A correct password on an unverified account is not the same as a
            # bad password, so tell the user what is actually blocking them.
            if not matched_user.is_active and matched_user.check_password(password):
                raise serializers.ValidationError(
                    {
                        "email": "Verify your email address before signing in. "
                        "Check your inbox for the verification link."
                    }
                )
            raise serializers.ValidationError("Invalid email or password.")
            
        data["user"] = authenticated_user

        return data


class UserSerializer(serializers.ModelSerializer):
    """
    Serializer class to seralize User model
    """

    profile = serializers.SerializerMethodField()
    phone_number = PhoneNumberField(source="phone", read_only=True)
    addresses = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "phone_number",
            "first_name",
            "last_name",
            "profile",
            "is_active",
            "addresses",
        )

    def get_profile(self, obj):
        try:
            return ProfileSerializer(obj.profile).data
        except Profile.DoesNotExist:
            return None

    def get_addresses(self, obj):
        try:
            return AddressReadOnlySerializer(obj.profile.addresses.all(), many=True).data
        except Profile.DoesNotExist:
            return []


class ChangePassSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True)

    def validate(self, data):
        old_password = data.get('old_password')
        new_password = data.get('new_password')
        if old_password == new_password:
            raise serializers.ValidationError({"new_password": "New password must not be the same as old password"})
        return data

    def validate_new_password(self, value):
        validate_password(value)
        return value
