import React from 'react';
import { QRCodeCanvas } from 'qrcode.react';

const CertificateTemplate = React.forwardRef(({ cert }, ref) => {
  if (!cert) return null;

  return (
    <div 
      ref={ref}
      style={{
        width: '1000px',
        height: '750px',
        padding: '30px',
        background: '#ffffff',
        position: 'relative',
        fontFamily: "'Times New Roman', serif",
        color: '#1a1a1a',
        boxSizing: 'border-box',
        overflow: 'hidden'
      }}
    >
      {/* Intricate Borders */}
      <div style={{
        position: 'absolute',
        top: '15px', left: '15px', right: '15px', bottom: '15px',
        border: '6px double #d4af37',
        borderRadius: '2px',
        pointerEvents: 'none'
      }}></div>
      
      <div style={{
        position: 'absolute',
        top: '25px', left: '25px', right: '25px', bottom: '25px',
        border: '1px solid #d4af37',
        pointerEvents: 'none'
      }}></div>

      {/* Ribbon / Logo background (Subtle watermark) */}
      <div style={{
        position: 'absolute',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        opacity: '0.04',
        pointerEvents: 'none'
      }}>
        <img src="/seal.png" alt="watermark" style={{ width: '500px', height: '500px' }} />
      </div>

      <div style={{ padding: '40px', position: 'relative', zIndex: 10 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <h3 style={{ fontSize: '1.2rem', letterSpacing: '6px', color: '#666', textTransform: 'uppercase', marginBottom: '1rem' }}>
            {cert.issuerInfo}
          </h3>
          <h1 style={{ fontSize: '4.5rem', fontWeight: 'bold', fontFamily: "'Georgia', serif", letterSpacing: '2px', color: '#1a1a1a', margin: '0' }}>
            CERTIFICATE
          </h1>
          <h3 style={{ fontSize: '1.5rem', letterSpacing: '8px', color: '#d4af37', fontWeight: '400', textTransform: 'uppercase', fontStyle: 'italic', marginTop: '0.5rem' }}>
            Of Achievement
          </h3>
        </div>

        <div style={{ textAlign: 'center', marginTop: '3.5rem' }}>
          <p style={{ fontSize: '1.2rem', color: '#555', fontStyle: 'italic', marginBottom: '1rem' }}>This document officially certifies that</p>
          <h2 style={{ fontSize: '3.5rem', fontWeight: 'bold', color: '#000', borderBottom: '1px solid #d4af37', display: 'inline-block', paddingBottom: '0.2rem', marginBottom: '2rem', fontFamily: "'Georgia', serif" }}>
            {cert.recipientName}
          </h2>
          
          <p style={{ fontSize: '1.2rem', color: '#555', fontStyle: 'italic', marginBottom: '1rem' }}>has successfully fulfilled the requirements for</p>
          <h2 style={{ fontSize: '2.4rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '2rem', fontFamily: "'Georgia', serif" }}>
            {cert.courseName}
          </h2>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '4rem', padding: '0 40px' }}>
          {/* QR Code and Meta */}
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ padding: '8px', background: 'white', border: '1px solid #eaeaea' }}>
              <QRCodeCanvas value={`https://blockchain-verify.local?id=${cert.id}`} size={90} />
            </div>
            <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.5rem' }}>Scan to Verify Authenticity</p>
          </div>

          {/* Gold Seal Centerpiece */}
          <div style={{ textAlign: 'center' }}>
            <img src="/seal.png" alt="Official Seal" style={{ width: '130px', height: '130px' }} />
          </div>

          {/* Signature Line */}
          <div style={{ textAlign: 'center' }}>
            <div style={{ borderBottom: '1px solid #1a1a1a', width: '220px', marginBottom: '0.5rem', height: '40px', display: 'flex', alignItems: 'end', justifyContent: 'center' }}>
              <span style={{ fontSize: '1.8rem', fontFamily: 'cursive', color: '#0f172a' }}>Signature</span>
            </div>
            <p style={{ fontSize: '1.1rem', color: '#1a1a1a', fontWeight: 'bold', fontFamily: "'Georgia', serif" }}>{cert.issuerInfo}</p>
            <p style={{ fontSize: '0.9rem', color: '#666', fontStyle: 'italic' }}>Authorized Registrar</p>
          </div>
        </div>

        {/* Footer Cryptographic Hash */}
        <div style={{ position: 'absolute', bottom: '15px', left: '0', right: '0', textAlign: 'center' }}>
           <p style={{ fontSize: '0.75rem', color: '#888', letterSpacing: '1px', marginBottom: '0.2rem' }}>
              <strong>BLOCKCHAIN HASH:</strong> {cert.digitalSignature}
           </p>
           <p style={{ fontSize: '0.75rem', color: '#888', letterSpacing: '1px' }}>
              <strong>ISSUED ON:</strong> {new Date(cert.issuedAt).toUTCString()}
           </p>
        </div>
      </div>
    </div>
  );
});

export default CertificateTemplate;
