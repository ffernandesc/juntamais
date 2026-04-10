from rest_framework import serializers
from .models import Death
from accounts.serializers import UserProfileFullSerializer, UserSerializer

class DeathSerializer(serializers.ModelSerializer):
    user = UserProfileFullSerializer()  # Ensuring we correctly serialize the user profile data
    created_by = UserSerializer(read_only=True)  # Serializing the user who created the death record

    class Meta:
        model = Death
        fields = '__all__'