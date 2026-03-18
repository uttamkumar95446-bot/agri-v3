// src/components/admin/AdminApp.js
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  getAllFarmers, getAdminStats, getFarmerData, getPendingRegistrations,
  adminUpdateFarmerDashboard, adminAddCrop, adminUpdateCrop, adminDeleteCrop,
  adminSendAlert, adminUpdateSoilReport, adminToggleFarmer, adminDeleteFarmer,
} from '../../services/mockDB';
import { fetchWeather, getWeatherEmoji } from '../../services/weatherService';

const TABS = [
  { key:'overview', icon:'📊', label:'Overview' },
  { key:'pending', icon:'⏳', label:'Pending Dashboards' },
  { key:'farmers', icon:'👨‍🌾', label:'All Farmers' },
  { key:'update', icon:'⚙️', label:'Update Dashboard' },
  { key:'alerts', icon:'🚨', label:'Send Alert' },
  { key:'weather', icon:'⛅', label:'Live Weather' },
];

// ── Sidebar ───────────────────────────────────────────
const AdminSidebar = ({ active, setActive, stats, open, setOpen }) => (
  <div style={{
    width: open ? 240 : 68, flexShrink:0, background:'#1a2e22',
    display:'flex', flexDirection:'column', position:'fixed',
    top:0, left:0, bottom:0, zIndex:50, transition:'width 0.3s', overflow:'hidden',
  }}>
    <div style={{ padding:'16px 12px', borderBottom:'1px solid rgba(255,255,255,0.08)', display:'flex', alignItems:'center', gap:10, minHeight:68 }}>
      <div style={{ width:36, height:36, flexShrink:0, background:'linear-gradient(135deg,#16a34a,#22c55e)', borderRadius:9, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🌾</div>
      {open && <div style={{ flex:1 }}><div style={{ fontWeight:800, fontSize:14, color:'white' }}>AgriMonitor</div><div style={{ fontSize:10, color:'rgba(255,255,255,0.4)' }}>Admin Panel</div></div>}
      <button onClick={() => setOpen(!open)} style={{ background:'none', border:'none', cursor:'pointer', color:'rgba(255,255,255,0.5)', fontSize:18, flexShrink:0 }}>
        {open ? '◀' : '▶'}
      </button>
    </div>
    {open && (
      <div style={{ padding:'10px 12px', borderBottom:'1px solid rgba(255,255,255,0.08)', background:'rgba(255,255,255,0.04)' }}>
        <div style={{ fontSize:10, color:'rgba(255,255,255,0.4)', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:6 }}>Quick Stats</div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:6 }}>
          {[['👨‍🌾',stats?.totalFarmers||0,'Farmers'],['⏳',stats?.pendingDashboards||0,'Pending']].map(([icon,val,label]) => (
            <div key={label} style={{ background:'rgba(255,255,255,0.07)', borderRadius:7, padding:'6px 8px' }}>
              <div style={{ fontSize:16 }}>{icon}</div>
              <div style={{ fontWeight:800, fontSize:16, color:'white' }}>{val}</div>
              <div style={{ fontSize:9, color:'rgba(255,255,255,0.4)', textTransform:'uppercase' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    )}
    <nav style={{ flex:1, padding:'8px 0', overflowY:'auto' }}>
      {TABS.map(tab => {
        const isActive = active === tab.key;
        const badge = tab.key === 'pending' ? stats?.pendingDashboards : null;
        return (
          <button key={tab.key} onClick={() => setActive(tab.key)} style={{
            width:'100%', display:'flex', alignItems:'center', gap:10,
            padding: open ? '10px 14px' : '10px 0', justifyContent: open ? 'flex-start' : 'center',
            border:'none', cursor:'pointer', position:'relative',
            background: isActive ? 'rgba(34,197,94,0.15)' : 'transparent',
            color: isActive ? '#86efac' : 'rgba(255,255,255,0.6)',
            borderLeft: isActive ? '3px solid #22c55e' : '3px solid transparent',
            fontFamily:'inherit', fontSize:13, fontWeight: isActive ? 700 : 400,
            transition:'all 0.15s', whiteSpace:'nowrap',
          }}>
            <span style={{ width:34, height:34, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', background: isActive ? 'rgba(34,197,94,0.2)' : 'transparent', borderRadius:8, fontSize:17 }}>{tab.icon}</span>
            {open && <span style={{ flex:1 }}>{tab.label}</span>}
            {open && badge > 0 && <span style={{ background:'#ef4444', color:'white', borderRadius:100, padding:'1px 7px', fontSize:10, fontWeight:700 }}>{badge}</span>}
            {!open && badge > 0 && <span style={{ position:'absolute', top:7, right:7, width:8, height:8, background:'#ef4444', borderRadius:'50%' }}/>}
          </button>
        );
      })}
    </nav>
    <div style={{ padding:'10px', borderTop:'1px solid rgba(255,255,255,0.08)' }}>
      <button onClick={() => { const { logoutUser } = require('../../services/mockDB'); logoutUser(); window.location.reload(); }} style={{ width:'100%', padding:'9px', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, background:'transparent', cursor:'pointer', color:'rgba(255,255,255,0.5)', fontSize:12, fontFamily:'inherit', display:'flex', alignItems:'center', gap:8, justifyContent: open ? 'flex-start' : 'center', transition:'all 0.2s' }}
        onMouseEnter={e => { e.currentTarget.style.background='rgba(239,68,68,0.15)'; e.currentTarget.style.color='#fca5a5'; }}
        onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='rgba(255,255,255,0.5)'; }}>
        <span>🚪</span>{open && 'Logout'}
      </button>
    </div>
  </div>
);

// ── AdminApp ──────────────────────────────────────────
const AdminApp = () => {
  const { user } = useAuth();
  const [active, setActive] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [stats, setStats] = useState(null);
  const [farmers, setFarmers] = useState([]);
  const [pending, setPending] = useState([]);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    const [s, f, p, wx] = await Promise.all([
      getAdminStats(), getAllFarmers(), getPendingRegistrations(), fetchWeather('Bhopal'),
    ]);
    setStats(s); setFarmers(f); setPending(p); setWeather(wx);
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#1a2e22', fontFamily:'Poppins,sans-serif', flexDirection:'column', gap:12 }}>
      <div style={{ fontSize:56, animation:'spin 2s linear infinite' }}>🌾</div>
      <div style={{ color:'#86efac', fontWeight:700, fontSize:16 }}>Admin Panel Loading...</div>
      <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const renderContent = () => {
    switch(active) {
      case 'overview': return <Overview stats={stats} farmers={farmers} pending={pending} weather={weather} />;
      case 'pending': return <PendingDashboards pending={pending} farmers={farmers} onAction={loadData} />;
      case 'farmers': return <FarmersList farmers={farmers} onAction={loadData} />;
      case 'update': return <UpdateDashboard farmers={farmers} onAction={loadData} />;
      case 'alerts': return <SendAlert farmers={farmers} onAction={loadData} />;
      case 'weather': return <AdminWeather weather={weather} />;
      default: return null;
    }
  };

  return (
    <div style={{ display:'flex', minHeight:'100vh', fontFamily:'Poppins,sans-serif', background:'#f1f5f2' }}>
      <AdminSidebar active={active} setActive={setActive} stats={stats} open={sidebarOpen} setOpen={setSidebarOpen} />
      <main style={{ flex:1, marginLeft: sidebarOpen ? 240 : 68, padding:24, transition:'margin-left 0.3s', minHeight:'100vh', overflow:'auto' }}>
        {renderContent()}
      </main>
    </div>
  );
};

// ── Overview ──────────────────────────────────────────
const Overview = ({ stats, farmers, pending, weather }) => {
  const curr = weather?.current;
  return (
    <div style={{ animation:'fadeIn 0.4s ease' }}>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:800, color:'#1a2e22', marginBottom:4 }}>📊 Admin Overview</h1>
        <p style={{ fontSize:13, color:'#7a9486' }}>AgriMonitor Pro — Real-time khet monitoring platform</p>
      </div>
      {/* Stat cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 }}>
        {[
          { label:'Total Farmers', val:stats?.totalFarmers, icon:'👨‍🌾', color:'#0284c7', bg:'#f0f9ff' },
          { label:'Active Accounts', val:stats?.activeFarmers, icon:'✅', color:'#16a34a', bg:'#f0fdf4' },
          { label:'Pending Dashboards', val:stats?.pendingDashboards, icon:'⏳', color:'#d97706', bg:'#fffbeb' },
          { label:'Active Alerts', val:stats?.totalAlerts, icon:'🚨', color:'#dc2626', bg:'#fef2f2' },
          { label:'Total Crops', val:stats?.totalCrops, icon:'🌱', color:'#16a34a', bg:'#f0fdf4' },
          { label:'Avg Health', val:`${stats?.avgHealth||0}%`, icon:'💚', color:'#16a34a', bg:'#f0fdf4' },
          { label:'Critical Alerts', val:stats?.criticalAlerts, icon:'⚠️', color:'#dc2626', bg:'#fef2f2' },
          { label:'New Today', val:stats?.newRegistrationsToday, icon:'🆕', color:'#7c3aed', bg:'#faf5ff' },
        ].map(s => (
          <div key={s.label} style={{ background:'white', borderRadius:12, padding:16, border:'1px solid #e2ebe6', borderTop:`3px solid ${s.color}` }}>
            <div style={{ fontSize:10, color:'#7a9486', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.4px', marginBottom:6 }}>{s.label}</div>
            <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between' }}>
              <div style={{ fontSize:28, fontWeight:800, color:s.color }}>{s.val ?? '-'}</div>
              <div style={{ fontSize:26, background:s.bg, width:40, height:40, display:'flex', alignItems:'center', justifyContent:'center', borderRadius:10 }}>{s.icon}</div>
            </div>
          </div>
        ))}
      </div>
      {/* Pending registrations alert */}
      {pending.length > 0 && (
        <div style={{ background:'#fffbeb', border:'1.5px solid #fde68a', borderRadius:14, padding:20, marginBottom:20 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
            <div style={{ fontWeight:800, fontSize:15, color:'#92400e' }}>⏳ {pending.length} Farmers Dashboard Update ka Intezaar Kar Rahe Hain</div>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {pending.slice(0,3).map(f => (
              <div key={f.uid} style={{ background:'white', borderRadius:10, padding:'12px 16px', display:'flex', justifyContent:'space-between', alignItems:'center', border:'1px solid #fde68a' }}>
                <div>
                  <div style={{ fontWeight:700, fontSize:13, color:'#1a2e22' }}>{f.name}</div>
                  <div style={{ fontSize:12, color:'#7a9486' }}>{f.profile?.city}, {f.profile?.state} · {f.email || f.phone}</div>
                </div>
                <span style={{ fontSize:10, background:'#fde68a', color:'#92400e', padding:'3px 10px', borderRadius:100, fontWeight:700 }}>PENDING</span>
              </div>
            ))}
            {pending.length > 3 && <div style={{ fontSize:12, color:'#ca8a04', textAlign:'center', fontWeight:600 }}>+{pending.length-3} aur hain — "Pending Dashboards" tab dekho</div>}
          </div>
        </div>
      )}
      {/* Recent farmers */}
      <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6', marginBottom:20 }}>
        <div style={{ fontWeight:700, fontSize:15, color:'#1a2e22', marginBottom:14 }}>👨‍🌾 Recent Registrations</div>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
          <thead>
            <tr style={{ background:'#f8faf9' }}>
              {['Naam','Contact','Location','Setup','Dashboard','Registered'].map(h => (
                <th key={h} style={{ padding:'9px 12px', textAlign:'left', color:'#7a9486', fontWeight:600, fontSize:11, textTransform:'uppercase', borderBottom:'1px solid #e2ebe6' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...farmers].sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)).slice(0,5).map(f => (
              <tr key={f.uid} style={{ borderBottom:'1px solid #f0f5f2' }}>
                <td style={{ padding:'10px 12px', fontWeight:600, color:'#1a2e22' }}>{f.name}</td>
                <td style={{ padding:'10px 12px', color:'#7a9486', fontSize:12 }}>{f.email || f.phone}</td>
                <td style={{ padding:'10px 12px', color:'#4a6355', fontSize:12 }}>{f.profile ? `${f.profile.city}, ${f.profile.state}` : '—'}</td>
                <td style={{ padding:'10px 12px' }}><span style={{ fontSize:10, background: f.setupComplete?'#f0fdf4':'#f8faf9', color: f.setupComplete?'#16a34a':'#7a9486', padding:'2px 8px', borderRadius:100, fontWeight:600 }}>{f.setupComplete?'✅ Done':'⏳ Pending'}</span></td>
                <td style={{ padding:'10px 12px' }}><span style={{ fontSize:10, background: f.dashboardReady?'#f0fdf4':'#fffbeb', color: f.dashboardReady?'#16a34a':'#d97706', padding:'2px 8px', borderRadius:100, fontWeight:600 }}>{f.dashboardReady?'✅ Ready':'⏳ Pending'}</span></td>
                <td style={{ padding:'10px 12px', color:'#7a9486', fontSize:11 }}>{new Date(f.createdAt).toLocaleDateString('hi-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Weather */}
      {curr && (
        <div style={{ background:'linear-gradient(135deg,#0c4a6e,#0284c7)', borderRadius:14, padding:'18px 22px', color:'white', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <div style={{ fontSize:10, opacity:0.6, textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:4 }}>LIVE MAUSAM — {curr.city}</div>
            <div style={{ fontSize:36, fontWeight:900 }}>{curr.temp}°C</div>
            <div style={{ opacity:0.75, fontSize:13 }}>{curr.description} · Namee {curr.humidity}%</div>
          </div>
          <div style={{ fontSize:56 }}>{getWeatherEmoji(curr.condition)}</div>
        </div>
      )}
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
};

// ── Pending Dashboards ────────────────────────────────
const PendingDashboards = ({ pending, farmers, onAction }) => {
  const [selected, setSelected] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [msg, setMsg] = useState('');
  const [success, setSuccess] = useState('');

  const handleQuickActivate = async (uid) => {
    setUpdating(true);
    try {
      await adminUpdateFarmerDashboard(uid, {
        crops: [{ id:'c-demo-1', name:'Wheat', area:5, health:80, stage:'Vegetative', plantDate:'2025-11-01', harvestDate:'2026-04-15', ndvi:0.72, moisture:65, temperature:24, color:'#f59e0b', expectedYield:40 }],
        alerts: [], notifications: [], farmPhotos: [], growthHistory: [
          {month:'Jan',ndvi:0.55,health:70},{month:'Feb',ndvi:0.65,health:78},{month:'Mar',ndvi:0.72,health:80},
        ],
        soilReport: { grade:'B', nitrogen:60, phosphorus:45, potassium:65, ph:6.8, organicMatter:2.0, moisture:62, recommendation:'Nitrogen thoda kam hai — fertilizer daalein.', lastTested:new Date().toISOString().split('T')[0] },
        mandiData: { wheat:2150 }, farms: [],
      });
      setSuccess(`✅ ${pending.find(f=>f.uid===uid)?.name} ka dashboard activate ho gaya!`);
      setTimeout(() => setSuccess(''), 3000);
      onAction();
    } catch(e) { setMsg(e.message); }
    finally { setUpdating(false); }
  };

  return (
    <div>
      <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22', marginBottom:6 }}>⏳ Pending Dashboards</h2>
      <p style={{ fontSize:13, color:'#7a9486', marginBottom:20 }}>Yeh farmers register ho gaye hain, inke dashboards update karne hain.</p>
      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:8, padding:'10px 14px', marginBottom:16, fontSize:13, color:'#15803d', fontWeight:600 }}>{success}</div>}
      {pending.length === 0 ? (
        <div style={{ textAlign:'center', padding:60, color:'#7a9486', background:'white', borderRadius:14, border:'1px solid #e2ebe6' }}>
          <div style={{ fontSize:48, marginBottom:12 }}>✅</div>
          <div style={{ fontSize:16, fontWeight:600, color:'#16a34a' }}>Koi pending dashboard nahi hai!</div>
          <div style={{ fontSize:13, marginTop:6 }}>Sab farmers ke dashboards update hain.</div>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {pending.map(f => (
            <div key={f.uid} style={{ background:'white', borderRadius:14, padding:20, border:'1.5px solid #fde68a', position:'relative', overflow:'hidden' }}>
              <div style={{ position:'absolute', top:0, right:0, background:'#f59e0b', color:'white', padding:'4px 14px', fontSize:10, fontWeight:700, borderRadius:'0 14px 0 10px' }}>PENDING</div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12, marginBottom:16 }}>
                <div>
                  <div style={{ fontSize:10, color:'#7a9486', fontWeight:600, textTransform:'uppercase', marginBottom:3 }}>Naam</div>
                  <div style={{ fontWeight:700, fontSize:14, color:'#1a2e22' }}>{f.name}</div>
                </div>
                <div>
                  <div style={{ fontSize:10, color:'#7a9486', fontWeight:600, textTransform:'uppercase', marginBottom:3 }}>Contact</div>
                  <div style={{ fontSize:13, color:'#4a6355' }}>{f.email || f.phone}</div>
                </div>
                <div>
                  <div style={{ fontSize:10, color:'#7a9486', fontWeight:600, textTransform:'uppercase', marginBottom:3 }}>Registered</div>
                  <div style={{ fontSize:13, color:'#4a6355' }}>{new Date(f.createdAt).toLocaleDateString('hi-IN')}</div>
                </div>
                {f.profile && <>
                  <div>
                    <div style={{ fontSize:10, color:'#7a9486', fontWeight:600, textTransform:'uppercase', marginBottom:3 }}>Location</div>
                    <div style={{ fontSize:13, color:'#4a6355' }}>{f.profile.city}, {f.profile.district}</div>
                    <div style={{ fontSize:11, color:'#7a9486' }}>{f.profile.state}</div>
                  </div>
                  <div>
                    <div style={{ fontSize:10, color:'#7a9486', fontWeight:600, textTransform:'uppercase', marginBottom:3 }}>Khet</div>
                    <div style={{ fontSize:13, color:'#4a6355' }}>{f.profile.farmName}</div>
                    <div style={{ fontSize:11, color:'#7a9486' }}>{f.profile.totalArea} ha · {f.profile.farmingType}</div>
                  </div>
                  <div>
                    <div style={{ fontSize:10, color:'#7a9486', fontWeight:600, textTransform:'uppercase', marginBottom:3 }}>Bhasha</div>
                    <div style={{ fontSize:13, color:'#4a6355' }}>{f.profile.language?.toUpperCase()}</div>
                  </div>
                </>}
              </div>
              <div style={{ display:'flex', gap:10 }}>
                <button onClick={() => handleQuickActivate(f.uid)} disabled={updating} style={{ padding:'9px 20px', background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'white', border:'none', borderRadius:9, fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
                  {updating ? '⏳...' : '⚡ Quick Activate (Default Data)'}
                </button>
                <button onClick={() => { setSelected(f.uid); document.getElementById('update-tab-btn')?.click(); }} style={{ padding:'9px 20px', background:'#f0fdf4', color:'#16a34a', border:'1px solid #bbf7d0', borderRadius:9, fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
                  ⚙️ Custom Update
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Farmers List ──────────────────────────────────────
const FarmersList = ({ farmers, onAction }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [deleting, setDeleting] = useState(null);

  const filtered = farmers.filter(f => {
    const matchSearch = f.name.toLowerCase().includes(search.toLowerCase()) ||
      (f.email||'').toLowerCase().includes(search.toLowerCase()) ||
      (f.phone||'').includes(search) ||
      (f.profile?.city||'').toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'ready' && f.dashboardReady) || (filter === 'pending' && !f.dashboardReady) || (filter === 'inactive' && !f.isVerified);
    return matchSearch && matchFilter;
  });

  const handleToggle = async (uid) => {
    await adminToggleFarmer(uid);
    onAction();
  };

  const handleDelete = async (uid, name) => {
    if (!window.confirm(`"${name}" ko delete karna chahte hain? Yeh action undo nahi hoga.`)) return;
    setDeleting(uid);
    await adminDeleteFarmer(uid);
    onAction();
    setDeleting(null);
  };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22' }}>👨‍🌾 All Farmers ({farmers.length})</h2>
      </div>
      {/* Filters */}
      <div style={{ display:'flex', gap:12, marginBottom:16, flexWrap:'wrap' }}>
        <input placeholder="🔍 Naam, email, phone, city..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ flex:1, minWidth:200, padding:'10px 14px', border:'1.5px solid #e2ebe6', borderRadius:10, fontSize:13, fontFamily:'inherit', outline:'none' }}
        />
        {['all','ready','pending','inactive'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding:'9px 16px', borderRadius:9, border:`1.5px solid ${filter===f?'#16a34a':'#e2ebe6'}`, background: filter===f?'#f0fdf4':'white', color: filter===f?'#16a34a':'#7a9486', fontSize:12, fontWeight: filter===f?700:400, cursor:'pointer', fontFamily:'inherit' }}>
            {{all:'Sab',ready:'✅ Ready',pending:'⏳ Pending',inactive:'🚫 Inactive'}[f]}
          </button>
        ))}
      </div>
      <div style={{ background:'white', borderRadius:14, border:'1px solid #e2ebe6', overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
          <thead>
            <tr style={{ background:'#f8faf9' }}>
              {['Naam','Contact','Location','Khet','Setup','Dashboard','Action'].map(h => (
                <th key={h} style={{ padding:'10px 14px', textAlign:'left', color:'#7a9486', fontWeight:600, fontSize:11, textTransform:'uppercase', borderBottom:'1px solid #e2ebe6' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(f => (
              <tr key={f.uid} style={{ borderBottom:'1px solid #f0f5f2', opacity: f.isVerified ? 1 : 0.6 }}>
                <td style={{ padding:'10px 14px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <div style={{ width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg,#16a34a,#86efac)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:800, fontSize:13, flexShrink:0 }}>{f.name.charAt(0)}</div>
                    <div>
                      <div style={{ fontWeight:700, color:'#1a2e22' }}>{f.name}</div>
                      <div style={{ fontSize:10, color:'#7a9486' }}>ID: {f.uid.slice(-6)}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding:'10px 14px', color:'#4a6355', fontSize:12 }}>
                  <div>{f.email||'—'}</div>
                  <div style={{ color:'#7a9486' }}>{f.phone||'—'}</div>
                </td>
                <td style={{ padding:'10px 14px', color:'#4a6355', fontSize:12 }}>
                  {f.profile ? <><div>{f.profile.city}</div><div style={{ color:'#7a9486' }}>{f.profile.state}</div></> : '—'}
                </td>
                <td style={{ padding:'10px 14px', fontSize:12 }}>
                  {f.profile ? <><div style={{ fontWeight:600, color:'#1a2e22' }}>{f.profile.farmName}</div><div style={{ color:'#7a9486' }}>{f.profile.totalArea}ha</div></> : '—'}
                </td>
                <td style={{ padding:'10px 14px' }}><span style={{ fontSize:10, background: f.setupComplete?'#f0fdf4':'#f8faf9', color: f.setupComplete?'#16a34a':'#7a9486', padding:'2px 8px', borderRadius:100, fontWeight:600 }}>{f.setupComplete?'✅ Done':'⏳ Pending'}</span></td>
                <td style={{ padding:'10px 14px' }}><span style={{ fontSize:10, background: f.dashboardReady?'#f0fdf4':'#fffbeb', color: f.dashboardReady?'#16a34a':'#d97706', padding:'2px 8px', borderRadius:100, fontWeight:600 }}>{f.dashboardReady?'✅ Ready':'⏳ Pending'}</span></td>
                <td style={{ padding:'10px 14px' }}>
                  <div style={{ display:'flex', gap:6 }}>
                    <button onClick={() => handleToggle(f.uid)} style={{ padding:'5px 10px', background: f.isVerified?'#fef2f2':'#f0fdf4', color: f.isVerified?'#dc2626':'#16a34a', border:`1px solid ${f.isVerified?'#fecaca':'#bbf7d0'}`, borderRadius:7, fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
                      {f.isVerified ? '🚫 Block' : '✅ Unblock'}
                    </button>
                    <button onClick={() => handleDelete(f.uid, f.name)} disabled={deleting===f.uid} style={{ padding:'5px 10px', background:'#fef2f2', color:'#dc2626', border:'1px solid #fecaca', borderRadius:7, fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
                      {deleting===f.uid ? '⏳' : '🗑️'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} style={{ padding:40, textAlign:'center', color:'#7a9486' }}>Koi farmer nahi mila</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ── Update Dashboard ──────────────────────────────────
const UpdateDashboard = ({ farmers, onAction }) => {
  const [selectedUid, setSelectedUid] = useState('');
  const [farmData, setFarmData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('crops');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Crop form
  const [cropForm, setCropForm] = useState({ name:'', area:'', health:80, stage:'Vegetative', plantDate:'', harvestDate:'', ndvi:0.7, moisture:65, temperature:26, expectedYield:'', color:'#16a34a' });
  const [editCropId, setEditCropId] = useState(null);

  // Soil form
  const [soilForm, setSoilForm] = useState({ grade:'B', nitrogen:65, phosphorus:45, potassium:60, ph:6.8, organicMatter:2.0, moisture:65, recommendation:'' });

  const loadFarmerData = async (uid) => {
    if (!uid) return;
    setLoading(true);
    const d = await getFarmerData(uid);
    setFarmData(d || { crops:[], alerts:[], notifications:[], farmPhotos:[], growthHistory:[], soilReport:{}, mandiData:{}, farms:[] });
    if (d?.soilReport?.grade) setSoilForm(s => ({ ...s, ...d.soilReport }));
    setLoading(false);
  };

  const handleSelectFarmer = async (uid) => {
    setSelectedUid(uid);
    setSuccess(''); setError('');
    await loadFarmerData(uid);
  };

  const handleAddCrop = async () => {
    if (!cropForm.name || !cropForm.area) { setError('Fasal ka naam aur area zaroor chahiye'); return; }
    setLoading(true);
    try {
      if (editCropId) {
        await adminUpdateCrop(selectedUid, editCropId, { ...cropForm, area:Number(cropForm.area), expectedYield:Number(cropForm.expectedYield||0) });
        setEditCropId(null);
      } else {
        await adminAddCrop(selectedUid, { ...cropForm, area:Number(cropForm.area), expectedYield:Number(cropForm.expectedYield||0) });
      }
      setCropForm({ name:'', area:'', health:80, stage:'Vegetative', plantDate:'', harvestDate:'', ndvi:0.7, moisture:65, temperature:26, expectedYield:'', color:'#16a34a' });
      await loadFarmerData(selectedUid);
      setSuccess('Fasal update ho gaya!');
      setTimeout(() => setSuccess(''), 2500);
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleDeleteCrop = async (cropId) => {
    await adminDeleteCrop(selectedUid, cropId);
    await loadFarmerData(selectedUid);
    setSuccess('Fasal delete ho gaya!');
    setTimeout(() => setSuccess(''), 2000);
  };

  const handleSaveSoil = async () => {
    setLoading(true);
    try {
      await adminUpdateSoilReport(selectedUid, soilForm);
      setSuccess('Soil report update ho gaya!');
      setTimeout(() => setSuccess(''), 2500);
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleActivate = async () => {
    setLoading(true);
    try {
      await adminUpdateFarmerDashboard(selectedUid, farmData);
      setSuccess('✅ Dashboard activate ho gaya! Farmer ko notification bhej diya gaya.');
      setTimeout(() => setSuccess(''), 3000);
      onAction();
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const selectedFarmer = farmers.find(f => f.uid === selectedUid);

  return (
    <div>
      <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22', marginBottom:20 }}>⚙️ Dashboard Update Panel</h2>
      {/* Farmer selector */}
      <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6', marginBottom:20 }}>
        <div style={{ fontWeight:700, fontSize:14, color:'#1a2e22', marginBottom:12 }}>👨‍🌾 Farmer Chunein</div>
        <select value={selectedUid} onChange={e => handleSelectFarmer(e.target.value)}
          style={{ width:'100%', padding:'11px 14px', border:'1.5px solid #e2ebe6', borderRadius:10, fontSize:14, fontFamily:'inherit', outline:'none', background:'white' }}>
          <option value="">-- Farmer chunein --</option>
          {farmers.map(f => (
            <option key={f.uid} value={f.uid}>{f.name} — {f.email||f.phone} {f.dashboardReady?'✅':'⏳'}</option>
          ))}
        </select>
        {selectedFarmer && (
          <div style={{ marginTop:12, padding:'10px 14px', background:'#f8faf9', borderRadius:8, fontSize:12, color:'#4a6355', display:'flex', gap:20, flexWrap:'wrap' }}>
            <span>📍 {selectedFarmer.profile?.city}, {selectedFarmer.profile?.state}</span>
            <span>🌾 {selectedFarmer.profile?.farmName} — {selectedFarmer.profile?.totalArea}ha</span>
            <span style={{ color: selectedFarmer.dashboardReady?'#16a34a':'#d97706', fontWeight:700 }}>{selectedFarmer.dashboardReady?'✅ Dashboard Ready':'⏳ Dashboard Pending'}</span>
          </div>
        )}
      </div>

      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:8, padding:'10px 14px', marginBottom:16, fontSize:13, color:'#15803d', fontWeight:600 }}>{success}</div>}
      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:8, padding:'10px 14px', marginBottom:16, fontSize:13, color:'#b91c1c' }}>❌ {error}</div>}

      {selectedUid && farmData && (
        <>
          {/* Section tabs */}
          <div style={{ display:'flex', gap:8, marginBottom:16, flexWrap:'wrap' }}>
            {[['crops','🌾 Fasalein'],['soil','🌍 Soil Report'],['activate','🚀 Activate']].map(([key,label]) => (
              <button key={key} onClick={() => setActiveSection(key)} style={{ padding:'9px 18px', borderRadius:9, border:`1.5px solid ${activeSection===key?'#16a34a':'#e2ebe6'}`, background: activeSection===key?'#f0fdf4':'white', color: activeSection===key?'#16a34a':'#7a9486', fontSize:13, fontWeight: activeSection===key?700:400, cursor:'pointer', fontFamily:'inherit' }}>
                {label}
              </button>
            ))}
          </div>

          {/* Crops section */}
          {activeSection === 'crops' && (
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              {/* Add crop form */}
              <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6' }}>
                <div style={{ fontWeight:700, fontSize:14, color:'#1a2e22', marginBottom:14 }}>{editCropId ? '✏️ Fasal Edit Karein' : '➕ Nayi Fasal Add Karein'}</div>
                <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                  {[
                    ['Fasal ka Naam *', 'name', 'text', 'Wheat, Rice, Soybean...'],
                    ['Area (Hectare) *', 'area', 'number', '0'],
                    ['Health Score (0-100)', 'health', 'number', '80'],
                    ['NDVI (0-1)', 'ndvi', 'number', '0.70'],
                    ['Namee (%)', 'moisture', 'number', '65'],
                    ['Temperature (°C)', 'temperature', 'number', '26'],
                    ['Expected Yield (Qtl/Acre)', 'expectedYield', 'number', '40'],
                    ['Buvai Tarikh', 'plantDate', 'date', ''],
                    ['Kataai Tarikh', 'harvestDate', 'date', ''],
                  ].map(([label, key, type, placeholder]) => (
                    <div key={key}>
                      <div style={{ fontSize:11, fontWeight:600, color:'#4a6355', marginBottom:4, textTransform:'uppercase', letterSpacing:'0.3px' }}>{label}</div>
                      <input type={type} placeholder={placeholder} value={cropForm[key]} onChange={e => setCropForm(p => ({ ...p, [key]: e.target.value }))}
                        style={{ width:'100%', padding:'9px 12px', border:'1.5px solid #e2ebe6', borderRadius:8, fontSize:13, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}
                        onFocus={e => e.target.style.borderColor='#16a34a'}
                        onBlur={e => e.target.style.borderColor='#e2ebe6'}
                      />
                    </div>
                  ))}
                  <div>
                    <div style={{ fontSize:11, fontWeight:600, color:'#4a6355', marginBottom:4, textTransform:'uppercase' }}>Growth Stage</div>
                    <select value={cropForm.stage} onChange={e => setCropForm(p => ({ ...p, stage:e.target.value }))} style={{ width:'100%', padding:'9px 12px', border:'1.5px solid #e2ebe6', borderRadius:8, fontSize:13, fontFamily:'inherit', outline:'none' }}>
                      {['Germination','Seedling','Vegetative','Flowering','Grain Fill','Maturation','Ready for Harvest'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <div style={{ fontSize:11, fontWeight:600, color:'#4a6355', marginBottom:4, textTransform:'uppercase' }}>Color</div>
                    <input type="color" value={cropForm.color} onChange={e => setCropForm(p => ({ ...p, color:e.target.value }))} style={{ width:60, height:36, borderRadius:8, border:'1.5px solid #e2ebe6', cursor:'pointer', padding:2 }}/>
                  </div>
                  <button onClick={handleAddCrop} disabled={loading} style={{ padding:'11px', background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'white', border:'none', borderRadius:9, fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:'inherit', marginTop:4 }}>
                    {loading ? '⏳...' : editCropId ? '✅ Update Karein' : '➕ Fasal Add Karein'}
                  </button>
                  {editCropId && <button onClick={() => { setEditCropId(null); setCropForm({ name:'', area:'', health:80, stage:'Vegetative', plantDate:'', harvestDate:'', ndvi:0.7, moisture:65, temperature:26, expectedYield:'', color:'#16a34a' }); }} style={{ padding:'9px', background:'white', color:'#7a9486', border:'1px solid #e2ebe6', borderRadius:9, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>Cancel</button>}
                </div>
              </div>
              {/* Crops list */}
              <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6' }}>
                <div style={{ fontWeight:700, fontSize:14, color:'#1a2e22', marginBottom:14 }}>📋 Registered Fasalein ({farmData.crops?.length||0})</div>
                {farmData.crops?.length === 0 ? (
                  <div style={{ textAlign:'center', padding:30, color:'#7a9486', fontSize:13 }}>Abhi koi fasal nahi hai</div>
                ) : (
                  <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                    {farmData.crops.map(c => (
                      <div key={c.id} style={{ padding:'12px 14px', background:'#f8faf9', borderRadius:10, borderLeft:`3px solid ${c.color}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        <div>
                          <div style={{ fontWeight:700, fontSize:13, color:'#1a2e22', marginBottom:3 }}>{c.name}</div>
                          <div style={{ fontSize:11, color:'#7a9486' }}>{c.area}ha · {c.stage} · Health: {c.health}% · NDVI: {c.ndvi}</div>
                        </div>
                        <div style={{ display:'flex', gap:6 }}>
                          <button onClick={() => { setEditCropId(c.id); setCropForm({ name:c.name, area:c.area, health:c.health, stage:c.stage, plantDate:c.plantDate||'', harvestDate:c.harvestDate||'', ndvi:c.ndvi, moisture:c.moisture, temperature:c.temperature, expectedYield:c.expectedYield||'', color:c.color }); setActiveSection('crops'); }} style={{ padding:'4px 10px', background:'#f0f9ff', color:'#0284c7', border:'1px solid #bae6fd', borderRadius:6, fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>✏️</button>
                          <button onClick={() => handleDeleteCrop(c.id)} style={{ padding:'4px 10px', background:'#fef2f2', color:'#dc2626', border:'1px solid #fecaca', borderRadius:6, fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>🗑️</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Soil section */}
          {activeSection === 'soil' && (
            <div style={{ background:'white', borderRadius:14, padding:24, border:'1px solid #e2ebe6' }}>
              <div style={{ fontWeight:700, fontSize:15, color:'#1a2e22', marginBottom:18 }}>🌍 Soil Report Update Karein</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:16 }}>
                {[['Grade (A+/A/B+/B/C/D)','grade','text'],['Nitrogen (%)','nitrogen','number'],['Phosphorus (%)','phosphorus','number'],['Potassium (%)','potassium','number'],['pH Level','ph','number'],['Organic Matter (%)','organicMatter','number'],['Moisture (%)','moisture','number']].map(([label,key,type]) => (
                  <div key={key}>
                    <div style={{ fontSize:11, fontWeight:600, color:'#4a6355', marginBottom:5, textTransform:'uppercase', letterSpacing:'0.3px' }}>{label}</div>
                    <input type={type} value={soilForm[key]} onChange={e => setSoilForm(p => ({ ...p, [key]: e.target.value }))}
                      style={{ width:'100%', padding:'10px 12px', border:'1.5px solid #e2ebe6', borderRadius:8, fontSize:14, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}
                    />
                  </div>
                ))}
              </div>
              <div style={{ marginBottom:14 }}>
                <div style={{ fontSize:11, fontWeight:600, color:'#4a6355', marginBottom:5, textTransform:'uppercase' }}>Expert Recommendation (Hindi mein likh sakte hain)</div>
                <textarea value={soilForm.recommendation} onChange={e => setSoilForm(p => ({ ...p, recommendation:e.target.value }))}
                  rows={3} placeholder="Jaise: Nitrogen kam hai — DAP khaad daalein. pH sahi hai."
                  style={{ width:'100%', padding:'10px 12px', border:'1.5px solid #e2ebe6', borderRadius:8, fontSize:13, fontFamily:'inherit', outline:'none', resize:'vertical', boxSizing:'border-box' }}
                />
              </div>
              <button onClick={handleSaveSoil} disabled={loading} style={{ padding:'12px 28px', background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'white', border:'none', borderRadius:10, fontSize:14, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
                {loading ? '⏳...' : '💾 Soil Report Save Karein'}
              </button>
            </div>
          )}

          {/* Activate section */}
          {activeSection === 'activate' && (
            <div style={{ background:'white', borderRadius:14, padding:24, border:'1px solid #e2ebe6' }}>
              <div style={{ fontWeight:700, fontSize:15, color:'#1a2e22', marginBottom:12 }}>🚀 Dashboard Activate Karein</div>
              <p style={{ fontSize:13, color:'#7a9486', lineHeight:1.7, marginBottom:20 }}>
                Jab sab data (fasal, mitti report) add ho jaye, tab yahan click karein. Farmer ko automatically email + SMS notification milega ki unka dashboard ready hai.
              </p>
              <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:10, padding:'14px 18px', marginBottom:20, fontSize:13, color:'#15803d' }}>
                <strong>Activate hone par:</strong><br/>
                ✅ Farmer ke dashboard mein crop, soil, weather sab dikhega<br/>
                📧 Email notification auto-send hoga<br/>
                📱 SMS notification auto-send hoga<br/>
                🔔 App notification bhi milega
              </div>
              {/* Summary */}
              <div style={{ background:'#f8faf9', borderRadius:10, padding:16, marginBottom:20 }}>
                <div style={{ fontWeight:600, fontSize:13, color:'#1a2e22', marginBottom:10 }}>Dashboard Summary:</div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, fontSize:12 }}>
                  <div style={{ background:'white', borderRadius:8, padding:10, textAlign:'center' }}>
                    <div style={{ fontSize:22, marginBottom:4 }}>🌱</div>
                    <div style={{ fontWeight:700, fontSize:18, color:'#16a34a' }}>{farmData.crops?.length||0}</div>
                    <div style={{ color:'#7a9486' }}>Fasalein</div>
                  </div>
                  <div style={{ background:'white', borderRadius:8, padding:10, textAlign:'center' }}>
                    <div style={{ fontSize:22, marginBottom:4 }}>🌍</div>
                    <div style={{ fontWeight:700, fontSize:18, color:'#16a34a' }}>{farmData.soilReport?.grade||'—'}</div>
                    <div style={{ color:'#7a9486' }}>Soil Grade</div>
                  </div>
                  <div style={{ background:'white', borderRadius:8, padding:10, textAlign:'center' }}>
                    <div style={{ fontSize:22, marginBottom:4 }}>✅</div>
                    <div style={{ fontWeight:700, fontSize:16, color: selectedFarmer?.dashboardReady?'#16a34a':'#d97706' }}>{selectedFarmer?.dashboardReady?'Ready':'Pending'}</div>
                    <div style={{ color:'#7a9486' }}>Status</div>
                  </div>
                </div>
              </div>
              <button onClick={handleActivate} disabled={loading} style={{ width:'100%', padding:'14px', background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'white', border:'none', borderRadius:12, fontSize:15, fontWeight:800, cursor:'pointer', fontFamily:'inherit', boxShadow:'0 4px 14px rgba(22,163,74,0.3)' }}>
                {loading ? '⏳ Activate ho raha hai...' : '🚀 Dashboard Activate Karein & Notify Farmer'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// ── Send Alert ────────────────────────────────────────
const SendAlert = ({ farmers, onAction }) => {
  const [targetType, setTargetType] = useState('all');
  const [selectedFarmers, setSelectedFarmers] = useState([]);
  const [form, setForm] = useState({ type:'pest', severity:'warning', title:'', description:'', action:'' });
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSend = async () => {
    if (!form.title || !form.description) { setError('Title aur description zaroor chahiye'); return; }
    setSending(true); setError('');
    try {
      const uids = targetType === 'all' ? farmers.map(f=>f.uid) : selectedFarmers;
      if (uids.length === 0) { setError('Kam se kam ek farmer chunein'); setSending(false); return; }
      await adminSendAlert(uids, form);
      setSuccess(`✅ Alert ${uids.length} farmer(s) ko bheja gaya!`);
      setForm({ type:'pest', severity:'warning', title:'', description:'', action:'' });
      setTimeout(() => setSuccess(''), 3000);
      onAction();
    } catch(e) { setError(e.message); }
    finally { setSending(false); }
  };

  const toggleFarmer = (uid) => {
    setSelectedFarmers(p => p.includes(uid) ? p.filter(x=>x!==uid) : [...p, uid]);
  };

  return (
    <div>
      <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22', marginBottom:20 }}>🚨 Alert Bhejein</h2>
      {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:8, padding:'10px 14px', marginBottom:16, fontSize:13, color:'#15803d', fontWeight:600 }}>{success}</div>}
      {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:8, padding:'10px 14px', marginBottom:16, fontSize:13, color:'#b91c1c' }}>❌ {error}</div>}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
        {/* Alert form */}
        <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6' }}>
          <div style={{ fontWeight:700, fontSize:14, color:'#1a2e22', marginBottom:16 }}>📝 Alert Details</div>
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <div>
              <div style={{ fontSize:11, fontWeight:600, color:'#4a6355', marginBottom:5, textTransform:'uppercase' }}>Alert Type</div>
              <select value={form.type} onChange={e => setForm(p=>({...p,type:e.target.value}))} style={{ width:'100%', padding:'10px 12px', border:'1.5px solid #e2ebe6', borderRadius:8, fontSize:13, fontFamily:'inherit', outline:'none' }}>
                {[['flood','🌊 Baadhh'],['drought','☀️ Sukha'],['pest','🐛 Kide'],['disease','🦠 Bimari'],['wind','💨 Andhi'],['frost','❄️ Patjhad'],['other','⚠️ Anya']].map(([v,l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <div style={{ fontSize:11, fontWeight:600, color:'#4a6355', marginBottom:5, textTransform:'uppercase' }}>Severity</div>
              <div style={{ display:'flex', gap:8 }}>
                {[['critical','🔴 Critical'],['warning','🟡 Warning'],['info','🔵 Info']].map(([v,l]) => (
                  <button key={v} onClick={() => setForm(p=>({...p,severity:v}))} style={{ flex:1, padding:'8px', borderRadius:8, border:`1.5px solid ${{ critical:'#ef4444', warning:'#f59e0b', info:'#0284c7' }[v]}20`, background: form.severity===v ? { critical:'#fef2f2', warning:'#fffbeb', info:'#f0f9ff' }[v] : 'white', color:{ critical:'#dc2626', warning:'#d97706', info:'#0284c7' }[v], fontSize:11, fontWeight: form.severity===v?700:400, cursor:'pointer', fontFamily:'inherit' }}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            {[['Title *','title','Title likhein...'],['Description *','description',null],['Kya Karein (Action)','action','Kya kadam uthayein...']].map(([label,key,placeholder]) => (
              <div key={key}>
                <div style={{ fontSize:11, fontWeight:600, color:'#4a6355', marginBottom:5, textTransform:'uppercase' }}>{label}</div>
                {key === 'description' ? (
                  <textarea rows={3} value={form[key]} onChange={e => setForm(p=>({...p,[key]:e.target.value}))} placeholder="Alert ki poori jaankari..." style={{ width:'100%', padding:'10px 12px', border:'1.5px solid #e2ebe6', borderRadius:8, fontSize:13, fontFamily:'inherit', outline:'none', resize:'vertical', boxSizing:'border-box' }}/>
                ) : (
                  <input value={form[key]} onChange={e => setForm(p=>({...p,[key]:e.target.value}))} placeholder={placeholder} style={{ width:'100%', padding:'10px 12px', border:'1.5px solid #e2ebe6', borderRadius:8, fontSize:13, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}/>
                )}
              </div>
            ))}
          </div>
        </div>
        {/* Target selection */}
        <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6' }}>
          <div style={{ fontWeight:700, fontSize:14, color:'#1a2e22', marginBottom:14 }}>🎯 Kise Bhejein?</div>
          <div style={{ display:'flex', gap:8, marginBottom:16 }}>
            {[['all',`🌐 Sab (${farmers.length})`],['selected','👥 Chunein']].map(([v,l]) => (
              <button key={v} onClick={() => setTargetType(v)} style={{ flex:1, padding:'9px', borderRadius:8, border:`1.5px solid ${targetType===v?'#16a34a':'#e2ebe6'}`, background: targetType===v?'#f0fdf4':'white', color: targetType===v?'#16a34a':'#7a9486', fontSize:13, fontWeight: targetType===v?700:400, cursor:'pointer', fontFamily:'inherit' }}>{l}</button>
            ))}
          </div>
          {targetType === 'selected' && (
            <div style={{ maxHeight:280, overflowY:'auto', display:'flex', flexDirection:'column', gap:6 }}>
              {farmers.map(f => (
                <div key={f.uid} onClick={() => toggleFarmer(f.uid)} style={{ padding:'10px 12px', borderRadius:8, border:`1.5px solid ${selectedFarmers.includes(f.uid)?'#16a34a':'#e2ebe6'}`, background: selectedFarmers.includes(f.uid)?'#f0fdf4':'white', cursor:'pointer', display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ width:18, height:18, borderRadius:4, border:`2px solid ${selectedFarmers.includes(f.uid)?'#16a34a':'#e2ebe6'}`, background: selectedFarmers.includes(f.uid)?'#16a34a':'white', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:11, flexShrink:0 }}>
                    {selectedFarmers.includes(f.uid) && '✓'}
                  </div>
                  <div>
                    <div style={{ fontWeight:600, fontSize:13, color:'#1a2e22' }}>{f.name}</div>
                    <div style={{ fontSize:11, color:'#7a9486' }}>{f.profile?.city}, {f.profile?.state}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {/* Preview */}
          {form.title && (
            <div style={{ marginTop:14, padding:'12px 14px', background:`${{ critical:'#fef2f2', warning:'#fffbeb', info:'#f0f9ff' }[form.severity]||'#f8faf9'}`, borderRadius:10, border:`1px solid ${{ critical:'#fecaca', warning:'#fde68a', info:'#bae6fd' }[form.severity]||'#e2ebe6'}`, fontSize:12 }}>
              <div style={{ fontWeight:700, color:{ critical:'#b91c1c', warning:'#92400e', info:'#0369a1' }[form.severity], marginBottom:4 }}>👁️ Preview: {form.title}</div>
              <div style={{ color:'#4a6355' }}>{form.description}</div>
              {form.action && <div style={{ marginTop:6, color:'#16a34a', fontWeight:600 }}>✅ {form.action}</div>}
            </div>
          )}
          <button onClick={handleSend} disabled={sending || !form.title || !form.description} style={{ width:'100%', marginTop:14, padding:'12px', background:'linear-gradient(135deg,#ef4444,#dc2626)', color:'white', border:'none', borderRadius:10, fontSize:14, fontWeight:700, cursor:'pointer', fontFamily:'inherit', boxShadow:'0 4px 12px rgba(220,38,38,0.25)' }}>
            {sending ? '⏳ Bheja ja raha hai...' : `🚨 Alert Bhejein (${targetType==='all'?farmers.length:selectedFarmers.length} Farmers)`}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Admin Weather ─────────────────────────────────────
const AdminWeather = ({ weather }) => {
  const curr = weather?.current;
  const fore = weather?.forecast || [];
  if (!curr) return <div style={{ padding:40, textAlign:'center', color:'#7a9486' }}>⏳ Mausam data load ho raha hai...</div>;
  return (
    <div>
      <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22', marginBottom:20 }}>⛅ Live Mausam</h2>
      <div style={{ background:'linear-gradient(155deg,#0c4a6e,#0284c7)', borderRadius:20, padding:28, marginBottom:20, color:'white' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <div>
            <div style={{ fontSize:10, opacity:0.6, marginBottom:4, textTransform:'uppercase', letterSpacing:'0.5px' }}>📍 {curr.city}</div>
            <div style={{ fontSize:60, fontWeight:900, lineHeight:1 }}>{curr.temp}°</div>
            <div style={{ opacity:0.8, fontSize:15, marginTop:4 }}>{curr.description}</div>
            <div style={{ fontSize:12, opacity:0.6, marginTop:4 }}>↑{curr.tempMax}° ↓{curr.tempMin}°</div>
          </div>
          <div style={{ fontSize:72 }}>{getWeatherEmoji(curr.condition)}</div>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:10 }}>
          {[['💧','Namee',curr.humidity+'%'],['💨','Hawa',curr.windSpeed+' km/h'],['☁️','Badal',curr.clouds+'%'],['🌧️','Barish',curr.rain1h+' mm'],['🌅','Surya',curr.sunrise],['🌇','Sham',curr.sunset]].map(([icon,label,val]) => (
            <div key={label} style={{ background:'rgba(255,255,255,0.12)', borderRadius:10, padding:'10px', textAlign:'center' }}>
              <div style={{ fontSize:18, marginBottom:3 }}>{icon}</div>
              <div style={{ fontSize:10, opacity:0.7, marginBottom:2 }}>{label}</div>
              <div style={{ fontWeight:700, fontSize:12 }}>{val}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6' }}>
        <div style={{ fontWeight:700, fontSize:15, color:'#1a2e22', marginBottom:14 }}>📅 7-Din Forecast</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:10 }}>
          {fore.map((d,i) => (
            <div key={i} style={{ background: i===0?'linear-gradient(135deg,#0284c7,#38bdf8)':'#f8faf9', borderRadius:12, padding:'14px 8px', textAlign:'center', color: i===0?'white':'#1a2e22' }}>
              <div style={{ fontSize:10, fontWeight:700, marginBottom:5, opacity: i===0?0.85:0.65 }}>{d.day}</div>
              <div style={{ fontSize:22, marginBottom:5 }}>{getWeatherEmoji(d.condition)}</div>
              <div style={{ fontSize:14, fontWeight:800 }}>{d.tempMax}°</div>
              <div style={{ fontSize:11, opacity:0.6 }}>{d.tempMin}°</div>
              {d.rain > 0 && <div style={{ fontSize:10, background: i===0?'rgba(255,255,255,0.2)':'#e0f2fe', color: i===0?'white':'#0284c7', borderRadius:100, padding:'1px 5px', marginTop:4, fontWeight:600 }}>💧{d.rain}mm</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminApp;
