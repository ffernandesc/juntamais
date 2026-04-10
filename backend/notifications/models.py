from django.db import models
from django.contrib.auth import get_user_model  
from django.contrib.contenttypes.models import ContentType
from django.contrib.contenttypes.fields import GenericForeignKey

User = get_user_model()

class Notification(models.Model):
    mensagem = models.CharField(max_length=255)
    tipo = models.CharField(max_length=40)
    data_envio = models.DateField(auto_now_add=True)
    estado_leitura = models.BooleanField(default=False)

    # FK TO USER
    sender = models.ForeignKey(User, related_name='notifications_sent', on_delete=models.CASCADE, null=True, blank=True)
    receiver = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)

    # Generic relation to any model (service, product, etc.)
    content_type = models.ForeignKey(ContentType, null=True, blank=True, on_delete=models.SET_NULL)
    object_id = models.PositiveIntegerField(null=True, blank=True)
    post = GenericForeignKey('content_type', 'object_id')

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
    ]
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        null=True,
        blank=True
    )

    CATEGORY_CHOICES = [
        ('service', 'Service'),
        ('donation', 'Donation'),
        ('reclamacao', 'Reclamacao'),
    ]
    categoria = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES,
        blank=True
    )
