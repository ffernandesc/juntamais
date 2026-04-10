from django.contrib import admin
from .models import Evento, EventoInscricao


@admin.register(Evento)
class EventoAdmin(admin.ModelAdmin):
    list_display = ('title', 'date', 'hours', 'paid', 'price', 'capacity', 'status', 'created_by', 'is_free', 'is_unlimited', 'imagem', 'local')	
    list_filter = ('paid', 'status', 'date')
    search_fields = ('title', 'description', 'created_by__username')
    autocomplete_fields = ('created_by',)
    readonly_fields = ('is_free', 'is_unlimited')

    def is_free(self, obj):
        return obj.is_free
    is_free.boolean = True
    is_free.short_description = 'Gratuito'

    def is_unlimited(self, obj):
        return obj.is_unlimited
    is_unlimited.boolean = True
    is_unlimited.short_description = 'Ilimitado'


@admin.register(EventoInscricao)
class EventoInscricaoAdmin(admin.ModelAdmin):
    list_display = ('registered_user', 'evento', 'inscricao_status', 'created_at')
    list_filter = ('inscricao_status', 'created_at')
    search_fields = ('registered_user__username', 'evento__title')
    autocomplete_fields = ('registered_user', 'evento')
