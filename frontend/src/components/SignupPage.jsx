import React, { useState, useEffect } from 'react';

export default function SignupPage({ onSignupSuccess }) {
  // Navigation and flow state controllers
  const [currentStep, setCurrentStep] = useState(1); // 1: Input details, 2: Input OTP
  const [isReturningUser, setIsReturningUser] = useState(false); // Toggle between signup and login mode
  
  // Input fields state hooks
  const [fullname, setFullname] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');

  // Interface status monitors
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // CHANGED: Combined network parameters tracking to capture both Huawei and OpenNDS metrics
  const [networkParams, setNetworkParams] = useState({
    // Huawei specific parameters
    wlanuserip: '',
    wlanacip: '',
    wlanacname: '',
    // OpenNDS specific parameters
    clientip: '',
    gatewaymac: '',
    clientmac: '',
    redir: ''
  });

  // Harvest query data on initial asset render from URL query strings
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    setNetworkParams({
      // Extracting Huawei values if present
      wlanuserip: urlParams.get('wlanuserip') || '',
      wlanacip: urlParams.get('wlanacip') || '',
      wlanacname: urlParams.get('wlanacname') || '',
      // Extracting OpenNDS values if present
      clientip: urlParams.get('clientip') || '',
      gatewaymac: urlParams.get('gatewaymac') || '',
      clientmac: urlParams.get('clientmac') || '',
      redir: urlParams.get('redir') || ''
    });
  }, []);

  // STEP 1: Route request payload to backend gateways
  const handleInitialSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const endpoint = isReturningUser 
      ? '/api/portal/login-request-otp' 
      : '/api/portal/request-otp';

    // CHANGED: Destructure all dynamic network parameters into the outbound payload
    const payload = isReturningUser 
      ? { mobile, ...networkParams } 
      : { fullname, mobile, email, ...networkParams };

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

      const data = await response.json();
      setCurrentStep(2);
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Authenticate user authorization tokens
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      // CHANGED: Spreading full network parameters object to ensure the backend identifies the gateway source
      const response = await fetch('/api/portal/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          mobile, 
          otp, 
          ...networkParams 
        })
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

      if (response.ok) {
        onSignupSuccess();
        setTimeout(() => {
          // Dynamic redirect mapping handed down directly from backend gateway engine router
          window.location.href = data.redirectUrl || "https://dash.24food.pk";
        }, 1500);
      } 
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen text-slate-200 font-sans p-4 bg-gradient-to-l from-[#0f172a] to-[#1e1b4b] w-full">
      <div className="w-full max-w-md rounded-2xl p-8 shadow-2xl space-y-6 text-center bg-white/5 backdrop-blur-xl border border-white/10">
        
        {/* Brand Logo Header */}
        <div className="flex flex-col items-center space-y-3">
          <img 
            src="https://api.24food.pk/logo.svg" 
            alt="Madeeda Hospitals Logo" 
            className="h-16 object-contain" 
            onError={(e) => { e.target.src = 'https://api.24food.pk/icon.png'; }}
          />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              Madeeda Hospitals
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {isReturningUser ? 'Returning Guest Wi-Fi Login' : 'Guest Wi-Fi Registration Portal'}
            </p>
          </div>
        </div>

        {/* System Error Notifications */}
        {errorMessage && (
          <div className="text-sm p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-300 text-left">
            {errorMessage}
          </div>
        )}

        {/* Phase Layout Router Switches */}
        {currentStep === 1 ? (
          <form onSubmit={handleInitialSubmit} className="space-y-4 text-left">
            
            {!isReturningUser && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Full Name</label>
                <input 
                  type="text" placeholder="John Doe" required={!isReturningUser}
                  value={fullname} onChange={(e) => setFullname(e.target.value)} disabled={loading}
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 text-white transition-all" 
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Mobile Number</label>
              <input 
                type="tel" placeholder="0501234567" required
                value={mobile} onChange={(e) => setMobile(e.target.value)} disabled={loading}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 text-white tracking-wider transition-all" 
              />
            </div>

            {!isReturningUser && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address</label>
                <input 
                  type="email" placeholder="john@example.com" required={!isReturningUser}
                  value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading}
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 text-white transition-all" 
                />
              </div>
            )}

            <button 
              type="submit" disabled={loading}
              className="w-full mt-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition-all transform active:scale-95 shadow-lg shadow-indigo-500/20 cursor-pointer text-center disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Get OTP Code'}
            </button>

            <div className="text-center mt-4">
              <button
                type="button"
                onClick={() => { setIsReturningUser(!isReturningUser); setErrorMessage(''); }}
                className="text-xs text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
              >
                {isReturningUser ? "New user? Create an account" : "Already registered? Login here"}
              </button>
            </div>
          </form>
        ) : (
          /* Step 2: Input OTP Verification */
          <form onSubmit={handleVerifyOtp} className="space-y-4 text-left">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">OTP Code</label>
              <input 
                type="text" placeholder="1234" maxLength="4" required
                value={otp} onChange={(e) => setOtp(e.target.value)} disabled={loading}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 text-white tracking-widest text-center text-xl font-bold transition-all" 
              />
            </div>

            <button 
              type="submit" disabled={loading}
              className="w-full mt-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition-all transform active:scale-95 shadow-lg shadow-indigo-500/20 cursor-pointer text-center disabled:opacity-50"
            >
              {loading ? 'Opening Internet Session...' : 'Verify & Connect'}
            </button>
          </form>
        )}

        <p className="text-xs text-slate-500">© 2026 Madeeda Hospitals IT Infrastructure. All Rights Reserved.</p>
      </div>
    </div>
  );
}