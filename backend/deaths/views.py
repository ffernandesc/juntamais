from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.utils import timezone
from datetime import timedelta
from .models import Death, UserProfile
from .serializers import DeathSerializer

class DeathListAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        Death.objects.filter(
            active=True,
            created_at__lt=timezone.now() - timedelta(days=7)
        ).update(active=False)

        deaths = Death.objects.filter(active=True).select_related('user')

        for death in deaths:
            try:
                death.user = death.user.userprofile
            except:
                pass

        serializer = DeathSerializer(deaths, many=True)
        return Response(serializer.data)

        from rest_framework.views import APIView

class DeathCreateAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        data = request.data

        user_id = data.get("user_id")  
        death_date = data.get("death_date")
        funeral_location = data.get("funeral_location")
        funeral_datetime = data.get("funeral_datetime")

        if not all([user_id, death_date, funeral_location, funeral_datetime]):
            return Response({"error": "All fields are required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user_profile = UserProfile.objects.get(id=user_id)
        except UserProfile.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        try:
            death_note = Death.objects.create(
                user=user_profile,
                created_by=request.user,
                death_date=death_date,
                funeral_datetime=funeral_datetime,
                funeral_location=funeral_location
            )
            return Response({
                "id": death_note.id,
                "message": "Death note created successfully",
                "funeral_location": death_note.funeral_location,
                "death_date": death_note.death_date,
                "funeral_datetime": death_note.funeral_datetime,
            }, status=status.HTTP_201_CREATED)

        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class DeathUpdateAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def put(self, request):
        pk = request.data.get('id')
        if not pk:
            return Response({'error': 'Missing "id"'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            death = Death.objects.get(pk=pk)
        except Death.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)

        if death.active and death.created_at + timedelta(days=7) < timezone.now():
            death.active = False
            death.save(update_fields=['active'])
            return Response({'error': 'Note expired'}, status=status.HTTP_403_FORBIDDEN)

        if not death.active:
            return Response({'error': 'Inactive note'}, status=status.HTTP_404_NOT_FOUND)

        if death.created_by != request.user:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)

        serializer = DeathSerializer(death, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)