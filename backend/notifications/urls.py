from django.urls import path
from .views import (
    CreateNotificationView,
    NotificationsByPostView,
    MarkAsReadView,
    NotificationsByUserView,
    UserNotificationsForItemsView,
    UnreadNotificationsView,
    RespondToContactRequestView,
    AcceptNotificationView
)

urlpatterns = [
    path('notifications/create/', CreateNotificationView.as_view(), name='create_notification'),
    path('notifications/read/', NotificationsByPostView.as_view(), name='read_notifications_by_post'),
    path('notifications/mark_as_read/', MarkAsReadView.as_view(), name='mark_as_read'),
    path('notifications/by-user/', NotificationsByUserView.as_view(), name='notifications_by_user'), 
    path('notifications/user_notifications_for_items/', UserNotificationsForItemsView.as_view(), name='user_notifications_for_items'),
    path('notifications/get_unread_notifications/', UnreadNotificationsView.as_view(), name='get_unread_notifications'),
    path('notifications/respond/', RespondToContactRequestView.as_view(), name='respond_to_contact_request'),
    path('notifications/<int:pk>/accept/', AcceptNotificationView.as_view(), name='accept-notification'),

]
