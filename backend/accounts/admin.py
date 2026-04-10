from django.contrib import admin
from .models import UserProfile
# Register your models here.

class UserProfileView(admin.ModelAdmin):
    list_display = ("user","phone_number","status")

admin.site.register(UserProfile, UserProfileView)