from django.db import models
from django.contrib.auth.models import User


# Create your models here.

#Model da tabela que vai ter as informações do utilizador.
#Este model referencia por FK o model nativo do Django "User"
class UserProfile(models.Model):
    user = models.ForeignKey(User, on_delete=models.PROTECT)
    phone_number = models.IntegerField(unique=True)
    address = models.CharField(max_length=255)
    postal_code = models.CharField(max_length=8)
    birthday = models.DateField()
    status = models.BooleanField(default=False)  #True = enabled / False = Disabled
    image = models.ImageField(blank=True, null=True, upload_to='profile_images/', default='profile_images/default.png')
    address_confirmation = models.FileField(null=True, upload_to='address_confirmations/')
    criminal_record = models.FileField(null=True, upload_to='criminal_records/')
    
    def __str__(self):
        return self.user.username


#Model do Funcionário da junta com as suas informações
#Referencia também por FK o model nativo do Django "User"
class FuncionarioJunta(models.Model):
    user = models.ForeignKey(User, on_delete=models.PROTECT)
    role = models.CharField(max_length=255)
    start_date = models.DateField()
    is_active = models.BooleanField(default=True)