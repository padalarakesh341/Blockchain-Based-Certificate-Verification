package com.broadcast.issuer;

import jakarta.persistence.*;

@Entity
@Table(name = "certificates")
public class Certificate {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String recipientName;

    @Column(nullable = false)
    private String courseName;

    @Column(nullable = false)
    private String issuerInfo;

    @Column(nullable = false, length = 1000)
    private String digitalSignature;

    @Column(nullable = false, length = 1000)
    private String previousHash;

    @Column(nullable = false)
    private String issuedAt;

    public Certificate() {
    }

    public Certificate(String recipientName, String courseName, String issuerInfo, String digitalSignature, String previousHash, String issuedAt) {
        this.recipientName = recipientName;
        this.courseName = courseName;
        this.issuerInfo = issuerInfo;
        this.digitalSignature = digitalSignature;
        this.previousHash = previousHash;
        this.issuedAt = issuedAt;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getRecipientName() { return recipientName; }
    public void setRecipientName(String recipientName) { this.recipientName = recipientName; }
    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }
    public String getIssuerInfo() { return issuerInfo; }
    public void setIssuerInfo(String issuerInfo) { this.issuerInfo = issuerInfo; }
    public String getDigitalSignature() { return digitalSignature; }
    public void setDigitalSignature(String digitalSignature) { this.digitalSignature = digitalSignature; }
    public String getPreviousHash() { return previousHash; }
    public void setPreviousHash(String previousHash) { this.previousHash = previousHash; }
    public String getIssuedAt() { return issuedAt; }
    public void setIssuedAt(String issuedAt) { this.issuedAt = issuedAt; }
}
