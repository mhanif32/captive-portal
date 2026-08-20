import React, { useState, useEffect, useRef } from 'react';
import logoSvg from '../assets/logo.svg';
import heroPng from '../assets/hero.png';

// 🇸🇦 🇬🇧 DUAL LANGUAGE DICTIONARY (DEFAULT ARABIC)
const translations = {
  ar: {
    dir: 'rtl',
    welcome: 'مرحباً بكم في مستشفيات مـديـدة',
    subtitle: 'شبكة واي فاي مجانية عالية السرعة للضيوف',
    pleaseWait: 'انتظر من فضلك...',
    seconds: 'ثانية',
    accessBtn: 'الاتصال بالإنترنت مجاناً',
    watchVideoBtn: 'شاهد الفيديو للاتصال بالشبكة',
    poweredBy: '⚡ المشغل: البنية التحتية لشبكة مديدة'
  },
  en: {
    dir: 'ltr',
    welcome: 'Welcome to Madeeda Hospital',
    subtitle: 'Free High-Speed Guest Wi-Fi',
    pleaseWait: 'Please wait...',
    seconds: 's',
    accessBtn: 'Access Free Internet',
    watchVideoBtn: 'Watch Video to Connect',
    poweredBy: '⚡ Powered by Madeeda Captive Network'
  }
};

export default function LandingPage({ onComplete }) {
  // 🇸🇦 STRICT DEFAULT LANGUAGE: ARABIC ('ar')
  const [lang, setLang] = useState('ar');
  const t = translations[lang];

  // State to track if the promotional video has finished playing or 15s elapsed
  const [videoEnded, setVideoEnded] = useState(false);
  
  // Mandatory countdown timer set to exactly 15 seconds
  const [countdown, setCountdown] = useState(15);
  
  // Reference for the video element to control playback state
  const videoRef = useRef(null);

  // State to preserve network parameters inherited from the captive router
  const [networkParams, setNetworkParams] = useState({
    wlanuserip: '',
    wlanacip: '',
    wlanacname: '',
    clientip: '',
    gatewaymac: '',
    clientmac: '',
    redir: ''
  });

  // Toggle Language Handler
  const toggleLanguage = () => {
    const nextLang = lang === 'ar' ? 'en' : 'ar';
    setLang(nextLang);
    document.documentElement.dir = translations[nextLang].dir;
    document.documentElement.lang = nextLang;
  };

  // Harvest query parameters from URL string immediately on render
  useEffect(() => {
    // Force default RTL Direction for Arabic
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';

    const urlParams = new URLSearchParams(window.location.search);
    setNetworkParams({
      wlanuserip: urlParams.get('wlanuserip') || '',
      wlanacip: urlParams.get('wlanacip') || '',
      wlanacname: urlParams.get('wlanacname') || '',
      clientip: urlParams.get('clientip') || '',
      gatewaymac: urlParams.get('gatewaymac') || '',
      clientmac: urlParams.get('clientmac') || '',
      redir: urlParams.get('redir') || ''
    });

    // Mobile CNA Fix: Force programmatic play catch block
    if (videoRef.current) {
      videoRef.current.play().catch((err) => {
        console.log("Autoplay blocked by mobile browser, awaiting user interaction: ", err.message);
      });
    }
  }, []);

  // Strict 15-second countdown logic
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setVideoEnded(true);
    }
  }, [countdown]);

  // Network authorization router redirect trigger
  const handleAccessInternet = async () => {
    if (onComplete) {
      onComplete();
    }

    try {
      const isOpenNds = networkParams.clientip || networkParams.redir || networkParams.gatewaymac;

      if (isOpenNds) {
        const openNdsRedirect = networkParams.redir || "https://www.google.com";
        window.location.replace(openNdsRedirect);
      } else {
        const savedMobile = networkParams.clientmac || "GuestUser"; 
        const huaweiRedirectUrl = `http://${networkParams.wlanacip || '10.1.1.1'}:8080/portal/auth?username=${encodeURIComponent(savedMobile)}&password=${encodeURIComponent(savedMobile)}`;
        
        window.location.replace(huaweiRedirectUrl);
      }
    } catch (err) {
      console.error("Redirection failure:", err.message);
      window.location.replace("https://dash.techreadyllc.com");
    }
  };

  return (
    <div dir={t.dir} style={styles.container}>
      
      {/* 🌍 Language Switcher Toggle Button */}
      <div style={{ ...styles.langContainer, ...(lang === 'ar' ? { left: '20px' } : { right: '20px' }) }}>
        <button onClick={toggleLanguage} style={styles.langBtn}>
          {lang === 'ar' ? 'English 🇬🇧' : 'العربية 🇸🇦'}
        </button>
      </div>

      {/* Header section containing hospital branding */}
<header style={styles.header}>
  <img 
    src={logoSvg} 
    alt="Madeeda Hospital Logo" 
    style={styles.logo} 
    onError={(e) => { e.target.src = heroPng; }}
  />
  <h1 style={styles.title}>{t.welcome}</h1>
  <p style={styles.subtitle}>{t.subtitle}</p>
</header>

      {/* Video player container with absolute overlay for timer */}
      <div style={styles.videoContainer}>
        <video 
          ref={videoRef}
          src="/madeeda-promo.mp4" 
          autoPlay 
          muted 
          className="wifi-promo-video"
          playsInline
          onEnded={() => setVideoEnded(true)}
          style={styles.video}
        />
        
        {/* Dynamic countdown overlay visible only during playback */}
        {!videoEnded && (
          <div style={{
            ...styles.timerOverlay,
            ...(lang === 'ar' ? { left: '15px' } : { right: '15px' })
          }}>
            {t.pleaseWait} {countdown} {t.seconds}
          </div>
        )}
      </div>

      {/* Footer action button */}
      <footer style={styles.footer}>
        <button 
          onClick={handleAccessInternet} 
          disabled={!videoEnded} 
          style={{
            ...styles.button,
            ...(videoEnded ? styles.buttonActive : styles.buttonDisabled)
          }}
        >
          {videoEnded ? t.accessBtn : t.watchVideoBtn}
        </button>
        <p style={styles.footerText}>{t.poweredBy}</p>
      </footer>
    </div>
  );
}

// Fixed Inline CSS architecture ensuring zero layout collapses on redirect
const styles = {
  container: { 
    display: 'flex', 
    flexDirection: 'column', 
    alignItems: 'center', 
    justify: 'space-between', 
    minHeight: '100vh', 
    width: '100vw',
    backgroundColor: '#0f172a', 
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', 
    padding: '20px', 
    boxSizing: 'border-box',
    position: 'relative'
  },
  langContainer: {
    position: 'absolute',
    top: '20px',
    zIndex: 10
  },
  langBtn: {
    backgroundColor: '#1e293b',
    border: '1px solid #334155',
    color: '#38bdf8',
    padding: '8px 16px',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 'bold',
    outline: 'none'
  },
  header: { 
    textAlign: 'center', 
    marginTop: '40px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  logo: { 
    height: '70px', 
    marginBottom: '10px', 
    objectFit: 'contain',
    maxWidth: '100%'
  },
  title: { 
    fontSize: '24px', 
    color: '#38bdf8', 
    margin: '0 0 5px 0', 
    fontWeight: 'bold',
    textAlign: 'center'
  },
  subtitle: { 
    fontSize: '14px', 
    color: '#94a3b8', 
    margin: 0,
    textAlign: 'center'
  },
  videoContainer: { 
    position: 'relative', 
    width: '100%', 
    maxWidth: '600px', 
    borderRadius: '12px', 
    overflow: 'hidden', 
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)', 
    backgroundColor: '#000', 
    margin: '20px 0', 
    aspectRatio: '16/9', 
    display: 'flex', 
    alignItems: 'center',
    justifyContent: 'center'
  },
  video: { 
    width: '100%', 
    height: '100%', 
    objectFit: 'cover' 
  },
  timerOverlay: { 
    position: 'absolute', 
    bottom: '15px', 
    backgroundColor: 'rgba(15, 23, 42, 0.85)', 
    color: '#38bdf8', 
    padding: '6px 14px', 
    borderRadius: '20px', 
    fontSize: '12px', 
    fontWeight: 'bold', 
    backdropFilter: 'blur(4px)', 
    border: '1px solid rgba(255,255,255,0.1)',
    zIndex: 5
  },
  footer: { 
    width: '100%', 
    maxWidth: '600px', 
    textAlign: 'center', 
    marginBottom: '10px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  button: { 
    width: '100%', 
    padding: '14px', 
    fontSize: '16px', 
    fontWeight: 'bold', 
    borderRadius: '8px', 
    border: 'none', 
    cursor: 'pointer', 
    transition: 'all 0.3s ease',
    outline: 'none'
  },
  buttonActive: { 
    backgroundColor: '#3b82f6', 
    color: '#fff', 
    boxShadow: '0 4px 14px 0 rgba(59, 130, 246, 0.5)' 
  },
  buttonDisabled: { 
    backgroundColor: '#334155', 
    color: '#64748b', 
    cursor: 'not-allowed' 
  },
  footerText: { 
    fontSize: '11px', 
    color: '#64748b', 
    marginTop: '15px',
    textAlign: 'center'
  }
};