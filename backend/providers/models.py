from django.db import models
from django.db.models import Avg, Count

from profiles.models import Profile


class ProviderProfile(models.Model):
    profile = models.OneToOneField(Profile, related_name="provider_profile", on_delete=models.CASCADE)
    services = models.ManyToManyField("services.Service", blank=True, related_name="providers")
    verified = models.BooleanField(default=False)
    is_available = models.BooleanField(default=False)

    is_sponsored = models.BooleanField(default=False)
    last_seen = models.DateTimeField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.profile.user.get_full_name()} - Provider"

    @property
    def stats(self):
        stats = self.reviews.aggregate(
            average_rating=Avg("rating"),
            total_reviews=Count("id")
        )
        return stats

