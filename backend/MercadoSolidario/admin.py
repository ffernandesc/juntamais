from django.contrib import admin
from .models import SolidarityService, SolidarityProduct, ServiceReview
from django.utils.html import format_html

@admin.register(SolidarityService)
class SolidarityServiceAdmin(admin.ModelAdmin):
    list_display = ('title', 'date', 'description','involves_children', 'status', 'image_display','requester', 'provider')	
    ordering = ('date',)

    def image_display(self, obj):
        if obj.image:
            return format_html('<img src="{}" width="100" />', obj.image.url)
        return "Sem imagem"

    image_display.short_description = 'Imagem'

@admin.register(SolidarityProduct)
class SolidarityProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'image_display', 'date', 'status', 'donor') 
    ordering = ('date',) 

    def image_display(self, obj):
        if obj.image:
            return format_html('<img src="{}" width="100" />', obj.image.url)
        return "Sem imagem"

    image_display.short_description = 'Imagem'

@admin.register(ServiceReview)
class ServiceReviewAdmin(admin.ModelAdmin):
    list_display = ('service', 'evaluator', 'rated_user', 'rating', 'created_at')
    list_filter = ('rating', 'created_at')
   
    