import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';
import { QRCodeCanvas } from 'qrcode.react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import CertificateTemplate from './CertificateTemplate';

const ISSUER_API_URL = 'http://localhost:8080/api/certificates';
const VERIFIER_API_URL = 'http://localhost:8000/api/verifier/certificates/';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [issuedCerts, setIssuedCerts] = useState([]);
  const [verifiedCerts, setVerifiedCerts] = useState([]);
  const [formData, setFormData] = useState({ recipientName: '', courseName: '', issuerInfo: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Hash successfully copied to clipboard!');
  };
  const handleRevoke = async (id) => {
    try {
      await axios.post(`${VERIFIER_API_URL}${id}/revoke/`);
      fetchVerifiedCerts();
      if (verifyResult && verifyResult.cert && verifyResult.cert.id === id) {
          setVerifyResult({...verifyResult, cert: {...verifyResult.cert, isRevoked: true}});
      }
    } catch (err) {
      console.error('Error revoking certificate:', err);
    }
  };

  const certRef = React.useRef(null);

  const handleDownloadPDF = async () => {
    if (!certRef.current) return;
    try {
      // Simulate IPFS uploading
      const mockIPFSHash = "Qm" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      console.log("Simulating IPFS Upload... Pinned as: ", mockIPFSHash);

      const canvas = await html2canvas(certRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [800, 600]
      });
      pdf.addImage(imgData, 'PNG', 0, 0, 800, 600);
      pdf.save(`Certificate_${verifyResult.cert.recipientName.replace(/\s+/g, '_')}.pdf`);
      
      alert(`Certificate Downloaded! \n(Simulated IPFS Hash: ${mockIPFSHash})`);
    } catch (error) {
       console.error("Error generating PDF", error);
    }
  };

  const fetchIssuedCerts = async () => {
    try {
      const response = await axios.get(ISSUER_API_URL);
      const sorted = response.data.sort((a, b) => new Date(b.issuedAt) - new Date(a.issuedAt));
      setIssuedCerts(sorted);
    } catch (err) {
      console.error('Error fetching issued certificates:', err);
    }
  };

  const fetchVerifiedCerts = async () => {
    try {
      const response = await axios.get(VERIFIER_API_URL);
      const data = response.data.results ? response.data.results : response.data;
      const sorted = data.sort((a, b) => new Date(b.issuedAt) - new Date(a.issuedAt));
      setVerifiedCerts(sorted);
    } catch (err) {
      console.error('Error fetching verified certificates:', err);
    }
  };

  useEffect(() => {
    fetchIssuedCerts();
    fetchVerifiedCerts();
    const interval = setInterval(() => {
      fetchIssuedCerts();
      fetchVerifiedCerts();
    }, 5000); // Polling every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await axios.post(ISSUER_API_URL, formData);
      setFormData({ recipientName: '', courseName: '', issuerInfo: '' });
      await fetchIssuedCerts(); 
    } catch (err) {
      console.error('Error issuing certificate:', err);
      setError('Failed to issue certificate. Please make sure the service is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = (e) => {
    e.preventDefault();
    if (!verifyInput.trim()) return;
    
    // Search the verified certs list for the hash
    const cert = verifiedCerts.find(c => c.digitalSignature === verifyInput.trim() || c.id === verifyInput.trim());
    
    if (!cert) {
      setVerifyResult({ status: 'not_found' });
    } else if (cert.isRevoked) {
      setVerifyResult({ status: 'revoked', cert });
    } else if (cert.is_valid_chain) {
      setVerifyResult({ status: 'valid', cert });
    } else {
      setVerifyResult({ status: 'invalid', cert });
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <div className="sidebar glass-panel">
        <div className="brand">
          <div className="brand-icon">⌘</div>
          <h1 style={{ fontSize: '1.2rem' }}>Blockchain-Based Verification</h1>
        </div>
        <nav className="nav-menu">
          <button 
            className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
            onClick={() => setActiveTab('home')}
          >
            <span className="nav-icon" style={{marginRight: '0.8rem'}}>🏠</span> Home Page
          </button>
          <button 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <span className="nav-icon" style={{marginRight: '0.8rem'}}>📊</span> Certificate Dashboard
          </button>
          <button 
            className={`nav-item ${activeTab === 'database' ? 'active' : ''}`}
            onClick={() => setActiveTab('database')}
          >
            <span className="nav-icon" style={{marginRight: '0.8rem'}}>🗄️</span> Database Integration
          </button>
          <button 
            className={`nav-item ${activeTab === 'verify' ? 'active' : ''}`}
            onClick={() => { setActiveTab('verify'); setVerifyResult(null); setVerifyInput(''); }}
          >
            <span className="nav-icon" style={{marginRight: '0.8rem'}}>🛡️</span> Certificate Verification
          </button>
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="main-content">
        
        {/* HOME PAGE TAB */}
        {activeTab === 'home' && (
          <div className="tab-pane fade-in" style={{ gridTemplateColumns: '1fr' }}>
            <div className="glass-panel" style={{ textAlign: 'center', padding: '5rem 2rem', marginTop: '2rem' }}>
              <div className="brand" style={{ justifyContent: 'center', marginBottom: '2rem' }}>
                <div className="brand-icon" style={{ fontSize: '5rem', background: 'linear-gradient(to bottom right, #818cf8, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>⌘</div>
              </div>
              <h1 style={{ fontSize: '2.8rem', marginBottom: '1.5rem', background: 'linear-gradient(to right, #a5b4fc, #e879f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: '800' }}>
                Blockchain-Based Certificate Verification
              </h1>
              <p style={{ fontSize: '1.25rem', color: '#94a3b8', maxWidth: '800px', margin: '0 auto', lineHeight: '1.8' }}>
                The next generation of verifiable, tamper-proof credential issuance. 
                Our platform integrates advanced blockchain methodology with traditional database systems 
                to ensure every generated certificate is permanently engraved and cryptographically secure.
              </p>
              
              <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', marginTop: '4rem' }}>
                <button className="btn-primary" style={{ width: 'auto', padding: '1.2rem 2.5rem', fontSize: '1.1rem' }} onClick={() => setActiveTab('dashboard')}>
                  Go to Dashboard
                </button>
                <button className="btn-primary" style={{ width: 'auto', padding: '1.2rem 2.5rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', fontSize: '1.1rem' }} onClick={() => setActiveTab('verify')}>
                  Verify a Certificate
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CERTIFICATE DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="tab-pane fade-in">
            {!isAdminLoggedIn ? (
              <div className="glass-panel form-panel" style={{ maxWidth: '400px', margin: '0 auto', textAlign: 'center' }}>
                <h2 style={{ marginBottom: '1.5rem' }}>Admin Access Required</h2>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (adminPassword === 'admin123') setIsAdminLoggedIn(true);
                  else alert("Incorrect password");
                }} className="cert-form">
                  <div className="form-group" style={{ textAlign: 'left' }}>
                    <label>Master Password</label>
                    <input type="password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} required placeholder="Enter password..." />
                  </div>
                  <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>Login to Dashboard</button>
                </form>
              </div>
            ) : (
              <>
                <div className="glass-panel form-panel">
                  <h2>Issue New Certificate</h2>
              {error && <div className="error-alert">{error}</div>}
              
              <form onSubmit={handleSubmit} className="cert-form">
                <div className="form-group">
                  <label>Recipient Name</label>
                  <input type="text" name="recipientName" value={formData.recipientName} onChange={handleInputChange} required placeholder="e.g. Satoshi Nakamoto" />
                </div>
                <div className="form-group">
                  <label>Course / Achievement</label>
                  <input type="text" name="courseName" value={formData.courseName} onChange={handleInputChange} required placeholder="e.g. Master of Cryptography" />
                </div>
                <div className="form-group">
                  <label>Issuer Information</label>
                  <input type="text" name="issuerInfo" value={formData.issuerInfo} onChange={handleInputChange} required placeholder="e.g. Genesis University" />
                </div>
                <button type="submit" className="btn-primary" disabled={isLoading}>
                  {isLoading ? 'Minting Block...' : 'Issue to Blockchain'}
                </button>
              </form>
            </div>

            <div className="glass-panel list-panel">
              <h2>Issued Ledger <span className="badge">{issuedCerts.length}</span></h2>
              <div className="cert-list">
                {issuedCerts.length === 0 ? (
                  <div className="empty-state">No certificates minted on the ledger yet.</div>
                ) : (
                  issuedCerts.map((cert) => (
                    <div className="cert-card" key={cert.id}>
                      <div className="cert-card-header">
                        <div className="cert-card-title">{cert.courseName}</div>
                        <div className="cert-card-badge default">Issued</div>
                      </div>
                      <div className="cert-card-detail"><strong>Recipient:</strong> {cert.recipientName}</div>
                      <div className="cert-signature block-hash" title={cert.digitalSignature} style={{ wordBreak: 'break-all', position: 'relative' }}>
                        <span className="hash-label">Hash:</span> {cert.digitalSignature}
                        <button onClick={() => copyToClipboard(cert.digitalSignature)} style={{ position: 'absolute', right: '5px', top: '5px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }} title="Copy Hash">📋</button>
                      </div>
                      <div className="cert-signature block-link" title={cert.previousHash}>
                        <span className="hash-label">Prev:</span> {cert.previousHash === "0" ? "GENESIS" : `${cert.previousHash.substring(0, 48)}...`}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            </>
            )}
          </div>
        )}

        {/* DATABASE INTEGRATION TAB */}
        {activeTab === 'database' && (
          <div className="tab-pane fade-in">
            <div className="glass-panel full-width">
              <div className="header-flex">
                <h2>Database Sync & Blockchain Node</h2>
                <div className="node-status">
                  <span className="pulse-dot"></span> DB Real-time Sync...
                </div>
              </div>
              
              <div className="blockchain-visualizer">
                {verifiedCerts.length === 0 ? (
                  <div className="empty-state">Waiting for blocks...</div>
                ) : (
                  verifiedCerts.map((cert, index) => (
                    <div className={`block-wrapper ${index === 0 ? 'head-block' : ''}`} key={cert.id}>
                      {index !== verifiedCerts.length - 1 && <div className="chain-link"></div>}
                      <div className={`cert-card block-card ${cert.is_valid_chain ? 'valid-block' : 'invalid-block'}`}>
                        <div className="cert-card-header">
                          <div className="cert-card-title">{cert.courseName}</div>
                          {cert.isRevoked ? (
                             <div className="cert-card-badge danger">⚠️ Revoked</div>
                          ) : cert.is_valid_chain ? (
                            <div className="cert-card-badge success">✓ Valid Chain link</div>
                          ) : (
                            <div className="cert-card-badge danger">✗ Broken Chain</div>
                          )}
                        </div>
                        <div className="cert-card-detail"><strong>Recipient:</strong> {cert.recipientName}</div>
                        <div className="cert-card-detail block-time">
                           {new Date(cert.issuedAt).toLocaleString()}
                        </div>
                        <div className="hash-section">
                          <div className="hash-row" title={cert.digitalSignature} style={{ position: 'relative' }}>
                            <span className="hash-label">Current Hash :</span> 
                            <span className="hash-value" style={{ wordBreak: 'break-all' }}>{cert.digitalSignature}</span>
                            <button onClick={() => copyToClipboard(cert.digitalSignature)} style={{ position: 'absolute', right: '5px', top: '10px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }} title="Copy Hash">📋</button>
                          </div>
                          <div className="hash-row" title={cert.previousHash}>
                            <span className="hash-label">Previous Hash:</span> 
                            <span className="hash-value">{cert.previousHash === "0" ? "GENESIS BLOCK" : `${cert.previousHash.substring(0, 48)}...`}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* VERIFY CERTIFICATE TAB */}
        {activeTab === 'verify' && (
          <div className="tab-pane fade-in">
            <div className="glass-panel form-panel" style={{ maxWidth: '800px', margin: '0 auto' }}>
              <h2>Verify a Certificate</h2>
              <p style={{ marginBottom: '1.5rem', color: '#94a3b8' }}>
                Enter the certificate's cryptographic hash (digital signature) or Certificate ID to verify its authenticity on the blockchain ledger.
              </p>
              
              <form onSubmit={handleVerify} className="cert-form">
                <div className="form-group flex-row">
                  <input 
                    type="text" 
                    value={verifyInput} 
                    onChange={(e) => setVerifyInput(e.target.value)} 
                    required 
                    placeholder="Enter Hash or Certificate ID..." 
                    style={{ flex: 1 }}
                  />
                  <button type="submit" className="btn-primary" style={{ width: 'auto', marginLeft: '1rem' }}>
                    Verify
                  </button>
                </div>
              </form>

              {verifyResult && (
                <div className="verify-result" style={{ marginTop: '2.5rem' }}>
                  {verifyResult.status === 'not_found' && (
                    <div className="cert-card invalid-block">
                      <div className="cert-card-header">
                        <div className="cert-card-title">Certificate Not Found</div>
                        <div className="cert-card-badge danger">✗ Error</div>
                      </div>
                      <div className="cert-card-detail" style={{ marginTop: '1rem' }}>
                        No certificate matching this hash or ID exists on the blockchain ledger.
                      </div>
                    </div>
                  )}
                  {verifyResult.status === 'valid' && (
                    <div className="cert-card valid-block">
                      <div className="cert-card-header">
                        <div className="cert-card-title">Authentic Certificate</div>
                        <div className="cert-card-badge success">✓ Verified on Blockchain</div>
                      </div>
                      <div className="cert-card-detail" style={{ marginTop: '1rem', fontSize: '1.1rem' }}>
                        <strong>Recipient:</strong> <span style={{ color: '#fff' }}>{verifyResult.cert.recipientName}</span>
                      </div>
                      <div className="cert-card-detail" style={{ fontSize: '1.1rem' }}>
                        <strong>Course / Achievement:</strong> <span style={{ color: '#fff' }}>{verifyResult.cert.courseName}</span>
                      </div>
                      <div className="cert-card-detail" style={{ fontSize: '1.1rem' }}>
                        <strong>Issuer:</strong> <span style={{ color: '#fff' }}>{verifyResult.cert.issuerInfo}</span>
                      </div>
                      <div className="cert-card-detail">
                        <strong>Issued At:</strong> {new Date(verifyResult.cert.issuedAt).toLocaleString()}
                      </div>
                      <div className="hash-section" style={{ marginTop: '1.5rem', background: 'rgba(0,0,0,0.2)', position: 'relative' }}>
                        <div className="hash-row">
                          <span className="hash-label">Valid Hash:</span> 
                          <span className="hash-value" style={{ color: '#4ade80', wordBreak: 'break-all' }}>{verifyResult.cert.digitalSignature}</span>
                          <button onClick={() => copyToClipboard(verifyResult.cert.digitalSignature)} style={{ position: 'absolute', right: '5px', top: '15px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }} title="Copy Hash">📋</button>
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
                         <div style={{ padding: '0.5rem', background: '#fff', display: 'inline-block', borderRadius: '4px' }}>
                           <QRCodeCanvas value={verifyResult.cert.id} size={96} />
                         </div>
                         <div style={{ display: 'flex', gap: '1rem' }}>
                           <button className="btn-primary" style={{ background: '#3b82f6', border: 'none', width: 'auto' }} onClick={handleDownloadPDF}>
                             Download PDF
                           </button>
                           {isAdminLoggedIn && (
                             <button className="btn-primary" style={{ background: '#ef4444', border: 'none', width: 'auto' }} onClick={() => handleRevoke(verifyResult.cert.id)}>
                               Revoke Certificate
                             </button>
                           )}
                         </div>
                      </div>
                      
                      {/* Hidden PDF template */}
                      <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
                         <CertificateTemplate ref={certRef} cert={verifyResult.cert} />
                      </div>
                    </div>
                  )}
                  {verifyResult.status === 'invalid' && (
                    <div className="cert-card invalid-block">
                      <div className="cert-card-header">
                        <div className="cert-card-title">Invalid Certificate</div>
                        <div className="cert-card-badge danger">✗ Altered / Broken Chain</div>
                      </div>
                      <div className="cert-card-detail" style={{ marginTop: '1rem' }}>
                        <strong>Recipient:</strong> {verifyResult.cert.recipientName}
                      </div>
                      <div className="cert-card-detail">
                        <strong>Course:</strong> {verifyResult.cert.courseName}
                      </div>
                      <div className="cert-card-detail" style={{ marginTop: '1rem', color: '#fca5a5' }}>
                        This certificate exists but fails blockchain validation. Its lineage or contents may have been altered.
                      </div>
                    </div>
                  )}
                  {verifyResult.status === 'revoked' && (
                    <div className="cert-card invalid-block">
                      <div className="cert-card-header">
                        <div className="cert-card-title">Revoked Certificate</div>
                        <div className="cert-card-badge danger">⚠️ Revoked</div>
                      </div>
                      <div className="cert-card-detail" style={{ marginTop: '1rem' }}>
                        <strong>Recipient:</strong> {verifyResult.cert.recipientName}
                      </div>
                      <div className="cert-card-detail" style={{ marginTop: '1rem', color: '#fca5a5' }}>
                        This certificate was officially revoked by the issuing institution.
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;

