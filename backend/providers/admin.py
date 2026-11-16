from django.contrib import admin

from .models import ProviderProfile


class ProviderProfileAdmin(admin.ModelAdmin):
    list_display = ('profile', 'verified', 'is_available', 'pk',)
    search_fields = ('profile__user__email',)
    readonly_fields = ("verified",)


admin.site.register(ProviderProfile, ProviderProfileAdmin)
