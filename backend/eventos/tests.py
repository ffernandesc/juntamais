from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from django.contrib.auth import get_user_model
from .models import Evento, EventoInscricao

User = get_user_model()

class EventoTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='testeuser', password='password123')
        self.admin = User.objects.create_superuser(username='admin', password='admin123')
        self.evento_data = {
            "title": "Evento Teste",
            "description": "Descrição do evento",
            "date": "2025-05-01",
            "hours": "10:00",
            "capacity": 50,
            "paid": True,
            "price": 10.00,
            "status": True,
        }

    def test_create_evento_autenticado(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post(reverse('eventos-list-create'), self.evento_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Evento.objects.count(), 1)
        self.assertEqual(Evento.objects.first().created_by, self.user)

    def test_create_evento_nao_autenticado(self):
        response = self.client.post(reverse('eventos-list-create'), self.evento_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_list_eventos_para_utilizador_normal(self):
        Evento.objects.create(created_by=self.user, **self.evento_data)
        response = self.client.get(reverse('eventos-list-create'))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_update_evento(self):
        self.client.force_authenticate(user=self.user)
        evento = Evento.objects.create(created_by=self.user, **self.evento_data)
        updated_data = self.evento_data.copy()
        updated_data["title"] = "Evento Atualizado"
        response = self.client.put(reverse('evento-update', args=[evento.id]), updated_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(Evento.objects.get(id=evento.id).title, "Evento Atualizado")

    
    def test_evento_str_representation(self):
        evento = Evento.objects.create(title="Aula de Yoga", description="Aula gratuita", date="2025-05-01",
                                   hours="10:00", created_by=self.user)
        self.assertEqual(str(evento), "Aula de Yoga")

    def test_inscricao_str_representation(self):
        evento = Evento.objects.create(title="Concerto", description="Evento musical", date="2025-06-01",
                                   hours="20:00", created_by=self.user)
        inscricao = EventoInscricao.objects.create(evento=evento, registered_user=self.user)
        self.assertIn("Concerto", str(inscricao))
        self.assertIn(self.user.username, str(inscricao))

    def test_listar_inscricoes_para_user(self):
        self.client.force_authenticate(user=self.user)
        evento = Evento.objects.create(created_by=self.user, **self.evento_data)
        EventoInscricao.objects.create(evento=evento, registered_user=self.user)
        response = self.client.get(reverse('inscricoes-list-create'))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_apagar_inscricao(self):
        self.client.force_authenticate(user=self.user)
        evento = Evento.objects.create(created_by=self.user, **self.evento_data)
        inscricao = EventoInscricao.objects.create(evento=evento, registered_user=self.user)
        response = self.client.delete(reverse('inscricoes-delete', args=[inscricao.id]))
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(EventoInscricao.objects.filter(id=inscricao.id).exists())

    def test_funcionario_pode_alterar_estado_inscricao(self):
        self.client.force_authenticate(user=self.admin)
        evento = Evento.objects.create(created_by=self.admin, **self.evento_data)
        inscricao = EventoInscricao.objects.create(evento=evento, registered_user=self.user)
        response = self.client.put(reverse('inscricoes-update', args=[inscricao.id]),
                               {"inscricao_status": "inscrito"}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        inscricao.refresh_from_db()
        self.assertEqual(inscricao.inscricao_status, "inscrito")

    def test_utilizador_nao_pode_alterar_estado_inscricao(self):
        self.client.force_authenticate(user=self.user)
        evento = Evento.objects.create(created_by=self.user, **self.evento_data)
        inscricao = EventoInscricao.objects.create(evento=evento, registered_user=self.user)
        response = self.client.put(reverse('inscricoes-update', args=[inscricao.id]),
                               {"inscricao_status": "inscrito"}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)



class FluxoCompletoEventoTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="utilizador", password="pass123")
        self.staff = User.objects.create_user(username="staff", password="pass123", is_staff=True)
        self.client = APIClient()

    def test_fluxo_completo_evento_com_inscricoes(self):
        # 1. Criar evento autenticado
        self.client.force_authenticate(user=self.user)
        evento_data = {
            "title": "Aula de Pintura",
            "description": "Curso de arte",
            "date": "2025-07-01",
            "hours": "15:00",
            "capacity": 2,
            "paid": False,
            "price": 0,
            "local": "Casa da Cultura",
            "status": True
        }
        create_response = self.client.post(reverse('eventos-list-create'), evento_data, format='json')
        self.assertEqual(create_response.status_code, 201)
        evento_id = create_response.data['id']

        # 2. Inscrever-se no evento
        inscricao_data = {"evento": evento_id}
        inscricao_response = self.client.post(reverse('inscricoes-list-create'), inscricao_data)
        self.assertEqual(inscricao_response.status_code, 201)

        # 3. Tentar inscrever-se de novo (esperado erro de unicidade)
        duplicate_response = self.client.post(reverse('inscricoes-list-create'), inscricao_data)
        self.assertEqual(duplicate_response.status_code, 400)
        self.assertIn("unique", str(duplicate_response.data).lower())  # <-- correção aqui

        # 4. Atualizar estado da inscrição como funcionário
        inscricao_id = inscricao_response.data['id']
        self.client.force_authenticate(user=self.staff)
        update_response = self.client.put(
            reverse('inscricoes-update', args=[inscricao_id]),
            {"inscricao_status": "inscrito"},
            format='json'
        )
        self.assertEqual(update_response.status_code, 200)
        self.assertEqual(update_response.data['inscricao_status'], 'inscrito')

        # 5. Remover inscrição pelo próprio
        self.client.force_authenticate(user=self.user)
        delete_response = self.client.delete(reverse('inscricoes-delete', args=[inscricao_id]))
        self.assertEqual(delete_response.status_code, 204)
        self.assertFalse(EventoInscricao.objects.filter(id=inscricao_id).exists())

        # 6. Eliminar evento pelo organizador
        delete_evento = self.client.delete(reverse('evento-delete', args=[evento_id]))
        self.assertEqual(delete_evento.status_code, 200)
        self.assertIn("Evento eliminado com sucesso.", delete_evento.data['detail'])
        self.assertEqual(delete_evento.data['inscritos'], [])
