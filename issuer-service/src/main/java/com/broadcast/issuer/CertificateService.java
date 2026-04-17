package com.broadcast.issuer;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;

@Service
public class CertificateService {

    private final CertificateRepository certificateRepository;
    private final RestTemplate restTemplate;

    @Autowired
    public CertificateService(CertificateRepository certificateRepository, RestTemplate restTemplate) {
        this.certificateRepository = certificateRepository;
        this.restTemplate = restTemplate;
    }

    public Certificate issueCertificate(CertificateRequest request) {
        // Find previous certificate for blockchain link
        Certificate lastCert = certificateRepository.findFirstByOrderByIssuedAtDesc();
        String previousHash = lastCert != null ? lastCert.getDigitalSignature() : "0";

        // Capture exactly one timestamp
        LocalDateTime now = LocalDateTime.now();

        // Calculate data exactly as the verifier will see it
        String dataToHash = previousHash + request.getRecipientName() + request.getCourseName() + request.getIssuerInfo() + now.toString();
        String digitalSignature = generateSignature(dataToHash);

        Certificate certificate = new Certificate(
                request.getRecipientName(),
                request.getCourseName(),
                request.getIssuerInfo(),
                digitalSignature,
                previousHash,
                now.toString()
        );

        // Save to DB
        Certificate savedCertificate = certificateRepository.save(certificate);

        // Broadcast Event via HTTP POST
        try {
            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.setContentType(org.springframework.http.MediaType.APPLICATION_JSON);
            
            // Serialize to explicitly calculate Content-Length and avoid chunked transfer
            String jsonPayload = String.format(
                "{\"id\":\"%s\", \"recipientName\":\"%s\", \"courseName\":\"%s\", \"issuerInfo\":\"%s\", \"digitalSignature\":\"%s\", \"previousHash\":\"%s\", \"issuedAt\":\"%s\"}",
                savedCertificate.getId(),
                savedCertificate.getRecipientName(),
                savedCertificate.getCourseName(),
                savedCertificate.getIssuerInfo(),
                savedCertificate.getDigitalSignature(),
                savedCertificate.getPreviousHash(),
                savedCertificate.getIssuedAt()
            );
            
            org.springframework.http.HttpEntity<String> entity = new org.springframework.http.HttpEntity<>(jsonPayload, headers);
            restTemplate.postForEntity("http://localhost:8000/api/verifier/certificates/receive/", entity, String.class);
        } catch (Exception e) {
            System.err.println("Failed to broadcast certificate to verifier: " + e.getMessage());
        }

        return savedCertificate;
    }

    public List<Certificate> getAllCertificates() {
        return certificateRepository.findAll();
    }

    private String generateSignature(String data) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(data.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Error generating digital signature", e);
        }
    }
}
