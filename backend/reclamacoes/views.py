# reclamacoes/views.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .models import Reclamacao
from .serializers import (
    ReclamacaoSerializer,
    ReclamacaoCreateSerializer,
    ReclamacaoUpdateSerializer
    
)

class CreateReclamacaoView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        data = request.data
        files = request.FILES.getlist('ficheiros') or request.FILES.getlist('ficheiros[]')
        data.setlist('ficheiros', files)

        serializer = ReclamacaoCreateSerializer(data=data)
        if serializer.is_valid():
            reclamacao = serializer.save(utilizador=request.user)
            return Response(ReclamacaoSerializer(reclamacao).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



# Read All Reclamacoes
class GetReclamacoesView(APIView):
    def get(self, request):
        reclamacoes = Reclamacao.objects.all()
        serializer = ReclamacaoSerializer(reclamacoes, many=True)
        return Response(serializer.data)

# Read One Reclamacao
class GetReclamacaoView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            reclamacao = Reclamacao.objects.get(pk=pk)
        except Reclamacao.DoesNotExist:
            return Response({"detail": "Reclamação não encontrada."}, status=status.HTTP_404_NOT_FOUND)

        serializer = ReclamacaoSerializer(reclamacao, context={'request': request})
        return Response(serializer.data)

# Update Reclamacao
class UpdateReclamacaoView(APIView):
    def put(self, request, pk):
        try:
            reclamacao = Reclamacao.objects.get(pk=pk)
        except Reclamacao.DoesNotExist:
            return Response({"detail": "Reclamação não encontrada."}, status=status.HTTP_404_NOT_FOUND)

        serializer = ReclamacaoUpdateSerializer(reclamacao, data=request.data)
        if serializer.is_valid():
            serializer.save()

            # atualizar mensagem_conclusao (se existir)
            if "mensagem_conclusao" in request.data:
                reclamacao.mensagem_conclusao = request.data["mensagem_conclusao"]
                reclamacao.save()

            updated_reclamacao = Reclamacao.objects.get(pk=pk)
            return Response(ReclamacaoSerializer(updated_reclamacao).data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



# Delete Reclamacao
class DeleteReclamacaoView(APIView):
    def delete(self, request, pk):
        try:
            reclamacao = Reclamacao.objects.get(pk=pk)
        except Reclamacao.DoesNotExist:
            return Response({"detail": "Reclamação não encontrada."}, status=status.HTTP_404_NOT_FOUND)

        reclamacao.delete()
        return Response({"detail": "Reclamação apagada com sucesso."}, status=status.HTTP_204_NO_CONTENT)
    
class MyReclamacoesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        reclamacoes = Reclamacao.objects.filter(utilizador=request.user)
        serializer = ReclamacaoSerializer(reclamacoes, many=True, context={'request': request})
        return Response(serializer.data)

class PedirEdicaoReclamacaoView(APIView):
    def post(self, request, pk):
        try:
            reclamacao = Reclamacao.objects.get(pk=pk)
            motivo = request.data.get("motivo", "")
            reclamacao.pedido_edicao = True
            reclamacao.motivo_pedido_edicao = motivo
            reclamacao.save()
            return Response({"detail": "Pedido de edição enviado com sucesso."})
        except Reclamacao.DoesNotExist:
            return Response({"detail": "Reclamação não encontrada."}, status=status.HTTP_404_NOT_FOUND)