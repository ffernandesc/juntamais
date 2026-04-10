from django.db.models import Avg, Count
from rest_framework import serializers
from .models import SolidarityService, SolidarityProduct, ServiceReview
from django.contrib.auth.models import User

class SolidarityServiceSerializer(serializers.ModelSerializer):
    requester_username = serializers.CharField(source='requester.username', read_only=True)
    requester_rating = serializers.SerializerMethodField()
    requester_service_count = serializers.SerializerMethodField()
    provider_id = serializers.IntegerField(source='provider.id', read_only=True)

    class Meta:
        model = SolidarityService
        fields = ['id', 'title', 'date', 'involves_children', 'description',
                  'status', 'image',  'requester_id', 'requester_username', 'requester_rating', 'requester_service_count', 'provider_id' ]

    def get_requester_rating(self, obj):
        reviews = obj.requester.received_service_reviews.all()
        if reviews.exists():
            total = sum([r.rating for r in reviews])
            return round(total / reviews.count(), 1)
        return "Sem avaliação"

    def get_requester_service_count(self, obj):
        return obj.requester.requested_services.count() + obj.requester.provided_services.count()


class SolidarityProductSerializer(serializers.ModelSerializer):
    donor_username = serializers.CharField(source='donor.username', read_only=True)
    donor_rating = serializers.SerializerMethodField()
    donor_donation_count = serializers.SerializerMethodField()

    class Meta:
        model = SolidarityProduct
        fields = [
            'id', 'name', 'image', 'status', 'date', 'donor_id', 
            'donor_username', 'donor_rating', 'donor_donation_count'
        ]

    def get_donor_rating(self, obj):
        reviews = obj.donor.received_service_reviews.all()
        if reviews.exists():
            total = sum([r.rating for r in reviews])
            return round(total / reviews.count(), 1)
        return "Sem Avaliação"

    def get_donor_donation_count(self, obj):
        return obj.donor.donated_products.count()


class ServiceReviewSerializer(serializers.ModelSerializer):
    evaluator = serializers.ReadOnlyField(source='evaluator.username')
    rated_user_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        write_only=True,
        source='rated_user'
    )
    rated_user_username = serializers.ReadOnlyField(source='rated_user.username')

    class Meta:
        model = ServiceReview
        fields = ['id', 'service', 'evaluator', 'rated_user_id', 'rated_user_username', 'rating', 'created_at']
        read_only_fields = ['created_at', 'evaluator', 'rated_user_username']