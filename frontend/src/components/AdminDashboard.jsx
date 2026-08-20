import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Wifi, Trash2, RefreshCw, LayoutDashboard, Radio, Plus, Server, Globe } from 'lucide-react';
import logoSvg from '../assets/logo.svg';
import heroPng from '../assets/hero.png';

const API_BASE_URL = 'https://api.techreadyllc.com/api/admin'; 

// 🇸🇦 🇬🇧 TRANSLATION DICTIONARY MATRIX (DEFAULT ARABIC)
const translations = {
  ar: {
    dir: 'rtl',
    nocTitle: 'البنية التحتية لمركز عمليات الشبكة',
    wifiMonitor: 'مراقبة الواي فاي',
    patientsRecords: 'سجلات المرضى',
    freeradiusEngine: 'محرك FreeRADIUS',
    version: 'الإصدار: v2.0.4',
    titleMonitor: 'مراقبة البنية التحتية للواي فاي',
    titlePatients: 'سجل المرضى المنومين والمراجعين',
    titleRadius: 'تكوين عقد خادم FreeRADIUS AAA',
    subMonitor: 'مراقبة الزوار في الوقت الفعلي، توزيع نطاق التردد، وجلسات OTP',
    subPatients: 'ربط بيانات تسجيل المرضى بعناوين MAC لعناوين الواي فاي النشطة',
    subRadius: 'إدارة عملاء NAS، المفاتيح المشتركة للبوابات، وسلاسل اتصال AAA',
    refreshData: 'تحديث البيانات الأساسية',
    totalVisitors: 'إجمالي الزوار (ملف 2 ميجابت)',
    verifiedUsers: 'المستخدمون المحققون (ملف 4 ميجابت)',
    colPhone: 'المعرف (رقم الهاتف)',
    colMac: 'عنوان MAC',
    colIp: 'عنوان IP',
    colProfile: 'ملف سرعة النطاق',
    colStatus: 'حالة الشبكة',
    colAction: 'الإجراء',
    noActiveSessions: 'لا توجد جلسات نشطة وموثقة حالياً.',
    connected: 'متصل',
    awaitingOtp: 'في انتظار OTP',
    addPatientTitle: 'تسجيل مريض جديد',
    patientName: 'اسم المريض الكامل',
    fileNo: 'رقم الملف (MRN)',
    mobile: 'رقم الجوال',
    room: 'الغرفة / العيادة',
    status: 'حالة التنويم',
    inpatient: 'منوم (Inpatient)',
    outpatient: 'مراجعة (Outpatient)',
    btnRegisterPatient: 'تسجيل المريض',
    addNasTitle: 'إضافة عميل NAS جديد',
    nasIp: 'عنوان IP الراوتر / الشبكة الفرعية',
    sharedSecret: 'مفتاح المفتاح المشترك (Shared Secret)',
    nasName: 'اسم المعرف لـ NAS',
    btnLinkNas: 'ربط عميل NAS',
    colNasIp: 'عنوان IP لعميل NAS Target',
    colSecret: 'مفتاح السر المشترك',
    colHardware: 'هوية الجهاز والمنفذ',
    colRevoke: 'إلغاء',
    footerRights: '© 2026 جميع الحقوق محفوظة لتقنية المعلومات - مستشفيات مديدة.',
    confirmKick: 'هل أنت تأكد من رغبتك في فصل هذا المستخدم من الشبكة؟',
    userKicked: 'تم فصل المستخدم بنجاح.',
    kickFailed: 'فشل في إسقاط جلسة المستخدم. تحقق من سجلات الخادم.',
    errIpSecret: 'عنوان IP والمفتاح المشترك إجباريان.',
    radiusAdded: 'تم تكوين عميل RADIUS بنجاح.',
    confirmDelRadius: 'هل تريد حذف عميل RADIUS هذا؟ ستفشل معاملات المصادقة.',
    errNameMobile: 'الاسم ورقم الجوال مطلوبان.',
    patientRecorded: 'تم تسجيل ملف هوية المريض بنجاح.'
  },
  en: {
    dir: 'ltr',
    nocTitle: 'NOC INFRASTRUCTURE',
    wifiMonitor: 'Wi-Fi Monitor',
    patientsRecords: 'Patients Records',
    freeradiusEngine: 'FreeRADIUS Engine',
    version: 'Version: v2.0.4',
    titleMonitor: 'Wi-Fi Infrastructure Monitor',
    titlePatients: 'Inpatient & Outpatient Ledger',
    titleRadius: 'FreeRADIUS AAA Server Nodes Configuration',
    subMonitor: 'Monitor real-time visitors, active bandwidth distribution, and OTP sessions',
    subPatients: 'Map patient health registration details with active Wi-Fi MAC layer entries',
    subRadius: 'Manage NAS clients, network gateways shared secrets, and AAA communication strings',
    refreshData: 'Refresh Core Data',
    totalVisitors: 'Total Visitors (2 Mbps Profile)',
    verifiedUsers: 'Verified Users (4 Mbps Profile)',
    colPhone: 'Identifier (Phone)',
    colMac: 'MAC Address',
    colIp: 'IP Address',
    colProfile: 'Bandwidth Profile',
    colStatus: 'Network Status',
    colAction: 'Action',
    noActiveSessions: 'No active authenticated sessions found.',
    connected: 'Connected',
    awaitingOtp: 'Awaiting OTP',
    addPatientTitle: 'Register New Patient Profile',
    patientName: 'Patient Full Name',
    fileNo: 'File No (MRN)',
    mobile: 'Mobile Number',
    room: 'Room / OPD Designation',
    status: 'Admission Status',
    inpatient: 'Inpatient (Admitted)',
    outpatient: 'Outpatient (Visitor)',
    btnRegisterPatient: 'Register Patient',
    addNasTitle: 'Link New NAS RADIUS Node',
    nasIp: 'NAS Router IP / Subnet',
    sharedSecret: 'RADIUS Shared Secret Key',
    nasName: 'NAS Identifier Name',
    btnLinkNas: 'Link NAS Client',
    colNasIp: 'NAS Client Target IP',
    colSecret: 'Shared Secret Key',
    colHardware: 'Hardware Endpoint Identity',
    colRevoke: 'Revoke',
    footerRights: '© 2026 TechReady LLC IT Infrastructure. All Rights Reserved.',
    confirmKick: 'Are you sure you want to disconnect this user from the network?',
    userKicked: 'User has been successfully kicked out.',
    kickFailed: 'Failed to drop user session. Check server logs.',
    errIpSecret: 'IP and Secret are mandatory.',
    radiusAdded: 'RADIUS Client configured successfully.',
    confirmDelRadius: 'Delete this RADIUS Client? Dynamic router auth transactions will fail.',
    errNameMobile: 'Name and Mobile number are required.',
    patientRecorded: 'Patient identity profile recorded.'
  }
};

export default function AdminDashboard() {
  // 🇸🇦 STRICT DEFAULT LANGUAGE: ARABIC ('ar')
  const [lang, setLang] = useState('ar'); 
  const t = translations[lang];

  // Navigation active tab controller ('monitor', 'patients', 'radius')
  const [activeTab, setActiveTab] = useState('monitor'); 
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(false);

  // FreeRADIUS client state manager
  const [radiusClients, setRadiusClients] = useState([
    { id: 1, client_ip: '10.1.1.1', secret: 'HuaweiSecret123', nas_name: 'Huawei_AC6508' },
    { id: 2, client_ip: '192.168.10.5', secret: 'OpenNdsSecret99', nas_name: 'OpenNDS_Node01' }
  ]);
  const [newClient, setNewClient] = useState({ client_ip: '', secret: '', nas_name: '' });

  // Patients medical identity ledger matrix
  const [patients, setPatients] = useState([
    { id: 1, name: 'محمد علي', file_no: 'MRN-78622', mobile: '0501234567', room: 'Ward 3, Bed 12', status: 'Inpatient' },
    { id: 2, name: 'سارة أحمد', file_no: 'MRN-99411', mobile: '0558884321', room: 'OPD Clinic 4', status: 'Outpatient' }
  ]);
  const [newPatient, setNewPatient] = useState({ name: '', file_no: '', mobile: '', room: '', status: 'Outpatient' });

  // Toggle Language Handler
  const toggleLanguage = () => {
    const nextLang = lang === 'ar' ? 'en' : 'ar';
    setLang(nextLang);
    document.documentElement.dir = translations[nextLang].dir;
    document.documentElement.lang = nextLang;
  };

  // Fetch real-time active network sessions from backend database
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

  // Disconnect active visitor session
  const kickUser = async (username) => {
    if (window.confirm(`${t.confirmKick} (${username})`)) {
      try {
        const response = await axios.delete(`${API_BASE_URL}/kick/${username}`);
        if (response.data.success) {
          alert(t.userKicked);
          fetchDashboardData();
        }
      } catch (error) {
        alert(t.kickFailed);
      }
    }
  };

  // Add FreeRADIUS Shared Secret NAS client profile node
  const handleAddRadiusClient = (e) => {
    e.preventDefault();
    if (!newClient.client_ip || !newClient.secret) return alert(t.errIpSecret);
    setRadiusClients([...radiusClients, { id: Date.now(), ...newClient }]);
    setNewClient({ client_ip: '', secret: '', nas_name: '' });
    alert(t.radiusAdded);
  };

  // Delete FreeRADIUS Network Access Server profile node
  const handleDeleteRadiusClient = (id) => {
    if (window.confirm(t.confirmDelRadius)) {
      setRadiusClients(radiusClients.filter(c => c.id !== id));
    }
  };

  // Register Patient profile boundary mapping
  const handleAddPatient = (e) => {
    e.preventDefault();
    if (!newPatient.name || !newPatient.mobile) return alert(t.errNameMobile);
    setPatients([...patients, { id: Date.now(), ...newPatient }]);
    setNewPatient({ name: '', file_no: '', mobile: '', room: '', status: 'Outpatient' });
    alert(t.patientRecorded);
  };

  useEffect(() => {
    // Force default RTL Layout for Arabic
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
    document.body.style.overflowX = "hidden";
    document.body.style.backgroundColor = "#0f172a";

    const rootDiv = document.getElementById('root');
    if (rootDiv) {
      rootDiv.style.width = "100%";
      rootDiv.style.maxWidth = "none";
      rootDiv.style.margin = "0";
      rootDiv.style.padding = "0";
      rootDiv.style.display = "block"; 
    }
    
    fetchDashboardData();
  }, []);

  return (
    <div dir={t.dir} style={{ display: 'flex', backgroundColor: '#0f172a', minHeight: '100vh', width: '100vw', color: '#f8fafc', fontFamily: 'system-ui, -apple-system, sans-serif', margin: 0, padding: 0, boxSizing: 'border-box' }}>
      
      {/* 1. SIDEBAR PANEL SECTION */}
      <div style={{ width: '280px', backgroundColor: '#1e293b', borderLeft: lang === 'ar' ? '1px solid rgba(255,255,255,0.06)' : 'none', borderRight: lang === 'en' ? '1px solid rgba(255,255,255,0.06)' : 'none', display: 'flex', flexDirection: 'column', padding: '30px 20px', boxSizing: 'border-box', flexShrink: 0 }}>
        
        {/* Logo Block */}
<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', marginBottom: '35px', paddingBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
  <img 
    src={logoSvg} 
    alt="Madeeda Hospitals Logo" 
    style={{ width: '100%', height: '55px', objectFit: 'contain', display: 'block' }} 
    onError={(e) => { e.target.src = heroPng; }}
  />
  <span style={{ fontSize: '11px', color: '#38bdf8', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', textAlign: 'center' }}>
    {t.nocTitle}
  </span>
</div>

        {/* Dynamic Navigation Tabs Routing Links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
          <div 
            onClick={() => setActiveTab('monitor')}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', backgroundColor: activeTab === 'monitor' ? '#0f172a' : 'transparent', color: activeTab === 'monitor' ? '#38bdf8' : '#94a3b8', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s' }}
          >
            <LayoutDashboard size={18} />
            <span style={{ fontSize: '14px' }}>{t.wifiMonitor}</span>
          </div>
          
          <div 
            onClick={() => setActiveTab('patients')}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', backgroundColor: activeTab === 'patients' ? '#0f172a' : 'transparent', color: activeTab === 'patients' ? '#38bdf8' : '#94a3b8', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s' }}
          >
            <Users size={18} />
            <span style={{ fontSize: '14px' }}>{t.patientsRecords}</span>
          </div>

          <div 
            onClick={() => setActiveTab('radius')}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', backgroundColor: activeTab === 'radius' ? '#0f172a' : 'transparent', color: activeTab === 'radius' ? '#38bdf8' : '#94a3b8', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s' }}
          >
            <Radio size={18} />
            <span style={{ fontSize: '14px' }}>{t.freeradiusEngine}</span>
          </div>
        </div>

        {/* 🌐 LANGUAGE TOGGLE BUTTON AT SIDEBAR FOOTER */}
        <button 
          onClick={toggleLanguage}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: '#0f172a', border: '1px solid #334155', color: '#38bdf8', padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '13px', marginBottom: '20px' }}
        >
          <Globe size={16} />
          <span>{lang === 'ar' ? 'English 🇬🇧' : 'العربية 🇸🇦'}</span>
        </button>

        <div style={{ fontSize: '11px', color: '#475569', textAlign: 'center', fontWeight: '500' }}>
          {t.version}
        </div>
      </div>

      {/* 2. DYNAMIC WORKSPACE PANEL LAYOUT CONTAINER */}
      <div style={{ flexGrow: 1, padding: '40px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', backgroundColor: '#0f172a' }}>
        
        {/* Dynamic Panel View Header Blocks */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '35px' }}>
          <div>
            <h1 style={{ color: '#38bdf8', margin: 0, fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px' }}>
              {activeTab === 'monitor' && t.titleMonitor}
              {activeTab === 'patients' && t.titlePatients}
              {activeTab === 'radius' && t.titleRadius}
            </h1>
            <p style={{ color: '#94a3b8', marginTop: '6px', margin: 0, fontSize: '14px' }}>
              {activeTab === 'monitor' && t.subMonitor}
              {activeTab === 'patients' && t.subPatients}
              {activeTab === 'radius' && t.subRadius}
            </p>
          </div>
          {activeTab === 'monitor' && (
            <button onClick={fetchDashboardData} style={{ background: '#1e293b', border: '1px solid #334155', color: '#f8fafc', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600' }}>
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> {t.refreshData}
            </button>
          )}
        </div>

        {/* VIEW A: REAL-TIME WI-FI VISITOR MONITOR */}
        {activeTab === 'monitor' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '35px' }}>
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.06)', padding: '22px', borderRadius: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '14px', color: '#94a3b8', fontWeight: '600' }}>{t.totalVisitors}</span>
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
                  <span style={{ fontSize: '14px', color: '#94a3b8', fontWeight: '600' }}>{t.verifiedUsers}</span>
                  <div style={{ background: 'rgba(74, 222, 128, 0.1)', padding: '8px', borderRadius: '8px' }}>
                    <Wifi color="#4ade80" size={18} />
                  </div>
                </div>
                <h2 style={{ fontSize: '36px', margin: '12px 0 0 0', fontWeight: '800', color: '#ffffff' }}>
                  {visitors.filter(v => v.bandwidth_profile === 'User_4M').length}
                </h2>
              </div>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: lang === 'ar' ? 'right' : 'left' }}>
                <thead>
                  <tr style={{ background: '#1e293b', color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700' }}>{t.colPhone}</th>
                    <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700' }}>{t.colMac}</th>
                    <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700' }}>{t.colIp}</th>
                    <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700' }}>{t.colProfile}</th>
                    <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700' }}>{t.colStatus}</th>
                    <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700', textAlign: 'center' }}>{t.colAction}</th>
                  </tr>
                </thead>
                <tbody>
                  {visitors.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#64748b', fontSize: '14px' }}>{t.noActiveSessions}</td>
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
                            {user.is_verified ? t.connected : t.awaitingOtp}
                          </span>
                        </td>
                        <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                          <button onClick={() => kickUser(user.username)} style={{ background: 'rgba(248, 113, 113, 0.1)', border: 'none', color: '#f87171', padding: '8px', borderRadius: '8px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* VIEW B: PATIENTS REGISTRATION RECORDS CONFIGURATION */}
        {activeTab === 'patients' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            <form onSubmit={handleAddPatient} style={{ background: '#1e293b', padding: '24px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', alignItems: 'end' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>{t.patientName}</label>
                <input type="text" required placeholder="علي رضا" value={newPatient.name} onChange={e => setNewPatient({...newPatient, name: e.target.value})} style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff', padding: '10px', borderRadius: '6px', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>{t.fileNo}</label>
                <input type="text" required placeholder="MRN-44210" value={newPatient.file_no} onChange={e => setNewPatient({...newPatient, file_no: e.target.value})} style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff', padding: '10px', borderRadius: '6px', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>{t.mobile}</label>
                <input type="tel" required placeholder="050XXXXXXXX" value={newPatient.mobile} onChange={e => setNewPatient({...newPatient, mobile: e.target.value})} style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff', padding: '10px', borderRadius: '6px', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>{t.room}</label>
                <input type="text" placeholder="غرفة 204" value={newPatient.room} onChange={e => setNewPatient({...newPatient, room: e.target.value})} style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff', padding: '10px', borderRadius: '6px', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>{t.status}</label>
                <select value={newPatient.status} onChange={e => setNewPatient({...newPatient, status: e.target.value})} style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff', padding: '10px', borderRadius: '6px', outline: 'none' }}>
                  <option value="Inpatient">{t.inpatient}</option>
                  <option value="Outpatient">{t.outpatient}</option>
                </select>
              </div>
              <button type="submit" style={{ background: '#2563eb', color: '#fff', padding: '11px', borderRadius: '6px', border: 'none', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <Plus size={16} /> {t.btnRegisterPatient}
              </button>
            </form>

            <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: lang === 'ar' ? 'right' : 'left' }}>
                <thead>
                  <tr style={{ background: '#1e293b', color: '#94a3b8' }}>
                    <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700' }}>{t.patientName}</th>
                    <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700' }}>{t.fileNo}</th>
                    <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700' }}>{t.mobile}</th>
                    <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700' }}>{t.room}</th>
                    <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700' }}>{t.status}</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map(p => (
                    <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '16px 20px', fontWeight: '700', color: '#fff' }}>{p.name}</td>
                      <td style={{ padding: '16px 20px', color: '#38bdf8', fontFamily: 'monospace' }}>{p.file_no}</td>
                      <td style={{ padding: '16px 20px', color: '#cbd5e1' }}>{p.mobile}</td>
                      <td style={{ padding: '16px 20px', color: '#94a3b8' }}>{p.room || 'N/A'}</td>
                      <td style={{ padding: '16px 20px' }}>
                        <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', background: p.status === 'Inpatient' ? '#7c2d12' : '#065f46', color: p.status === 'Inpatient' ? '#ff7e33' : '#34d399' }}>
                          {p.status === 'Inpatient' ? t.inpatient : t.outpatient}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW C: FREERADIUS INTERACTION AAA PANEL */}
        {activeTab === 'radius' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            <form onSubmit={handleAddRadiusClient} style={{ background: '#1e293b', padding: '24px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', alignItems: 'end' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>{t.nasIp}</label>
                <input type="text" required placeholder="10.1.1.1" value={newClient.client_ip} onChange={e => setNewClient({...newClient, client_ip: e.target.value})} style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff', padding: '10px', borderRadius: '6px', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>{t.sharedSecret}</label>
                <input type="password" required placeholder="••••••••••••" value={newClient.secret} onChange={e => setNewClient({...newClient, secret: e.target.value})} style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff', padding: '10px', borderRadius: '6px', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>{t.nasName}</label>
                <input type="text" placeholder="Huawei_Core_AC" value={newClient.nas_name} onChange={e => setNewClient({...newClient, nas_name: e.target.value})} style={{ background: '#0f172a', border: '1px solid #334155', color: '#fff', padding: '10px', borderRadius: '6px', outline: 'none' }} />
              </div>
              <button type="submit" style={{ background: '#10b981', color: '#fff', padding: '11px', borderRadius: '6px', border: 'none', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <Server size={16} /> {t.btnLinkNas}
              </button>
            </form>

            <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: lang === 'ar' ? 'right' : 'left' }}>
                <thead>
                  <tr style={{ background: '#1e293b', color: '#94a3b8' }}>
                    <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700' }}>{t.colNasIp}</th>
                    <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700' }}>{t.colSecret}</th>
                    <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700' }}>{t.colHardware}</th>
                    <th style={{ padding: '16px 20px', fontSize: '13px', fontWeight: '700', textAlign: 'center' }}>{t.colRevoke}</th>
                  </tr>
                </thead>
                <tbody>
                  {radiusClients.map(client => (
                    <tr key={client.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '16px 20px', fontWeight: '700', color: '#fff', fontFamily: 'monospace' }}>{client.client_ip}</td>
                      <td style={{ padding: '16px 20px', color: '#94a3b8', fontFamily: 'monospace' }}>•••••••••••• (Encrypted)</td>
                      <td style={{ padding: '16px 20px', color: '#cbd5e1' }}>{client.nas_name || 'Generic NAS'}</td>
                      <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                        <button onClick={() => handleDeleteRadiusClient(client.id)} style={{ background: 'rgba(248, 113, 113, 0.1)', border: 'none', color: '#f87171', padding: '8px', borderRadius: '8px', cursor: 'pointer' }}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        <p style={{ fontSize: '12px', color: '#475569', marginTop: 'auto', paddingTop: '30px', textAlign: 'center', fontWeight: '500' }}>
          {t.footerRights}
        </p>
      </div>
    </div>
  );
}