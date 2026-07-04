import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Wifi, Trash2, RefreshCw, LayoutDashboard, Settings, Radio } from 'lucide-react';

const API_BASE_URL = 'https://api.24food.pk/api/admin'; 

function App() {
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/dashboard`);
      if (response.data.success) {
        setVisitors(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard summary:', error);
    }
    setLoading(false);
  };

  const kickUser = async (username) => {
    if (window.confirm(`Are you sure you want to disconnect ${username} from the network?`)) {
      try {
        const response = await axios.delete(`${API_BASE_URL}/kick/${username}`);
        if (response.data.success) {
          alert('User has been successfully kicked out.');
          fetchDashboardData();
        }
      } catch (error) {
        alert('Failed to drop user session. Check server logs.');
      }
    }
  };

  useEffect(() => {
    // 1. Kill all default margins/paddings on HTML and Body
    document.documentElement.style.margin = "0";
    document.documentElement.style.padding = "0";
    document.documentElement.style.width = "100%";
    document.documentElement.style.height = "100%";
    
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.width = "100%";
    document.body.style.height = "100%";
    document.body.style.maxWidth = "none"; // Vite کی سینٹرنگ لیمیٹ کو ختم کرنے کے لیے
    document.body.style.overflowX = "hidden";
    document.body.style.backgroundColor = "#0f172a";

    // 2. Kill Vite/React root wrapper restrictions (#root container)
    const rootDiv = document.getElementById('root');
    if (rootDiv) {
      rootDiv.style.width = "100%";
      rootDiv.style.maxWidth = "none";
      rootDiv.style.margin = "0";
      rootDiv.style.padding = "0";
      rootDiv.style.display = "block"; // place-items: center کو ختم کرنے کے لیے
    }
    
    fetchDashboardData();
  }, []);

  return (
    <div style={{ 
      display: 'flex', 
      backgroundColor: '#0f172a', 
      minHeight: '100vh', 
      width: '100vw', // فورس فلی پوری اسکرین کی چوڑائی
      color: '#f8fafc', 
      fontFamily: 'sans-serif',
      margin: 0,
      padding: 0,
      boxSizing: 'border-box'
    }}>
      
      {/* 1. SIDEBAR PANEL (اب یہ بالکل بائیں کونے سے چپکے گی) */}
      <div style={{ 
        width: '280px', 
        backgroundColor: '#1e293b', 
        borderRight: '1px solid rgba(255,255,255,0.06)', 
        display: 'flex', 
        flexDirection: 'column', 
        padding: '30px 20px', 
        boxSizing: 'border-box', 
        flexShrink: 0
      }}>
        {/* Brand Logo */}
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          gap: '12px', 
          marginBottom: '35px', 
          paddingBottom: '20px', 
          borderBottom: '1px solid rgba(255,255,255,0.06)' 
        }}>
          <img 
            src="https://api.24food.pk/logo.svg" 
            alt="Madeeda Hospitals Logo" 
            style={{ width: '100%', height: '55px', objectFit: 'contain', display: 'block' }} 
            onError={(e) => { e.target.src = 'https://api.24food.pk/icon.png'; }}
          />
          <span style={{ fontSize: '11px', color: '#38bdf8', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', textAlign: 'center' }}>
            NOC INFRASTRUCTURE
          </span>
        </div>

        {/* Sidebar Nav Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', backgroundColor: '#0f172a', color: '#38bdf8', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}>
            <LayoutDashboard size={18} />
            <span style={{ fontSize: '14px' }}>Wi-Fi Monitor</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', color: '#64748b', borderRadius: '8px', cursor: 'not-allowed' }}>
            <Radio size={18} />
            <span style={{ fontSize: '14px' }}>RADIUS Clients</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', color: '#64748b', borderRadius: '8px', cursor: 'not-allowed' }}>
            <Settings size={18} />
            <span style={{ fontSize: '14px' }}>System Profiles</span>
          </div>
        </div>

        <div style={{ fontSize: '11px', color: '#475569', textAlign: 'center', fontWeight: '500' }}>
          Version: v2.0.4
        </div>
      </div>

      {/* 2. MAIN GRID PANEL (رائٹ سائیڈ کا پورا پینل) */}
      <div style={{ 
        flexGrow: 1, 
        padding: '40px', 
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#0f172a'
      }}>
        
        {/* Top Header Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '35px' }}>
          <div>
            <h1 style={{ color: '#38bdf8', margin: 0, fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px' }}>
              Madeeda Hospitals Wi-Fi Monitor real-time
            </h1>
            <p style={{ color: '#94a3b8', marginTop: '6px', margin: 0, fontSize: '14px' }}>
              Monitor real-time visitors, active bandwidth distribution, and OTP sessions
            </p>
          </div>
          <button 
            onClick={fetchDashboardData} 
            style={{ 
              background: '#1e293b', 
              border: '1px solid #334155', 
              color: '#f8fafc', 
              padding: '10px 20px', 
              borderRadius: '8px', 
              cursor: 'pointer', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              fontSize: '13px', 
              fontWeight: '600'
            }}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh Core Data
          </button>
        </div>

        {/* Cards Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '35px' }}>
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.06)', padding: '22px', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '14px', color: '#94a3b8', fontWeight: '600' }}>Total Visitors (2 Mbps Profile)</span>
              <div style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '8px', borderRadius: '8px' }}>
                <Users color="#38bdf8" size={18} />
              </div>
            </div>
            <h2 style={{ fontSize: '36px', margin: '12px 0 0 0', fontWeight: '800', color: '#ffffff' }}>
              {visitors.filter(v => v.bandwidth_profile === 'Visitor_2M').length}
            </h2>
          </div>
          
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.06)', padding: '22px', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '14px', color: '#94a3b8', fontWeight: '600' }}>Verified Users (4 Mbps Profile)</span>
              <div style={{ background: 'rgba(74, 222, 128, 0.1)', padding: '8px', borderRadius: '8px' }}>
                <Wifi color="#4ade80" size={18} />
              </div>
            </div>
            <h2 style={{ fontSize: '36px', margin: '12px 0 0 0', fontWeight: '800', color: '#ffffff' }}>
              {visitors.filter(v => v.bandwidth_profile === 'User_4M').length}
            </h2>
          </div>
        </div>

        {/* Table View */}
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.02)', 
          backdropFilter: 'blur(12px)', 
          border: '1px solid rgba(255,255,255,0.06)', 
          borderRadius: '12px', 
          overflowX: 'auto'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#1e293b', color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase' }}>Identifier (Phone/Email)</th>
                <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase' }}>MAC Address</th>
                <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase' }}>IP Address</th>
                <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase' }}>Bandwidth Profile</th>
                <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase' }}>Network Status</th>
                <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {visitors.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#64748b', fontSize: '14px' }}>
                    No active authenticated sessions found.
                  </td>
                </tr>
              ) : (
                visitors.map((user) => (
                  <tr key={user.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '16px 20px', fontWeight: '700', color: '#ffffff', fontSize: '14px' }}>{user.username}</td>
                    <td style={{ padding: '16px 20px', color: '#cbd5e1', fontFamily: 'monospace', fontSize: '13px' }}>{user.mac_address}</td>
                    <td style={{ padding: '16px 20px', color: '#cbd5e1', fontFamily: 'monospace', fontSize: '13px' }}>{user.ip_address || 'N/A'}</td>
                    <td style={{ padding: '16px 20px' }}>
                      <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', background: user.bandwidth_profile === 'User_4M' ? '#064e3b' : '#1e3a8a', color: user.bandwidth_profile === 'User_4M' ? '#4ade80' : '#38bdf8' }}>
                        {user.bandwidth_profile || 'Unverified'}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: user.is_verified ? '#4ade80' : '#f87171', fontWeight: '600' }}>
                        <span style={{ height: '8px', width: '8px', borderRadius: '50%', backgroundColor: user.is_verified ? '#4ade80' : '#f87171', display: 'inline-block' }}></span>
                        {user.is_verified ? 'Connected' : 'Awaiting OTP'}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                      <button 
                        onClick={() => kickUser(user.username)} 
                        style={{ background: 'rgba(248, 113, 113, 0.1)', border: 'none', color: '#f87171', padding: '8px', borderRadius: '8px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <p style={{ fontSize: '12px', color: '#475569', marginTop: 'auto', paddingTop: '30px', textAlign: 'center', fontWeight: '500' }}>
          © 2026 Madeeda Hospitals IT Infrastructure. All Rights Reserved.
        </p>
      </div>
    </div>
  );
}

export default App;