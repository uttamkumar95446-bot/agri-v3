// src/components/auth/AuthPage.js
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { sendOTP, verifyOTP, registerUser, loginUser } from '../../services/mockDB';
import { languages } from '../../utils/translations';

// ── Shared input style ────────────────────────────────
const inputStyle = {
  width:'100%', padding:'12px 14px 12px 42px',
  border:'1.5px solid #e2ebe6', borderRadius:10,
  fontSize:14, fontFamily:'inherit', outline:'none',
  transition:'border-color 0.2s', boxSizing:'border-box',
  background:'white', color:'#1a2e22',
};

const InputField = ({ icon, type='text', placeholder, value, onChange, onFocus, onBlur }) => (
  <div style={{ position:'relative' }}>
    <span style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', fontSize:17, pointerEvents:'none' }}>{icon}</span>
    <input type={type} placeholder={placeholder} value={value} onChange={onChange}
      style={inputStyle}
      onFocus={e => { e.target.style.borderColor='#16a34a'; onFocus?.(); }}
      onBlur={e => { e.target.style.borderColor='#e2ebe6'; onBlur?.(); }}
    />
  </div>
);

const Label = ({ children }) => (
  <div style={{ fontSize:12, fontWeight:600, color:'#4a6355', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.4px' }}>{children}</div>
);

const Btn = ({ children, onClick, disabled, variant='primary', full=true }) => (
  <button onClick={onClick} disabled={disabled} style={{
    width: full ? '100%' : 'auto',
    padding:'13px 20px', borderRadius:10, border:'none',
    fontSize:14, fontWeight:700, cursor: disabled ? 'not-allowed' : 'pointer',
    fontFamily:'inherit', transition:'all 0.2s',
    background: disabled ? '#86efac' : variant==='primary'
      ? 'linear-gradient(135deg,#16a34a,#22c55e)'
      : variant==='outline' ? 'white' : '#f8faf9',
    color: variant==='primary' ? 'white' : variant==='outline' ? '#16a34a' : '#7a9486',
    border: variant==='outline' ? '1.5px solid #16a34a' : 'none',
    boxShadow: variant==='primary' && !disabled ? '0 4px 14px rgba(22,163,74,0.25)' : 'none',
  }}>{children}</button>
);

const ErrorBox = ({ msg }) => msg ? (
  <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:8, padding:'10px 14px', fontSize:13, color:'#b91c1c', display:'flex', gap:8, alignItems:'center', marginBottom:4 }}>
    ❌ {msg}
  </div>
) : null;

const SuccessBox = ({ msg }) => msg ? (
  <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:8, padding:'10px 14px', fontSize:13, color:'#15803d', display:'flex', gap:8, alignItems:'center', marginBottom:4 }}>
    ✅ {msg}
  </div>
) : null;

// ════════════════════════════════════════════════════
// REGISTER FLOW
// ════════════════════════════════════════════════════
const RegisterFlow = ({ onSwitch, onDone }) => {
  const [step, setStep] = useState(1); // 1=contact, 2=otp, 3=password
  const [contactType, setContactType] = useState('email'); // 'email' | 'phone'
  const [contact, setContact] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [timer, setTimer] = useState(0);

  const startTimer = () => {
    setTimer(60);
    const iv = setInterval(() => {
      setTimer(p => { if (p <= 1) { clearInterval(iv); return 0; } return p - 1; });
    }, 1000);
  };

  // Step 1: Send OTP
  const handleSendOTP = async () => {
    setError(''); setSuccess('');
    if (!name.trim()) { setError('Apna pura naam likhein'); return; }
    const isPhone = /^[6-9]\d{9}$/.test(contact) || /^\+91\d{10}$/.test(contact);
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    if (!isPhone && !isEmail) { setError('Sahi email ya 10 digit mobile number likhein'); return; }
    setContactType(isPhone ? 'phone' : 'email');
    setLoading(true);
    try {
      const res = await sendOTP(contact, isPhone ? 'phone' : 'email');
      setDemoOtp(res.otp); // Demo mode mein OTP dikhayenge
      setSuccess(`OTP ${isPhone ? 'mobile' : 'email'} pe bheja gaya! (Demo: ${res.otp})`);
      setStep(2);
      startTimer();
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  // Step 2: Verify OTP
  const handleVerifyOTP = async () => {
    setError(''); setSuccess('');
    if (otp.length !== 6) { setError('6 digit OTP likhein'); return; }
    setLoading(true);
    try {
      await verifyOTP(contact, otp);
      setSuccess('OTP sahi hai! Ab password banayein.');
      setStep(3);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  // Step 3: Create password & register
  const handleRegister = async () => {
    setError('');
    if (password.length < 8) { setError('Password kam se kam 8 characters ka hona chahiye'); return; }
    if (!/(?=.*[A-Z])(?=.*\d)/.test(password)) { setError('Password mein ek Capital letter aur ek number zaroor hona chahiye'); return; }
    if (password !== confirmPwd) { setError('Dono passwords alag hain'); return; }
    setLoading(true);
    try {
      const isPhone = contactType === 'phone';
      await registerUser({
        name, email: isPhone ? '' : contact,
        phone: isPhone ? contact : '', password,
      });
      setSuccess('Registration ho gaya! Ab login karein.');
      setTimeout(() => onSwitch('login'), 1500);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const resendOTP = async () => {
    if (timer > 0) return;
    setLoading(true); setError(''); setSuccess('');
    try {
      const res = await sendOTP(contact, contactType);
      setDemoOtp(res.otp);
      setSuccess(`OTP dobara bheja gaya! (Demo: ${res.otp})`);
      startTimer();
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div>
      {/* Progress steps */}
      <div style={{ display:'flex', alignItems:'center', gap:4, marginBottom:24 }}>
        {[['1','Contact'],['2','OTP'],['3','Password']].map(([num, label], i) => (
          <React.Fragment key={num}>
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <div style={{
                width:28, height:28, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:12, fontWeight:700,
                background: step > i+1 ? '#16a34a' : step === i+1 ? '#22c55e' : '#e2ebe6',
                color: step >= i+1 ? 'white' : '#7a9486',
              }}>{step > i+1 ? '✓' : num}</div>
              <span style={{ fontSize:11, color: step === i+1 ? '#16a34a' : '#7a9486', fontWeight: step === i+1 ? 600 : 400 }}>{label}</span>
            </div>
            {i < 2 && <div style={{ flex:1, height:2, background: step > i+1 ? '#16a34a' : '#e2ebe6', borderRadius:1 }}/>}
          </React.Fragment>
        ))}
      </div>

      <ErrorBox msg={error}/>
      <SuccessBox msg={success}/>

      {/* Step 1: Contact + Name */}
      {step === 1 && (
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div>
            <Label>Aapka Pura Naam *</Label>
            <InputField icon="👤" placeholder="Jaise: Ram Kishan Sharma" value={name} onChange={e => setName(e.target.value)}/>
          </div>
          <div>
            <Label>Email ya Mobile Number *</Label>
            <InputField icon="📱" placeholder="email@gmail.com ya 9876543210" value={contact} onChange={e => setContact(e.target.value)}/>
            <div style={{ fontSize:11, color:'#7a9486', marginTop:5 }}>📌 Isi pe OTP aayega</div>
          </div>
          <Btn onClick={handleSendOTP} disabled={loading}>
            {loading ? '⏳ OTP bheja ja raha hai...' : '📤 OTP Bhejein'}
          </Btn>
        </div>
      )}

      {/* Step 2: OTP */}
      {step === 2 && (
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div style={{ background:'#f0fdf4', borderRadius:10, padding:'12px 16px', fontSize:13, color:'#15803d', textAlign:'center' }}>
            OTP bheja gaya: <strong>{contact}</strong>
          </div>
          <div>
            <Label>6-Digit OTP *</Label>
            <div style={{ position:'relative' }}>
              <span style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', fontSize:17 }}>🔐</span>
              <input
                type="number" maxLength={6} placeholder="• • • • • •"
                value={otp} onChange={e => setOtp(e.target.value.slice(0,6))}
                style={{ ...inputStyle, fontSize:22, letterSpacing:8, textAlign:'center', paddingLeft:14 }}
              />
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:8, fontSize:12 }}>
              <span style={{ color:'#7a9486' }}>OTP 10 min mein expire hota hai</span>
              <button onClick={resendOTP} disabled={timer > 0} style={{
                background:'none', border:'none', cursor: timer > 0 ? 'default' : 'pointer',
                color: timer > 0 ? '#7a9486' : '#16a34a', fontWeight:600, fontSize:12, fontFamily:'inherit',
              }}>
                {timer > 0 ? `Dobara bhejein (${timer}s)` : '🔄 Dobara bhejein'}
              </button>
            </div>
          </div>
          <Btn onClick={handleVerifyOTP} disabled={loading || otp.length !== 6}>
            {loading ? '⏳ Verify ho raha hai...' : '✅ OTP Verify Karein'}
          </Btn>
          <button onClick={() => setStep(1)} style={{ background:'none', border:'none', cursor:'pointer', color:'#7a9486', fontSize:13, fontFamily:'inherit' }}>
            ← Contact badlein
          </button>
        </div>
      )}

      {/* Step 3: Password */}
      {step === 3 && (
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div>
            <Label>Naya Password Banayein *</Label>
            <div style={{ position:'relative' }}>
              <span style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', fontSize:17 }}>🔒</span>
              <input type={showPwd ? 'text' : 'password'} placeholder="Min 8 chars, 1 Capital, 1 Number"
                value={password} onChange={e => setPassword(e.target.value)}
                style={inputStyle}
                onFocus={e => e.target.style.borderColor='#16a34a'}
                onBlur={e => e.target.style.borderColor='#e2ebe6'}
              />
              <button type="button" onClick={() => setShowPwd(!showPwd)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', fontSize:17 }}>
                {showPwd ? '🙈' : '👁️'}
              </button>
            </div>
            {/* Password strength */}
            {password && (
              <div style={{ marginTop:6 }}>
                <div style={{ height:4, background:'#e2ebe6', borderRadius:2, overflow:'hidden' }}>
                  <div style={{
                    height:'100%', borderRadius:2, transition:'width 0.3s',
                    width: password.length < 6 ? '25%' : password.length < 8 ? '50%' : /(?=.*[A-Z])(?=.*\d)/.test(password) ? '100%' : '75%',
                    background: password.length < 6 ? '#ef4444' : password.length < 8 ? '#f59e0b' : /(?=.*[A-Z])(?=.*\d)/.test(password) ? '#22c55e' : '#84cc16',
                  }}/>
                </div>
                <div style={{ fontSize:10, color:'#7a9486', marginTop:3 }}>
                  {password.length < 6 ? '❌ Too short' : password.length < 8 ? '⚠️ Thoda aur lamba karein' : /(?=.*[A-Z])(?=.*\d)/.test(password) ? '✅ Strong password' : '⚠️ Capital letter aur number add karein'}
                </div>
              </div>
            )}
          </div>
          <div>
            <Label>Password Confirm Karein *</Label>
            <div style={{ position:'relative' }}>
              <span style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', fontSize:17 }}>🔐</span>
              <input type={showPwd ? 'text' : 'password'} placeholder="Wahi password dobara likhein"
                value={confirmPwd} onChange={e => setConfirmPwd(e.target.value)}
                style={{ ...inputStyle, borderColor: confirmPwd && confirmPwd !== password ? '#ef4444' : undefined }}
                onFocus={e => e.target.style.borderColor='#16a34a'}
                onBlur={e => e.target.style.borderColor = confirmPwd && confirmPwd !== password ? '#ef4444' : '#e2ebe6'}
              />
            </div>
            {confirmPwd && confirmPwd !== password && (
              <div style={{ fontSize:11, color:'#ef4444', marginTop:4 }}>❌ Passwords match nahi kar rahe</div>
            )}
            {confirmPwd && confirmPwd === password && (
              <div style={{ fontSize:11, color:'#16a34a', marginTop:4 }}>✅ Passwords match kar rahe hain</div>
            )}
          </div>
          <Btn onClick={handleRegister} disabled={loading || password !== confirmPwd || password.length < 8}>
            {loading ? '⏳ Register ho raha hai...' : '🌱 Register Karein'}
          </Btn>
        </div>
      )}

      <div style={{ textAlign:'center', marginTop:20, fontSize:13, color:'#7a9486' }}>
        Pehle se registered hain?{' '}
        <button onClick={() => onSwitch('login')} style={{ background:'none', border:'none', cursor:'pointer', color:'#16a34a', fontWeight:700, fontSize:13, fontFamily:'inherit' }}>
          Login Karein →
        </button>
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════
// LOGIN FLOW
// ════════════════════════════════════════════════════
const LoginFlow = ({ onSwitch, onDone }) => {
  const { login } = useAuth();
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');
    if (!contact) { setError('Email ya mobile number likhein'); return; }
    if (!password) { setError('Password likhein'); return; }
    setLoading(true);
    try {
      const user = await loginUser(contact, password);
      login(user);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const fillDemo = (type) => {
    if (type === 'admin') { setContact('admin@agrimonitor.com'); setPassword('Admin@123'); }
    else if (type === 'farmer') { setContact('ram@example.com'); setPassword('Farm@123'); }
    else { setContact('suresh@example.com'); setPassword('Farm@123'); }
  };

  return (
    <div>
      {/* Demo login chips */}
      <div style={{ marginBottom:20 }}>
        <div style={{ fontSize:11, color:'#7a9486', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:8 }}>Quick Demo Login:</div>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          {[['👨‍💼 Admin','admin','#fef2f2','#b91c1c','#fecaca'],['👨‍🌾 Farmer (Ready)','farmer','#f0fdf4','#16a34a','#bbf7d0'],['⏳ Farmer (Pending)','pending','#fffbeb','#ca8a04','#fde68a']].map(([label, type, bg, color, border]) => (
            <button key={type} onClick={() => fillDemo(type)} style={{
              padding:'5px 12px', borderRadius:100, fontSize:11, fontWeight:600,
              cursor:'pointer', background:bg, color, border:`1px solid ${border}`, fontFamily:'inherit',
            }}>{label}</button>
          ))}
        </div>
      </div>

      <ErrorBox msg={error}/>

      <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
        <div>
          <Label>Email ya Mobile Number</Label>
          <InputField icon="📱" placeholder="email@example.com ya 9876543210" value={contact} onChange={e => setContact(e.target.value)}/>
        </div>
        <div>
          <Label>Password</Label>
          <div style={{ position:'relative' }}>
            <span style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', fontSize:17 }}>🔒</span>
            <input type={showPwd ? 'text' : 'password'} placeholder="Apna password likhein"
              value={password} onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              style={inputStyle}
              onFocus={e => e.target.style.borderColor='#16a34a'}
              onBlur={e => e.target.style.borderColor='#e2ebe6'}
            />
            <button type="button" onClick={() => setShowPwd(!showPwd)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', fontSize:17 }}>
              {showPwd ? '🙈' : '👁️'}
            </button>
          </div>
        </div>
        <Btn onClick={handleLogin} disabled={loading}>
          {loading ? '⏳ Login ho raha hai...' : '🌾 Login Karein'}
        </Btn>
      </div>

      <div style={{ textAlign:'center', marginTop:20, fontSize:13, color:'#7a9486' }}>
        Naye hain?{' '}
        <button onClick={() => onSwitch('register')} style={{ background:'none', border:'none', cursor:'pointer', color:'#16a34a', fontWeight:700, fontSize:13, fontFamily:'inherit' }}>
          Register Karein →
        </button>
      </div>

      {/* Demo credentials */}
      <div style={{ marginTop:20, padding:'12px 14px', background:'#f8faf9', borderRadius:10, border:'1px solid #e2ebe6', fontSize:11, color:'#7a9486', lineHeight:1.8 }}>
        <strong style={{ color:'#4a6355' }}>Demo Credentials:</strong><br/>
        👨‍💼 Admin: admin@agrimonitor.com / Admin@123<br/>
        👨‍🌾 Farmer (Dashboard Ready): ram@example.com / Farm@123<br/>
        ⏳ Farmer (Pending): suresh@example.com / Farm@123
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════
// MAIN AUTH PAGE
// ════════════════════════════════════════════════════
const AuthPage = () => {
  const [mode, setMode] = useState('login'); // 'login' | 'register'

  return (
    <div style={{
      minHeight:'100vh', display:'flex', fontFamily:'Poppins,sans-serif',
      background:'linear-gradient(145deg,#f0fdf4 0%,#dcfce7 40%,#f0f9ff 100%)',
      position:'relative', overflow:'hidden',
    }}>
      {/* Decorative bg */}
      <div style={{ position:'absolute', top:-100, left:-100, width:400, height:400, background:'rgba(34,197,94,0.06)', borderRadius:'50%' }}/>
      <div style={{ position:'absolute', bottom:-80, right:-80, width:300, height:300, background:'rgba(56,189,248,0.06)', borderRadius:'50%' }}/>
      <div style={{ position:'absolute', top:0, left:0, right:0, height:4, background:'linear-gradient(90deg,#16a34a,#22c55e,#86efac,#22c55e,#16a34a)' }}/>

      {/* Left brand panel - hidden on small screens */}
      <div style={{
        flex:1, display:'flex', flexDirection:'column', justifyContent:'center',
        padding:'60px', background:'linear-gradient(155deg,#14532d 0%,#166534 50%,#15803d 100%)',
        color:'white', position:'relative', overflow:'hidden', minWidth:0,
      }}>
        <div style={{ position:'absolute', top:0, right:0, width:200, height:200, background:'rgba(255,255,255,0.04)', borderRadius:'0 0 0 100%' }}/>
        <div style={{ position:'absolute', bottom:0, left:0, width:160, height:160, background:'rgba(255,255,255,0.03)', borderRadius:'0 100% 0 0' }}/>
        <div style={{ position:'relative', zIndex:1, maxWidth:420 }}>
          <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:52 }}>
            <div style={{ width:56, height:56, background:'rgba(255,255,255,0.15)', borderRadius:16, display:'flex', alignItems:'center', justifyContent:'center', fontSize:28, backdropFilter:'blur(10px)', border:'1px solid rgba(255,255,255,0.2)' }}>🌾</div>
            <div>
              <div style={{ fontSize:26, fontWeight:800, letterSpacing:'-0.5px' }}>AgriMonitor Pro</div>
              <div style={{ fontSize:12, opacity:0.65, marginTop:2 }}>Smart Khet Intelligence Platform</div>
            </div>
          </div>
          <h1 style={{ fontSize:38, fontWeight:800, lineHeight:1.2, marginBottom:18, letterSpacing:'-0.5px' }}>
            Apne Khet ki<br/>
            <span style={{ color:'#86efac' }}>Har Jaankari</span><br/>
            Ek Jagah
          </h1>
          <p style={{ fontSize:14, opacity:0.75, lineHeight:1.8, marginBottom:36 }}>
            Real-time weather, fasal ki health, mandi bhav, mitti report — sab kuch aapki bhasha mein.
          </p>
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {[
              ['🌡️','Live mausam aur 7-din forecast'],
              ['🌱','Fasal ki health monitoring'],
              ['💰','Aaj ke mandi bhav'],
              ['🌍','8 Indian languages mein'],
              ['📱','Mobile-friendly & offline mode'],
              ['🚨','Real-time alerts aur notifications'],
            ].map(([icon, text]) => (
              <div key={text} style={{ display:'flex', alignItems:'center', gap:12, opacity:0.85 }}>
                <div style={{ width:32, height:32, background:'rgba(255,255,255,0.1)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, flexShrink:0 }}>{icon}</div>
                <span style={{ fontSize:13 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div style={{
        width:480, flexShrink:0, display:'flex', flexDirection:'column',
        justifyContent:'center', padding:'48px 44px',
        background:'white', boxShadow:'-20px 0 60px rgba(0,0,0,0.08)',
        overflowY:'auto',
      }}>
        {/* Tab switcher */}
        <div style={{ display:'flex', gap:4, background:'#f0f5f2', padding:4, borderRadius:12, marginBottom:28 }}>
          {[['login','🔑 Login'],['register','🌱 Register']].map(([key, label]) => (
            <button key={key} onClick={() => setMode(key)} style={{
              flex:1, padding:'10px', borderRadius:9, border:'none', cursor:'pointer',
              fontSize:13, fontWeight: mode===key ? 700 : 400, fontFamily:'inherit',
              background: mode===key ? 'white' : 'transparent',
              color: mode===key ? '#16a34a' : '#7a9486',
              boxShadow: mode===key ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
              transition:'all 0.15s',
            }}>{label}</button>
          ))}
        </div>

        <div style={{ marginBottom:24 }}>
          <h2 style={{ fontSize:22, fontWeight:800, color:'#1a2e22', marginBottom:4, letterSpacing:'-0.3px' }}>
            {mode === 'login' ? 'Namaste! 🙏' : 'Khata Banayein 🌱'}
          </h2>
          <p style={{ fontSize:13, color:'#7a9486' }}>
            {mode === 'login' ? 'Apne account mein login karein' : 'AgriMonitor Pro mein join karein — bilkul free'}
          </p>
        </div>

        {mode === 'login'
          ? <LoginFlow onSwitch={setMode} />
          : <RegisterFlow onSwitch={setMode} />
        }
      </div>
    </div>
  );
};

export default AuthPage;
