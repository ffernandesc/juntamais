from django.test import TestCase
from rest_framework.test import APIClient
from django.contrib.auth.models import User
from accounts.models import UserProfile
from deaths.models import Death
from rest_framework import status
from django.utils import timezone
from datetime import timedelta

class DeathAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Create users
        self.creator = User.objects.create_user(username='creator', password='pass')
        self.deceased_user = User.objects.create_user(username='deceased_user', password='pass')
        self.other_user = User.objects.create_user(username='other_user', password='pass')

        # Create user profiles with required fields
        self.creator_profile, _ = UserProfile.objects.get_or_create(
            user=self.creator,
            defaults={
                'phone_number': 912345678,  # Required field
                'address': 'Creator Address',
                'postal_code': '1234-567',
                'birthday': timezone.now().date()
            }
        )
        self.deceased_profile, _ = UserProfile.objects.get_or_create(
            user=self.deceased_user,
            defaults={
                'phone_number': 987654321,  # Required field
                'address': 'Deceased Address',
                'postal_code': '7654-321',
                'birthday': timezone.now().date()
            }
        )

        # Create death note
        self.death = Death.objects.create(
            user=self.deceased_profile,
            created_by=self.creator,
            death_date=timezone.now().date(),
            funeral_datetime=timezone.now() + timedelta(days=1),
            funeral_location="Cemetery A"
        )

    def authenticate(self, user):
        self.client.force_authenticate(user=user)

    def test_get_active_deaths(self):
        """Test that active deaths are returned"""
        self.authenticate(self.creator)
        response = self.client.get('/deaths/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(len(response.data) > 0)

    def test_get_expired_deaths_not_returned(self):
        """Test that expired deaths are not returned and marked inactive"""
        self.death.created_at = timezone.now() - timedelta(days=8)
        self.death.save()
        self.authenticate(self.creator)
        response = self.client.get('/deaths/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 0)

    def test_create_death(self):
        """Test creating a new death note"""
        self.authenticate(self.creator)
        data = {
            "user_id": self.deceased_profile.id,
            "death_date": timezone.now().date(),
            "funeral_datetime": (timezone.now() + timedelta(days=1)).isoformat(),
            "funeral_location": "Cemetery B"
        }
        response = self.client.post('/deaths/create/', data)
        
        # Basic assertions
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['funeral_location'], 'Cemetery B')
        
        # Optional: Assert that user was correctly assigned by checking DB directly
        death_note = Death.objects.get(id=response.data['id'])
        self.assertEqual(death_note.user.id, self.deceased_profile.id)
        

    def test_create_death_missing_fields(self):
        """Test create fails with missing fields"""
        self.authenticate(self.creator)
        data = {
            "user_id": self.deceased_profile.id,
            # Missing required fields
        }
        response = self.client.post('/deaths/create/', data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_update_death(self):
        """Test updating an existing death note"""
        self.authenticate(self.creator)
        data = {
            "id": self.death.id,
            "funeral_location": "Updated Cemetery"
        }
        response = self.client.put('/deaths/update/', data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['funeral_location'], "Updated Cemetery")

    def test_update_death_not_created_by_user(self):
        """Test only creator can update"""
        self.authenticate(self.other_user)
        data = {
            "id": self.death.id,
            "funeral_location": "Should Not Work"
        }
        response = self.client.put('/deaths/update/', data)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_update_expired_death(self):
        """Test cannot update expired death note"""
        self.authenticate(self.creator)
        self.death.created_at = timezone.now() - timedelta(days=8)
        self.death.save()
        data = {
            "id": self.death.id,
            "funeral_location": "Should Fail"
        }
        response = self.client.put('/deaths/update/', data)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_update_inactive_death(self):
        """Test cannot update inactive death note"""
        self.authenticate(self.creator)
        self.death.active = False
        self.death.save()
        data = {
            "id": self.death.id,
            "funeral_location": "Should Fail"
        }
        response = self.client.put('/deaths/update/', data)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)