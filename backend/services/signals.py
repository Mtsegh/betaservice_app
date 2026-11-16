from django.core.cache import cache
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .cache import SERVICES_CACHE_KEY
from .models import Service


@receiver(post_save, sender=Service)
@receiver(post_delete, sender=Service)
def clear_services_cache(sender, **kwargs):
    """Drop the public list whenever a service changes.

    The list is small and static, but it must never show a service that was
    just unverified or deleted.
    """
    cache.delete(SERVICES_CACHE_KEY)
