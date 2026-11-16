from django.db import migrations


def backfill_verified_providers(apps, schema_editor):
    ProviderProfile = apps.get_model("providers", "ProviderProfile")
    ProviderVerification = apps.get_model("verification", "ProviderVerification")
    VerificationAuditLog = apps.get_model("verification", "VerificationAuditLog")

    db_alias = schema_editor.connection.alias

    for provider in ProviderProfile.objects.using(db_alias).filter(verified=True):
        verification, created = ProviderVerification.objects.using(db_alias).get_or_create(
            provider=provider,
            defaults={
                "status": "verified",
                "outcome": "legacy_verified",
                "attempts": 0,
                "verified_at": provider.updated_at,
            },
        )
        if created:
            VerificationAuditLog.objects.using(db_alias).create(
                verification=verification,
                from_status="",
                to_status="verified",
                source="system",
                reason="Backfilled from existing ProviderProfile.verified=True",
            )


def reverse_backfill(apps, schema_editor):
    ProviderVerification = apps.get_model("verification", "ProviderVerification")
    db_alias = schema_editor.connection.alias
    ProviderVerification.objects.using(db_alias).filter(
        outcome="legacy_verified"
    ).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("verification", "0001_initial"),
        ("providers", "__latest__"),
    ]

    operations = [
        migrations.RunPython(backfill_verified_providers, reverse_backfill),
    ]
