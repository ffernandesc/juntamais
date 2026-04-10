from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model
from django.contrib.contenttypes.models import ContentType
from .models import Notification
from MercadoSolidario.models import SolidarityService


User = get_user_model()

class NotificationTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='testuser', password='password')
        self.sender = User.objects.create_user(username='senderuser', password='password')
        
        self.client.login(username='testuser', password='password')
        
        self.solidarity_service = SolidarityService.objects.create(
            title="Test Service", 
            description="A test service.",
            requester=self.user  
        )

    def test_create_notification(self):
        url = reverse('create_notification')
        data = {
            'mensagem': 'Test message',
            'tipo': 'pedido_contacto',
            'estado_leitura': False,
            'status': 'pending',
            'categoria': 'service',
            'post_type': 'solidarityservice',  
            'post_id': self.solidarity_service.id, 
            'sender': self.user.id,              
            'receiver': self.sender.id           
        }

        try:
            content_type = ContentType.objects.get(model=data['post_type'].lower())
        except ContentType.DoesNotExist:
            self.fail(f"ContentType for model {data['post_type']} does not exist.")
        
        response = self.client.post(url, data, format='json')

        print(response.data) 

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Notification.objects.count(), 1)

        notification = Notification.objects.first()
        self.assertEqual(notification.content_type, content_type)
        self.assertEqual(notification.sender, self.user)
        self.assertEqual(notification.receiver, self.sender)
    
    def test_mark_as_read(self):
        notification = Notification.objects.create(
            sender=self.sender,
            receiver=self.user,
            mensagem="Test",
            tipo="pedido_contacto",
            estado_leitura=False  
        )

        self.assertFalse(notification.estado_leitura)

        url = reverse('mark_as_read') 
        data = {'notification_ids': [notification.id]}  
        response = self.client.post(url, data, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        notification.refresh_from_db()
        self.assertTrue(notification.estado_leitura)
        
    def test_read_notifications_by_user(self):
        Notification.objects.create(
            sender=self.sender,
            receiver=self.user,
            mensagem="Test",
            tipo="pedido_contacto"
        )

        url = reverse('notifications_by_user')
        response = self.client.get(url)

        print(response.data) 

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        
    def test_user_notifications_for_items(self):
        solidarity_service = SolidarityService.objects.create(
            title="Test Service",
            description="A service description",
            requester=self.user  
        )

        # Then create a notification linked to the post
        notification = Notification.objects.create(
            sender=self.user,
            receiver=self.sender,
            mensagem="Notification for item",
            tipo="pedido_contacto",
            estado_leitura=False,
            content_type=ContentType.objects.get_for_model(SolidarityService),
            object_id=solidarity_service.id,
        )

        url = reverse('user_notifications_for_items')  
        response = self.client.get(url)

        print(response.data) 

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

        data = response.data[0]
        self.assertEqual(data['notification_id'], notification.id)
        self.assertEqual(data['post_id'], solidarity_service.id)
        self.assertEqual(data['post_title'], solidarity_service.title)
        self.assertEqual(data['post_type'], 'solidarityservice')

    
    def test_get_unread_notifications(self):
        Notification.objects.create(
            sender=self.sender,
            receiver=self.user,
            mensagem="Test unread",
            tipo="pedido_contacto",
            estado_leitura=False
        )
        
        Notification.objects.create(
            sender=self.sender,
            receiver=self.user,
            mensagem="Test unread",
            tipo="pedido_contacto",
            estado_leitura=True
        )

        url = reverse('get_unread_notifications')
        response = self.client.get(url)

        print(f"\n\nUnread: {response.data} acabou aqui")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        
    def test_respond_to_contact_request_accept(self):
        notification = Notification.objects.create(
            sender=self.sender,
            receiver=self.user,
            mensagem="Test request",
            tipo="pedido_contacto",
            estado_leitura=False
        )

        url = reverse('respond_to_contact_request')
        data = {'notification_id': notification.id, 'action': 'accept'}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        notification.refresh_from_db()
        self.assertEqual(notification.status, 'accepted')
        self.assertTrue(notification.estado_leitura)

