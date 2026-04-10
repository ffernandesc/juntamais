from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from notifications.models import Notification
from accounts.models import UserProfile


from django.shortcuts import get_object_or_404
from .models import SolidarityService, SolidarityProduct, ServiceReview
from .serializers import (
    SolidarityServiceSerializer,
    SolidarityProductSerializer,
    ServiceReviewSerializer
)

from django.contrib.auth import get_user_model
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from django.contrib.contenttypes.models import ContentType
from notifications.models import Notification


User = get_user_model()

class SolidarityServiceListCreateView(APIView):
    """
    View for creating a new solidarity service and listing all services.
    """
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self, request):
        services = SolidarityService.objects.all()
        serializer = SolidarityServiceSerializer(services, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        serializer = SolidarityServiceSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save(requester=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SolidarityServiceDetailView(APIView):
    """
    View for retrieving, updating, and deleting a specific solidarity service.
    """
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_object(self, pk):
        return get_object_or_404(SolidarityService, pk=pk)

    def get(self, request, pk):
        service = self.get_object(pk)
        serializer = SolidarityServiceSerializer(service, context={'request': request})
        return Response(serializer.data)

    def put(self, request, pk):
        service = self.get_object(pk)
        serializer = SolidarityServiceSerializer(
            service,
            data=request.data,
            context={'request': request},
            partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        service = self.get_object(pk)
        service.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class MyServicesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        services = SolidarityService.objects.filter(requester=request.user)
        serializer = SolidarityServiceSerializer(services, many=True, context={'request': request})
        return Response(serializer.data)
    
class SolidarityProductListCreateView(APIView):
    """
    View for creating a new solidarity product and listing all products.
    """
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self, request):
        products = SolidarityProduct.objects.all()
        serializer = SolidarityProductSerializer(products, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        serializer = SolidarityProductSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save(donor=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SolidarityProductDetailView(APIView):
    """
    View for retrieving, updating, and deleting a specific solidarity product.
    """
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_object(self, pk):
        return get_object_or_404(SolidarityProduct, pk=pk)

    def get(self, request, pk):
        product = self.get_object(pk)
        serializer = SolidarityProductSerializer(product, context={'request': request})
        return Response(serializer.data)

    def put(self, request, pk):
        product = self.get_object(pk)
        serializer = SolidarityProductSerializer(
            product,
            data=request.data,
            context={'request': request},
            partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        product = self.get_object(pk)
        product.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ServiceReviewListCreateView(APIView):
    """
    View for creating a new service review for a specific service and listing reviews for that service.
    """
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self, request, pk):
        service = get_object_or_404(SolidarityService, pk=pk)
        reviews = ServiceReview.objects.filter(service=service)
        serializer = ServiceReviewSerializer(reviews, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request, pk):
        service = get_object_or_404(SolidarityService, pk=pk)

        # Check if service is completed
        if service.status != 'completed':
            return Response(
                {"detail": "Service must be completed to be reviewed."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if user is requester or provider
        if request.user not in [service.requester, service.provider]:
            return Response(
                {"detail": "Only requester or provider can review this service."},
                status=status.HTTP_403_FORBIDDEN
            )

        # Determine who is being rated
        if request.user == service.requester:
            if not service.provider:
                return Response(
                    {"detail": "Cannot review - no provider assigned."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            rated_user = service.provider
        else:
            rated_user = service.requester

        # Prepare data for serializer
        data = {
            'service': service.pk,
            'rated_user_id': rated_user.pk,
            'rating': request.data.get('rating'),
        }

        serializer = ServiceReviewSerializer(data=data, context={'request': request})
        if serializer.is_valid():
            serializer.save(evaluator=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class MyProductsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        products = SolidarityProduct.objects.filter(donor=request.user)
        serializer = SolidarityProductSerializer(products, many=True, context={'request': request})
        return Response(serializer.data)
    
class ServiceReviewDetailView(APIView):
    """
    View for retrieving, updating, and deleting a specific service review.
    """
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_object(self, pk, review_pk):
        return get_object_or_404(ServiceReview, pk=review_pk, service_id=pk)

    def get(self, request, pk, review_pk):
        review = self.get_object(pk, review_pk)
        serializer = ServiceReviewSerializer(review, context={'request': request})
        return Response(serializer.data)

    def put(self, request, pk, review_pk):
        review = self.get_object(pk, review_pk)
        serializer = ServiceReviewSerializer(review, data=request.data, context={'request': request}, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk, review_pk):
        review = self.get_object(pk, review_pk)
        review.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AcceptContactRequestView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        user_id = request.data.get("user_id")  # vem do frontend
        if not user_id:
            return Response({"error": "ID do utilizador é obrigatório."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(pk=user_id)
            service = SolidarityService.objects.get(pk=pk)

            if service.provider is not None:
                return Response({"error": "Serviço já tem um prestador."}, status=status.HTTP_400_BAD_REQUEST)

            service.provider = user
            service.status = "pending"
            service.save()
            return Response({"message": "Prestador associado com sucesso."}, status=status.HTTP_200_OK)

        except User.DoesNotExist:
            return Response({"error": "Utilizador não encontrado."}, status=status.HTTP_404_NOT_FOUND)
        except SolidarityService.DoesNotExist:
            return Response({"error": "Serviço não encontrado."}, status=status.HTTP_404_NOT_FOUND)



class AcceptProductContactView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        user_id = request.data.get("user_id")  # quem pediu o contacto
        notification_id = request.data.get("notification_id")

        if not user_id:
            return Response({"error": "ID do utilizador é obrigatório."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(pk=user_id)
            product = SolidarityProduct.objects.get(pk=pk)

            existing = Notification.objects.filter(
                content_type=ContentType.objects.get_for_model(SolidarityProduct),
                object_id=product.id,
                sender=request.user,
                receiver=user,
                tipo='2',  # CONTACT_ANSWER
                categoria='donation',
                status='pending'
            )
    

            # Marcar notificação como aceite
            if notification_id:
                try:
                    notification = Notification.objects.get(pk=notification_id, receiver=request.user)
                    notification.status = "accepted"
                    notification.estado_leitura = True
                    notification.save()
                except Notification.DoesNotExist:
                    return Response({"error": "Notificação não encontrada."}, status=status.HTTP_404_NOT_FOUND)

            #  contacto do doador (quem aceitou)
            try:
                profile = UserProfile.objects.get(user=request.user)
                phone = profile.phone_number
            except UserProfile.DoesNotExist:
                phone = "sem contacto"

            mensagem = f"O utilizador {request.user.username} aceitou partilhar o contacto para recolha do produto. Telemóvel: {phone}"

            Notification.objects.create(
                sender=request.user,
                receiver=user,
                tipo='2',
                mensagem=mensagem,
                estado_leitura=False,
                status="pending",
                categoria="donation",
                content_type=ContentType.objects.get_for_model(SolidarityProduct),
                object_id=product.id,
            )

            return Response({"message": "Contacto partilhado com sucesso."}, status=status.HTTP_200_OK)

        except User.DoesNotExist:
            return Response({"error": "Utilizador não encontrado."}, status=status.HTTP_404_NOT_FOUND)
        except SolidarityProduct.DoesNotExist:
            return Response({"error": "Produto não encontrado."}, status=status.HTTP_404_NOT_FOUND)
