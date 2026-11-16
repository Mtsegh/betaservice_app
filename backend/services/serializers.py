from rest_framework import serializers

from .models import Service

class ServiceSerializer(serializers.ModelSerializer):

    class Meta:
        model = Service
        fields = "__all__"

class ListServiceSerializer(serializers.ModelSerializer):

    class Meta:
        model = Service
        fields = ["id", "service_name", "description"]
