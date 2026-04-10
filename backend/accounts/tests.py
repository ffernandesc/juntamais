from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from rest_framework import status
from django.urls import reverse
import time
from accounts.models import UserProfile
from accounts.serializers import UserWithProfileSerializer, UserProfileSerializer
from rest_framework.exceptions import ValidationError

class UserProfileTests(TestCase):

    def test_create_user(self):
        user = User.objects.create_user(username="john", password="1234", email="john@example.com")
        self.assertEqual(user.username, "john")
        self.assertTrue(user.check_password("1234"))

    def test_postal_code_validation(self):
        serializer = UserProfileSerializer(data={
            "postal_code": "1234", 
            "phone_number": "123456789",
            "address": "Rua A",
            "birthday": "2000-01-01"
        })
        with self.assertRaises(ValidationError):
            serializer.is_valid(raise_exception=True)

    def test_user_with_profile_serializer(self):
        data = {
            "username": "maria",
            "password": "abc12345",
            "first_name": "Maria",
            "last_name": "Silva",
            "phone_number": 912345678,
            "address": "Rua das Flores",
            "postal_code": "1234-567",
            "birthday": "1990-05-05",
            "address_confirmation": self._generate_dummy_file("comprovativo.pdf"),
        }
        serializer = UserWithProfileSerializer(data=data)
        self.assertTrue(serializer.is_valid(), serializer.errors)
        user = serializer.save()
        self.assertTrue(UserProfile.objects.filter(user=user).exists())

    def _generate_dummy_file(self, name="file.txt"):
        from django.core.files.uploadedfile import SimpleUploadedFile
        return SimpleUploadedFile(name, b"dummy content", content_type="application/pdf")


class PerformanceTest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="testeuser", password="senha123",
            first_name="João", last_name="Silva", email="joao@email.com"
        )
        UserProfile.objects.create(
            user=self.user,
            phone_number="912345678",
            address="Rua Exemplo",
            postal_code="1234-567",
            birthday="2000-01-01",
            status=True
        )
        self.client.login(username="testeuser", password="senha123")

    def test_userprofile_response_time_under_5s(self):
        url = reverse('accounts:user-profile-info')
        start = time.time()
        response = self.client.get(url)
        end = time.time()
        duration = end - start

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertLessEqual(duration, 5, f"Tempo de resposta excedeu 5s: {duration:.2f}s")
