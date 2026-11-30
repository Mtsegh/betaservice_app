from django.db.models import Avg, Count, Exists, F, OuterRef, Subquery, Value
from django.db.models.functions import Coalesce

from profiles.models import Address
from reviews.models import Review

from .models import ProviderProfile


def with_review_stats(queryset):
    """Annotate a provider queryset with review aggregates.

    Runs subqueries so public lists do not trigger an aggregate per provider
    and so M2M service joins cannot skew the aggregates.
    """
    review_stats = (
        Review.objects.filter(provider=OuterRef("pk"))
        .values("provider")
        .annotate(average=Avg("rating"), total=Count("id"))
    )
    return queryset.annotate(
        avg_rating=Subquery(review_stats.values("average")),
        total_reviews=Coalesce(Subquery(review_stats.values("total")), Value(0)),
    )


def search_providers(
    *,
    service_id: int,
    state_code: str,
    lga_code: str | None = None,
    town_code: str | None = None,
):
    """Filter providers by offered service and living-address location, then rank.

    All providers appear in public results; verified providers rank above
    unverified ones with otherwise equal standing. Verification is required to
    receive leads, not to appear in search.
    """
    queryset = (
        ProviderProfile.objects
        .select_related("profile__user")
        .prefetch_related(
            "services",
            "profile__addresses__state",
            "profile__addresses__lga",
            "profile__addresses__town",
        )
        .filter(profile__account_type="provider")
        .filter(services__id=service_id)
        .filter(
            profile__addresses__address_type=Address.SHIPPING,
            profile__addresses__state__code=state_code,
        )
    )
    if lga_code:
        queryset = queryset.filter(profile__addresses__lga__code=lga_code)
    if town_code:
        queryset = queryset.filter(profile__addresses__town__code=town_code)

    queryset = with_review_stats(queryset).distinct()

    # Service and location relevance are enforced by the filters above. Within
    # the eligible set, rank sponsored first, then available, then verified,
    # then better rating, then review count, then last seen. Distance is not
    # used yet because the search form does not collect coordinates.
    return queryset.order_by(
        "-is_sponsored",
        "-is_available",
        "-verified",
        F("avg_rating").desc(nulls_last=True),
        "-total_reviews",
        F("last_seen").desc(nulls_last=True),
        "id",
    )


def nearby_providers(*, state, lga, town, exclude_user=None):
    """Providers ranked by closeness to the customer's living address.

    Closeness means same town, then same local government area, then the same
    state. Coordinates are not used, so no distance is fabricated. The
    customer's own provider listing (if any) is excluded.
    """
    living_addresses = Address.objects.filter(
        user=OuterRef("profile"),
        address_type=Address.SHIPPING,
    )

    queryset = (
        ProviderProfile.objects
        .select_related("profile__user")
        .prefetch_related(
            "services",
            "profile__addresses__state",
            "profile__addresses__lga",
            "profile__addresses__town",
        )
        .filter(profile__account_type="provider")
        .filter(
            profile__addresses__address_type=Address.SHIPPING,
            profile__addresses__state=state,
        )
    )

    if town is not None:
        queryset = queryset.annotate(same_town=Exists(living_addresses.filter(town=town)))
    if lga is not None:
        queryset = queryset.annotate(same_lga=Exists(living_addresses.filter(lga=lga)))

    if exclude_user is not None:
        queryset = queryset.exclude(profile__user=exclude_user)

    # A provider can have several addresses in the same state; the address
    # join would otherwise repeat the row and consume extra result slots.
    queryset = with_review_stats(queryset).distinct()

    # Proximity is the primary signal: same town first, then same LGA, then
    # the rest of the state. Within each proximity tier the standard
    # marketplace ranking applies.
    ordering = []
    if town is not None:
        ordering.append("-same_town")
    if lga is not None:
        ordering.append("-same_lga")
    ordering.extend(
        [
            "-is_sponsored",
            "-is_available",
            "-verified",
            F("avg_rating").desc(nulls_last=True),
            "-total_reviews",
            F("last_seen").desc(nulls_last=True),
            "id",
        ]
    )
    return queryset.order_by(*ordering)
