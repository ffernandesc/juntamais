from django.urls import path
from .views import (
    GetReclamacoesView,
    GetReclamacaoView,
    CreateReclamacaoView,
    UpdateReclamacaoView,
    DeleteReclamacaoView,
    MyReclamacoesView,
    PedirEdicaoReclamacaoView
)

urlpatterns = [
    # Reclamacao CRUD
    path('reclamacoes/', GetReclamacoesView.as_view(), name='GetReclamacoesView'),
    path('reclamacoes/<int:pk>/', GetReclamacaoView.as_view(), name='GetReclamacaoView'),
    path('reclamacoes/create/', CreateReclamacaoView.as_view(), name='CreateReclamacaoView'),
    path('reclamacoes/update/<int:pk>/', UpdateReclamacaoView.as_view(), name='UpdateReclamacaoView'),
    path('reclamacoes/delete/<int:pk>/', DeleteReclamacaoView.as_view(), name='DeleteReclamacaoView'),
    path('reclamacoes/my/', MyReclamacoesView.as_view(), name='MyReclamacoesView'),
    path('reclamacoes/pedir-edicao/<int:pk>/', PedirEdicaoReclamacaoView.as_view(), name='PedirEdicaoReclamacaoView'),


]
