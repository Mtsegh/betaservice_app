from django.db import models

# Create your models here.
class Service(models.Model):
    service_name = models.CharField(max_length=100)
    description = models.TextField(max_length=255)
    verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.service_name