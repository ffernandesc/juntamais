from accounts.serializers import UserProfileUpdateSerializer, UserSerializer, UserWithProfileSerializer, UserProfileFullSerializer, UserNestedSerializer, CustomTokenObtainPairSerializer
from accounts.models import UserProfile, User
from rest_framework.response import Response
from rest_framework import status, generics
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.exceptions import NotFound
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from django.db.models import Q
from notifications.models import Notification
from django.contrib.contenttypes.models import ContentType


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class PendingUsersList(APIView):
    permission_classes = [IsAuthenticated, IsAdminUser]

    def get(self, request):
        pending_profiles = UserProfile.objects.filter(
            Q(address_confirmation__isnull=False, status=False) |
            Q(criminal_record__isnull=False)
        ).distinct()
        serializer = UserProfileFullSerializer(pending_profiles, many=True)
        return Response(serializer.data)


class ApproveUser(APIView):
    permission_classes = [IsAuthenticated, IsAdminUser]

    def post(self, request, pk): 
        try:
            profile = UserProfile.objects.get(pk=pk)
            profile.status = True
            profile.save()

            # Criar notificação após aprovação
            Notification.objects.create(
                sender=request.user,
                receiver=profile.user,
                mensagem="O seu registo criminal foi aprovado. Já pode realizar serviços que envolvem menores.",
                tipo="4",  # DOC_APPROVAL Notificação
                estado_leitura=False,
                categoria="service",
                content_type=ContentType.objects.get_for_model(profile),
                object_id=profile.id
            )

            return Response({"detail": "Utilizador aprovado e notificação enviada."})

        except UserProfile.DoesNotExist:
            raise NotFound("Utilizador não encontrado")


class RejectUser(APIView):
    permission_classes = [IsAuthenticated, IsAdminUser]

    def delete(self, request, pk):
        try:
            profile = UserProfile.objects.get(pk=pk)
            user = profile.user
            profile.delete()
            user.delete()
            return Response({"message": "Conta eliminada com sucesso!"})
        except UserProfile.DoesNotExist:
            raise NotFound("Utilizador não encontrado")


class UserProfileInfo(generics.RetrieveUpdateAPIView):
    queryset = UserProfile.objects.all()
    serializer_class = UserProfileFullSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        try:
            return UserProfile.objects.get(user=self.request.user)
        except UserProfile.DoesNotExist:
            return Response({"error": "Utilizador Desconhecido"}, status=status.HTTP_400_BAD_REQUEST)


class UpdateUserInformation(generics.UpdateAPIView):
    queryset = UserProfile.objects.all()
    serializer_class = UserProfileUpdateSerializer 
    permission_classes = [IsAuthenticated]

    def get_object(self):
        try:
            return UserProfile.objects.get(user=self.request.user)
        except UserProfile.DoesNotExist:
            raise NotFound("Perfil de utilizador não encontrado.")
    
    def update(self, request, *args, **kwargs):
        user_profile = self.get_object()

        if not user_profile:
            return Response({"error": "Perfil não encontrado"}, status=status.HTTP_404_NOT_FOUND)

        serializer = self.get_serializer(user_profile, data=request.data, partial=True)

        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Perfil atualizado com sucesso!", "data": serializer.data}, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



class RegisterUserView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserWithProfileSerializer
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print(serializer.errors)  
            return Response(serializer.errors, status=400)
        self.perform_create(serializer)
        return Response(serializer.data, status=201)

class AllUsersList(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        users = User.objects.all()
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)

