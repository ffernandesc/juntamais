from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from .models import Reclamacao
from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile



class ReclamacaoAPITestCase(APITestCase):
    def setUp(self):
        self.utilizador = User.objects.create_user(username='testuser', password='123')
        self.reclamacao = Reclamacao.objects.create(
            nome="Buraco na estrada",
            descricao="Há um buraco enorme na estrada N23",
            categoria="infraestrutura",
            estado="publicada",
            publica=True,
            utilizador=self.utilizador
        )

    def test_criar_reclamacao(self):
        url = reverse('CreateReclamacaoView')
        self.client.force_authenticate(user=self.utilizador)
        data = {
        "nome": "Falta de iluminação",
        "descricao": "Rua escura e perigosa.",
        "categoria": "infraestrutura",
        "publica": True,
        "ficheiros": [SimpleUploadedFile("test.jpg", b"file_content", content_type="image/jpeg")]
    }
        response = self.client.post(url, data, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['nome'], "Falta de iluminação")

    def test_listar_reclamacoes(self):
        url = reverse('GetReclamacoesView')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data), 1)


    def test_atualizar_reclamacao(self):
        url = reverse('UpdateReclamacaoView', args=[self.reclamacao.id])
        data = {
            "nome": "Buraco ainda maior",
            "descricao": "O buraco está pior.",
            "categoria": "infraestrutura",
            "estado": "em_resolucao",
            "publica": True
        }
        response = self.client.put(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.reclamacao.refresh_from_db()
        self.assertEqual(self.reclamacao.nome, "Buraco ainda maior")
        self.assertEqual(self.reclamacao.estado, "em_resolucao")

    def test_apagar_reclamacao(self):
        url = reverse('DeleteReclamacaoView', args=[self.reclamacao.id])
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Reclamacao.objects.filter(id=self.reclamacao.id).exists())

    def test_reclamacao_str_representation(self):
        self.assertEqual(str(self.reclamacao), "Buraco na estrada")

    def test_listar_reclamacoes_do_utilizador_autenticado(self):
        url = reverse('MyReclamacoesView')
        self.client.force_authenticate(user=self.utilizador)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['nome'], "Buraco na estrada")



    def test_atualizar_reclamacao_inexistente(self):
        url = reverse('UpdateReclamacaoView', args=[999])
        data = {
        "nome": "Nome inválido",
        "descricao": "Teste",
        "categoria": "outras",
        "estado": "resolvida",
        "publica": False
    }
        response = self.client.put(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_apagar_reclamacao_inexistente(self):
        url = reverse('DeleteReclamacaoView', args=[999])
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


    def test_criar_reclamacao_sem_autenticacao(self):
        url = reverse('CreateReclamacaoView')
        data = {
        "nome": "Sem login",
        "descricao": "Teste",
        "categoria": "infraestrutura",
        "publica": True
    }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

class ReclamacaoFlowComplexoTest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='utilizador', password='123')
        self.client.force_authenticate(user=self.user)

    def test_fluxo_completo_reclamacao(self):
        # 1. Criar reclamação com imagem
        create_url = reverse('CreateReclamacaoView')
        imagem = SimpleUploadedFile("problema.jpg", b"conteudo_imagem", content_type="image/jpeg")
        data = {
            "nome": "Contentor partido",
            "descricao": "O contentor da esquina está danificado.",
            "categoria": "saneamento",
            "publica": True,
            "ficheiros": [imagem]
        }
        response = self.client.post(create_url, data, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        reclamacao_id = response.data['id']
        self.assertEqual(response.data['categoria'], 'saneamento')
        self.assertEqual(len(response.data['imagens']), 1)

        # 2. Pedir edição com motivo
        edicao_url = reverse('PedirEdicaoReclamacaoView', args=[reclamacao_id])
        response = self.client.post(edicao_url, {"motivo": "Preciso alterar a descrição"})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("Pedido de edição enviado", response.data['detail'])

        # 3. Atualizar estado da reclamação para "resolvida" com mensagem
        update_url = reverse('UpdateReclamacaoView', args=[reclamacao_id])
        response = self.client.put(update_url, {
            "nome": "Contentor partido",
            "descricao": "Resolvido pela câmara",
            "categoria": "saneamento",
            "estado": "resolvida",
            "publica": True,
            "mensagem_conclusao": "O contentor foi substituído."
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['estado'], 'resolvida')
        self.assertEqual(response.data['mensagem_conclusao'], "O contentor foi substituído.")

        # 4. Verificar que aparece nas reclamações do utilizador autenticado
        my_reclamacoes_url = reverse('MyReclamacoesView')
        response = self.client.get(my_reclamacoes_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['nome'], "Contentor partido")

        # 5. Apagar a reclamação
        delete_url = reverse('DeleteReclamacaoView', args=[reclamacao_id])
        response = self.client.delete(delete_url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        # 6. Confirmar que foi apagada
        get_url = reverse('GetReclamacaoView', args=[reclamacao_id])
        response = self.client.get(get_url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


