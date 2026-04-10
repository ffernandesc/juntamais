from django.test import TestCase
from rest_framework.test import APITestCase, APIClient
from django.urls import reverse
from django.contrib.auth import get_user_model
from .models import SolidarityService, SolidarityProduct, ServiceReview
import tempfile
from django.core.files.uploadedfile import SimpleUploadedFile

User = get_user_model()

class SolidarityServiceModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='testuser', password='pass')
        self.service = SolidarityService.objects.create(
            title='Entrega de Alimentos',
            description='Entrega de cabaz alimentar',
            requester=self.user
        )

    def test_service_creation(self):
        self.assertEqual(str(self.service), 'Entrega de Alimentos')
        self.assertEqual(self.service.status, 'available')
        self.assertEqual(self.service.requester.username, 'testuser')


class SolidarityProductModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='donor', password='pass')
        self.product = SolidarityProduct.objects.create(
            name='Roupa de Criança',
            donor=self.user
        )

    def test_product_creation(self):
        self.assertEqual(str(self.product), 'Roupa de Criança')
        self.assertEqual(self.product.status, 'available')
        self.assertEqual(self.product.donor.username, 'donor')


class ServiceReviewModelTest(TestCase):
    def setUp(self):
        self.requester = User.objects.create_user(username='requester', password='pass')
        self.provider = User.objects.create_user(username='provider', password='pass')
        self.service = SolidarityService.objects.create(
            title='Serviço de Teste',
            requester=self.requester,
            provider=self.provider,
            status='completed'
        )
        self.review = ServiceReview.objects.create(
            service=self.service,
            evaluator=self.requester,
            rated_user=self.provider,
            rating=5,
        )

    def test_review_creation(self):
        self.assertEqual(str(self.review),
                         f"Avaliação de {self.requester.username} para {self.provider.username} em {self.service.title}")
        self.assertEqual(self.review.rating, 5)


class SolidarityServiceAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='apiuser', password='pass')
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)
        self.service_url = reverse('solidarity:service-list-create')

    def test_create_service(self):
        data = {
            'title': 'Transporte Solidário',
            'description': 'Levar utente ao hospital',
            'involves_children': False
        }
        response = self.client.post(self.service_url, data)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(SolidarityService.objects.count(), 1)
        self.assertEqual(SolidarityService.objects.first().requester, self.user)

    def test_list_services(self):
        SolidarityService.objects.create(
            title='Apoio Escolar',
            description='Explicações gratuitas',
            requester=self.user
        )
        response = self.client.get(self.service_url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)


class SolidarityProductAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='donorapi', password='pass')
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)
        self.product_url = reverse('solidarity:product-list-create')

    def test_create_product(self):
        data = {
            'name': 'Brinquedos Usados'
        }
        response = self.client.post(self.product_url, data)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(SolidarityProduct.objects.count(), 1)
        self.assertEqual(SolidarityProduct.objects.first().donor, self.user)

    def test_list_products(self):
        SolidarityProduct.objects.create(
            name='Livros Infantis',
            donor=self.user
        )
        response = self.client.get(self.product_url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

class ServiceReviewAPITest(APITestCase):
    def setUp(self):
        # Create test users
        self.requester = User.objects.create_user(
            username='requester',
            password='testpass123',
            email='requester@example.com'
        )
        self.provider = User.objects.create_user(
            username='provider',
            password='testpass123',
            email='provider@example.com'
        )
        self.another_requester = User.objects.create_user(
            username='another_requester',
            password='testpass123',
            email='another_requester@example.com'
        )
        self.outsider = User.objects.create_user(
            username='outsider',
            password='testpass123'
        )

        # Create a completed service
        self.service = SolidarityService.objects.create(
            title='Home Cleaning Service',
            description='Weekly home cleaning',
            requester=self.requester,
            provider=self.provider,
            status='completed'
        )

        self.client = APIClient()
        self.client.force_authenticate(user=self.requester)
        self.url = reverse('solidarity:service-review-list-create', kwargs={'pk': self.service.pk})

    def test_requester_can_review(self):
        """Test that requester can submit a review"""
        review_data = {
            'rating': 5,
        }
        response = self.client.post(self.url, review_data)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(ServiceReview.objects.count(), 1)
        review = ServiceReview.objects.first()
        self.assertEqual(review.evaluator, self.requester)
        self.assertEqual(review.rated_user, self.provider)
        self.assertEqual(review.rating, 5)

    def test_provider_can_review(self):
        """Test that provider can submit a review"""
        self.client.force_authenticate(user=self.provider)
        review_data = {
            'rating': 4,
        }
        response = self.client.post(self.url, review_data)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(ServiceReview.objects.count(), 1)
        review = ServiceReview.objects.first()
        self.assertEqual(review.evaluator, self.provider)
        self.assertEqual(review.rated_user, self.requester)
        self.assertEqual(review.rating, 4)

    def test_review_denied_if_not_completed(self):
        """Test that reviews can't be submitted for pending services"""
        initial_review_count = ServiceReview.objects.count()
        pending_service = SolidarityService.objects.create(
            title='Pending Service',
            description='This service is pending',
            requester=self.requester,
            provider=self.provider,
            status='pending'
        )
        url = reverse('solidarity:service-review-list-create', kwargs={'pk': pending_service.pk})
        response = self.client.post(url, {
            'rating': 5,
        })
        self.assertEqual(response.status_code, 400)
        self.assertEqual(ServiceReview.objects.count(), initial_review_count)
        self.assertIn('Service must be completed', response.data['detail'])

    def test_review_denied_if_not_involved(self):
        """Test that unrelated users can't submit reviews"""
        initial_review_count = ServiceReview.objects.count()
        self.client.force_authenticate(user=self.outsider)
        response = self.client.post(self.url, {
            'rating': 3,
        })
        self.assertEqual(response.status_code, 403)
        self.assertEqual(ServiceReview.objects.count(), initial_review_count)

    def test_required_fields(self):
        """Test that rating is required"""
        initial_review_count = ServiceReview.objects.count()
        response = self.client.post(self.url)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(ServiceReview.objects.count(), initial_review_count)
        self.assertIn('rating', response.data)

    def test_rating_range_validation(self):
        """Test that rating must be between 1-5"""
        # Create a new service for this test
        new_service = SolidarityService.objects.create(
            title='Another Service for Rating Test',
            description='Testing rating validation',
            requester=self.requester,
            provider=self.provider,
            status='completed'
        )
        url = reverse('solidarity:service-review-list-create', kwargs={'pk': new_service.pk})
        self.client.force_authenticate(user=self.requester)

        # Test invalid rating (0)
        response = self.client.post(url, {'rating': 0})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(ServiceReview.objects.count(), 0)

        # Test invalid rating (6)
        response = self.client.post(url, {'rating': 6})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(ServiceReview.objects.count(), 0)

        # Test valid rating (1)
        response = self.client.post(url, {'rating': 1})
        self.assertEqual(response.status_code, 201)
        self.assertEqual(ServiceReview.objects.count(), 1)

        # Create a new client and authenticate as the provider
        another_client = APIClient()
        another_client.force_authenticate(user=self.provider)

        # Test valid rating (5) with the new client
        response = another_client.post(url, {'rating': 5})
        self.assertEqual(response.status_code, 201)
        self.assertEqual(ServiceReview.objects.count(), 2)



class ServiceReviewDetailAPITest(APITestCase):
    def setUp(self):
        self.user1 = User.objects.create_user(username='u1', password='pass')
        self.user2 = User.objects.create_user(username='u2', password='pass')
        self.client.force_authenticate(user=self.user1)
        self.service = SolidarityService.objects.create(title='Serviço', requester=self.user1, provider=self.user2, status='completed')
        self.review = ServiceReview.objects.create(service=self.service, evaluator=self.user1, rated_user=self.user2, rating=5)
        self.url = reverse('solidarity:service-review-detail', kwargs={'pk': self.service.pk, 'review_pk': self.review.pk})

    def test_get_review_detail(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['rating'], 5)
        self.assertEqual(response.data['evaluator'], 'u1')

class SolidarityProductDeleteAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='deleteuser', password='pass')
        self.client.force_authenticate(user=self.user)
        self.product = SolidarityProduct.objects.create(name='Para Apagar', donor=self.user)
        self.url = reverse('solidarity:product-delete', args=[self.product.pk])

    def test_delete_product(self):
        response = self.client.delete(self.url)
        self.assertEqual(response.status_code, 204)
        self.assertEqual(SolidarityProduct.objects.count(), 0)

class SolidarityServiceUpdateAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='updateuser', password='pass')
        self.client.force_authenticate(user=self.user)
        self.service = SolidarityService.objects.create(
            title='Original',
            description='Desc',
            requester=self.user
        )
        self.url = reverse('solidarity:service-update', args=[self.service.pk])

    def test_update_service(self):
        response = self.client.put(self.url, {
            'title': 'Atualizado',
            'description': 'Nova descrição',
            'involves_children': True,
            'status': 'pending'
        })
        self.assertEqual(response.status_code, 200)
        self.service.refresh_from_db()
        self.assertEqual(self.service.title, 'Atualizado')
        self.assertEqual(self.service.status, 'pending')

class SolidarityServiceStrTest(TestCase):
    def test_str_returns_title(self):
        user = User.objects.create_user(username='john', password='pass')
        service = SolidarityService.objects.create(title='Teste', description='desc', requester=user)
        self.assertEqual(str(service), 'Teste')



class FullSolidarityFlowTest(APITestCase):
    def setUp(self):
        self.requester = User.objects.create_user(username='requester', password='pass')
        self.provider = User.objects.create_user(username='provider', password='pass')

        self.client = APIClient()

    def test_full_flow_service_with_review(self):
        # 1. Requester cria serviço
        self.client.force_authenticate(user=self.requester)
        create_url = reverse('solidarity:service-list-create')
        response = self.client.post(create_url, {
            'title': 'Acompanhamento ao hospital',
            'description': 'Necessário transporte solidário',
            'involves_children': True
        })
        self.assertEqual(response.status_code, 201)
        service_id = response.data['id']

        # 2. Provider é aceite como prestador
        accept_url = reverse('solidarity:accept-contact', args=[service_id])
        self.client.force_authenticate(user=self.requester)
        response = self.client.post(accept_url, {
            'user_id': self.provider.id
        })
        self.assertEqual(response.status_code, 200)

        # 3. Provider tenta avaliar antes de serviço estar "completed" (deve falhar)
        review_url = reverse('solidarity:service-review-list-create', kwargs={'pk': service_id})
        self.client.force_authenticate(user=self.provider)
        response = self.client.post(review_url, {
            'rating': 5
        })
        self.assertEqual(response.status_code, 400)
        self.assertIn("Service must be completed", response.data['detail'])

        # 4. Requester altera serviço para concluído
        update_url = reverse('solidarity:service-update', args=[service_id])
        self.client.force_authenticate(user=self.requester)
        response = self.client.put(update_url, {
            'status': 'completed'
        })
        self.assertEqual(response.status_code, 200)

        # 5. Requester avalia provider com 5
        self.client.force_authenticate(user=self.requester)
        response = self.client.post(review_url, {
            'rating': 5
        })
        self.assertEqual(response.status_code, 201)
