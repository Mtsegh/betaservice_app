"""Seed realistic test accounts, profiles, photos and provider listings.

Every account is created directly in the database (no HTTP, no emails sent),
is active, and shares one password so you can log in and click around.

Examples:
    uv run python manage.py seed_users
    uv run python manage.py seed_users --count 300 --provider-ratio 0.6
    uv run python manage.py seed_users --reset --count 0

Seeded emails all end with ``@seed.betaservice.test`` so they are easy to find
and remove again with ``--reset``.
"""

import io
import random
from datetime import date, timedelta
from decimal import Decimal

from django.contrib.auth.hashers import make_password
from django.core.files.base import ContentFile
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone
from PIL import Image, ImageDraw, ImageFont
from cloudinary import uploader as cloudinary_uploader

from accounts.models import User
from profiles.models import Address, LocalGovernment, Profile, State, Town
from providers.models import ProviderProfile
from reviews.models import Review
from services.models import Service

FIRST_NAMES = [
    "Aisha", "Amaka", "Blessing", "Bode", "Chiamaka", "Chinedu", "Chioma",
    "Damilola", "Emeka", "Fatima", "Femi", "Folake", "Grace", "Halima",
    "Ibrahim", "Ifeanyi", "Kelechi", "Musa", "Ngozi", "Nnamdi", "Obinna",
    "Oluwaseun", "Segun", "Temitope", "Tunde", "Umar", "Yusuf", "Zainab",
    "Adaeze", "Adebayo", "Chisom", "Daniel", "Esther", "Hassan", "Ifeoma",
    "Jide", "Kemi", "Maryam", "Nneka", "Peter", "Rukayat", "Sani", "Tola",
    "Uche", "Yetunde",
]

LAST_NAMES = [
    "Abubakar", "Adebayo", "Adeleke", "Adeyemi", "Afolabi", "Akinwale",
    "Aliyu", "Attah", "Balogun", "Bature", "Bello", "Chibueze", "Chukwu",
    "Danjuma", "Ekwueme", "Eze", "Ibrahim", "Iheanacho", "Lawal", "Madu",
    "Mohammed", "Musa", "Nwadike", "Nwankwo", "Nwosu", "Obi", "Ogbonna",
    "Ogunbiyi", "Ogunleye", "Ojo", "Okafor", "Okonkwo", "Oladipo", "Olawale",
    "Onyeka", "Oyebanji", "Sani", "Suleiman", "Uche", "Yakubu",
]

BIOS = [
    "Reliable and detail-oriented. I treat every job like it is my own.",
    "Friendly professional with years of hands-on experience.",
    "I show up on time, communicate clearly and finish what I start.",
    "Quality work at a fair price. References available on request.",
    "I love solving problems for people in my community.",
    "Neat, careful and easy to work with. Ask me anything.",
    "Fast response times and honest quotes. No surprises.",
    "Ten years on the tools and still learning something new every week.",
    "I take pride in doing the small things properly.",
    "Available on weekends and evenings for urgent jobs.",
    "Straightforward, respectful and focused on getting it right the first time.",
    "I work clean, explain the options and never overcharge.",
    "Customer satisfaction is the only review that matters to me.",
    "Hardworking and dependable. Happy to help with the awkward jobs.",
    "You will always get a straight answer and a clear price from me.",
    "Careful workmanship, tidy finish and a friendly face.",
    "I have built my reputation on repeat customers and referrals.",
    "Practical, patient and good at explaining what needs doing.",
    "I enjoy meeting new people and leaving every place better than I found it.",
    "Quick to respond, fair on price and serious about deadlines.",
]

STREET_NAMES = [
    "Adeola", "Ahmadu Bello", "Awolowo", "Broad", "Church", "Cocoa", "Ekwueme",
    "Enugu", "Freedom", "Garden", "Herbert Macaulay", "Ibrahim", "Independence",
    "Jabi", "Kaduna", "Lake", "Market", "Murtala", "Nnamdi Azikiwe", "Ogunlana",
    "Opebi", "Ring", "Station", "Unity", "Wuse", "Yakubu", "Zik",
]

APARTMENT_OPTIONS = [
    "", "", "", "Flat 1", "Flat 2", "Flat 3B", "Suite 4", "Apartment 7",
    "Block C, Flat 5", "Ground floor", "Second floor",
]

REVIEW_COMMENTS = [
    "Did a great job and cleaned up afterwards.",
    "Punctual, polite and the work was solid.",
    "Fair price and clear communication from start to finish.",
    "Would happily hire again.",
    "Good work overall, took a little longer than planned.",
    "Exactly what I asked for. Thank you.",
    "Very professional. Explained everything before starting.",
    "Reliable and easy to deal with.",
    "Quality finish and no hidden charges.",
    "Responded quickly and sorted the problem the same day.",
    "Friendly and careful with the property.",
    "The result speaks for itself. Recommended.",
]

AVATAR_PALETTE = [
    ("#1d4ed8", "#60a5fa"),
    ("#0f766e", "#2dd4bf"),
    ("#b91c1c", "#fb7185"),
    ("#7c3aed", "#c4b5fd"),
    ("#b45309", "#fbbf24"),
    ("#be185d", "#f472b6"),
    ("#047857", "#86efac"),
    ("#0369a1", "#7dd3fc"),
    ("#4338ca", "#a5b4fc"),
    ("#9a3412", "#fdba74"),
    ("#065f46", "#6ee7b7"),
    ("#6d28d9", "#e9d5ff"),
]

AVATAR_SIZE = 512

# (state code, LGAs that make up the metro area, relative weight).
# Users are biased towards these LGAs so provider search has results in the
# cities people usually test from. LGA names match the seeded `geo_ng` data.
TOP_CITIES = [
    (
        "LA",
        [
            "Ikeja", "Eti osa", "Lagos island", "Lagos mainland", "Surulere",
            "Alimosho", "Ikorodu", "Kosofe", "Ojo", "Amuwo odofin",
        ],
        30,
    ),
    (
        "FC",
        [
            "Abuja municipal area council (amac)", "Bwari area council",
            "Gwagwalada area council", "Kuje area council", "Kwali area council",
        ],
        20,
    ),
    ("RI", ["Port harcourt", "Obio akpor", "Eleme", "Okirika", "Ikwerre"], 10),
    (
        "OY",
        [
            "Ibadan north", "Ibadan north east", "Ibadan north west",
            "Ibadan south east", "Ibadan south west", "Oluyole",
        ],
        10,
    ),
    (
        "KN",
        [
            "Kan municipal", "Fagge", "Dala", "Gwale", "Tarauni", "Gwagwarwa",
            "Hotoro north", "Hotoro south", "Giginyu", "Kudu",
        ],
        6,
    ),
    ("EN", ["Enugu north", "Enugu east", "Enugu south"], 5),
    ("ED", ["Oredo", "Egor", "Ikpoba okha"], 5),
    ("KD", ["Kaduna north", "Kaduna south", "Chikun", "Igabi", "Sabon gari"], 4),
    ("AB", ["Aba north", "Aba south", "Umuahia north", "Osisioma"], 4),
    ("AN", ["Onitsha north", "Onitsha south", "Idemili north", "Awka south"], 4),
    ("PL", ["Jos north", "Jos south"], 3),
    ("KW", ["Ilorin west", "Ilorin east", "Ilorin south"], 3),
    ("DE", ["Warri south", "Uvwie", "Oshimili south", "Sapele"], 3),
    ("AK", ["Uyo"], 2),
]


def _hex_to_rgb(value):
    return tuple(int(value[index : index + 2], 16) for index in (1, 3, 5))


def _blend(start, end, ratio):
    return tuple(round(a + (b - a) * ratio) for a, b in zip(start, end, strict=True))


def _initials(first_name, last_name):
    return f"{first_name[:1]}{last_name[:1]}".upper() or "?"


def render_avatar(first_name, last_name, top_color, bottom_color, variation):
    """Return a JPEG ContentFile with a gradient avatar and the user's initials."""
    size = AVATAR_SIZE
    variant = random.Random(variation)
    strip = Image.new("RGB", (1, size))
    top = _hex_to_rgb(top_color)
    bottom = _hex_to_rgb(bottom_color)
    for y in range(size):
        strip.putpixel((0, y), _blend(top, bottom, y / (size - 1)))
    image = strip.resize((size, size), Image.Resampling.BILINEAR)

    overlay = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    draw.ellipse(
        (
            -size * variant.uniform(0.25, 0.45),
            -size * variant.uniform(0.05, 0.25),
            size * variant.uniform(0.35, 0.55),
            size * variant.uniform(0.55, 0.75),
        ),
        fill=(255, 255, 255, variant.randint(20, 34)),
    )
    draw.ellipse(
        (
            size * variant.uniform(0.45, 0.6),
            size * variant.uniform(0.45, 0.6),
            size * variant.uniform(1.1, 1.3),
            size * variant.uniform(1.1, 1.3),
        ),
        fill=(0, 0, 0, variant.randint(18, 30)),
    )
    radius = size * variant.uniform(0.05, 0.12)
    center_x = size * variant.uniform(0.15, 0.85)
    center_y = size * variant.uniform(0.15, 0.85)
    draw.ellipse(
        (center_x - radius, center_y - radius, center_x + radius, center_y + radius),
        fill=(255, 255, 255, variant.randint(10, 20)),
    )
    image = Image.alpha_composite(image.convert("RGBA"), overlay).convert("RGB")

    draw = ImageDraw.Draw(image)
    font = ImageFont.load_default(size=int(size * 0.38))
    draw.text(
        (size / 2, size / 2 + size * 0.02),
        _initials(first_name, last_name),
        font=font,
        fill=(255, 255, 255),
        anchor="mm",
    )

    buffer = io.BytesIO()
    image.save(buffer, format="JPEG", quality=90, optimize=True)
    return ContentFile(buffer.getvalue())


class Command(BaseCommand):
    help = "Seed test accounts with profiles, avatar photos, addresses and provider listings."

    def add_arguments(self, parser):
        parser.add_argument("--count", type=int, default=200, help="How many users to create (default: 200).")
        parser.add_argument("--password", default="TestPass123!", help="Password shared by every seeded account.")
        parser.add_argument("--domain", default="seed.betaservice.test", help="Email domain used to tag seeded accounts.")
        parser.add_argument("--provider-ratio", type=float, default=0.5, help="Share of users that become providers (0-1).")
        parser.add_argument("--metro-share", type=float, default=0.8, help="Share of users placed in top Nigerian cities (0-1).")
        parser.add_argument("--reviews-per-provider", type=int, default=4, help="Max reviews each provider gets from seeded customers.")
        parser.add_argument("--seed", type=int, default=42, help="Random seed so re-runs produce the same data.")
        parser.add_argument("--no-photos", action="store_true", help="Skip avatar generation.")
        parser.add_argument("--reset", action="store_true", help="Delete previously seeded accounts before creating new ones.")

    @transaction.atomic
    def handle(self, *args, **options):
        count = options["count"]
        ratio = options["provider_ratio"]
        metro_share = options["metro_share"]
        domain = options["domain"].strip().lstrip("@").lower()

        if count < 0:
            raise CommandError("--count cannot be negative.")
        if not 0 <= ratio <= 1:
            raise CommandError("--provider-ratio must be between 0 and 1.")
        if not 0 <= metro_share <= 1:
            raise CommandError("--metro-share must be between 0 and 1.")
        if not domain:
            raise CommandError("--domain cannot be empty.")

        if options["reset"]:
            deleted = self._delete_seeded(domain)
            self.stdout.write(f"Removed {deleted} previously seeded account(s).")
            if count == 0:
                return
        elif count == 0:
            raise CommandError("--count 0 only makes sense together with --reset.")

        rng = random.Random(options["seed"])
        with_photos = not options["no_photos"]
        password = make_password(options["password"])
        domain_suffix = f"@{domain}"

        metro_areas, other_areas = self._load_areas(rng)
        service_ids = list(Service.objects.values_list("id", flat=True))
        existing_emails = set(User.objects.values_list("email", flat=True))

        provider_slots = round(count * ratio)
        account_types = [Profile.PROVIDER] * provider_slots
        account_types += [Profile.CUSTOMER] * (count - provider_slots)
        rng.shuffle(account_types)

        metro_slots = round(count * metro_share)
        metro_flags = [True] * metro_slots + [False] * (count - metro_slots)
        rng.shuffle(metro_flags)

        seeded_provider_emails = []
        seeded_customer_emails = []
        customer_ids = []
        provider_ids = []
        metro_provider_ids = {}
        created = 0
        skipped = 0
        address_count = 0
        metro_address_count = 0

        for index in range(count):
            first_name = rng.choice(FIRST_NAMES)
            last_name = rng.choice(LAST_NAMES)
            email = f"{first_name.lower()}.{last_name.lower()}{index:04d}{domain_suffix}"

            if email in existing_emails:
                skipped += 1
                continue

            user = User(
                email=email,
                first_name=first_name,
                last_name=last_name,
                password=password,
                is_active=True,
            )
            user.save()
            existing_emails.add(email)

            account_type = account_types[index]
            profile = Profile(
                user=user,
                account_type=account_type,
                bio=rng.choice(BIOS),
                birth_date=date.today() - timedelta(days=rng.randint(20 * 365, 55 * 365)),
            )

            if with_photos:
                top_color, bottom_color = rng.choice(AVATAR_PALETTE)
                filename = f"seed-{index:04d}-{first_name.lower()}-{last_name.lower()}.jpg"
                avatar_file = render_avatar(
                    first_name, last_name, top_color, bottom_color, index
                )
                avatar_file.seek(0)
                profile.profile_photo = SimpleUploadedFile(
                    filename,
                    avatar_file.read(),
                    content_type="image/jpeg",
                )

            profile.save()
            created += 1

            if account_type == Profile.PROVIDER:
                seeded_provider_emails.append(email)
            else:
                seeded_customer_emails.append(email)
                customer_ids.append(user.pk)

            area, in_metro = self._pick_area(rng, metro_areas, other_areas, metro_flags[index])
            metro_state_id = None
            if area:
                state_id, lga_id, town_id = area
                Address.objects.create(
                    user=profile,
                    address_type=Address.SHIPPING,
                    default=True,
                    state_id=state_id,
                    lga_id=lga_id,
                    town_id=town_id,
                    street_address=f"{rng.randint(1, 120)} {rng.choice(STREET_NAMES)} Street",
                    apartment_address=rng.choice(APARTMENT_OPTIONS),
                    postal_code=f"{rng.randint(100000, 999999)}",
                    latitude=Decimal(f"{rng.uniform(4.5, 13.4):.6f}"),
                    longitude=Decimal(f"{rng.uniform(3.0, 14.6):.6f}"),
                )
                address_count += 1
                if in_metro:
                    metro_address_count += 1
                    metro_state_id = state_id

            if account_type == Profile.PROVIDER:
                provider = ProviderProfile.objects.create(
                    profile=profile,
                    verified=rng.random() < 0.4,
                    is_available=rng.random() < 0.75,
                    is_sponsored=rng.random() < 0.08,
                    last_seen=timezone.now() - timedelta(minutes=rng.randint(1, 60 * 24 * 7)),
                )
                if service_ids and metro_state_id is None:
                    provider.services.set(
                        rng.sample(service_ids, k=min(len(service_ids), rng.randint(2, 4)))
                    )
                if metro_state_id is not None:
                    metro_provider_ids.setdefault(metro_state_id, []).append(provider.pk)
                provider_ids.append(provider.pk)

        covered_states = self._cover_metro_services(rng, metro_provider_ids, service_ids)

        review_count = self._seed_reviews(
            rng,
            provider_ids=provider_ids,
            customer_ids=customer_ids,
            max_per_provider=options["reviews_per_provider"],
        )

        providers = len(seeded_provider_emails)
        customers = len(seeded_customer_emails)

        self.stdout.write(
            self.style.SUCCESS(
                f"Created {created} user(s): {providers} provider(s), {customers} customer(s), "
                f"{address_count} address(es), {review_count} review(s)."
            )
        )
        if skipped:
            self.stdout.write(f"Skipped {skipped} existing account(s) with the same email.")
        if address_count:
            share = round(100 * metro_address_count / address_count)
            self.stdout.write(
                f"Top-city addresses: {metro_address_count}/{address_count} ({share}%)."
            )
        if covered_states:
            self.stdout.write(
                f"Seeded service coverage across {covered_states} top-city state(s)."
            )

        self.stdout.write("")
        self.stdout.write(f"Password for every seeded account: {options['password']}")
        self.stdout.write("Example logins:")
        examples = seeded_provider_emails[:2] + seeded_customer_emails[:2]
        for example in examples:
            self.stdout.write(f"  {example}")
        if not examples:
            self.stdout.write("  (no new accounts were created)")

        self.stdout.write("")
        self.stdout.write("Remove them again with: python manage.py seed_users --reset --count 0")

    def _load_areas(self, rng):
        """Build weighted metro areas plus a spread of LGAs around the country."""
        if not State.objects.exists():
            self.stdout.write(
                self.style.WARNING("No states found; run `python manage.py seed_states` for addresses.")
            )
            return [], []

        metro_areas = []
        metro_lga_ids = set()
        missing = []

        for code, lga_names, weight in TOP_CITIES:
            state = State.objects.filter(code=code).first()
            if state is None:
                missing.append(code)
                continue

            lgas = {
                lga.name.lower(): lga
                for lga in LocalGovernment.objects.filter(state=state)
            }
            lga_weight = weight / len(lga_names)
            for name in lga_names:
                lga = lgas.get(name.lower())
                if lga is None:
                    missing.append(f"{code}:{name}")
                    continue
                town_ids = list(
                    Town.objects.filter(lga_id=lga.pk).values_list("pk", flat=True)[:20]
                )
                if not town_ids:
                    missing.append(f"{code}:{name} (no towns)")
                    continue
                metro_areas.append((state.pk, lga.pk, rng.choice(town_ids), lga_weight))
                metro_lga_ids.add(lga.pk)

        if missing:
            self.stdout.write(
                self.style.WARNING("Skipped unknown metro LGAs: " + ", ".join(missing))
            )

        other_areas = []
        states = list(State.objects.all())
        rng.shuffle(states)
        for state in states:
            lga_ids = list(
                LocalGovernment.objects.filter(state=state)
                .exclude(pk__in=metro_lga_ids)
                .values_list("pk", flat=True)
            )
            if not lga_ids:
                continue
            rng.shuffle(lga_ids)
            # A few LGAs per state keeps users spread out while staying light on queries.
            for lga_id in lga_ids[:3]:
                town_ids = list(
                    Town.objects.filter(lga_id=lga_id).values_list("pk", flat=True)[:20]
                )
                if town_ids:
                    other_areas.append((state.pk, lga_id, rng.choice(town_ids)))

        return metro_areas, other_areas

    def _pick_area(self, rng, metro_areas, other_areas, prefer_metro):
        """Pick an address area, using a top-city LGA when requested."""
        if prefer_metro and metro_areas:
            weights = [area[3] for area in metro_areas]
            return rng.choices(metro_areas, weights=weights, k=1)[0][:3], True
        if other_areas:
            return rng.choice(other_areas), False
        if metro_areas:
            weights = [area[3] for area in metro_areas]
            return rng.choices(metro_areas, weights=weights, k=1)[0][:3], True
        return None, False

    def _cover_metro_services(self, rng, metro_provider_ids, service_ids):
        """Seed services so top-city searches almost always have results.

        Services are handed out round-robin, which covers every service whenever
        providers * services_per_provider >= number of services.
        """
        if not service_ids:
            return 0

        covered = 0
        for provider_ids in metro_provider_ids.values():
            shuffled = list(service_ids)
            rng.shuffle(shuffled)
            per_provider = min(8, -(-len(shuffled) // len(provider_ids)))
            providers = {
                provider.pk: provider
                for provider in ProviderProfile.objects.filter(pk__in=provider_ids)
            }
            for index, provider_id in enumerate(provider_ids):
                chosen = {
                    shuffled[(index + step * len(provider_ids)) % len(shuffled)]
                    for step in range(per_provider)
                }
                providers[provider_id].services.set(chosen)
            covered += 1
        return covered

    def _seed_reviews(self, rng, *, provider_ids, customer_ids, max_per_provider):
        if not provider_ids or not customer_ids or max_per_provider <= 0:
            return 0

        created = 0
        for provider_id in provider_ids:
            sample_size = min(len(customer_ids), rng.randint(0, max_per_provider))
            if not sample_size:
                continue
            Review.objects.bulk_create(
                [
                    Review(
                        provider_id=provider_id,
                        reviewer_id=reviewer_id,
                        rating=rng.choices([1, 2, 3, 4, 5], weights=[2, 3, 10, 35, 50])[0],
                        comment=rng.choice(REVIEW_COMMENTS),
                    )
                    for reviewer_id in rng.sample(customer_ids, k=sample_size)
                ]
            )
            created += sample_size
        return created

    def _delete_seeded(self, domain):
        users = User.objects.filter(email__iendswith=f"@{domain}")
        photo_names = list(
            Profile.objects.filter(user__in=users)
            .exclude(profile_photo="")
            .values_list("profile_photo", flat=True)
        )
        deleted = users.count()
        users.delete()

        # profile_photo is stored in Cloudinary (the public_id string), so
        # destroy each asset directly instead of using a local storage backend.
        for name in photo_names:
            if not name:
                continue
            public_id = getattr(name, "public_id", name)
            try:
                cloudinary_uploader.destroy(public_id, invalidate=True)
            except Exception:
                pass
        return deleted
