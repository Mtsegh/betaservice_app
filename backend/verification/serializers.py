from rest_framework import serializers


class VerificationStatusSerializer(serializers.Serializer):
    enabled = serializers.BooleanField(read_only=True)
    status = serializers.CharField(read_only=True)
    outcome = serializers.CharField(read_only=True)
    attempts = serializers.IntegerField(read_only=True)
    verified_at = serializers.DateTimeField(read_only=True, allow_null=True)
    updated_at = serializers.DateTimeField(read_only=True)


class VerificationStartSerializer(serializers.Serializer):
    url = serializers.URLField(read_only=True)
    expires_at = serializers.DateTimeField(read_only=True, allow_null=True)
