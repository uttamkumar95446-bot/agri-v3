// src/services/mandiService.js
// ═══════════════════════════════════════════════════════
// MANDI PRICE SERVICE
// Real API: data.gov.in (Government of India - FREE)
// API: https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070
// API Key: data.gov.in pe free registration karo
// ═══════════════════════════════════════════════════════

const AGMARKNET_API_KEY = process.env.REACT_APP_AGMARKNET_KEY || 'DEMO_MODE';
const AGMARKNET_URL = 'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070';

// ── Real API fetch ────────────────────────────────────
export const fetchMandiPrices = async (state, district) => {
  if (AGMARKNET_API_KEY === 'DEMO_MODE') return getMockMandiData(state, district);
  try {
    const params = new URLSearchParams({
      'api-key': AGMARKNET_API_KEY,
      format: 'json',
      limit: 20,
      'filters[state]': state,
      'filters[district]': district,
    });
    const res = await fetch(`${AGMARKNET_URL}?${params}`);
    if (!res.ok) return getMockMandiData(state, district);
    const data = await res.json();
    return formatAgmarknetData(data.records || []);
  } catch {
    return getMockMandiData(state, district);
  }
};

const formatAgmarknetData = (records) =>
  records.map(r => ({
    commodity: r.commodity,
    market: r.market,
    minPrice: Number(r.min_price),
    maxPrice: Number(r.max_price),
    modalPrice: Number(r.modal_price),
    date: r.arrival_date,
    unit: '₹/Quintal',
  }));

// ── Mock data ─────────────────────────────────────────
const BASE_PRICES = {
  'Wheat': 2150, 'Gehun': 2150, 'Rice': 2080, 'Dhan': 2080,
  'Soybean': 4200, 'Soyabean': 4200, 'Cotton': 6500, 'Kapas': 6500,
  'Maize': 1850, 'Makka': 1850, 'Onion': 1200, 'Pyaaz': 1200,
  'Potato': 900, 'Aalu': 900, 'Tomato': 1500, 'Tamatar': 1500,
  'Mustard': 5100, 'Sarson': 5100, 'Gram': 5400, 'Chana': 5400,
  'Turmeric': 9500, 'Haldi': 9500, 'Garlic': 3200, 'Lehsun': 3200,
};

const getMockMandiData = (state, district) => {
  const mandis = {
    'Madhya Pradesh': ['Bhopal Mandi', 'Indore Mandi', 'Jabalpur Mandi', 'Gwalior Mandi'],
    'Maharashtra': ['Pune Mandi', 'Nashik Mandi', 'Mumbai Mandi'],
    'Punjab': ['Ludhiana Mandi', 'Amritsar Mandi', 'Jalandhar Mandi'],
    'Uttar Pradesh': ['Lucknow Mandi', 'Kanpur Mandi', 'Agra Mandi'],
    'Rajasthan': ['Jaipur Mandi', 'Jodhpur Mandi', 'Kota Mandi'],
  };
  const localMandis = mandis[state] || ['Local Mandi'];
  const today = new Date().toLocaleDateString('hi-IN');
  return Object.entries(BASE_PRICES).slice(0, 10).map(([name, base]) => {
    const variation = Math.round((Math.random() - 0.5) * 200);
    const modal = base + variation;
    return {
      commodity: name,
      market: localMandis[Math.floor(Math.random() * localMandis.length)],
      minPrice: modal - 100,
      maxPrice: modal + 150,
      modalPrice: modal,
      date: today,
      unit: '₹/Quintal',
      isMock: true,
    };
  });
};

export const getPriceChange = (current, previous) => {
  if (!previous) return { change: 0, percent: 0, direction: 'same' };
  const change = current - previous;
  const percent = ((change / previous) * 100).toFixed(1);
  return { change, percent, direction: change > 0 ? 'up' : change < 0 ? 'down' : 'same' };
};

export const getCropPriceRecommendation = (crop, price, msp) => {
  if (!msp) return null;
  if (price >= msp * 1.1) return { type: 'sell', msg: `✅ Achha bhav mil raha hai! Abhi ${crop} bechna faydemand hai.` };
  if (price >= msp) return { type: 'hold', msg: `⚖️ MSP ke paas bhav hai. Thoda intezaar kar sakte hain.` };
  return { type: 'wait', msg: `⚠️ Bhav MSP se kam hai. Jab tak bhav na badhe, rukein.` };
};

// MSP 2024-25 (Government declared)
export const MSP_2024_25 = {
  'Wheat': 2275, 'Gehun': 2275,
  'Rice': 2183, 'Dhan': 2183,
  'Maize': 2090, 'Makka': 2090,
  'Soybean': 4892, 'Soyabean': 4892,
  'Mustard': 5650, 'Sarson': 5650,
  'Gram': 5440, 'Chana': 5440,
  'Cotton': 7121, 'Kapas': 7121,
};
