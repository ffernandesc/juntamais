from django.urls import path, include
from . import views
from rest_framework_simplejwt.views import TokenRefreshView

app_name = "accounts"
urlpatterns = [
    path('userprofile/', views.UserProfileInfo.as_view(), name='user-profile-info'),
    path('users/all/', views.AllUsersList.as_view(), name='all-users'),
    path('updateuserprofile/', views.UpdateUserInformation.as_view(), name='update-user-profile-info'),
    path('createuser/', views.RegisterUserView.as_view(), name='register'),
    path('token/', views.CustomTokenObtainPairView.as_view(), name='get_token'),
    path('token/refresh', TokenRefreshView.as_view(), name='refresh_token'),
    path('admin/pending-users/', views.PendingUsersList.as_view(), name='pending-users'),
    path('admin/approve-user/<int:pk>/', views.ApproveUser.as_view(), name='approve-user'),
    path('admin/reject-user/<int:pk>/', views.RejectUser.as_view(), name='reject-user'),
    path('api-auth/', include("rest_framework.urls"))
]

 