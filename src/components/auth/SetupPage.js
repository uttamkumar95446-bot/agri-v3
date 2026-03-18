// src/components/auth/SetupPage.js
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { saveUserSetup } from '../../services/mockDB';
import { languages } from '../../utils/translations';
import { COUNTRIES, STATES_BY_COUNTRY, DISTRICTS_BY_STATE, getCities, FARMING_TYPES } from '../../utils/locationData';

const steps = ['Language','Country','State','District','City','Farm Details'];

const SetupPage = () => {
  const { user, refreshUser } = useAuth();
  const [step, setStep] = useState(0);
  const [lang, setLang] = useState('hi');
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [farmName, setFarmName] = useState('');
  const [totalArea, setTotalArea] = useState('');
  const [farmingType, setFarmingType] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const next = () => { setError(''); setStep(s => s + 1); };
  const back = () => setStep(s => s - 1);

  const canNext = () => {
    if (step === 0) return !!lang;
    if (step === 1) return !!country;
    if (step === 2) return !!state;
    if (step === 3) return !!district;
    if (step === 4) return !!city;
    if (step === 5) return farmName.trim() && totalArea && farmingType;
    return false;
  };

  const handleSave = async () => {
    if (!canNext()) { setError('Sab fields bharein'); return; }
    setSaving(true);
    try {
      await saveUserSetup(user.uid, { language:lang, country, state, district, city, farmName, totalArea:Number(totalArea), farmingType });
      refreshUser();
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const SelectCard = ({ options, value, onChange, cols=3 }) => (
    <div style={{ display:'grid', gridTemplateColumns:`repeat(${cols},1fr)`, gap:10, maxHeight:320, overflowY:'auto', paddingRight:4 }}>
      {options.map(opt => {
        const val = typeof opt === 'string' ? opt : opt.code;
        const label = typeof opt === 'string' ? opt : `${opt.flag} ${opt.name}`;
        const isSelected = value === val;
        return (
          <button key={val} onClick={() => onChange(val)} style={{
            padding:'10px 12px', borderRadius:10, border:`1.5px solid ${isSelected ? '#16a34a' : '#e2ebe6'}`,
            background: isSelected ? '#f0fdf4' : 'white', cursor:'pointer',
            fontSize:13, fontWeight: isSelected ? 700 : 400, color: isSelected ? '#15803d' : '#4a6355',
            boxShadow: isSelected ? '0 0 0 3px rgba(22,163,74,0.1)' : 'none',
            transition:'all 0.15s', fontFamily:'inherit', textAlign:'left',
            display:'flex', alignItems:'center', gap:6,
          }}>
            {isSelected && <span style={{ color:'#16a34a', fontSize:14, flexShrink:0 }}>✓</span>}
            <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{label}</span>
          </button>
        );
      })}
    </div>
  );

  const SelectDropdown = ({ options, value, onChange, placeholder }) => (
    <select value={value} onChange={e => onChange(e.target.value)} style={{
      width:'100%', padding:'12px 14px', border:'1.5px solid #e2ebe6', borderRadius:10,
      fontSize:14, color: value ? '#1a2e22' : '#7a9486', fontFamily:'inherit', outline:'none',
      background:'white', cursor:'pointer',
    }}>
      <option value="">{placeholder}</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  return (
    <div style={{
      minHeight:'100vh', background:'linear-gradient(145deg,#f0fdf4,#dcfce7)',
      fontFamily:'Poppins,sans-serif', display:'flex', flexDirection:'column', alignItems:'center',
      padding:'24px 16px',
    }}>
      {/* Header */}
      <div style={{ width:'100%', maxWidth:640, marginBottom:24 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
          <div style={{ width:40, height:40, background:'linear-gradient(135deg,#16a34a,#22c55e)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>🌾</div>
          <div>
            <div style={{ fontWeight:800, fontSize:17, color:'#1a2e22' }}>AgriMonitor Pro</div>
            <div style={{ fontSize:12, color:'#7a9486' }}>Pehli baar setup — sirf 2 minute lagenge</div>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ display:'flex', gap:6, marginBottom:8 }}>
          {steps.map((s, i) => (
            <div key={s} style={{ flex:1, height:4, borderRadius:2, background: i <= step ? '#16a34a' : '#e2ebe6', transition:'background 0.3s' }}/>
          ))}
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'#7a9486' }}>
          <span>Step {step+1} of {steps.length}</span>
          <span>{steps[step]}</span>
        </div>
      </div>

      {/* Card */}
      <div style={{ width:'100%', maxWidth:640, background:'white', borderRadius:20, padding:'32px 36px', boxShadow:'0 8px 40px rgba(21,128,61,0.1)', border:'1px solid #dcfce7' }}>
        <div style={{ marginBottom:24 }}>
          <h2 style={{ fontSize:20, fontWeight:800, color:'#1a2e22', marginBottom:6 }}>
            {['🌍 Apni Bhasha Chunein','🌏 Apna Desh Chunein','🗺️ Apna Rajya Chunein','📍 Apna Jila Chunein','🏘️ Apna Shehar/Gaon Chunein','🌾 Khet ki Jaankari'][step]}
          </h2>
          <p style={{ fontSize:13, color:'#7a9486' }}>
            {['Jis bhasha mein app use karna chahte hain', 'Aap kahan se hain', 'Apna rajya chunein', 'Apna jila chunein', 'Apna shehar ya gaon chunein', 'Apne khet ki basic jaankari'][step]}
          </p>
        </div>

        {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:8, padding:'10px 14px', fontSize:13, color:'#b91c1c', marginBottom:16 }}>❌ {error}</div>}

        {/* Step 0: Language */}
        {step === 0 && <SelectCard options={languages} value={lang} onChange={setLang} cols={3}/>}

        {/* Step 1: Country */}
        {step === 1 && (
          <SelectCard
            options={COUNTRIES}
            value={country} onChange={setCountry} cols={2}
          />
        )}

        {/* Step 2: State */}
        {step === 2 && country && (
          <SelectCard options={STATES_BY_COUNTRY[country] || []} value={state} onChange={setState} cols={2}/>
        )}

        {/* Step 3: District */}
        {step === 3 && (
          <SelectDropdown
            options={DISTRICTS_BY_STATE[state] || DISTRICTS_BY_STATE['Default']}
            value={district} onChange={setDistrict}
            placeholder="-- Jila chunein --"
          />
        )}

        {/* Step 4: City */}
        {step === 4 && (
          <div>
            <SelectDropdown
              options={getCities(district)}
              value={city} onChange={setCity}
              placeholder="-- Shehar/Gaon chunein --"
            />
            <div style={{ marginTop:12, fontSize:12, color:'#7a9486' }}>
              📌 Agar aapka gaon list mein nahi hai, naya type karein:
            </div>
            <div style={{ position:'relative', marginTop:8 }}>
              <span style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', fontSize:16 }}>📍</span>
              <input placeholder="Ya khud type karein..." value={city} onChange={e => setCity(e.target.value)}
                style={{ width:'100%', padding:'11px 14px 11px 40px', border:'1.5px solid #e2ebe6', borderRadius:10, fontSize:14, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}
                onFocus={e => e.target.style.borderColor='#16a34a'}
                onBlur={e => e.target.style.borderColor='#e2ebe6'}
              />
            </div>
          </div>
        )}

        {/* Step 5: Farm Details */}
        {step === 5 && (
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div>
              <div style={{ fontSize:12, fontWeight:600, color:'#4a6355', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.4px' }}>Khet ka Naam *</div>
              <div style={{ position:'relative' }}>
                <span style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', fontSize:16 }}>🌾</span>
                <input placeholder="Jaise: Ram Kishan Farm, Sharma Agro" value={farmName} onChange={e => setFarmName(e.target.value)}
                  style={{ width:'100%', padding:'11px 14px 11px 40px', border:'1.5px solid #e2ebe6', borderRadius:10, fontSize:14, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}
                  onFocus={e => e.target.style.borderColor='#16a34a'}
                  onBlur={e => e.target.style.borderColor='#e2ebe6'}
                />
              </div>
            </div>
            <div>
              <div style={{ fontSize:12, fontWeight:600, color:'#4a6355', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.4px' }}>Kul Zameen (Hectare) *</div>
              <div style={{ position:'relative' }}>
                <span style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', fontSize:16 }}>📏</span>
                <input type="number" min="0" step="0.5" placeholder="Jaise: 5.5" value={totalArea} onChange={e => setTotalArea(e.target.value)}
                  style={{ width:'100%', padding:'11px 14px 11px 40px', border:'1.5px solid #e2ebe6', borderRadius:10, fontSize:14, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}
                  onFocus={e => e.target.style.borderColor='#16a34a'}
                  onBlur={e => e.target.style.borderColor='#e2ebe6'}
                />
              </div>
              <div style={{ fontSize:11, color:'#7a9486', marginTop:4 }}>1 Acre = 0.4 Hectare | 1 Bigha ≈ 0.25 Hectare</div>
            </div>
            <div>
              <div style={{ fontSize:12, fontWeight:600, color:'#4a6355', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.4px' }}>Kheti ka Prakar *</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:8 }}>
                {FARMING_TYPES.hi.map((type, i) => (
                  <button key={type} onClick={() => setFarmingType(FARMING_TYPES.en[i])} style={{
                    padding:'9px 12px', borderRadius:8, border:`1.5px solid ${farmingType===FARMING_TYPES.en[i] ? '#16a34a' : '#e2ebe6'}`,
                    background: farmingType===FARMING_TYPES.en[i] ? '#f0fdf4' : 'white',
                    cursor:'pointer', fontSize:12, fontWeight: farmingType===FARMING_TYPES.en[i] ? 700 : 400,
                    color: farmingType===FARMING_TYPES.en[i] ? '#15803d' : '#4a6355', fontFamily:'inherit', textAlign:'left',
                  }}>{type}</button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div style={{ display:'flex', gap:12, marginTop:28 }}>
          {step > 0 && (
            <button onClick={back} style={{ padding:'12px 20px', borderRadius:10, border:'1.5px solid #e2ebe6', background:'white', cursor:'pointer', fontSize:13, fontWeight:600, color:'#7a9486', fontFamily:'inherit' }}>
              ← Wapas
            </button>
          )}
          {step < steps.length - 1 ? (
            <button onClick={next} disabled={!canNext()} style={{
              flex:1, padding:'13px', borderRadius:10, border:'none', cursor: canNext() ? 'pointer' : 'not-allowed',
              fontSize:14, fontWeight:700, fontFamily:'inherit',
              background: canNext() ? 'linear-gradient(135deg,#16a34a,#22c55e)' : '#e2ebe6',
              color: canNext() ? 'white' : '#7a9486',
              boxShadow: canNext() ? '0 4px 14px rgba(22,163,74,0.25)' : 'none',
            }}>Aage →</button>
          ) : (
            <button onClick={handleSave} disabled={saving || !canNext()} style={{
              flex:1, padding:'13px', borderRadius:10, border:'none', cursor: saving ? 'not-allowed' : 'pointer',
              fontSize:14, fontWeight:700, fontFamily:'inherit',
              background: saving ? '#86efac' : 'linear-gradient(135deg,#16a34a,#22c55e)',
              color:'white', boxShadow:'0 4px 14px rgba(22,163,74,0.25)',
            }}>
              {saving ? '⏳ Save ho raha hai...' : '✅ Setup Poora Karein'}
            </button>
          )}
        </div>

        {/* Location summary */}
        {step >= 2 && (country || state || district || city) && (
          <div style={{ marginTop:16, padding:'10px 14px', background:'#f0fdf4', borderRadius:8, fontSize:12, color:'#4a6355', display:'flex', gap:8, flexWrap:'wrap' }}>
            📍
            {[country, state, district, city].filter(Boolean).join(' → ')}
          </div>
        )}
      </div>
    </div>
  );
};

export default SetupPage;
