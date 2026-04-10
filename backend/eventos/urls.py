from django.urls import path
from django.conf import settings
from django.conf.urls.static import static
from .views import (
    EventoListCreateView,
    EventoUpdateView,
    MyEventosView,
    EventoInscricaoListCreateView,
    EventoInscricaoDeleteView,
    EventoInscricaoUpdateView,
    EventoDetailView,
    EventoDeleteView,
)

urlpatterns = [
    path("eventos/", EventoListCreateView.as_view(), name='eventos-list-create'),
    path("eventos/<int:pk>/", EventoDetailView.as_view(), name='evento-detail'),
    path("eventos/<int:pk>/update/", EventoUpdateView.as_view(), name='evento-update'),
    path("meus-eventos/", MyEventosView.as_view(), name='meus-eventos'),
    path("inscricoes/", EventoInscricaoListCreateView.as_view(), name='inscricoes-list-create'),
    path("inscricoes/<int:pk>/", EventoInscricaoDeleteView.as_view(), name='inscricoes-delete'),
    path("inscricoes/<int:pk>/update/", EventoInscricaoUpdateView.as_view(), name='inscricoes-update'),
    path("eventos/<int:pk>/delete/", EventoDeleteView.as_view(), name="evento-delete"),

]
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)