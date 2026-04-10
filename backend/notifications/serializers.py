from rest_framework import serializers
from .models import Notification
from MercadoSolidario.models import SolidarityService, SolidarityProduct
from MercadoSolidario.serializers import SolidarityServiceSerializer, SolidarityProductSerializer
from reclamacoes.serializers import ReclamacaoSerializer
from django.shortcuts import get_object_or_404
from django.contrib.contenttypes.models import ContentType
from accounts.models import UserProfile 
from django.contrib.auth import get_user_model


User = get_user_model()

class ReceiverSerializer(serializers.ModelSerializer):
    phone_number = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'phone_number']

    def get_phone_number(self, obj):
        try:
            profile = UserProfile.objects.get(user=obj)
            return profile.phone_number
        except UserProfile.DoesNotExist:
            return None

class NotificationSerializer(serializers.ModelSerializer):
    post = serializers.SerializerMethodField()
    sender_id = serializers.IntegerField(source='sender.id', read_only=True)
    user = ReceiverSerializer(source='receiver', read_only=True)
    content_type = serializers.IntegerField(write_only=True, required=False)  # Add this line
    object_id = serializers.IntegerField(write_only=True, required=False)     # Add this line

    class Meta:
        model = Notification
        fields = [
            'id',
            'mensagem',
            'tipo',
            'data_envio',
            'estado_leitura',
            'status',
            'categoria',
            'sender',
            'receiver',
            'content_type',
            'object_id',
            'post',
            'sender_id',
            'user',
        ]

    def get_post(self, obj):
        """
        Return a serialized representation of the related post,
        depending on its type.
        """
        if not obj.content_type or not obj.object_id:
            return None

        model = obj.content_type.model
        post_model = obj.content_type.model_class()

        post_instance = get_object_or_404(post_model, id=obj.object_id)

        if model == 'solidarityservice':
            return SolidarityServiceSerializer(post_instance).data
        elif model == 'solidarityproduct':
            return SolidarityProductSerializer(post_instance).data
        else:
            return ReclamacaoSerializer(post_instance).data

    def create(self, validated_data):
        content_type_id = validated_data.pop('content_type', None)
        object_id_val = validated_data.pop('object_id', None)
        notification = Notification.objects.create(**validated_data)
        if content_type_id and object_id_val:
            notification.content_type = ContentType.objects.get_for_id(content_type_id)
            notification.object_id = object_id_val
            notification.save()
        return notification