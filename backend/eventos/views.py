from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticatedOrReadOnly, IsAuthenticated
from django.shortcuts import get_object_or_404
from rest_framework.exceptions import ValidationError

from .models import Evento, EventoInscricao
from .serializers import EventoSerializer, EventoInscricaoSerializer, EventoInscricaoCreateSerializer


class EventoListCreateView(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self, request):
        if request.user.is_staff:
            eventos = Evento.objects.all()
        else:
            eventos = Evento.objects.filter(status=True)
        serializer = EventoSerializer(eventos, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        serializer = EventoSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save(created_by=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class MyEventosView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        inscricoes = EventoInscricao.objects.filter(registered_user=request.user)
        serializer = EventoInscricaoSerializer(inscricoes, many=True, context={'request': request})
        return Response(serializer.data)


class EventoUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        return get_object_or_404(Evento, pk=pk)

    def put(self, request, pk):
        evento = self.get_object(pk)
        serializer = EventoSerializer(evento, data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class EventoInscricaoListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.is_staff:
            inscricoes = EventoInscricao.objects.all()
        else:
            inscricoes = EventoInscricao.objects.filter(registered_user=request.user)
        serializer = EventoInscricaoSerializer(inscricoes, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        serializer = EventoInscricaoCreateSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            try:
                serializer.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            except IntegrityError:
                raise ValidationError({"non_field_errors": ["Já estás inscrito neste evento."]})
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



class EventoInscricaoUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, pk):
        inscricao = get_object_or_404(EventoInscricao, pk=pk)

        if not request.user.is_staff:
            return Response({"detail": "Apenas funcionários podem alterar o estado."}, status=status.HTTP_403_FORBIDDEN)

        serializer = EventoInscricaoSerializer(inscricao, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



class EventoInscricaoDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        inscricao = get_object_or_404(EventoInscricao, pk=pk, registered_user=request.user)
        inscricao.delete()
        return Response({"detail": "Inscrição cancelada com sucesso."}, status=status.HTTP_204_NO_CONTENT)
    
class EventoDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        evento = get_object_or_404(Evento, pk=pk)
        serializer = EventoSerializer(evento, context={'request': request})
        return Response(serializer.data)

    def put(self, request, pk):
        evento = get_object_or_404(Evento, pk=pk)

        # Apenas o criador ou admin pode editar
        if evento.created_by != request.user and not request.user.is_staff:
            return Response({"detail": "Sem permissão para editar este evento."}, status=status.HTTP_403_FORBIDDEN)

        serializer = EventoSerializer(evento, data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class EventoDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        evento = get_object_or_404(Evento, pk=pk)

        if request.user != evento.created_by and not request.user.is_staff:
            return Response({"detail": "Sem permissão para eliminar este evento."}, status=status.HTTP_403_FORBIDDEN)

        inscritos = EventoInscricao.objects.filter(evento=evento)
        dados_usuarios = [
            {
                "nome": i.registered_user.get_full_name() or i.registered_user.username,
                "pago": not evento.is_free
            }
            for i in inscritos
        ]

        evento.delete()

        return Response({
            "detail": "Evento eliminado com sucesso.",
            "inscritos": dados_usuarios
        }, status=status.HTTP_200_OK)