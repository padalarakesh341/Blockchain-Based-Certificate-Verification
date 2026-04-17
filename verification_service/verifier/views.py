from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils.dateparse import parse_datetime
from .models import VerifiedCertificate
from .serializers import VerifiedCertificateSerializer
import hashlib
import base64

class VerifiedCertificateViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = VerifiedCertificate.objects.all().order_by('-received_at')
    serializer_class = VerifiedCertificateSerializer

    @action(detail=False, methods=['post'])
    def receive(self, request):
        data = request.data
        print("RECEIVED DATA FROM ISSUER:", data)
        
        # 1. Validation: Compute expected hash
        previous_hash = data.get('previousHash', '0')
        issued_at_str = data.get('issuedAt', '')

        # Fix: ensure variables aren't None before concatenation
        if previous_hash is None:
            previous_hash = '0'
        if issued_at_str is None:
            issued_at_str = ''
            
        recipient_name = data.get('recipientName', '') or ''
        course_name = data.get('courseName', '') or ''
        issuer_info = data.get('issuerInfo', '') or ''

        data_to_hash = previous_hash + recipient_name + course_name + issuer_info + issued_at_str
        expected_hash = base64.b64encode(hashlib.sha256(data_to_hash.encode('utf-8')).digest()).decode('utf-8')
        
        # 2. Validation: check if the previousHash provided actually matches the last valid block inside DB
        last_cert = VerifiedCertificate.objects.order_by('-received_at').first()
        actual_last_hash = last_cert.digitalSignature if last_cert else "0"

        is_valid = True
        if expected_hash != data.get('digitalSignature'):
            is_valid = False
        if previous_hash != actual_last_hash:
            is_valid = False

        # Save the certificate
        parsed_date = parse_datetime(issued_at_str) if issued_at_str else None
        
        cert = VerifiedCertificate.objects.create(
            id=data.get('id'),
            recipientName=data.get('recipientName'),
            courseName=data.get('courseName'),
            issuerInfo=data.get('issuerInfo'),
            digitalSignature=data.get('digitalSignature'),
            previousHash=previous_hash,
            is_valid_chain=is_valid,
            issuedAt=parsed_date
        )
        
        serializer = self.get_serializer(cert)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def revoke(self, request, pk=None):
        cert = self.get_object()
        cert.isRevoked = True
        cert.save()
        return Response({'message': 'Certificate officially revoked', 'id': cert.id})
