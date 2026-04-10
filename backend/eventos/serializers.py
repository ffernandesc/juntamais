from rest_framework import serializers
from .models import Evento, EventoInscricao
from django.contrib.auth import get_user_model
from accounts.models import UserProfile

User = get_user_model()


class EventoSerializer(serializers.ModelSerializer):
    created_by = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Evento
        fields = (
            'id', 'title', 'local','description', 'date', 'hours', 'capacity', 'paid',
            'price', 'imagem', 'status', 'created_by', 
        )

    def get_created_by(self, obj):
        user = obj.created_by
        try:
            profile = UserProfile.objects.get(user=user)
            return {
                "id": user.id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "image": profile.image
            }
        except UserProfile.DoesNotExist:
            return {
                "id": user.id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "image": ""
            }

    def validate_capacity(self, value):
        if value is not None and value < 0:
            raise serializers.ValidationError("A capacidade deve ser um número positivo ou deixada em branco para eventos ilimitados.")
        return value


class EventoInscricaoSerializer(serializers.ModelSerializer):
    registered_user = serializers.SerializerMethodField()
    evento = serializers.SerializerMethodField()

    class Meta:
        model = EventoInscricao
        fields = ['id', 'registered_user', 'evento', 'inscricao_status', 'created_at']
        read_only_fields = ['registered_user', 'evento', 'created_at']

    def get_registered_user(self, obj):
        user = obj.registered_user
        try:
            profile = UserProfile.objects.get(user=user)
            return {
                "username": user.username,
                "id": user.id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "image": profile.image.url if profile.image else "",
            }
        except UserProfile.DoesNotExist:
            return {
                "username": user.username,
                "id": user.id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "image": "",
            }

    def get_evento(self, obj):
        evento = obj.evento
        if not evento:
            return None
        
        request = self.context.get("request")
        imagem_url = request.build_absolute_uri(evento.imagem.url) if evento.imagem else None
        
        return {
            "id": evento.id,
            "title": evento.title,
            "date": evento.date,
            "imagem": imagem_url,
        }

    def create(self, validated_data):
        evento = validated_data['evento']
        utilizador = validated_data['registered_user']

        if not evento.is_unlimited and not evento.vagas_disponiveis():
            raise serializers.ValidationError("Este evento já está cheio.")

        if EventoInscricao.objects.filter(evento=evento, registered_user=utilizador).exists():
            raise serializers.ValidationError("Já estás inscrito neste evento.")

        return EventoInscricao.objects.create(**validated_data)
from rest_framework import serializers
from .models import Evento, EventoInscricao
from django.contrib.auth import get_user_model
from accounts.models import UserProfile

User = get_user_model()


class EventoSerializer(serializers.ModelSerializer):
    created_by = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Evento
        fields = (
            'id', 'title', 'local','description', 'date', 'hours', 'capacity', 'paid',
            'price', 'imagem', 'status', 'created_by', 
        )

    def get_created_by(self, obj):
        user = obj.created_by
        try:
            profile = UserProfile.objects.get(user=user)
            return {
                "id": user.id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "image": profile.image
            }
        except UserProfile.DoesNotExist:
            return {
                "id": user.id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "image": ""
            }

    def validate_capacity(self, value):
        if value is not None and value < 0:
            raise serializers.ValidationError("A capacidade deve ser um número positivo ou deixada em branco para eventos ilimitados.")
        return value


class EventoInscricaoSerializer(serializers.ModelSerializer):
    registered_user = serializers.SerializerMethodField()
    evento = serializers.SerializerMethodField()

    class Meta:
        model = EventoInscricao
        fields = ['id', 'registered_user', 'evento', 'inscricao_status', 'created_at']
        read_only_fields = ['registered_user', 'evento', 'created_at']

    def get_registered_user(self, obj):
        user = obj.registered_user
        try:
            profile = UserProfile.objects.get(user=user)
            return {
                "username": user.username,
                "id": user.id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "image": profile.image.url if profile.image else "",
            }
        except UserProfile.DoesNotExist:
            return {
                "username": user.username,
                "id": user.id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "image": "",
            }

    def get_evento(self, obj):
        evento = obj.evento
        if not evento:
            return None
        
        request = self.context.get("request")
        imagem_url = request.build_absolute_uri(evento.imagem.url) if evento.imagem else None
        
        return {
            "id": evento.id,
            "title": evento.title,
            "date": evento.date,
            "imagem": imagem_url,
        }



class EventoInscricaoCreateSerializer(serializers.ModelSerializer):
    registered_user = serializers.HiddenField(default=serializers.CurrentUserDefault())
    evento = serializers.PrimaryKeyRelatedField(queryset=Evento.objects.all())

    class Meta:
        model = EventoInscricao
        fields = ['id', 'registered_user', 'evento', 'inscricao_status', 'created_at']
        read_only_fields = ['inscricao_status', 'created_at']

    def validate(self, data):
        evento = data.get('evento')
        utilizador = self.context['request'].user

        if EventoInscricao.objects.filter(evento=evento, registered_user=utilizador).exists():
            raise serializers.ValidationError({
                "non_field_errors": ["Já estás inscrito neste evento."]
            })

        if not evento.is_unlimited and not evento.vagas_disponiveis():
            raise serializers.ValidationError({
                "non_field_errors": ["Este evento já está cheio."]
            })

        return data

    def create(self, validated_data):
        return EventoInscricao.objects.create(**validated_data)

