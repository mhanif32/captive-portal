import React, { useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import SignupPage from './components/SignupPage';
import AdminDashboard from './components/AdminDashboard'; 

function App() {
  const navigate = useNavigate(); 

  // ہارڈ ری سیٹ: پرانی بوائلر پلیٹ CSS کی بندشوں کو جڑ سے ختم کرنے کے لیے
  useEffect(() => {
    // HTML اور Body کے ڈیفالٹ مارجن اور پیڈنگ کو زیرو کریں
    document.documentElement.style.margin = "0";
    document.documentElement.style.padding = "0";
    document.documentElement.style.width = "100%";
    document.documentElement.style.height = "100%";
    
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.width = "100%";
    document.body.style.height = "100%";
    document.body.style.maxWidth = "none";
    document.body.style.backgroundColor = "#0f172a"; // پورے بیک گراؤنڈ کو مستقل ڈارک کریں

    // پرانی CSS کی 1126px والی لیمیٹ کو بلاک کریں
    const rootDiv = document.getElementById('root');
    if (rootDiv) {
      rootDiv.style.width = "100vw";
      rootDiv.style.maxWidth = "none";
      rootDiv.style.margin = "0";
      rootDiv.style.padding = "0";
      rootDiv.style.border = "none"; // سائیڈوں کے بارڈرز ختم
      rootDiv.style.display = "block"; 
    }
  }, []);

  const handleAuthSuccess = () => {
    navigate('/'); 
  };

  return (
    // مینیجر ریپیر جو پورے ڈسپلے کو فل اسکرین پر فورس کرے گا
    <div className="min-h-screen w-full bg-[#0f172a] m-0 p-0 overflow-x-hidden">
      <Routes>
        {/* Route 1: Post-login 10s video streaming splash dashboard */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Route 2: Captive portal user authentication and OTP logging scheme */}
        <Route path="/signup" element={<SignupPage onSignupSuccess={handleAuthSuccess} />} />
        
        {/* Route 3: Secure NOC infrastructure network status dashboard */}
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </div>
  );
}

export default App;