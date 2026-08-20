import React, { useState, useEffect } from 'react';
import logoSvg from '../assets/logo.svg';
import heroPng from '../assets/hero.png';

// 🇸🇦 🇬🇧 DUAL LANGUAGE DICTIONARY (DEFAULT ARABIC)
const translations = {
  ar: {
    dir: 'rtl',
    title: 'مستشفيات مـديـدة',
    subtitleSignup: 'بوابة تسجيل الواي فاي للضيوف',
    subtitleLogin: 'تسجيل دخول زائر سابق',
    fullname: 'الاسم الكامل',
    fullnamePlaceholder: 'محمد',
    mobile: 'رقم الجوال',
    mobilePlaceholder: '0501234567',
    email: 'البريد الإلكتروني',
    emailPlaceholder: 'name@example.com',
    pdplConsentText: 'أقر بأن المعلومات الشخصية التي أقدمها قد تُستخدم من قِبل مستشفيات مديدة للتواصل والتفاعل معي بخصوص الخدمات والعروض والإشعارات، وذلك وفقًا لنظام حماية البيانات الشخصية (PDPL).',
    getOtpBtn: 'الحصول على رمز التحقق (OTP)',
    processing: 'جاري المعالجة...',
    returningUserLink: 'مسجل سابقاً؟ تسجيل الدخول هنا',
    newUserLink: 'مستخدم جديد؟ إنشاء حساب جديد',
    otpLabel: 'رمز التحقق (OTP)',
    otpPlaceholder: '1234',
    verifyConnectBtn: 'التحقق والاتصال بالشبكة',
    openingSession: 'جاري فتح جلسة الإنترنت...',
    rights: '© 2026 جميع الحقوق محفوظة لتقنية المعلومات - مستشفيات مديدة.'
  },
  en: {
    dir: 'ltr',
    title: 'Madeeda Hospitals',
    subtitleSignup: 'Guest Wi-Fi Registration Portal',
    subtitleLogin: 'Returning Guest Wi-Fi Login',
    fullname: 'Full Name',
    fullnamePlaceholder: 'John Doe',
    mobile: 'Mobile Number',
    mobilePlaceholder: '0501234567',
    email: 'Email Address',
    emailPlaceholder: 'john@example.com',
    pdplConsentText: 'I acknowledge that the personal information I provide may be used by Madeeda Hospitals to communicate and engage with me regarding services, offers, and notifications, in accordance with the Personal Data Protection Law (PDPL).',
    getOtpBtn: 'Get OTP Code',
    processing: 'Processing...',
    returningUserLink: 'Already registered? Login here',
    newUserLink: 'New user? Create an account',
    otpLabel: 'OTP Code',
    otpPlaceholder: '1234',
    verifyConnectBtn: 'Verify & Connect',
    openingSession: 'Opening Internet Session...',
    rights: '© 2026 Madeeda Hospitals IT Infrastructure. All Rights Reserved.'
  }
};

export default function SignupPage({ onSignupSuccess }) {
  // 🇸🇦 STRICT DEFAULT LANGUAGE: ARABIC ('ar')
  const [lang, setLang] = useState('ar');
  const t = translations[lang];

  // State controllers
  const [currentStep, setCurrentStep] = useState(1);
  const [isReturningUser, setIsReturningUser] = useState(false);
  
  // Input fields
  const [fullname, setFullname] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [pdplConsent, setPdplConsent] = useState(false); // ◄ PDPL Consent State

  // Status monitors
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Network parameters
  const [networkParams, setNetworkParams] = useState({
    wlanuserip: '', wlanacip: '', wlanacname: '', clientip: '', gatewaymac: '', clientmac: '', redir: ''
  });

  // Toggle Language Handler
  const toggleLanguage = () => {
    const nextLang = lang === 'ar' ? 'en' : 'ar';
    setLang(nextLang);
    document.documentElement.dir = translations[nextLang].dir;
    document.documentElement.lang = nextLang;
  };

  useEffect(() => {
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
  }, []);

  const handleInitialSubmit = async (e) => {
    e.preventDefault();
    if (!isReturningUser && !pdplConsent) return; // ◄ Block submit without consent

    setErrorMessage('');
    setLoading(true);

    const endpoint = isReturningUser ? '/api/portal/login-request-otp' : '/api/portal/request-otp';
    const payload = isReturningUser ? { mobile, lang, ...networkParams } : { fullname, mobile, email, lang, ...networkParams };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        let serverMessage = `Server error: ${response.status}`;
        try {
          const errorJson = JSON.parse(errorText);
          serverMessage = errorJson.message || serverMessage;
        } catch (e) {}
        throw new Error(serverMessage);
      }

      setCurrentStep(2);
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const response = await fetch('/api/portal/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, otp, lang, ...networkParams })
      });

      if (!response.ok) {
        const errorText = await response.text();
        let serverMessage = `Verification failed: ${response.status}`;
        try {
          const errorJson = JSON.parse(errorText);
          serverMessage = errorJson.message || serverMessage;
        } catch (e) {}
        throw new Error(serverMessage);
      }

      const data = await response.json();

      if (onSignupSuccess) onSignupSuccess();
      if (window.sessionStorage) window.sessionStorage.clear();

      if (data.redirectUrl) {
        window.location.replace(data.redirectUrl);
      } else {
        window.location.replace("https://dash.techreadyllc.com");
      }

    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir={t.dir} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', width: '100vw', backgroundColor: '#0f1226', fontFamily: 'system-ui, -apple-system, sans-serif', padding: '16px', boxSizing: 'border-box', position: 'relative' }}>
      
      {/* 🌍 Language Switcher Button */}
      <div style={{ position: 'absolute', top: '20px', left: lang === 'ar' ? '20px' : 'auto', right: lang === 'en' ? '20px' : 'auto', zIndex: 10 }}>
        <button onClick={toggleLanguage} style={{ backgroundColor: '#1a1f3a', border: '1px solid #2a3157', color: '#6ea8fe', padding: '8px 16px', borderRadius: '20px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', outline: 'none' }}>
          {lang === 'ar' ? 'English 🇬🇧' : 'العربية 🇸🇦'}
        </button>
      </div>

      <div style={{ width: '100%', maxWidth: '430px', backgroundColor: '#1a1f3a', borderRadius: '20px', padding: '34px 30px 24px', border: '1px solid #262c50', boxShadow: '0 20px 60px rgba(0,0,0,0.45)', textAlign: 'center', boxSizing: 'border-box' }}>
        
        {/* Brand Header */}
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', marginBottom: '20px' }}>
  <div style={{ textAlign: lang === 'ar' ? 'right' : 'left', lineHeight: '1.2' }}>
    <span style={{ fontSize: '15px', color: '#cfd6f0', display: 'block' }}>
      {lang === 'ar' ? <>مستشفيات <b style={{ fontSize: '24px', color: '#fff', letterSpacing: '2px' }}>مديدة</b></> : 'Madeeda Hospitals'}
    </span>
    <span style={{ fontSize: '13px', color: '#8b93b8' }}>
      {lang === 'ar' ? 'Madeeda Hospitals' : 'مستشفيات مديدة'}
    </span>
  </div>
  <div style={{ 
    width: '60px', 
    height: '60px', 
    background: '#12162e', 
    border: '1px solid #2a3157', 
    borderRadius: '14px', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center', 
    flexShrink: 0,
    fontWeight: '800',
    fontSize: '28px',
    color: '#6ea8fe',
    fontFamily: 'Georgia, serif'
  }}>
    <img 
      src={logoSvg} 
      alt="Logo" 
      style={{ width: '42px', height: '42px', objectFit: 'contain' }}
      onError={(e) => { 
        e.target.style.display = 'none';
        e.target.parentNode.innerText = 'M';
      }}
    />
  </div>
</div>

        {/* Header Titles */}
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#6ea8fe', margin: '0 0 4px 0' }}>
            {t.title}
          </h1>
          <p style={{ fontSize: '13px', color: '#8b93b8', marginTop: '2px', marginBottom: '24px' }}>
            {isReturningUser ? t.subtitleLogin : t.subtitleSignup}
          </p>
        </div>

        {/* System Error Notification */}
        {errorMessage && (
          <div style={{ backgroundColor: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5', padding: '12px', borderRadius: '8px', fontSize: '12px', marginBottom: '16px', textAlign: 'center' }}>
            {errorMessage}
          </div>
        )}

        {/* Step Forms */}
        {currentStep === 1 ? (
          <form onSubmit={handleInitialSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: lang === 'ar' ? 'right' : 'left' }}>
            
            {!isReturningUser && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#aab2d5' }}>{t.fullname}</label>
                <input 
                  type="text" placeholder={t.fullnamePlaceholder} required={!isReturningUser}
                  value={fullname} onChange={(e) => setFullname(e.target.value)} disabled={loading}
                  style={{ width: '100%', backgroundColor: '#0e1230', border: '1px solid #2a3157', borderRadius: '10px', padding: '14px 16px', color: '#e8ebf7', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#aab2d5' }}>{t.mobile}</label>
              <input 
                type="tel" placeholder={t.mobilePlaceholder} required
                value={mobile} onChange={(e) => setMobile(e.target.value)} disabled={loading}
                style={{ width: '100%', backgroundColor: '#0e1230', border: '1px solid #2a3157', borderRadius: '10px', padding: '14px 16px', color: '#e8ebf7', fontSize: '14px', outline: 'none', boxSizing: 'border-box', letterSpacing: '1px' }}
              />
            </div>

            {!isReturningUser && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#aab2d5' }}>{t.email}</label>
                <input 
                  type="email" placeholder={t.emailPlaceholder} required={!isReturningUser}
                  value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading}
                  style={{ width: '100%', backgroundColor: '#0e1230', border: '1px solid #2a3157', borderRadius: '10px', padding: '14px 16px', color: '#e8ebf7', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
            )}

            {/* 🛡️ PDPL CONSENT BOX */}
            {!isReturningUser && (
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', backgroundColor: '#12162e', border: '1px solid #2a3157', borderRadius: '10px', padding: '12px 14px', margin: '4px 0 8px 0', textAlign: lang === 'ar' ? 'right' : 'left' }}>
                <input 
                  type="checkbox" 
                  id="pdplConsent" 
                  checked={pdplConsent}
                  onChange={(e) => setPdplConsent(e.target.checked)}
                  style={{ width: '18px', height: '18px', marginTop: '2px', cursor: 'pointer', accentColor: '#3b82f6', flexShrink: 0 }}
                />
                <label htmlFor="pdplConsent" style={{ fontSize: '11.5px', lineHeight: '1.5', color: '#8b93b8', cursor: 'pointer' }}>
                  {t.pdplConsentText}
                </label>
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading || (!isReturningUser && !pdplConsent)}
              style={{
                width: '100%',
                marginTop: '6px',
                padding: '14px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(90deg, #3b82f6, #4f46e5)',
                color: '#fff',
                fontWeight: '700',
                fontSize: '15px',
                cursor: (loading || (!isReturningUser && !pdplConsent)) ? 'not-allowed' : 'pointer',
                opacity: (loading || (!isReturningUser && !pdplConsent)) ? 0.45 : 1,
                transition: 'opacity 0.2s'
              }}
            >
              {loading ? t.processing : t.getOtpBtn}
            </button>

            <div style={{ textAlign: 'center', marginTop: '10px' }}>
              <button
                type="button"
                onClick={() => { setIsReturningUser(!isReturningUser); setErrorMessage(''); }}
                style={{ background: 'none', border: 'none', color: '#6ea8fe', fontSize: '12px', cursor: 'pointer', textDecoration: 'underline' }}
              >
                {isReturningUser ? t.newUserLink : t.returningUserLink}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: lang === 'ar' ? 'right' : 'left' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#aab2d5' }}>{t.otpLabel}</label>
              <input 
                type="text" placeholder={t.otpPlaceholder} maxLength="4" required
                value={otp} onChange={(e) => setOtp(e.target.value)} disabled={loading}
                style={{ width: '100%', backgroundColor: '#0e1230', border: '1px solid #2a3157', borderRadius: '10px', padding: '14px 16px', color: '#e8ebf7', fontSize: '22px', textAlign: 'center', fontWeight: 'bold', letterSpacing: '6px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            <button 
              type="submit" disabled={loading}
              style={{ width: '100%', marginTop: '6px', padding: '14px', borderRadius: '10px', border: 'none', background: 'linear-gradient(90deg, #3b82f6, #4f46e5)', color: '#fff', fontWeight: '700', fontSize: '15px', cursor: 'pointer' }}
            >
              {loading ? t.openingSession : t.verifyConnectBtn}
            </button>
          </form>
        )}

        <p style={{ fontSize: '11px', color: '#5b628a', marginTop: '20px', textAlign: 'center' }}>{t.rights}</p>
      </div>
    </div>
  );
}