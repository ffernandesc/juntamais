# models.py
from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

# Mercado Solidário - Solicitação de Serviço
class SolidarityService(models.Model):
    STATUS_CHOICES = [
        ('available', 'Disponível'),
        ('pending', 'Aguardando Conclusão'),
        ('completed', 'Indisponível'),
    ]

    title = models.CharField("Título", max_length=255)
    date = models.DateField("Data de Registo", auto_now_add=True)
    involves_children = models.BooleanField("Envolve Crianças?", default=False)
    description = models.TextField("Descrição")
    status = models.CharField(
        "Estado",
        max_length=20,
        choices=STATUS_CHOICES,
        default='available'
    )
    image = models.ImageField("Imagem", upload_to='solidarity_service_images/', blank=True, null=True)

    requester = models.ForeignKey(
        User,
        related_name='requested_services',
        on_delete=models.PROTECT,
        verbose_name="Solicitante"
    )
    provider = models.ForeignKey(
        User,
        related_name='provided_services',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        verbose_name="Prestador"
    )

    def __str__(self):
        return self.title


# Mercado Solidário - Doação de Produto
class SolidarityProduct(models.Model):
    STATUS_CHOICES = [
        ('available', 'Disponível'),
        ('unavailable', 'Indisponível'),
    ]

    name = models.CharField("Nome", max_length=255)
    image = models.ImageField("Imagem", upload_to='solidarity_product_images/', blank=True, null=True)
    status = models.CharField(
        "Estado",
        max_length=20,
        choices=STATUS_CHOICES,
        default='available'
    )
    date = models.DateField("Data de Registo", auto_now_add=True)
    donor = models.ForeignKey(
        User,
        related_name='donated_products',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        verbose_name="Doador"
    )

    def __str__(self):
        return self.name


# Avaliação de Serviço Solidário
class ServiceReview(models.Model):
    service = models.ForeignKey(
        SolidarityService,
        related_name='reviews',
        on_delete=models.PROTECT,
        verbose_name="Serviço"
    )
    evaluator = models.ForeignKey(
        User,
        related_name='given_service_reviews',
        on_delete=models.PROTECT,
        verbose_name="Avaliador"
    )
    rated_user = models.ForeignKey(
        User,
        related_name='received_service_reviews',
        on_delete=models.PROTECT,
        verbose_name="Avaliado"
    )
    rating = models.IntegerField(
        "Classificação",
        choices=[
            (1, 'Péssimo'),
            (2, 'Insuficiente'),
            (3, 'Suficiente'),
            (4, 'Bom'),
            (5, 'Excelente')
        ]
    )
    created_at = models.DateTimeField("Data de Avaliação", auto_now_add=True)

    class Meta:
        unique_together = ('service', 'evaluator', 'rated_user')
        verbose_name = "Avaliação de Serviço"
        verbose_name_plural = "Avaliações de Serviço"

    def __str__(self):
        return f"Avaliação de {self.evaluator.username} para {self.rated_user.username} em {self.service.title}"