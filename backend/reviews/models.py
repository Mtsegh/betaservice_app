from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator

from accounts.models import User
from providers.models import ProviderProfile


class Review(models.Model):
    provider = models.ForeignKey(ProviderProfile, related_name="reviews", on_delete=models.CASCADE)
    reviewer = models.ForeignKey(User, related_name="reviews", on_delete=models.CASCADE)
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment = models.TextField(max_length=500, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-created_at",)
        constraints = [
            models.UniqueConstraint(
                fields=["reviewer", "provider"],
                name="unique_review_per_user_provider"
            )
        ]

    def __str__(self):
        return f"{self.reviewer.get_full_name()} - {self.provider.profile.user.get_full_name()} - {self.rating} stars"
 