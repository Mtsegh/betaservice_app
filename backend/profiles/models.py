from django.db import models
from django.conf import settings
from django_countries.fields import CountryField
from django.utils.translation import gettext as _

from cloudinary.models import CloudinaryField

# Cloudinary folder prefix for profile photos. Comes from settings so the same
# folder can be overridden per environment without touching the model.
_photo_folder = (
    f"{settings.CLOUDINARY_FOLDER}/profile/photos"
    if getattr(settings, "CLOUDINARY_FOLDER", "")
    else "profile/photos"
)


class Profile(models.Model):

    CUSTOMER = "customer"
    PROVIDER = "provider"
    ACCOUNT_TYPE_CHOICES = [
        (CUSTOMER, _("Customer")),
        (PROVIDER, _("Provider")),
    ]

    user = models.OneToOneField(settings.AUTH_USER_MODEL, related_name="profile", on_delete=models.CASCADE)
    account_type = models.CharField(
        max_length=20,
        choices=ACCOUNT_TYPE_CHOICES,
        default=CUSTOMER,
        help_text=_("Chosen once during profile setup and locked afterwards."),
    )
    birth_date = models.DateField(null=True, blank=True)
    bio = models.TextField(max_length=200, blank=True)
    profile_photo = CloudinaryField("image", folder=_photo_folder, blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.user.get_full_name()

    
        


# Address models for user billing and shipping addresses
class State(models.Model):
    name = models.CharField(max_length=100, unique=True)
    code = models.CharField(max_length=10, unique=True)

    def __str__(self):
        return self.name
    
class LocalGovernment(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=10, unique=True)
    state = models.ForeignKey(State, related_name="local_governments", on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.name}, {self.state.name}"
    
class Town(models.Model):
    name = models.CharField(max_length=100)
    lga = models.ForeignKey(LocalGovernment, related_name="towns", on_delete=models.CASCADE)
    code = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return f"{self.name}, {self.lga.name}"


class Address(models.Model):
    # Address options
    BILLING = "B"
    SHIPPING = "S"

    ADDRESS_CHOICES = ((BILLING, _("billing")), (SHIPPING, _("shipping")))

    user = models.ForeignKey(Profile, related_name="addresses", on_delete=models.CASCADE)
    address_type = models.CharField(max_length=1, choices=ADDRESS_CHOICES)
    default = models.BooleanField(default=False)
    country = CountryField(default="NG")
    state = models.ForeignKey(State, related_name="addresses", on_delete=models.CASCADE)
    lga = models.ForeignKey(LocalGovernment, related_name="addresses", on_delete=models.CASCADE)
    town = models.ForeignKey(Town, related_name="addresses", on_delete=models.CASCADE)
    street_address = models.CharField(max_length=100)
    apartment_address = models.CharField(max_length=100)
    postal_code = models.CharField(max_length=20, blank=True)
    longitude = models.DecimalField(max_digits=10, decimal_places=6, null=True, blank=True)
    latitude = models.DecimalField(max_digits=10, decimal_places=6, null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-created_at",)

    def __str__(self):
        return self.user.get_full_name()
    
    def save(self, *args, **kwargs):
        if self.default:
            # unset default on all other same-type addresses for this user
            Address.objects.filter(
                user=self.user,
                address_type=self.address_type,
                default=True
            ).exclude(pk=self.pk).update(default=False)
        super().save(*args, **kwargs)


    def get_providers_by_address(self):
        # NOTE: despite the name, this returns Address rows in the same area;
        # provider filtering is not implemented. Kept for backwards compatibility.
        return Address.objects.filter(
            country=self.country,
            state=self.state,
            lga=self.lga,
        )

