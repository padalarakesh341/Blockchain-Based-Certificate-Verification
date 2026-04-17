from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import VerifiedCertificateViewSet

router = DefaultRouter()
router.register(r'certificates', VerifiedCertificateViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
