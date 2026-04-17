from rest_framework import serializers
from .models import VerifiedCertificate

class VerifiedCertificateSerializer(serializers.ModelSerializer):
    class Meta:
        model = VerifiedCertificate
        fields = '__all__'
