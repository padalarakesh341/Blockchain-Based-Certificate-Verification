// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title CertificateLedger
 * @dev Immutable smart contract for storing and verifying student certificates on the Ethereum Blockchain.
 */
contract CertificateLedger {
    
    // Admin who deploys the contract and is authorized to issue/revoke
    address public admin;

    struct CertificateData {
        string certificateId;
        string recipientName;
        string courseName;
        string issuerInfo;
        string digitalSignatureHash;
        uint256 issuedAt;
        bool isRevoked;
        bool exists;
    }

    // Mapping from unique string ID to Certificate Data
    mapping(string => CertificateData) private certificates;
    
    // Mapping from Digital Signature Hash to unique string ID
    mapping(string => string) private hashToId;

    // Events for Audit Trail History
    event CertificateIssued(string indexed certificateId, string indexed digitalSignatureHash, uint256 timestamp);
    event CertificateRevoked(string indexed certificateId, uint256 timestamp);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Access Denied: Only the Institution Admin can perform this action");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    /**
     * @dev Issue a new certificate. Corresponds to [issueCertificate()] Requirement.
     */
    function issueCertificate(
        string memory _certificateId,
        string memory _recipientName,
        string memory _courseName,
        string memory _issuerInfo,
        string memory _digitalSignatureHash
    ) public onlyAdmin {
        require(!certificates[_certificateId].exists, "Error: Certificate ID already exists on the blockchain");
        require(bytes(hashToId[_digitalSignatureHash]).length == 0, "Error: Digital Signature Hash already exists");

        certificates[_certificateId] = CertificateData({
            certificateId: _certificateId,
            recipientName: _recipientName,
            courseName: _courseName,
            issuerInfo: _issuerInfo,
            digitalSignatureHash: _digitalSignatureHash,
            issuedAt: block.timestamp,
            isRevoked: false,
            exists: true
        });

        hashToId[_digitalSignatureHash] = _certificateId;

        emit CertificateIssued(_certificateId, _digitalSignatureHash, block.timestamp);
    }

    /**
     * @dev Retrieve all public data for a certificate. Corresponds to [getCertificateDetails()] Requirement.
     */
    function getCertificateDetails(string memory _certificateId) 
        public 
        view 
        returns (
            string memory recipientName,
            string memory courseName,
            string memory issuerInfo,
            string memory digitalSignatureHash,
            uint256 issuedAt,
            bool isRevoked
        ) 
    {
        require(certificates[_certificateId].exists, "Error: Certificate not found");

        CertificateData memory cert = certificates[_certificateId];
        
        return (
            cert.recipientName,
            cert.courseName,
            cert.issuerInfo,
            cert.digitalSignatureHash,
            cert.issuedAt,
            cert.isRevoked
        );
    }

    /**
     * @dev Verify a certificate by checking its ID and revocation status. Corresponds to [verifyCertificate()] Requirement.
     */
    function verifyCertificateById(string memory _certificateId) public view returns (bool isValid, bool isRevoked, string memory message) {
        if (!certificates[_certificateId].exists) {
            return (false, false, "Certificate does not exist on the blockchain.");
        }
        
        if (certificates[_certificateId].isRevoked) {
            return (false, true, "Certificate has been officially revoked by the Admin.");
        }

        return (true, false, "Certificate is Authentic and Valid.");
    }
    
    /**
     * @dev Verify a certificate by passing the digital signature hash.
     */
    function verifyCertificateByHash(string memory _digitalSignatureHash) public view returns (bool isValid, bool isRevoked, string memory message) {
        string memory certId = hashToId[_digitalSignatureHash];
        if (bytes(certId).length == 0) {
            return (false, false, "Cryptographic Hash not found on the ledger.");
        }
        
        return verifyCertificateById(certId);
    }

    /**
     * @dev Revoke a compromised or invalid certificate. Corresponds to [revokeCertificate()] Requirement.
     */
    function revokeCertificate(string memory _certificateId) public onlyAdmin {
        require(certificates[_certificateId].exists, "Error: Certificate not found");
        require(!certificates[_certificateId].isRevoked, "Error: Certificate is already revoked");

        certificates[_certificateId].isRevoked = true;
        
        emit CertificateRevoked(_certificateId, block.timestamp);
    }
}
