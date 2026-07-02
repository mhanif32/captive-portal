import React, { useState, useEffect } from 'react';

export default function LandingPage({ onComplete }) {
  // State to track if the promotional video has finished playing
  const [videoEnded, setVideoEnded] = useState(false);
  
  // State for the mandatory 10-second countdown timer
  const [countdown, setCountdown] = useState(10);

  // Effect hook to handle the 10-second countdown logic
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer); // Cleanup timeout on component unmount
    } else {
      setVideoEnded(true); // Automatically enable access once countdown hits 0
    }
  }, [countdown]);

  return (
    <div style={styles.container}>
      {/* Header section containing hospital branding */}
      <header style={styles.header}>
        <img src="/logo.svg" alt="Madeeda Hospital Logo" style={styles.logo} />
        <h1 style={styles.title}>Welcome to Madeeda Hospital</h1>
        <p style={styles.subtitle}>Free High-Speed Guest Wi-Fi</p>
      </header>

      {/* Video player container with absolute overlay for timer */}
      <div style={styles.videoContainer}>
        <video 
          src="/madeeda-promo.mp4" 
          autoPlay 
          muted 
          playsInline
          onEnded={() => setVideoEnded(true)} // Fallback indicator when video ends naturally
          style={styles.video}
        />
        
        {/* Dynamic countdown overlay visible only during playback */}
        {!videoEnded && (
          <div style={styles.timerOverlay}>
            Please wait... {countdown}s
          </div>
        )}
      </div>

      {/* Footer action button enabled only after compliance */}
      <footer style={styles.footer}>
        <button 
          onClick={onComplete} 
          disabled={!videoEnded} 
          style={{
            ...styles.button,
            ...(videoEnded ? styles.buttonActive : styles.buttonDisabled)
          }}
        >
          {videoEnded ? "Access Free Internet" : "Watch Video to Connect"}
        </button>
        <p style={styles.footerText}>⚡ Powered by Madeeda Captive Network</p>
      </footer>
    </div>
  );
}

// Inline CSS architecture for responsive presentation layer
const styles = {
  container: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifycontent: 'space-between', minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'Arial, sans-serif', padding: '20px', boxSizing: 'border-box' },
  header: { textAlign: 'center', marginTop: '10px' },
  logo: { height: '70px', marginBottom: '10px' },
  title: { fontSize: '24px', color: '#0f172a', margin: '0 0 5px 0', fontWeight: 'bold' },
  subtitle: { fontSize: '14px', color: '#64748b', margin: 0 },
  videoContainer: { position: 'relative', width: '100%', maxWidth: '600px', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', backgroundColor: '#000', margin: '20px 0', aspectRatio: '16/9', display: 'flex', alignItems: 'center' },
  video: { width: '100%', height: '100%', objectFit: 'cover' },
  timerOverlay: { position: 'absolute', bottom: '15px', right: '15px', backgroundColor: 'rgba(0, 0, 0, 0.75)', color: '#fff', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', backdropFilter: 'blur(4px)' },
  footer: { width: '100%', maxWidth: '600px', textAlign: 'center', marginBottom: '10px' },
  button: { width: '100%', padding: '14px', fontSize: '16px', fontWeight: 'bold', borderRadius: '8px', border: 'none', cursor: 'pointer', transition: 'all 0.3s ease' },
  buttonActive: { backgroundColor: '#2563eb', color: '#fff', boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)' },
  buttonDisabled: { backgroundColor: '#cbd5e1', color: '#94a3b8', cursor: 'not-allowed' },
  footerText: { fontSize: '11px', color: '#94a3b8', marginTop: '15px' }
};