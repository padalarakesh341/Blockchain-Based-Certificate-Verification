package com.broadcast.issuer;

public class CertificateRequest {
    private String recipientName;
    private String courseName;
    private String issuerInfo;

    public String getRecipientName() { return recipientName; }
    public void setRecipientName(String recipientName) { this.recipientName = recipientName; }
    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }
    public String getIssuerInfo() { return issuerInfo; }
    public void setIssuerInfo(String issuerInfo) { this.issuerInfo = issuerInfo; }
}
