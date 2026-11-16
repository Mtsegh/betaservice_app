from datetime import timedelta

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from accounts.models import PhoneNumber, User
from profiles.models import Address, LocalGovernment, Profile, State, Town
from providers.models import ProviderProfile
from reviews.models import Review
from services.models import Service


DEMO_PROVIDERS = [
    {
        "email": "provider1@example.com",
        "first_name": "Adaeze",
        "last_name": "Okafor",
        "phone_number": "+2348030000001",
        "services": ("Plumbing", "Electrical"),
        "bio": "Certified plumber and electrician serving Benin City.",
        "verified": True,
        "is_available": True,
        "is_sponsored": True,
        "town": "Benin City",
        "town_state": "Edo",
        "last_seen_days": 0,
    },
    {
        "email": "provider2@example.com",
        "first_name": "Emeka",
        "last_name": "Nwosu",
        "phone_number": "+2348030000002",
        "services": ("Plumbing",),
        "bio": "Plumber specialising in leak repairs and drain clearing.",
        "verified": True,
        "is_available": True,
        "is_sponsored": False,
        "town": "Benin City",
        "town_state": "Edo",
        "last_seen_days": 1,
    },
    {
        "email": "provider3@example.com",
        "first_name": "Chioma",
        "last_name": "Eze",
        "phone_number": "+2348030000003",
        "services": ("Electrical",),
        "bio": "Electrician for residential and commercial wiring work.",
        "verified": True,
        "is_available": False,
        "is_sponsored": False,
        "town": "Lekki",
        "town_state": "Lagos",
        "last_seen_days": 3,
    },
    {
        "email": "provider4@example.com",
        "first_name": "Tunde",
        "last_name": "Bakare",
        "phone_number": "+2348030000004",
        "services": ("Plumbing", "Carpentry"),
        "bio": "Handyman offering plumbing and carpentry fixes.",
        "verified": False,
        "is_available": True,
        "is_sponsored": False,
        "town": "Ikeja",
        "town_state": "Lagos",
        "last_seen_days": 7,
    },
    {
        "email": "provider5@example.com",
        "first_name": "Amina",
        "last_name": "Suleiman",
        "phone_number": "+2348030000005",
        "services": ("Cleaning", "Pest Control"),
        "bio": "Cleaning and pest control services for homes and offices.",
        "verified": True,
        "is_available": True,
        "is_sponsored": False,
        "town": "Kaduna",
        "town_state": "Kaduna",
        "last_seen_days": 5,
    },
]

DEMO_CUSTOMERS = [
    {"email": "customer1@example.com", "first_name": "Kelechi", "last_name": "Ogbu"},
    {"email": "customer2@example.com", "first_name": "Ngozi", "last_name": "Iwu"},
    {"email": "customer3@example.com", "first_name": "Yusuf", "last_name": "Sani"},
]

REVIEW_RATINGS = [
    (5, "Very fast response and fixed the problem properly."),
    (4, "Good work, took a bit longer than expected."),
    (5, "Highly recommended."),
]


class Command(BaseCommand):
    help = "Seed demo service providers and reviews for provider discovery testing."

    @transaction.atomic
    def handle(self, *args, **options):
        if not Town.objects.exists():
            raise CommandError("No towns found. Run `seed_states` before `seed_providers`.")
        if not Service.objects.exists():
            raise CommandError("No services found. Run `seed_services` before `seed_providers`.")

        created_count = 0
        updated_count = 0

        for spec in DEMO_PROVIDERS:
            _, provider_profile, provider_created = self._upsert_provider(spec)
            if provider_created:
                created_count += 1
            else:
                updated_count += 1

            for index, (rating, comment) in enumerate(REVIEW_RATINGS):
                customer = self._upsert_customer(index)
                Review.objects.update_or_create(
                    reviewer=customer,
                    provider=provider_profile,
                    defaults={"rating": rating, "comment": comment},
                )

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed complete: {len(DEMO_PROVIDERS)} demo providers processed "
                f"({created_count} created, {updated_count} updated) with reviews"
            )
        )

    def _upsert_customer(self, index: int):
        customer = DEMO_CUSTOMERS[index % len(DEMO_CUSTOMERS)]
        user, _created = User.objects.get_or_create(
            email=customer["email"],
            defaults={"first_name": customer["first_name"], "last_name": customer["last_name"]},
        )
        user.first_name = customer["first_name"]
        user.last_name = customer["last_name"]
        user.save()
        return user

    def _upsert_provider(self, spec: dict):
        user, _created = User.objects.get_or_create(
            email=spec["email"],
            defaults={"first_name": spec["first_name"], "last_name": spec["last_name"]},
        )
        user.first_name = spec["first_name"]
        user.last_name = spec["last_name"]
        user.save()

        PhoneNumber.objects.update_or_create(
            user=user,
            defaults={
                "phone_number": spec["phone_number"],
                "security_code": "000000",
                "is_verified": True,
            },
        )

        profile, _profile_created = Profile.objects.get_or_create(
            user=user,
            defaults={"account_type": Profile.PROVIDER, "bio": spec["bio"]},
        )

        town = Town.objects.filter(name=spec["town"]).first()
        if town is None:
            fallback_state = State.objects.filter(name__iexact=spec.get("town_state") or "").first()
            if fallback_state is None:
                fallback_state = State.objects.order_by("id").first()
            fallback_lga = LocalGovernment.objects.filter(state=fallback_state).first() if fallback_state else None
            town = Town.objects.create(
                name=spec["town"],
                lga=fallback_lga,
                code=f"DEMO-{abs(hash(spec['town'])) % 100000}",
            )

        address, _address_created = Address.objects.get_or_create(
            user=profile,
            address_type=Address.SHIPPING,
            street_address="12 Demo Street",
            defaults={
                "state": town.lga.state,
                "lga": town.lga,
                "town": town,
                "apartment_address": "",
                "country": "NG",
            },
        )

        provider_profile, provider_created = ProviderProfile.objects.get_or_create(
            profile=profile,
            defaults={
                "verified": spec["verified"],
                "is_available": spec["is_available"],
                "is_sponsored": spec["is_sponsored"],
                "last_seen": timezone.now() - timedelta(days=spec["last_seen_days"]),
            },
        )

        service_ids = [
            Service.objects.get(service_name=name).pk
            for name in spec["services"]
            if Service.objects.filter(service_name=name).exists()
        ]
        provider_profile.services.set(service_ids)

        return user, provider_profile, provider_created