// src/components/farmer/PendingPage.js
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { t } from '../../utils/translations';

const PendingPage = () => {
  const { user, logout, refreshUser } = useAuth();
  const lang = user?.profile?.language || 'hi';
  const [checking, setChecking] = useState(false);

  const checkStatus = async () => {
    setChecking(true);
    await new Promise(r => setTimeout(r, 1000));
    refreshUser();
    setChecking(false);
  };

  const profile = user?.profile || {};

  return (
    <div style={{
      minHeight:'100vh', background:'linear-gradient(145deg,#f0fdf4 0%,#dcfce7 40%,#fffbeb 100%)',
      fontFamily:'Poppins,sans-serif', display:'flex', flexDirection:'column',
      alignItems:'center', justifyContent:'center', padding:24,
    }}>
      {/* Top bar */}
      <div style={{ position:'fixed', top:0, left:0, right:0, background:'white', borderBottom:'1px solid #e2ebe6', padding:'14px 24px', display:'flex', justifyContent:'space-between', alignItems:'center', zIndex:10 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:36, height:36, background:'linear-gradient(135deg,#16a34a,#22c55e)', borderRadius:9, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🌾</div>
          <div style={{ fontWeight:800, fontSize:16, color:'#1a2e22' }}>AgriMonitor Pro</div>
        </div>
        <button onClick={logout} style={{ padding:'7px 16px', background:'#fef2f2', color:'#dc2626', border:'1px solid #fecaca', borderRadius:8, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
          🚪 Logout
        </button>
      </div>

      <div style={{ maxWidth:580, width:'100%', marginTop:60 }}>
        {/* Main card */}
        <div style={{ background:'white', borderRadius:24, padding:'44px 40px', boxShadow:'0 12px 48px rgba(21,128,61,0.12)', border:'1px solid #dcfce7', textAlign:'center', marginBottom:20 }}>
          {/* Animated illustration */}
          <div style={{ position:'relative', marginBottom:32, display:'inline-block' }}>
            <div style={{ width:100, height:100, background:'linear-gradient(135deg,#f0fdf4,#dcfce7)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:48, margin:'0 auto', border:'3px solid #bbf7d0', animation:'pulse 2s ease-in-out infinite' }}>
              🌱
            </div>
            <div style={{ position:'absolute', top:-5, right:-5, width:28, height:28, background:'#f59e0b', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, animation:'bounce 1s ease-in-out infinite' }}>
              ⏳
            </div>
          </div>

          <h1 style={{ fontSize:22, fontWeight:800, color:'#1a2e22', marginBottom:12, lineHeight:1.3 }}>
            {t(lang, 'dashboardPending')}
          </h1>
          <p style={{ fontSize:14, color:'#7a9486', lineHeight:1.8, marginBottom:28, maxWidth:420, margin:'0 auto 28px' }}>
            {t(lang, 'dashboardPendingMsg')}
          </p>

          {/* Steps showing what happens */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16, marginBottom:32 }}>
            {[
              { icon:'📋', step:'Step 1', label:'Registration Complete', done:true },
              { icon:'⚙️', step:'Step 2', label:'Team Processing', active:true },
              { icon:'📱', step:'Step 3', label:'Notification Aayega', done:false },
            ].map((s, i) => (
              <div key={i} style={{
                padding:'14px 12px', borderRadius:12, textAlign:'center',
                background: s.done ? '#f0fdf4' : s.active ? '#fffbeb' : '#f8faf9',
                border: `1.5px solid ${s.done ? '#bbf7d0' : s.active ? '#fde68a' : '#e2ebe6'}`,
              }}>
                <div style={{ fontSize:24, marginBottom:6 }}>{s.icon}</div>
                <div style={{ fontSize:10, fontWeight:700, color: s.done ? '#16a34a' : s.active ? '#ca8a04' : '#7a9486', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:4 }}>
                  {s.done ? '✅ Done' : s.active ? '🔄 In Progress' : '⏳ Pending'}
                </div>
                <div style={{ fontSize:11, color:'#4a6355', fontWeight:500 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Notification preview */}
          <div style={{ background:'linear-gradient(135deg,#1a2e22,#166534)', borderRadius:14, padding:'16px 20px', marginBottom:24, color:'white', textAlign:'left' }}>
            <div style={{ fontSize:11, opacity:0.65, marginBottom:6, textTransform:'uppercase', letterSpacing:'0.5px' }}>Jab Ready Hoga Tab Aayega:</div>
            <div style={{ display:'flex', gap:14, alignItems:'flex-start' }}>
              <span style={{ fontSize:28 }}>📧</span>
              <div>
                <div style={{ fontWeight:700, fontSize:14, marginBottom:3 }}>Email Notification</div>
                <div style={{ fontSize:12, opacity:0.75 }}>"{user?.name} ji, aapka AgriMonitor dashboard ready hai! Login karein."</div>
              </div>
            </div>
            <div style={{ height:1, background:'rgba(255,255,255,0.1)', margin:'12px 0' }}/>
            <div style={{ display:'flex', gap:14, alignItems:'flex-start' }}>
              <span style={{ fontSize:28 }}>📱</span>
              <div>
                <div style={{ fontWeight:700, fontSize:14, marginBottom:3 }}>SMS / WhatsApp</div>
                <div style={{ fontSize:12, opacity:0.75 }}>"{user?.phone} pe message aayega"</div>
              </div>
            </div>
          </div>

          <button onClick={checkStatus} disabled={checking} style={{
            width:'100%', padding:'13px', borderRadius:12, border:'none', cursor: checking ? 'not-allowed' : 'pointer',
            fontSize:14, fontWeight:700, fontFamily:'inherit',
            background: checking ? '#e2ebe6' : 'linear-gradient(135deg,#16a34a,#22c55e)',
            color: checking ? '#7a9486' : 'white',
            boxShadow: checking ? 'none' : '0 4px 14px rgba(22,163,74,0.25)',
          }}>
            {checking ? '⏳ Status check ho raha hai...' : '🔄 Status Check Karein'}
          </button>
        </div>

        {/* Your details card */}
        <div style={{ background:'white', borderRadius:16, padding:'20px 24px', boxShadow:'0 4px 20px rgba(0,0,0,0.06)', border:'1px solid #e2ebe6' }}>
          <div style={{ fontWeight:700, fontSize:14, color:'#1a2e22', marginBottom:14, display:'flex', alignItems:'center', gap:8 }}>
            <span>👤</span> Aapki Jankari Jo Hamein Mili
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:12 }}>
            {[
              ['👤','Naam', user?.name || '-'],
              ['📧','Email', user?.email || '-'],
              ['📱','Mobile', user?.phone || '-'],
              ['🌍','Location', [profile.city, profile.district, profile.state].filter(Boolean).join(', ') || '-'],
              ['🌾','Khet', profile.farmName || '-'],
              ['📏','Zameen', profile.totalArea ? `${profile.totalArea} Hectare` : '-'],
              ['🌱','Kheti', profile.farmingType || '-'],
              ['📅','Registered', user?.createdAt ? new Date(user.createdAt).toLocaleDateString('hi-IN') : '-'],
            ].map(([icon, label, value]) => (
              <div key={label} style={{ background:'#f8faf9', borderRadius:8, padding:'10px 12px' }}>
                <div style={{ fontSize:10, color:'#7a9486', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.4px', marginBottom:3 }}>{icon} {label}</div>
                <div style={{ fontSize:13, fontWeight:600, color:'#1a2e22', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{value}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop:14, fontSize:12, color:'#7a9486', textAlign:'center', lineHeight:1.6 }}>
            Koi galti ho toh admin se contact karein: <strong style={{ color:'#16a34a' }}>support@agrimonitor.com</strong>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.05)} }
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
      `}</style>
    </div>
  );
};

export default PendingPage;
