from rest_framework import serializers
from .models import Reclamacao, ImagemReclamacao
from django.contrib.auth.models import User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username']


class ImagemReclamacaoSerializer(serializers.ModelSerializer):
    imagem = serializers.SerializerMethodField()

    class Meta:
        model = ImagemReclamacao
        fields = ['id', 'imagem']

    def get_imagem(self, obj):
        request = self.context.get("request")
        if request:
            return request.build_absolute_uri(obj.imagem.url)
        return obj.imagem.url



class ReclamacaoSerializer(serializers.ModelSerializer):
    utilizador = UserSerializer(read_only=True)
    imagens = ImagemReclamacaoSerializer(many=True, read_only=True)

    class Meta:
        model = Reclamacao
        fields = [
            'id', 'nome', 'descricao', 'categoria', 'estado', 'publica',
            'data_criacao', 'data_atualizacao', 'utilizador', 'imagens',  'pedido_edicao', 'motivo_pedido_edicao', 'mensagem_conclusao'
        ]


class ReclamacaoCreateSerializer(serializers.ModelSerializer):
    ficheiros = serializers.ListField(
        child=serializers.FileField(), write_only=True, required=False
    )

    class Meta:
        model = Reclamacao
        fields = ['nome', 'descricao', 'categoria', 'publica', 'ficheiros']

    def create(self, validated_data):
        ficheiros = validated_data.pop('ficheiros', [])
        reclamacao = Reclamacao.objects.create(**validated_data)
        for ficheiro in ficheiros:
            ImagemReclamacao.objects.create(reclamacao=reclamacao, imagem=ficheiro)
        return reclamacao


class ReclamacaoUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reclamacao
        fields = ['nome', 'descricao', 'categoria', 'estado', 'publica',  'mensagem_conclusao']
        read_only_fields = ['data_criacao', 'data_atualizacao']

