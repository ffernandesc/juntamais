from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

class Evento(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField()
    date = models.DateField()
    hours = models.TimeField(default='00:00')
    capacity = models.PositiveIntegerField(null=True, blank=True)
    paid = models.BooleanField(default=False)
    price = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    imagem = models.ImageField(upload_to="eventes", default="default.png", null=True)
    local = models.CharField(max_length=255, blank=True) 
    status = models.BooleanField(default=False)

    created_by = models.ForeignKey(
        User,
        related_name='eventos_criados',
        on_delete=models.PROTECT,
        verbose_name="Organizador"
    )

    def __str__(self):
        return self.title

    @property
    def is_free(self):
        return not self.paid

    @property
    def is_unlimited(self):
        return self.capacity is None

    def vagas_disponiveis(self):
        if self.is_unlimited:
            return True
        total_inscritos = EventoInscricao.objects.filter(evento=self, inscricao_status='inscrito').count()
        return total_inscritos < self.capacity


class EventoInscricao(models.Model):
    STATUS_CHOICES = [
        ('disponivel', 'Disponível'),
        ('aguardando_pagamento', 'Aguardando Pagamento'),
        ('inscrito', 'Inscrito'),
    ]

    registered_user = models.ForeignKey(User, on_delete=models.PROTECT, related_name="user_registered")
    evento = models.ForeignKey(Evento, on_delete=models.CASCADE, related_name="inscricoes")
    inscricao_status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='disponivel')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('registered_user', 'evento')

    def save(self, *args, **kwargs):
        if not self.pk:
            if self.evento.is_free:
                self.inscricao_status = 'inscrito'
            else:
                self.inscricao_status = 'aguardando_pagamento'
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.registered_user} - {self.evento} ({self.inscricao_status})"