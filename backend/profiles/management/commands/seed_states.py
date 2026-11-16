from django.core.management.base import BaseCommand
from django.db import transaction

from geo_ng import geo_ng
from profiles.models import State, LocalGovernment, Town
from django.forms.models import model_to_dict


class Command(BaseCommand):
    help = "Seed States, LGAs and Towns."

    @transaction.atomic
    def handle(self, *args, **options):
        self.seed_states()
        self.stdout.write(
            self.style.SUCCESS("State, LocalGoverment and towns seeded successfully.")
        )

    def seed_states(self):
        state_records = geo_ng.get_states()['items']


        for rec in state_records:
            state, _ = State.objects.update_or_create(
                name=rec["name"],
                defaults={
                    "code": rec["code"],
                },
            )
            lga_records = geo_ng.get_lgas_by_state(state.code)['items']
            for lga_rec in lga_records:
                lga, _ = LocalGovernment.objects.update_or_create(
                    state=state,
                    name=lga_rec["name"],
                    defaults={
                        "code": lga_rec["code"],
                    },
                )
                town_records = geo_ng.get_towns_by_lga(lga.code)["items"]

                for town in town_records:
                    Town.objects.update_or_create(
                        lga=lga,
                        name=town["name"],
                        defaults={
                            "code": f"{town["name"]}_{lga.code}".replace(" ", "_")
                        }
                    )

    