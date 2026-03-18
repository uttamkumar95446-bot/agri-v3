// src/components/farmer/FarmerApp.js
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getFarmerData, markNotificationRead, markAlertRead, addFarmPhoto } from '../../services/mockDB';
import { fetchWeather, getWeatherEmoji, getCropWeatherAdvice } from '../../services/weatherService';
import { fetchMandiPrices, MSP_2024_25 } from '../../services/mandiService';
import { t } from '../../utils/translations';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

const sev = { critical:'#ef4444', warning:'#f59e0b', info:'#0284c7' };
const sevBg = { critical:'#fef2f2', warning:'#fffbeb', info:'#f0f9ff' };

// ── Sidebar ───────────────────────────────────────────
const Sidebar = ({ active, setActive, lang, user, unread, open, setOpen }) => {
  const nav = [
    { key:'home', icon:'📊', labelKey:'dashboard' },
    { key:'crops', icon:'🌱', labelKey:'myCrops' },
    { key:'weather', icon:'⛅', labelKey:'weather' },
    { key:'mandi', icon:'💰', labelKey:'mandi' },
    { key:'soil', icon:'🌍', labelKey:'soilReport' },
    { key:'alerts', icon:'🚨', labelKey:'alerts' },
    { key:'gallery', icon:'📸', labelKey:'gallery' },
    { key:'history', icon:'📈', labelKey:'growthHistory' },
    { key:'notifications', icon:'🔔', labelKey:'notifications', badge: unread },
    { key:'settings', icon:'⚙️', labelKey:'settings' },
  ];
  return (
    <div style={{
      width: open ? 240 : 68, flexShrink:0,
      background:'white', borderRight:'1px solid #e2ebe6',
      display:'flex', flexDirection:'column',
      transition:'width 0.3s', overflow:'hidden',
      position:'fixed', top:0, left:0, bottom:0, zIndex:50,
    }}>
      <div style={{ padding:'16px 12px', borderBottom:'1px solid #e2ebe6', display:'flex', alignItems:'center', gap:10, minHeight:68 }}>
        <div style={{ width:36, height:36, flexShrink:0, background:'linear-gradient(135deg,#16a34a,#22c55e)', borderRadius:9, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🌾</div>
        {open && <div style={{ flex:1 }}><div style={{ fontWeight:800, fontSize:14, color:'#1a2e22' }}>AgriMonitor</div><div style={{ fontSize:10, color:'#7a9486' }}>Pro</div></div>}
        <button onClick={() => setOpen(!open)} style={{ background:'none', border:'none', cursor:'pointer', color:'#7a9486', fontSize:18, flexShrink:0 }}>
          {open ? '◀' : '▶'}
        </button>
      </div>
      {open && user && (
        <div style={{ padding:'12px', borderBottom:'1px solid #e2ebe6', background:'#f8faf9' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:38, height:38, borderRadius:'50%', background:'linear-gradient(135deg,#16a34a,#86efac)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:800, fontSize:16, flexShrink:0 }}>
              {user.name?.charAt(0) || 'F'}
            </div>
            <div style={{ minWidth:0 }}>
              <div style={{ fontWeight:700, fontSize:13, color:'#1a2e22', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user.name}</div>
              <div style={{ fontSize:10, color:'#7a9486', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user.profile?.farmName}</div>
            </div>
          </div>
        </div>
      )}
      <nav style={{ flex:1, padding:'8px 0', overflowY:'auto' }}>
        {nav.map(item => {
          const isActive = active === item.key;
          return (
            <button key={item.key} onClick={() => setActive(item.key)} style={{
              width:'100%', display:'flex', alignItems:'center',
              gap:10, padding: open ? '10px 14px' : '10px 0',
              justifyContent: open ? 'flex-start' : 'center',
              border:'none', cursor:'pointer', position:'relative',
              background: isActive ? '#f0fdf4' : 'transparent',
              color: isActive ? '#16a34a' : '#4a6355',
              borderLeft: isActive ? '3px solid #16a34a' : '3px solid transparent',
              fontFamily:'inherit', fontSize:13, fontWeight: isActive ? 700 : 400,
              transition:'all 0.15s', whiteSpace:'nowrap',
            }}>
              <span style={{ width:34, height:34, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', background: isActive ? '#dcfce7' : 'transparent', borderRadius:8, fontSize:17 }}>{item.icon}</span>
              {open && <span style={{ flex:1 }}>{t(lang, item.labelKey)}</span>}
              {open && item.badge > 0 && <span style={{ background:'#ef4444', color:'white', borderRadius:100, padding:'1px 7px', fontSize:10, fontWeight:700 }}>{item.badge}</span>}
              {!open && item.badge > 0 && <span style={{ position:'absolute', top:7, right:7, width:8, height:8, background:'#ef4444', borderRadius:'50%' }}/>}
            </button>
          );
        })}
      </nav>
      <div style={{ padding:'10px', borderTop:'1px solid #e2ebe6' }}>
        <button onClick={() => { const { logoutUser } = require('../../services/mockDB'); logoutUser(); window.location.reload(); }} style={{ width:'100%', padding:'9px', border:'1px solid #e2ebe6', borderRadius:8, background:'white', cursor:'pointer', color:'#7a9486', fontSize:12, fontFamily:'inherit', display:'flex', alignItems:'center', gap:8, justifyContent: open ? 'flex-start' : 'center', transition:'all 0.2s' }}
          onMouseEnter={e => { e.currentTarget.style.background='#fef2f2'; e.currentTarget.style.color='#dc2626'; }}
          onMouseLeave={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#7a9486'; }}>
          <span>🚪</span>{open && 'Logout'}
        </button>
      </div>
    </div>
  );
};

// ── Main FarmerApp ────────────────────────────────────
const FarmerApp = () => {
  const { user } = useAuth();
  const lang = user?.profile?.language || 'hi';
  const city = user?.profile?.city || 'Bhopal';
  const state = user?.profile?.state || 'Madhya Pradesh';
  const district = user?.profile?.district || 'Bhopal';

  const [active, setActive] = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [farmData, setFarmData] = useState(null);
  const [weather, setWeather] = useState(null);
  const [mandiPrices, setMandiPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [simpleMode, setSimpleMode] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    const [fd, wx, mandi] = await Promise.all([
      getFarmerData(user.uid),
      fetchWeather(city),
      fetchMandiPrices(state, district),
    ]);
    setFarmData(fd);
    setWeather(wx);
    setMandiPrices(mandi);
    setLoading(false);
  }, [user.uid, city, state, district]);

  useEffect(() => { loadAll(); }, [loadAll]);
  useEffect(() => { const t = setInterval(loadAll, 5 * 60 * 1000); return () => clearInterval(t); }, [loadAll]);

  const unreadNotifs = farmData?.notifications?.filter(n => !n.isRead).length || 0;

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'#f0fdf4', fontFamily:'Poppins,sans-serif' }}>
      <div style={{ fontSize:56, animation:'spin 2s linear infinite' }}>🌾</div>
      <div style={{ color:'#16a34a', fontWeight:700, marginTop:16 }}>Aapka farm data load ho raha hai...</div>
      <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const renderContent = () => {
    if (simpleMode) return <SimpleView farmData={farmData} weather={weather} lang={lang} />;
    switch(active) {
      case 'home': return <HomeTab farmData={farmData} weather={weather} user={user} lang={lang} />;
      case 'crops': return <CropsTab crops={farmData?.crops || []} lang={lang} weather={weather?.current} />;
      case 'weather': return <WeatherTab weather={weather} lang={lang} crops={farmData?.crops || []} />;
      case 'mandi': return <MandiTab prices={mandiPrices} lang={lang} crops={farmData?.crops || []} />;
      case 'soil': return <SoilTab report={farmData?.soilReport} lang={lang} />;
      case 'alerts': return <AlertsTab alerts={farmData?.alerts || []} uid={user.uid} onRead={() => loadAll()} lang={lang} />;
      case 'gallery': return <GalleryTab photos={farmData?.farmPhotos || []} uid={user.uid} onUpload={loadAll} lang={lang} />;
      case 'history': return <HistoryTab history={farmData?.growthHistory || []} lang={lang} />;
      case 'notifications': return <NotificationsTab notifs={farmData?.notifications || []} uid={user.uid} onRead={loadAll} lang={lang} />;
      case 'settings': return <SettingsTab user={user} lang={lang} simpleMode={simpleMode} setSimpleMode={setSimpleMode} />;
      default: return null;
    }
  };

  return (
    <div style={{ display:'flex', minHeight:'100vh', fontFamily:'Poppins,sans-serif', background:'#f8faf9' }}>
      <Sidebar active={active} setActive={setActive} lang={lang} user={user} unread={unreadNotifs} open={sidebarOpen} setOpen={setSidebarOpen} />
      <main style={{ flex:1, marginLeft: sidebarOpen ? 240 : 68, padding:24, transition:'margin-left 0.3s', minHeight:'100vh', overflow:'auto' }}>
        {/* Simple mode toggle */}
        <div style={{ position:'fixed', bottom:20, right:20, zIndex:40 }}>
          <button onClick={() => setSimpleMode(!simpleMode)} style={{ padding:'10px 18px', borderRadius:100, background: simpleMode ? '#16a34a' : 'white', color: simpleMode ? 'white' : '#16a34a', border:'1.5px solid #16a34a', fontSize:13, fontWeight:700, cursor:'pointer', boxShadow:'0 4px 14px rgba(22,163,74,0.2)', fontFamily:'inherit' }}>
            {simpleMode ? '📊 Full View' : '📱 Simple View'}
          </button>
        </div>
        {renderContent()}
      </main>
    </div>
  );
};

// ── Simple Mode ───────────────────────────────────────
const SimpleView = ({ farmData, weather, lang }) => {
  const curr = weather?.current;
  const avgHealth = farmData?.crops?.length ? Math.round(farmData.crops.reduce((s,c) => s+c.health,0) / farmData.crops.length) : 0;
  const critAlerts = farmData?.alerts?.filter(a => !a.isRead && a.severity === 'critical') || [];
  return (
    <div style={{ maxWidth:400, margin:'0 auto' }}>
      <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22', marginBottom:20 }}>📱 Simple View</h2>
      {/* Health traffic light */}
      <div style={{ background:'white', borderRadius:16, padding:24, marginBottom:16, border:'1px solid #e2ebe6', textAlign:'center' }}>
        <div style={{ fontSize:13, color:'#7a9486', marginBottom:8, fontWeight:600 }}>FASAL KI SEHAT</div>
        <div style={{ fontSize:72, marginBottom:8 }}>
          {avgHealth >= 80 ? '🟢' : avgHealth >= 60 ? '🟡' : '🔴'}
        </div>
        <div style={{ fontSize:32, fontWeight:800, color: avgHealth >= 80 ? '#16a34a' : avgHealth >= 60 ? '#ca8a04' : '#dc2626' }}>
          {avgHealth}%
        </div>
        <div style={{ fontSize:14, color:'#7a9486', marginTop:4 }}>
          {avgHealth >= 80 ? '✅ Sab theek hai!' : avgHealth >= 60 ? '⚠️ Thoda dhyan den' : '🔴 Turant kadam uthayein'}
        </div>
      </div>
      {/* Weather */}
      {curr && (
        <div style={{ background:'linear-gradient(135deg,#1a2e22,#166534)', borderRadius:16, padding:20, marginBottom:16, color:'white', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <div style={{ fontSize:11, opacity:0.6, marginBottom:4 }}>AJ KA MAUSAM</div>
            <div style={{ fontSize:36, fontWeight:800 }}>{curr.temp}°C</div>
            <div style={{ fontSize:13, opacity:0.75 }}>{curr.description} · {curr.humidity}% namee</div>
          </div>
          <div style={{ fontSize:56 }}>{getWeatherEmoji(curr.condition)}</div>
        </div>
      )}
      {/* Critical alerts */}
      {critAlerts.length > 0 && (
        <div style={{ background:'#fef2f2', border:'2px solid #ef4444', borderRadius:14, padding:18, marginBottom:16 }}>
          <div style={{ fontWeight:800, color:'#b91c1c', fontSize:16, marginBottom:8 }}>🚨 Tatkal Alert!</div>
          {critAlerts.map(a => (
            <div key={a.id} style={{ fontSize:13, color:'#dc2626', marginBottom:6 }}>{a.title}: {a.description}</div>
          ))}
        </div>
      )}
      {critAlerts.length === 0 && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:12, padding:16, textAlign:'center', fontSize:14, color:'#16a34a', fontWeight:600 }}>✅ Koi urgent alert nahi hai</div>}
    </div>
  );
};

// ── Home Tab ──────────────────────────────────────────
const HomeTab = ({ farmData, weather, user, lang }) => {
  const curr = weather?.current;
  const crops = farmData?.crops || [];
  const alerts = farmData?.alerts?.filter(a => !a.isRead) || [];
  const avgHealth = crops.length ? Math.round(crops.reduce((s,c) => s+c.health,0) / crops.length) : 0;

  return (
    <div style={{ animation:'fadeIn 0.4s ease' }}>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:800, color:'#1a2e22', marginBottom:4 }}>
          Namaste, {user.name?.split(' ')[0]} ji! 🙏
        </h1>
        <p style={{ fontSize:13, color:'#7a9486' }}>{user.profile?.farmName} · {user.profile?.totalArea} ha · {user.profile?.city}, {user.profile?.state}</p>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 }}>
        {[
          { label:'Fasalein', val:crops.length, icon:'🌱', color:'#16a34a' },
          { label:'Avg Health', val:avgHealth+'%', icon:'💚', color: avgHealth>80?'#16a34a':avgHealth>60?'#ca8a04':'#dc2626' },
          { label:'Khet ka Area', val:(user.profile?.totalArea||0)+' ha', icon:'📏', color:'#0284c7' },
          { label:'Active Alerts', val:alerts.length, icon:'🚨', color: alerts.length>0?'#ef4444':'#16a34a' },
        ].map(s => (
          <div key={s.label} style={{ background:'white', borderRadius:12, padding:16, border:'1px solid #e2ebe6', borderTop:`3px solid ${s.color}` }}>
            <div style={{ fontSize:10, color:'#7a9486', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.4px', marginBottom:5 }}>{s.label}</div>
            <div style={{ fontSize:24, fontWeight:800, color:s.color }}>{s.val}</div>
            <div style={{ fontSize:22, marginTop:4 }}>{s.icon}</div>
          </div>
        ))}
      </div>

      {/* Weather banner */}
      {curr && (
        <div style={{ background:'linear-gradient(135deg,#0c4a6e,#0284c7)', borderRadius:14, padding:'18px 22px', marginBottom:20, color:'white', display:'flex', justifyContent:'space-between', alignItems:'center', boxShadow:'0 4px 16px rgba(2,132,199,0.25)' }}>
          <div>
            <div style={{ fontSize:10, opacity:0.6, textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:4 }}>📍 {curr.city} — Abhi ka Mausam</div>
            <div style={{ fontSize:36, fontWeight:800 }}>{curr.temp}°C</div>
            <div style={{ opacity:0.8, fontSize:13 }}>{curr.description}</div>
            <div style={{ display:'flex', gap:16, marginTop:8, fontSize:12, opacity:0.75 }}>
              <span>💧 {curr.humidity}%</span><span>💨 {curr.windSpeed} km/h</span><span>🌧️ {curr.rain1h} mm</span>
            </div>
          </div>
          <div style={{ fontSize:64 }}>{getWeatherEmoji(curr.condition)}</div>
        </div>
      )}

      {/* Alerts */}
      {alerts.length > 0 && (
        <div style={{ marginBottom:20 }}>
          {alerts.slice(0,2).map(a => (
            <div key={a.id} style={{ background:sevBg[a.severity], border:`1.5px solid ${sev[a.severity]}40`, borderLeft:`4px solid ${sev[a.severity]}`, borderRadius:12, padding:'12px 16px', marginBottom:10, display:'flex', gap:12, alignItems:'center' }}>
              <span style={{ fontSize:24 }}>{{ flood:'🌊', drought:'☀️', pest:'🐛', disease:'🦠', wind:'💨' }[a.type]||'⚠️'}</span>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:700, fontSize:13, color:sev[a.severity] }}>{a.title}</div>
                <div style={{ fontSize:12, color:'#4a6355', marginTop:2 }}>{a.description}</div>
              </div>
              <span style={{ fontSize:10, fontWeight:700, background:sev[a.severity], color:'white', padding:'2px 8px', borderRadius:100, flexShrink:0 }}>{a.severity.toUpperCase()}</span>
            </div>
          ))}
        </div>
      )}

      {/* Crops quick view */}
      <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6', marginBottom:20 }}>
        <div style={{ fontWeight:700, fontSize:15, color:'#1a2e22', marginBottom:14 }}>🌾 Meri Fasalein</div>
        {crops.length === 0 ? (
          <div style={{ textAlign:'center', padding:'30px 20px', color:'#7a9486', fontSize:13 }}>
            <div style={{ fontSize:40, marginBottom:10 }}>🌱</div>
            Admin aapka fasal data jald update karega.
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:12 }}>
            {crops.map(crop => (
              <div key={crop.id} style={{ border:`1.5px solid ${crop.color}30`, borderRadius:10, padding:14, borderTop:`3px solid ${crop.color}` }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                  <div style={{ fontWeight:700, fontSize:13, color:'#1a2e22', display:'flex', alignItems:'center', gap:6 }}>
                    <span style={{ width:8, height:8, borderRadius:'50%', background:crop.color, display:'inline-block', flexShrink:0 }}/>
                    {crop.name}
                  </div>
                  <span style={{ fontSize:10, background:`${crop.color}20`, color:crop.color, padding:'2px 7px', borderRadius:100, fontWeight:600 }}>{crop.stage}</span>
                </div>
                <div style={{ fontSize:11, color:'#7a9486', marginBottom:8 }}>{crop.area} ha · NDVI {crop.ndvi}</div>
                <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                  <div style={{ flex:1, height:6, background:'#f0f5f2', borderRadius:3 }}>
                    <div style={{ height:'100%', width:`${crop.health}%`, background: crop.health>80?'#22c55e':crop.health>60?'#f59e0b':'#ef4444', borderRadius:3, transition:'width 0.6s' }}/>
                  </div>
                  <span style={{ fontSize:11, fontWeight:700, color: crop.health>80?'#16a34a':crop.health>60?'#ca8a04':'#dc2626', minWidth:32 }}>{crop.health}%</span>
                </div>
                {/* Weather advice for this crop */}
                {weather?.current && (() => {
                  const advice = getCropWeatherAdvice(crop.name, weather.current);
                  if (advice.level !== 'good') return (
                    <div style={{ marginTop:8, fontSize:10, color: advice.level==='critical'?'#b91c1c':'#92400e', background: advice.level==='critical'?'#fef2f2':'#fffbeb', borderRadius:6, padding:'5px 8px' }}>
                      {advice.msg}
                    </div>
                  );
                  return null;
                })()}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* NDVI history mini chart */}
      {farmData?.growthHistory?.length > 0 && (
        <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6' }}>
          <div style={{ fontWeight:700, fontSize:15, color:'#1a2e22', marginBottom:14 }}>📈 NDVI Growth Trend</div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={farmData.growthHistory} margin={{ top:5, right:10, left:-20, bottom:0 }}>
              <defs><linearGradient id="ndviG" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="95%" stopColor="#22c55e" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f5f2"/>
              <XAxis dataKey="month" tick={{ fontSize:11, fill:'#7a9486' }}/>
              <YAxis tick={{ fontSize:11, fill:'#7a9486' }} domain={[0,1]}/>
              <Tooltip contentStyle={{ borderRadius:8, border:'1px solid #e2ebe6', fontSize:12 }}/>
              <Area type="monotone" dataKey="ndvi" stroke="#22c55e" strokeWidth={2.5} fill="url(#ndviG)" dot={{ r:3, fill:'#16a34a' }}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
};

// ── Crops Tab ─────────────────────────────────────────
const CropsTab = ({ crops, lang, weather }) => (
  <div>
    <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22', marginBottom:20 }}>🌱 {t(lang,'myCrops')}</h2>
    {crops.length === 0 ? (
      <div style={{ textAlign:'center', padding:60, color:'#7a9486' }}>
        <div style={{ fontSize:48, marginBottom:12 }}>🌱</div>
        <div style={{ fontSize:16, fontWeight:600 }}>Abhi koi fasal register nahi hai</div>
        <div style={{ fontSize:13, marginTop:6 }}>Admin aapki fasal ka data jald add karega</div>
      </div>
    ) : (
      <div style={{ display:'grid', gap:16 }}>
        {crops.map(crop => {
          const advice = weather ? getCropWeatherAdvice(crop.name, weather) : null;
          return (
            <div key={crop.id} style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6', borderLeft:`5px solid ${crop.color}` }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 }}>
                <div>
                  <h3 style={{ fontSize:18, fontWeight:800, color:'#1a2e22', marginBottom:6 }}>{crop.name}</h3>
                  <span style={{ background:`${crop.color}20`, color:crop.color, padding:'3px 10px', borderRadius:100, fontSize:12, fontWeight:600 }}>{crop.stage}</span>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize:28, fontWeight:800, color: crop.health>80?'#16a34a':crop.health>60?'#ca8a04':'#dc2626' }}>{crop.health}%</div>
                  <div style={{ fontSize:11, color:'#7a9486' }}>Health Score</div>
                </div>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:10, marginBottom:12 }}>
                {[['📏','Area',`${crop.area} ha`],['🌿','NDVI',crop.ndvi],['💧','Namee',`${crop.moisture}%`],['🌡️','Temp',`${crop.temperature}°C`],['📅','Kataai',crop.harvestDate]].map(([icon,label,val]) => (
                  <div key={label} style={{ background:'#f8faf9', borderRadius:8, padding:'10px', textAlign:'center' }}>
                    <div style={{ fontSize:18, marginBottom:3 }}>{icon}</div>
                    <div style={{ fontSize:10, color:'#7a9486', fontWeight:600, textTransform:'uppercase', marginBottom:2 }}>{label}</div>
                    <div style={{ fontSize:12, fontWeight:700, color:'#1a2e22' }}>{val}</div>
                  </div>
                ))}
              </div>
              {advice && advice.level !== 'good' && (
                <div style={{ background: advice.level==='critical'?'#fef2f2':'#fffbeb', borderRadius:8, padding:'10px 14px', fontSize:12, color: advice.level==='critical'?'#b91c1c':'#92400e', fontWeight:500 }}>
                  ⛅ Mausam Advice: {advice.msg}
                </div>
              )}
              {crop.expectedYield && (
                <div style={{ marginTop:10, background:'#f0fdf4', borderRadius:8, padding:'8px 12px', fontSize:12, color:'#15803d', fontWeight:600 }}>
                  🎯 Expected Yield: ~{crop.expectedYield} Quintal/Acre
                </div>
              )}
            </div>
          );
        })}
      </div>
    )}
  </div>
);

// ── Weather Tab ───────────────────────────────────────
const WeatherTab = ({ weather, lang, crops }) => {
  const curr = weather?.current;
  const fore = weather?.forecast || [];
  if (!curr) return <div style={{ padding:40, textAlign:'center', color:'#7a9486' }}>⏳ Mausam data load ho raha hai...</div>;
  return (
    <div>
      <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22', marginBottom:20 }}>⛅ {t(lang,'weather')}</h2>
      {weather.isMock && <div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:8, padding:'10px 14px', marginBottom:16, fontSize:12, color:'#92400e' }}>⚠️ Demo data. Real weather ke liye .env mein REACT_APP_WEATHER_API_KEY set karein.</div>}
      {/* Current */}
      <div style={{ background:'linear-gradient(155deg,#0c4a6e,#0284c7)', borderRadius:20, padding:28, marginBottom:20, color:'white' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <div>
            <div style={{ fontSize:10, opacity:0.6, marginBottom:4, textTransform:'uppercase', letterSpacing:'0.5px' }}>📍 {curr.city}</div>
            <div style={{ fontSize:64, fontWeight:900, lineHeight:1 }}>{curr.temp}°</div>
            <div style={{ opacity:0.8, fontSize:15, marginTop:4, textTransform:'capitalize' }}>{curr.description}</div>
            <div style={{ fontSize:12, opacity:0.65, marginTop:4 }}>↑{curr.tempMax}° ↓{curr.tempMin}° · Feels {curr.feelsLike}°</div>
          </div>
          <div style={{ fontSize:72 }}>{getWeatherEmoji(curr.condition)}</div>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10 }}>
          {[['💧','Namee',curr.humidity+'%'],['💨','Hawa',curr.windSpeed+' km/h'],['☁️','Badal',curr.clouds+'%'],['🌧️','Barish',curr.rain1h+' mm']].map(([icon,label,val]) => (
            <div key={label} style={{ background:'rgba(255,255,255,0.12)', borderRadius:10, padding:'10px', textAlign:'center', backdropFilter:'blur(10px)' }}>
              <div style={{ fontSize:18, marginBottom:3 }}>{icon}</div>
              <div style={{ fontSize:10, opacity:0.7, marginBottom:2 }}>{label}</div>
              <div style={{ fontWeight:700, fontSize:13 }}>{val}</div>
            </div>
          ))}
        </div>
      </div>
      {/* Forecast */}
      <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6', marginBottom:20 }}>
        <div style={{ fontWeight:700, fontSize:15, color:'#1a2e22', marginBottom:14 }}>📅 {t(lang,'forecast')}</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:8 }}>
          {fore.map((d,i) => (
            <div key={i} style={{ background: i===0?'linear-gradient(135deg,#0284c7,#38bdf8)':'#f8faf9', borderRadius:12, padding:'12px 8px', textAlign:'center', color: i===0?'white':'#1a2e22' }}>
              <div style={{ fontSize:10, fontWeight:700, marginBottom:5, opacity: i===0?0.85:0.65 }}>{d.day}</div>
              <div style={{ fontSize:20, marginBottom:4 }}>{getWeatherEmoji(d.condition)}</div>
              <div style={{ fontSize:14, fontWeight:800 }}>{d.tempMax}°</div>
              <div style={{ fontSize:11, opacity:0.6 }}>{d.tempMin}°</div>
              {d.rain > 0 && <div style={{ fontSize:10, background: i===0?'rgba(255,255,255,0.2)':'#e0f2fe', color: i===0?'white':'#0284c7', borderRadius:100, padding:'1px 5px', marginTop:4, fontWeight:600 }}>💧{d.rain}mm</div>}
            </div>
          ))}
        </div>
      </div>
      {/* Crop advice */}
      <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6' }}>
        <div style={{ fontWeight:700, fontSize:15, color:'#1a2e22', marginBottom:14 }}>🌾 {t(lang,'cropAdvice')}</div>
        {crops.length === 0 ? (
          <div style={{ color:'#7a9486', fontSize:13 }}>Fasal register hone ke baad crop-specific advice dikhegi.</div>
        ) : crops.map(crop => {
          const advice = getCropWeatherAdvice(crop.name, curr);
          return (
            <div key={crop.id} style={{ padding:'12px 14px', borderRadius:10, marginBottom:10, background: advice.level==='good'?'#f0fdf4':advice.level==='critical'?'#fef2f2':'#fffbeb', borderLeft:`3px solid ${advice.level==='good'?'#22c55e':advice.level==='critical'?'#ef4444':'#f59e0b'}` }}>
              <div style={{ fontWeight:700, color:'#1a2e22', marginBottom:3 }}>{crop.name} <span style={{ fontWeight:400, color:'#7a9486', fontSize:11 }}>({crop.stage})</span></div>
              <div style={{ fontSize:13, color: advice.level==='good'?'#15803d':advice.level==='critical'?'#b91c1c':'#92400e' }}>{advice.msg}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ── Mandi Tab ─────────────────────────────────────────
const MandiTab = ({ prices, lang, crops }) => {
  const [search, setSearch] = useState('');
  const filtered = prices.filter(p => p.commodity.toLowerCase().includes(search.toLowerCase()));
  const mycropsNames = crops.map(c => c.name.toLowerCase());
  return (
    <div>
      <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22', marginBottom:20 }}>💰 {t(lang,'mandiPrices')}</h2>
      {prices[0]?.isMock && <div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:8, padding:'10px 14px', marginBottom:16, fontSize:12, color:'#92400e' }}>⚠️ Demo data. Real data ke liye .env mein REACT_APP_AGMARKNET_KEY set karein.</div>}
      <input placeholder="🔍 Fasal ka naam search karein..." value={search} onChange={e => setSearch(e.target.value)}
        style={{ width:'100%', padding:'11px 14px', border:'1.5px solid #e2ebe6', borderRadius:10, fontSize:14, fontFamily:'inherit', outline:'none', boxSizing:'border-box', marginBottom:16 }}
      />
      {/* My crops first */}
      {crops.length > 0 && (
        <div style={{ marginBottom:20 }}>
          <div style={{ fontWeight:700, fontSize:14, color:'#16a34a', marginBottom:10 }}>🌾 Aapki Fasalein — Aaj ka Bhav</div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:12 }}>
            {crops.map(crop => {
              const price = prices.find(p => p.commodity.toLowerCase().includes(crop.name.toLowerCase()) || crop.name.toLowerCase().includes(p.commodity.toLowerCase()));
              const msp = MSP_2024_25[crop.name];
              return (
                <div key={crop.id} style={{ background:'white', borderRadius:12, padding:16, border:`2px solid ${crop.color}30`, borderTop:`3px solid ${crop.color}` }}>
                  <div style={{ fontWeight:700, fontSize:14, color:'#1a2e22', marginBottom:8, display:'flex', gap:6, alignItems:'center' }}>
                    <span style={{ width:8, height:8, borderRadius:'50%', background:crop.color, display:'inline-block' }}/>
                    {crop.name}
                  </div>
                  {price ? (
                    <>
                      <div style={{ fontSize:26, fontWeight:800, color:'#16a34a', fontFamily:'monospace' }}>₹{price.modalPrice.toLocaleString()}</div>
                      <div style={{ fontSize:11, color:'#7a9486', marginBottom:6 }}>{price.unit} · {price.market}</div>
                      <div style={{ display:'flex', gap:8, fontSize:11 }}>
                        <span style={{ color:'#16a34a' }}>↑ ₹{price.maxPrice.toLocaleString()}</span>
                        <span style={{ color:'#ef4444' }}>↓ ₹{price.minPrice.toLocaleString()}</span>
                      </div>
                      {msp && (
                        <div style={{ marginTop:8, fontSize:11, padding:'4px 8px', borderRadius:6, background: price.modalPrice >= msp ? '#f0fdf4' : '#fef2f2', color: price.modalPrice >= msp ? '#16a34a' : '#dc2626', fontWeight:600 }}>
                          MSP: ₹{msp.toLocaleString()} · {price.modalPrice >= msp ? '✅ MSP se upar' : '⚠️ MSP se neeche'}
                        </div>
                      )}
                    </>
                  ) : <div style={{ color:'#7a9486', fontSize:12 }}>Aaj ka bhav available nahi</div>}
                </div>
              );
            })}
          </div>
        </div>
      )}
      {/* All prices table */}
      <div style={{ background:'white', borderRadius:14, border:'1px solid #e2ebe6', overflow:'hidden' }}>
        <div style={{ padding:'14px 18px', borderBottom:'1px solid #e2ebe6', fontWeight:700, fontSize:14, color:'#1a2e22' }}>
          Sari Fasalein — {new Date().toLocaleDateString('hi-IN')}
        </div>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
          <thead>
            <tr style={{ background:'#f8faf9' }}>
              {['Fasal','Mandi','Modal Bhav','Min','Max','MSP'].map(h => (
                <th key={h} style={{ padding:'10px 14px', textAlign:'left', color:'#7a9486', fontWeight:600, fontSize:11, textTransform:'uppercase', borderBottom:'1px solid #e2ebe6' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((p,i) => {
              const msp = MSP_2024_25[p.commodity];
              const isMyCrop = mycropsNames.some(c => p.commodity.toLowerCase().includes(c) || c.includes(p.commodity.toLowerCase()));
              return (
                <tr key={i} style={{ borderBottom:'1px solid #f0f5f2', background: isMyCrop ? '#f0fdf4' : 'white' }}>
                  <td style={{ padding:'10px 14px', fontWeight: isMyCrop ? 700 : 400, color:'#1a2e22' }}>
                    {isMyCrop && <span style={{ color:'#16a34a', marginRight:4 }}>●</span>}{p.commodity}
                  </td>
                  <td style={{ padding:'10px 14px', color:'#7a9486', fontSize:12 }}>{p.market}</td>
                  <td style={{ padding:'10px 14px', fontWeight:700, color:'#16a34a' }}>₹{p.modalPrice.toLocaleString()}</td>
                  <td style={{ padding:'10px 14px', color:'#7a9486', fontSize:12 }}>₹{p.minPrice.toLocaleString()}</td>
                  <td style={{ padding:'10px 14px', color:'#7a9486', fontSize:12 }}>₹{p.maxPrice.toLocaleString()}</td>
                  <td style={{ padding:'10px 14px', fontSize:12 }}>
                    {msp ? <span style={{ color: p.modalPrice>=msp?'#16a34a':'#dc2626', fontWeight:600 }}>₹{msp.toLocaleString()}</span> : <span style={{ color:'#7a9486' }}>—</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ── Soil Tab ──────────────────────────────────────────
const SoilTab = ({ report, lang }) => {
  if (!report || !report.grade) return (
    <div style={{ textAlign:'center', padding:60, color:'#7a9486' }}>
      <div style={{ fontSize:48, marginBottom:12 }}>🌍</div>
      <div style={{ fontSize:16, fontWeight:600 }}>Mitti Report abhi available nahi</div>
      <div style={{ fontSize:13, marginTop:6 }}>Admin aapki mitti ki jaankari jald update karega</div>
    </div>
  );
  const gradeColor = { A:'#16a34a', 'A+':'#16a34a', 'B+':'#84cc16', B:'#84cc16', C:'#f59e0b', D:'#ef4444' };
  return (
    <div>
      <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22', marginBottom:20 }}>🌍 {t(lang,'soilReport')}</h2>
      {/* Grade card */}
      <div style={{ background:`linear-gradient(135deg,${gradeColor[report.grade]||'#16a34a'},${gradeColor[report.grade]||'#22c55e'}20)`, borderRadius:20, padding:28, marginBottom:20, display:'flex', alignItems:'center', gap:24, border:`2px solid ${gradeColor[report.grade]||'#bbf7d0'}` }}>
        <div style={{ width:80, height:80, borderRadius:'50%', background:'white', display:'flex', alignItems:'center', justifyContent:'center', fontSize:32, fontWeight:900, color:gradeColor[report.grade]||'#16a34a', flexShrink:0, boxShadow:'0 4px 14px rgba(0,0,0,0.1)' }}>
          {report.grade}
        </div>
        <div>
          <div style={{ fontSize:22, fontWeight:800, color:'#1a2e22', marginBottom:4 }}>Mitti ki Sehat: {report.grade}</div>
          <div style={{ fontSize:13, color:'#4a6355', lineHeight:1.6 }}>{report.recommendation}</div>
          <div style={{ fontSize:11, color:'#7a9486', marginTop:6 }}>Last tested: {report.lastTested}</div>
        </div>
      </div>
      {/* Nutrients */}
      <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6', marginBottom:20 }}>
        <div style={{ fontWeight:700, fontSize:15, color:'#1a2e22', marginBottom:16 }}>🧪 Poshak Tatva (Nutrients)</div>
        <div style={{ display:'grid', gap:14 }}>
          {[
            { label:'Nitrogen (N)', key:'nitrogen', good:75, icon:'🟢' },
            { label:'Phosphorus (P)', key:'phosphorus', good:70, icon:'🟡' },
            { label:'Potassium (K)', key:'potassium', good:65, icon:'🔵' },
            { label:'Organic Matter', key:'organicMatter', good:3, max:5, isFloat:true, icon:'🟤' },
          ].map(item => {
            const val = report[item.key] || 0;
            const max = item.max || 100;
            const pct = Math.min((val/max)*100, 100);
            const isGood = item.isFloat ? val >= item.good : val >= item.good;
            return (
              <div key={item.key}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                  <span style={{ fontSize:13, fontWeight:600, color:'#1a2e22' }}>{item.label}</span>
                  <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                    <span style={{ fontSize:12, fontWeight:700, color: isGood?'#16a34a':'#f59e0b' }}>{val}{item.isFloat ? '%' : '%'}</span>
                    <span style={{ fontSize:10, background: isGood?'#f0fdf4':'#fffbeb', color: isGood?'#16a34a':'#ca8a04', padding:'2px 8px', borderRadius:100, fontWeight:600 }}>{isGood?'Sahi':'Kam'}</span>
                  </div>
                </div>
                <div style={{ height:10, background:'#f0f5f2', borderRadius:5, overflow:'hidden' }}>
                  <div style={{ height:'100%', width:`${pct}%`, background: isGood?'linear-gradient(90deg,#22c55e,#86efac)':'linear-gradient(90deg,#f59e0b,#fcd34d)', borderRadius:5, transition:'width 0.8s ease' }}/>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* pH */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <div style={{ background:'white', borderRadius:14, padding:18, border:'1px solid #e2ebe6', textAlign:'center' }}>
          <div style={{ fontSize:12, color:'#7a9486', fontWeight:600, marginBottom:8 }}>pH LEVEL</div>
          <div style={{ fontSize:42, fontWeight:800, color: report.ph>=6&&report.ph<=7.5?'#16a34a':'#f59e0b' }}>{report.ph}</div>
          <div style={{ fontSize:12, color: report.ph>=6&&report.ph<=7.5?'#16a34a':'#f59e0b', marginTop:4, fontWeight:600 }}>
            {report.ph>=6&&report.ph<=7.5 ? '✅ Ideal (6.0-7.5)' : '⚠️ Adjustment needed'}
          </div>
        </div>
        <div style={{ background:'white', borderRadius:14, padding:18, border:'1px solid #e2ebe6', textAlign:'center' }}>
          <div style={{ fontSize:12, color:'#7a9486', fontWeight:600, marginBottom:8 }}>MITTI KI NAMEE</div>
          <div style={{ fontSize:42, fontWeight:800, color:'#0284c7' }}>{report.moisture}%</div>
          <div style={{ fontSize:12, color: report.moisture>=50&&report.moisture<=75?'#16a34a':'#f59e0b', marginTop:4, fontWeight:600 }}>
            {report.moisture>=50&&report.moisture<=75 ? '✅ Optimal' : report.moisture<50 ? '⚠️ Irrigation karein' : '⚠️ Drainage check karein'}
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Alerts Tab ────────────────────────────────────────
const AlertsTab = ({ alerts, uid, onRead, lang }) => (
  <div>
    <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22', marginBottom:20 }}>🚨 {t(lang,'alerts')}</h2>
    {alerts.length === 0 ? (
      <div style={{ textAlign:'center', padding:60 }}>
        <div style={{ fontSize:48, marginBottom:12 }}>✅</div>
        <div style={{ fontSize:16, fontWeight:600, color:'#16a34a' }}>Koi active alert nahi!</div>
        <div style={{ fontSize:13, color:'#7a9486', marginTop:6 }}>Sab theek hai, kheti mein khush raho 🌾</div>
      </div>
    ) : (
      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
        {[...alerts].sort((a,b) => ({ critical:0, warning:1, info:2 }[a.severity]-{ critical:0, warning:1, info:2 }[b.severity])).map(a => (
          <div key={a.id} style={{ background:'white', borderRadius:14, padding:'16px 18px', border:`1px solid ${sev[a.severity]}30`, borderLeft:`4px solid ${sev[a.severity]}`, opacity: a.isRead ? 0.65 : 1 }}>
            <div style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
              <span style={{ fontSize:28, flexShrink:0 }}>{{ flood:'🌊', drought:'☀️', pest:'🐛', disease:'🦠', wind:'💨' }[a.type]||'⚠️'}</span>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:5 }}>
                  <span style={{ fontWeight:700, fontSize:14, color:sev[a.severity] }}>{a.title}</span>
                  <span style={{ fontSize:10, background:`${sev[a.severity]}15`, color:sev[a.severity], padding:'2px 8px', borderRadius:100, fontWeight:700 }}>{a.severity.toUpperCase()}</span>
                  {a.isRead && <span style={{ fontSize:10, background:'#f0f5f2', color:'#7a9486', padding:'2px 8px', borderRadius:100 }}>Padha gaya</span>}
                </div>
                <p style={{ fontSize:13, color:'#4a6355', marginBottom:8, lineHeight:1.5 }}>{a.description}</p>
                <div style={{ background:`${sev[a.severity]}10`, borderRadius:8, padding:'8px 12px', fontSize:12, color:sev[a.severity], fontWeight:500 }}>
                  ✅ Kya karein: {a.action}
                </div>
                <div style={{ fontSize:11, color:'#7a9486', marginTop:6 }}>📅 {a.date}</div>
              </div>
              {!a.isRead && (
                <button onClick={async () => { await markAlertRead(uid, a.id); onRead(); }} style={{ padding:'5px 12px', background:'#f0fdf4', color:'#16a34a', border:'1px solid #bbf7d0', borderRadius:7, fontSize:11, fontWeight:600, cursor:'pointer', flexShrink:0 }}>
                  ✓ Padha
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

// ── Gallery Tab ───────────────────────────────────────
const GalleryTab = ({ photos, uid, onUpload, lang }) => {
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState('');

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async (ev) => {
      await addFarmPhoto(uid, { url: ev.target.result, caption: caption || file.name, fileName: file.name });
      setCaption('');
      onUpload();
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22', marginBottom:20 }}>📸 {t(lang,'gallery')}</h2>
      <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6', marginBottom:20 }}>
        <div style={{ fontWeight:700, fontSize:14, color:'#1a2e22', marginBottom:12 }}>📤 Nayi Photo Upload Karein</div>
        <input placeholder="Photo ki description (optional)..." value={caption} onChange={e => setCaption(e.target.value)}
          style={{ width:'100%', padding:'10px 14px', border:'1.5px solid #e2ebe6', borderRadius:10, fontSize:13, fontFamily:'inherit', outline:'none', boxSizing:'border-box', marginBottom:10 }}
        />
        <label style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'10px 20px', background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'white', borderRadius:10, cursor:'pointer', fontSize:13, fontWeight:700 }}>
          {uploading ? '⏳ Upload ho raha hai...' : '📸 Photo Chunein'}
          <input type="file" accept="image/*" onChange={handleUpload} style={{ display:'none' }}/>
        </label>
        <div style={{ fontSize:11, color:'#7a9486', marginTop:8 }}>Apni fasal ki photo upload karein — admin dekhega aur advice dega</div>
      </div>
      {photos.length === 0 ? (
        <div style={{ textAlign:'center', padding:40, color:'#7a9486', background:'white', borderRadius:14, border:'1px dashed #e2ebe6' }}>
          <div style={{ fontSize:40, marginBottom:10 }}>📸</div>
          <div style={{ fontSize:14, fontWeight:600 }}>Abhi koi photo nahi hai</div>
          <div style={{ fontSize:12, marginTop:6 }}>Apni fasal ki photo upload karein</div>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:14 }}>
          {photos.map(p => (
            <div key={p.id} style={{ background:'white', borderRadius:12, overflow:'hidden', border:'1px solid #e2ebe6', boxShadow:'0 2px 8px rgba(0,0,0,0.06)' }}>
              <img src={p.url} alt={p.caption} style={{ width:'100%', height:150, objectFit:'cover', display:'block' }}/>
              <div style={{ padding:'10px 12px' }}>
                <div style={{ fontSize:12, fontWeight:600, color:'#1a2e22', marginBottom:3 }}>{p.caption}</div>
                <div style={{ fontSize:10, color:'#7a9486' }}>{new Date(p.uploadedAt).toLocaleDateString('hi-IN')}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── History Tab ───────────────────────────────────────
const HistoryTab = ({ history, lang }) => (
  <div>
    <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22', marginBottom:20 }}>📈 {t(lang,'growthHistory')}</h2>
    {history.length === 0 ? (
      <div style={{ textAlign:'center', padding:60, color:'#7a9486' }}><div style={{ fontSize:48 }}>📊</div><div style={{ marginTop:12 }}>History data available nahi hai</div></div>
    ) : (
      <div style={{ display:'grid', gap:16 }}>
        <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6' }}>
          <div style={{ fontWeight:700, color:'#1a2e22', marginBottom:14 }}>NDVI Growth Trend</div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={history} margin={{ top:5, right:20, left:-10, bottom:0 }}>
              <defs><linearGradient id="ndviH" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="95%" stopColor="#22c55e" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f5f2"/>
              <XAxis dataKey="month" tick={{ fontSize:11, fill:'#7a9486' }}/>
              <YAxis tick={{ fontSize:11, fill:'#7a9486' }} domain={[0,1]}/>
              <Tooltip contentStyle={{ borderRadius:8, border:'1px solid #e2ebe6', fontSize:12 }}/>
              <Area type="monotone" dataKey="ndvi" stroke="#22c55e" strokeWidth={2.5} fill="url(#ndviH)" dot={{ r:4, fill:'#16a34a' }}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6' }}>
          <div style={{ fontWeight:700, color:'#1a2e22', marginBottom:14 }}>Health Score Trend</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={history} margin={{ top:5, right:20, left:-10, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f5f2"/>
              <XAxis dataKey="month" tick={{ fontSize:11, fill:'#7a9486' }}/>
              <YAxis tick={{ fontSize:11, fill:'#7a9486' }} domain={[0,100]}/>
              <Tooltip formatter={v=>[`${v}%`,'Health']} contentStyle={{ borderRadius:8, border:'1px solid #e2ebe6', fontSize:12 }}/>
              <Bar dataKey="health" radius={[6,6,0,0]}>
                {history.map((e,i) => <Cell key={i} fill={e.health>80?'#22c55e':e.health>65?'#84cc16':'#f59e0b'}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    )}
  </div>
);

// ── Notifications Tab ─────────────────────────────────
const NotificationsTab = ({ notifs, uid, onRead, lang }) => (
  <div>
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
      <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22' }}>🔔 {t(lang,'notifications')}</h2>
      {notifs.filter(n=>!n.isRead).length > 0 && (
        <button onClick={async () => { for (const n of notifs.filter(x=>!x.isRead)) await markNotificationRead(uid, n.id); onRead(); }} style={{ padding:'7px 14px', background:'#f0fdf4', color:'#16a34a', border:'1px solid #bbf7d0', borderRadius:8, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
          ✓ Sab padha
        </button>
      )}
    </div>
    {notifs.length === 0 ? (
      <div style={{ textAlign:'center', padding:60, color:'#7a9486' }}><div style={{ fontSize:48 }}>🔔</div><div style={{ marginTop:12 }}>Koi notification nahi hai</div></div>
    ) : (
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {notifs.map(n => (
          <div key={n.id} onClick={() => markNotificationRead(uid,n.id).then(onRead)} style={{ background:'white', borderRadius:12, padding:'14px 16px', border:'1px solid #e2ebe6', cursor:'pointer', opacity: n.isRead?0.7:1, borderLeft:`3px solid ${{ success:'#22c55e', warning:'#f59e0b', critical:'#ef4444', info:'#0284c7' }[n.type]||'#e2ebe6'}`, display:'flex', gap:12, alignItems:'center' }}>
            <span style={{ fontSize:22 }}>{{ success:'✅', warning:'⚠️', critical:'🚨', info:'ℹ️' }[n.type]||'🔔'}</span>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight: n.isRead?400:700, fontSize:13, color:'#1a2e22', marginBottom:3 }}>{n.title}</div>
              <div style={{ fontSize:12, color:'#7a9486' }}>{n.message}</div>
              <div style={{ fontSize:10, color:'#7a9486', marginTop:4 }}>{new Date(n.time).toLocaleString('hi-IN')}</div>
            </div>
            {!n.isRead && <div style={{ width:8, height:8, borderRadius:'50%', background:'#16a34a', flexShrink:0 }}/>}
          </div>
        ))}
      </div>
    )}
  </div>
);

// ── Settings Tab ──────────────────────────────────────
const SettingsTab = ({ user, lang, simpleMode, setSimpleMode }) => (
  <div>
    <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22', marginBottom:20 }}>⚙️ {t(lang,'settings')}</h2>
    <div style={{ display:'grid', gap:16 }}>
      <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6' }}>
        <div style={{ fontWeight:700, fontSize:15, color:'#1a2e22', marginBottom:14 }}>👤 Meri Profile</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:10 }}>
          {[['Naam',user.name||'-'],['Email',user.email||'-'],['Mobile',user.phone||'-'],['Language',user.profile?.language||'-'],['Rajya',user.profile?.state||'-'],['Jila',user.profile?.district||'-'],['Shehar',user.profile?.city||'-'],['Khet',user.profile?.farmName||'-'],['Zameen',user.profile?.totalArea?user.profile.totalArea+' ha':'-'],['Kheti Type',user.profile?.farmingType||'-']].map(([k,v]) => (
            <div key={k} style={{ background:'#f8faf9', borderRadius:8, padding:'10px 12px' }}>
              <div style={{ fontSize:10, color:'#7a9486', fontWeight:600, textTransform:'uppercase', marginBottom:3 }}>{k}</div>
              <div style={{ fontSize:13, fontWeight:600, color:'#1a2e22', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop:12, fontSize:12, color:'#7a9486' }}>
          📝 Profile update ke liye: support@agrimonitor.com
        </div>
      </div>
      <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #e2ebe6' }}>
        <div style={{ fontWeight:700, fontSize:15, color:'#1a2e22', marginBottom:14 }}>📱 Display Settings</div>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 16px', background:'#f8faf9', borderRadius:10 }}>
          <div>
            <div style={{ fontWeight:600, fontSize:13, color:'#1a2e22' }}>Simple View Mode</div>
            <div style={{ fontSize:11, color:'#7a9486', marginTop:2 }}>Charts hatao, sirf important info dikhao (Gaon ke liye best)</div>
          </div>
          <button onClick={() => setSimpleMode(!simpleMode)} style={{ width:44, height:24, borderRadius:12, border:'none', cursor:'pointer', background: simpleMode?'#16a34a':'#e2ebe6', position:'relative', transition:'background 0.2s' }}>
            <span style={{ position:'absolute', top:2, left: simpleMode?22:2, width:20, height:20, borderRadius:'50%', background:'white', transition:'left 0.2s', display:'block', boxShadow:'0 1px 4px rgba(0,0,0,0.2)' }}/>
          </button>
        </div>
      </div>
    </div>
  </div>
);

export default FarmerApp;
