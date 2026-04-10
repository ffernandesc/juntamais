from django.db import models
from django.contrib.auth.models import User

class Reclamacao(models.Model):
    CATEGORIA_CHOICES = [
        ('infraestrutura', 'Infraestrutura'),
        ('saneamento', 'Saneamento'),
        ('outras', 'Outras'),
    ]
    ESTADO_CHOICES = [
        ('publicada', 'Publicada'),
        ('em_resolucao', 'Em Resolução'),
        ('resolvida', 'Resolvida'),
    ]

    nome = models.CharField(max_length=255)
    descricao = models.TextField()
    categoria = models.CharField(max_length=20, choices=CATEGORIA_CHOICES)
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default='publicada')
    publica = models.BooleanField(default=True)
    data_criacao = models.DateTimeField(auto_now_add=True)
    data_atualizacao = models.DateTimeField(auto_now=True)
    utilizador = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reclamacoes_feitas')
    pedido_edicao = models.BooleanField(default=False) 
    motivo_pedido_edicao = models.TextField(blank=True, null=True)
    mensagem_conclusao = models.TextField(blank=True, null=True)


    def __str__(self):
        return self.nome


class ImagemReclamacao(models.Model):
    reclamacao = models.ForeignKey(Reclamacao, on_delete=models.CASCADE, related_name='imagens')
    imagem = models.FileField(upload_to='reclamacoes_images/')

    def __str__(self):
        return f"Imagem de {self.reclamacao.nome}"
