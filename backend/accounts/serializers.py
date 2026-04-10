from rest_framework import serializers 
from .models import UserProfile, User, FuncionarioJunta
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


class UserNestedSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('first_name', 'last_name', 'email', 'username','is_staff')


class UserProfileFullSerializer(serializers.ModelSerializer):
    user = UserNestedSerializer() 

    class Meta:
        model = UserProfile
        fields = (
            'user',
            'id',
            'phone_number',
            'address',
            'postal_code',
            'birthday',
            'status',
            'image',
            'address_confirmation',
            'criminal_record'
        )


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model =  User
        fields = ["id", "username", "password", "first_name", "last_name","email"]
        extra_kwargs = {"password": {"write_only": True}}
    
    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user
    


##Serializer que vai retornar os dados do Funcionário
class FuncionarioJuntaSerializer(serializers.ModelSerializer):
    class Meta:
        model = FuncionarioJunta
        fields = (
            'role',
            'user',
            'is_active'
        )
        extra_kwargs = {'user': {"read_only": True}}

#Serializer que vai retornar as informações do utilizador
#Tem uma verificação para saber se o código postal é válido
class UserProfileSerializer(serializers.ModelSerializer):        
    class Meta:
        model = UserProfile
        fields = (
            'user',
            'phone_number',
            'address',
            'postal_code',
            'birthday',
            'status',
            'image',
            'address_confirmation',
            'criminal_record'

        )
        extra_kwargs = {'user': {"read_only": True}}

    def validate_postal_code(self, value):
        length = len(value.strip())
        if length != 8:
            raise serializers.ValidationError("Código-Postal Inválido")
        return value



class UserWithProfileSerializer(serializers.ModelSerializer):
    phone_number = serializers.IntegerField(write_only=True)
    address = serializers.CharField(write_only=True)
    postal_code = serializers.CharField(write_only=True)
    birthday = serializers.DateField(write_only=True)
    image = serializers.ImageField(required=False, allow_null=True, write_only=True)
    address_confirmation = serializers.FileField(required=True, allow_null=False, write_only=True)

    class Meta:
        model = User
        fields = [
            'username',
            'password',
            'email',
            'first_name',
            'last_name',
            'phone_number',
            'address',
            'postal_code',
            'birthday',
            'image',
            'address_confirmation'
        ]
        extra_kwargs = {
            'password': {'write_only': True}
        }


    def create(self, validated_data):
        phone_number = validated_data.pop('phone_number')
        address = validated_data.pop('address')
        postal_code = validated_data.pop('postal_code')
        birthday = validated_data.pop('birthday')
        image = validated_data.pop('image', None)
        address_confirmation = validated_data.pop('address_confirmation')

        user = User.objects.create_user(**validated_data)

        UserProfile.objects.create(
            user=user,
            phone_number=phone_number,
            address=address,
            postal_code=postal_code,
            birthday=birthday,
            image=image,
            address_confirmation=address_confirmation
        )

        return user


class UserProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = (
            'phone_number',
            'address',
            'postal_code',
            'image',
            'address_confirmation',
            'criminal_record'
        )




class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        try:
            profile = UserProfile.objects.get(user=self.user)
            if not profile.status:
                raise serializers.ValidationError("A tua conta ainda não foi aprovada.")
        except UserProfile.DoesNotExist:
            raise serializers.ValidationError("Perfil de utilizador incompleto.")

        return data