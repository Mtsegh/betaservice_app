from django import forms
from django.contrib import admin
from django.utils.html import format_html
from .models import Profile, LocalGovernment, State, Town, Address


class ProfileAdminForm(forms.ModelForm):
    """
    CloudinaryField.formfield() renders a browser-to-Cloudinary widget that
    references html/cloudinary_cors.html, which is not shipped in the installed
    wheel, so admin uploads would break. Use a plain ImageField here instead;
    CloudinaryField.pre_save still handles the upload to Cloudinary.
    """

    class Meta:
        model = Profile
        fields = "__all__"


class ProfileAdmin(admin.ModelAdmin):
    form = ProfileAdminForm
    list_display = ("user", "bio", "birth_date", "photo_preview")
    search_fields = ("user__email", "bio")

    @admin.display(description="Photo")
    def photo_preview(self, obj):
        if obj.profile_photo:
            return format_html(
                '<img src="{}" style="max-height: 40px; max-width: 40px; '
                'border-radius: 50%;" />',
                obj.profile_photo.url,
            )
        return "—"


class StateAdmin(admin.ModelAdmin):
    list_display = ("name", "code",)
    search_fields = ("name", "code",)

    # inlines = (LocalGovernment,)


class LGAAdmin(admin.ModelAdmin):
    list_display = ("name", "code",)
    search_fields = ("name", "code", 'state',)

    # inlines = (Town,)


admin.site.register(Profile, ProfileAdmin)
admin.site.register(LocalGovernment, LGAAdmin)
admin.site.register(State, StateAdmin)
admin.site.register(Town)
admin.site.register(Address)
