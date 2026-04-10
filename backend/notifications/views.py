from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.contrib.contenttypes.models import ContentType
from django.contrib.auth import get_user_model
from accounts.models import UserProfile
from .models import Notification
from .serializers import NotificationSerializer

User = get_user_model()



# 1. Create Notification
class CreateNotificationView(APIView):
  
  def post(self, request):
    data = request.data.copy()

    # Preferência para content_type/object_id (versão atualizada)
    content_type_id = data.get("content_type")
    object_id_val = data.get("object_id")

    # Suporte retrocompatível (caso venha post_type/post_id)
    post_type = data.pop("post_type", None)
    post_id = data.pop("post_id", None)

    if not content_type_id and (post_type and post_id):
        try:
            content_type = ContentType.objects.get(model=post_type.lower())
            data['content_type'] = content_type.id
            data['object_id'] = int(post_id)
        except (ContentType.DoesNotExist, ValueError):
            return Response(
                {"error": "Invalid post_type or post_id."},
                status=status.HTTP_400_BAD_REQUEST
            )
    elif not content_type_id or not object_id_val:
        return Response(
            {"error": "Either content_type/object_id or post_type/post_id must be provided."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Define sender como o utilizador autenticado
    data['sender'] = request.user.id

    receiver_id = data.get('receiver')
    if not receiver_id:
        return Response(
            {"error": "Receiver is required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    serializer = NotificationSerializer(data=data, context={'user': request.user})

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



# 2. Mark Notifications as Read
class MarkAsReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        notification_ids = request.data.get('notification_ids', [])
        if not notification_ids:
            return Response({"error": "notification_ids is required."}, status=status.HTTP_400_BAD_REQUEST)

        updated = Notification.objects.filter(
            id__in=notification_ids,
            receiver=request.user
        ).update(estado_leitura=True)

        return Response({"message": f"{updated} notifications marked as read."}, status=status.HTTP_200_OK)

# 3. Read Notifications by Post
class NotificationsByPostView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        post_type = request.GET.get('post_type')
        post_id = request.GET.get('post_id')

        if not post_type or not post_id:
            return Response({"error": "Both post_type and post_id are required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            content_type = ContentType.objects.get(model=post_type.lower())
        except ContentType.DoesNotExist:
            return Response({"error": "Invalid post_type."}, status=status.HTTP_400_BAD_REQUEST)

        notifications = Notification.objects.filter(content_type=content_type, object_id=post_id)
        serializer = NotificationSerializer(notifications, many=True)
        return Response(serializer.data)

# 4. Read Notifications by User
class NotificationsByUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        notifications = Notification.objects.filter(receiver=request.user).select_related('content_type')
        serializer = NotificationSerializer(notifications, many=True)
        return Response(serializer.data)

# 5. User Notifications for Items
class UserNotificationsForItemsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        notifications = Notification.objects.filter(sender=user)

        result = []
        for notification in notifications:
            item = notification.post
            content_type = notification.content_type

            # Skip if content_type or item is missing
            if not content_type or not item:
                continue

            post_type = content_type.model
            post_title = getattr(item, 'title', getattr(item, 'name', str(item)))

            result.append({
                'notification_id': notification.id,
                'status': notification.status or 'pending',
                'post_type': post_type,
                'post_id': notification.object_id,
                'post_title': post_title,
            })

        return Response(result)

# 6. Get Unread Notifications
class UnreadNotificationsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        unread_notifications = Notification.objects.filter(
            receiver=request.user,
            estado_leitura=False
        ).select_related('content_type').order_by("data_envio")

        serializer = NotificationSerializer(unread_notifications, many=True)
        return Response(serializer.data)

# 7. Respond to Contact Request
class RespondToContactRequestView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        notification_id = request.data.get('notification_id')
        action = request.data.get('action')

        if not notification_id or not action:
            return Response(
                {"detail": "notification_id and action are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            notification = Notification.objects.get(
                id=notification_id,
                receiver=request.user,
                estado_leitura=False
            )

            if action == 'accept':
                notification.status = 'accepted'
                notification.estado_leitura = True
                notification.save()

                prestador = notification.sender        # quem pediu o contacto
                solicitador = request.user             # quem aceitou o contacto

                try:
                    profile = UserProfile.objects.get(user=solicitador)
                    phone = profile.phone_number
                except UserProfile.DoesNotExist:
                    phone = "sem contacto"
                if notification.categoria == "donation":
                    mensagem = f"O utilizador {solicitador.username} aceitou partilhar o contacto para recolha do produto. Telemóvel: {phone}"
                else:
                    mensagem = f"O utilizador {solicitador.username} aceitou partilhar o contacto: Telemóvel: {phone}"

                Notification.objects.create(
                    sender=solicitador,
                    receiver=prestador,
                    tipo='2',
                    mensagem=mensagem,
                    estado_leitura=False,
                    status="pending",
                    categoria=notification.categoria,
                    content_type=notification.content_type,
                    object_id=notification.object_id,
                )

                return Response({"detail": "Contacto aceite. Notificação enviada ao prestador."})

            elif action == 'reject':
                notification.status = 'rejected'
                notification.estado_leitura = True
                notification.save()

                return Response({"detail": "Contact request rejected."})

            else:
                return Response(
                    {"detail": "Invalid action. Use 'accept' or 'reject'."},
                    status=status.HTTP_400_BAD_REQUEST
                )

        except Notification.DoesNotExist:
            return Response(
                {"detail": "Notification not found or already read."},
                status=status.HTTP_404_NOT_FOUND
            )


class AcceptNotificationView(APIView):
    def post(self, request, pk):
        try:
            notification = Notification.objects.get(pk=pk)
            notification.status = 'accepted'  # ou outro campo
            notification.save()
            return Response({'message': 'Notificação aceite com sucesso'})
        except Notification.DoesNotExist:
            return Response({'error': 'Notificação não encontrada'}, status=404)