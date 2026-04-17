from django.db import models

class VerifiedCertificate(models.Model):
    id = models.CharField(max_length=255, primary_key=True)
    recipientName = models.CharField(max_length=255)
    courseName = models.CharField(max_length=255)
    issuerInfo = models.CharField(max_length=255)
    digitalSignature = models.TextField()
    previousHash = models.TextField(default="0")
    issuedAt = models.DateTimeField()
    received_at = models.DateTimeField(auto_now_add=True)
    is_valid_chain = models.BooleanField(default=False)
    isRevoked = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.courseName} - {self.recipientName} (Valid: {self.is_valid_chain})"
