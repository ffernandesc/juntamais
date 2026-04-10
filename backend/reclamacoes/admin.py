from django.contrib import admin
from django.utils.html import format_html, format_html_join
from .models import Reclamacao, ImagemReclamacao

class ImagemReclamacaoInline(admin.TabularInline):
    model = ImagemReclamacao
    extra = 1
    readonly_fields = ['preview']

    def preview(self, obj):
        if obj.imagem:
            return format_html('<img src="{}" width="100" />', obj.imagem.url)
        return "Sem imagem"

    preview.short_description = "Pré-visualização"


@admin.register(Reclamacao)
class ReclamacaoAdmin(admin.ModelAdmin):
    list_display = ('nome', 'data_criacao', 'categoria', 'estado', 'publica', 'preview_imagens')
    list_filter = ('categoria', 'estado', 'publica')
    ordering = ('-data_criacao',)
    date_hierarchy = 'data_criacao'
    readonly_fields = ('data_criacao', 'data_atualizacao', 'preview_imagens')
    inlines = [ImagemReclamacaoInline]

    fieldsets = (
        (None, {
            'fields': ('nome', 'descricao', 'publica', 'utilizador')
        }),
        ('Informação Adicional', {
            'fields': ('categoria', 'estado', 'preview_imagens')
        }),
        ('Datas', {
            'fields': ('data_criacao', 'data_atualizacao'),
            'classes': ('collapse',)
        }),
    )

    def preview_imagens(self, obj):
        imagens = obj.imagens.all()
        if imagens:
            return format_html_join(
                '\n', '<img src="{}" width="100" style="margin-right:10px;" />',
                ((img.imagem.url,) for img in imagens)
            )
        return "Sem imagens"

    preview_imagens.short_description = "Imagens"

    def save_model(self, request, obj, form, change):
        if not obj.pk and not obj.utilizador_id:
            obj.utilizador = request.user
        super().save_model(request, obj, form, change)
