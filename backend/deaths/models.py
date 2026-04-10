from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta
from accounts.models import UserProfile

class Death(models.Model):
    user = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='deceased_deaths')  # person who died
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_deaths', null=True, blank=True)  # person who submitted it
    created_at = models.DateTimeField(auto_now_add=True)

    death_date = models.DateField()
    funeral_datetime = models.DateTimeField()
    funeral_location = models.CharField(max_length=255)

    active = models.BooleanField(default=True)

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)