import React, { useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import SignupPage from './components/SignupPage';
import AdminDashboard from './components/AdminDashboard'; 

function App() {
  const navigate = useNavigate(); 
  const location = useLocation();

  // ROUTING LOGIC: Handle router params safely
  useEffect(() => {
    const hostname = window.location.hostname;
    const urlParams = new URLSearchParams(window.location.search);
    const hasRouterParams = urlParams.get('wlanacip') || urlParams.get('clientip') || urlParams.get('redir');

    // Subdomain Auto-routing for domain specific entries
    if (hostname.includes('dash.techreadyllc.com') && location.pathname !== '/admin') {
      navigate(`/admin${window.location.search}`, { replace: true });
    } else if (hostname.includes('api.techreadyllc.com') && location.pathname === '/') {
      navigate(`/signup${window.location.search}`, { replace: true });
    } else if (location.pathname === '/' && hasRouterParams) {
      navigate(`/signup${window.location.search}`, { replace: true });
    }
  }, [location, navigate]);

  // SET DEFAULT RTL & ARABIC LANGUAGE
  useEffect(() => {
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';

    document.documentElement.style.margin = "0";
    document.documentElement.style.padding = "0";
    document.documentElement.style.width = "100%";
    document.documentElement.style.height = "100%";
    
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.width = "100%";
    document.body.style.height = "100%";
    document.body.style.maxWidth = "none";
    document.body.style.backgroundColor = "#0f172a";

    const rootDiv = document.getElementById('root');
    if (rootDiv) {
      rootDiv.style.width = "100vw";
      rootDiv.style.maxWidth = "none";
      rootDiv.style.margin = "0";
      rootDiv.style.padding = "0";
      rootDiv.style.border = "none"; 
      rootDiv.style.display = "block"; 
    }
  }, []);

  const handleAuthSuccess = () => {
    window.location.href = `https://captive.techreadyllc.com${window.location.search}`;
  };

  return (
    <div className="min-h-screen w-full bg-[#0f172a] m-0 p-0 overflow-x-hidden" dir="rtl">
      <Routes>
        {/* Route 1: Landing Video Page */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Route 2: Signup Form Page */}
        <Route path="/signup" element={<SignupPage onSignupSuccess={handleAuthSuccess} />} />
        
        {/* Route 3: Admin Dashboard */}
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </div>
  );
}

export default App;