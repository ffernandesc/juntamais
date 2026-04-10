from django.urls import path
from . import views


app_name = 'solidarity'

urlpatterns = [
    # Solidarity Services URLs
    path('services/', views.SolidarityServiceListCreateView.as_view(), name='service-list-create'),
    path('services/<int:pk>/', views.SolidarityServiceDetailView.as_view(), name='service-detail'),
    path('services/<int:pk>/update/', views.SolidarityServiceDetailView.as_view(), name='service-update'),
    path('services/<int:pk>/delete/', views.SolidarityServiceDetailView.as_view(), name='service-delete'),
    path("my-services/", views.MyServicesView.as_view(), name="my-services"),
    path('services/<int:pk>/accept-contact/', views.AcceptContactRequestView.as_view(), name='accept-contact'),



    # Service Reviews URLs
    path('services/<int:pk>/reviews/', views.ServiceReviewListCreateView.as_view(), name='service-review-list-create'),
    path('services/<int:pk>/reviews/<int:review_pk>/', views.ServiceReviewDetailView.as_view(), name='service-review-detail'),
    path('services/<int:pk>/reviews/<int:review_pk>/update/', views.ServiceReviewDetailView.as_view(), name='service-review-update'),
    path('services/<int:pk>/reviews/<int:review_pk>/delete/', views.ServiceReviewDetailView.as_view(), name='service-review-delete'),


    # Solidarity Products URLs
    path('products/', views.SolidarityProductListCreateView.as_view(), name='product-list-create'),
    path('products/<int:pk>/', views.SolidarityProductDetailView.as_view(), name='product-detail'),
    path('products/<int:pk>/update/', views.SolidarityProductDetailView.as_view(), name='product-update'),
    path('products/<int:pk>/delete/', views.SolidarityProductDetailView.as_view(), name='product-delete'),
    path("my-products/", views.MyProductsView.as_view(), name="my-products"),
    path('products/<int:pk>/accept-contact/', views.AcceptProductContactView.as_view(), name='accept-product-contact'),


]
