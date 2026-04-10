from django.urls import path
from .views import DeathListAPIView, DeathCreateAPIView, DeathUpdateAPIView

urlpatterns = [
    path('deaths/', DeathListAPIView.as_view(), name='death-list'),
    path('deaths/create/', DeathCreateAPIView.as_view(), name='death-create'),
    path('deaths/update/', DeathUpdateAPIView.as_view(), name='death-update'),
]