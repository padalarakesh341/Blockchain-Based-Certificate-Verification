package com.broadcast.issuer;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class CertificateServiceTest {

    private CertificateRepository repository;
    private RestTemplate restTemplate;
    private CertificateService service;

    @BeforeEach
    void setUp() {
        repository = mock(CertificateRepository.class);
        restTemplate = mock(RestTemplate.class);
        service = new CertificateService(repository, restTemplate);
    }

    @Test
    void testIssueCertificate_genesisBlock() {
        // Arrange: No previous certificate exists
        when(repository.findFirstByOrderByIssuedAtDesc()).thenReturn(null);
        when(repository.save(any(Certificate.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CertificateRequest request = new CertificateRequest();
        request.setRecipientName("Satoshi");
        request.setCourseName("Blockchain 101");
        request.setIssuerInfo("Satoshi Academy");

        // Act
        Certificate result = service.issueCertificate(request);

        // Assert
        assertNotNull(result);
        assertEquals("0", result.getPreviousHash()); // Genesis block
        assertEquals("Satoshi", result.getRecipientName());
        assertNotNull(result.getDigitalSignature());

        // Verify it was saved
        verify(repository, times(1)).save(result);

        // Verify broadcast via RestTemplate
        verify(restTemplate, times(1)).postForEntity(
                eq("http://localhost:8000/api/verifier/certificates/receive/"),
                eq(result),
                eq(String.class)
        );
    }

    @Test
    void testIssueCertificate_chainedBlock() {
        // Arrange: Previous certificate exists
        Certificate prevCert = new Certificate();
        prevCert.setDigitalSignature("abc123hash");
        when(repository.findFirstByOrderByIssuedAtDesc()).thenReturn(prevCert);
        when(repository.save(any(Certificate.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CertificateRequest request = new CertificateRequest();
        request.setRecipientName("Alice");
        request.setCourseName("Advanced Cryptography");
        request.setIssuerInfo("Crypto University");

        // Act
        Certificate result = service.issueCertificate(request);

        // Assert
        assertNotNull(result);
        assertEquals("abc123hash", result.getPreviousHash());
        assertNotNull(result.getDigitalSignature());
    }
}
