package com.broadcast.issuer;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CertificateRepository extends JpaRepository<Certificate, String> {
    Certificate findFirstByOrderByIssuedAtDesc();
}
