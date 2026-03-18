// src/services/weatherService.js
const API_KEY = process.env.REACT_APP_WEATHER_API_KEY || 'DEMO_MODE';
const BASE = 'https://api.openweathermap.org/data/2.5';

export const fetchWeather = async (city) => {
  if (API_KEY === 'DEMO_MODE') return mockWeather(city);
  try {
    const [curr, fore] = await Promise.all([
      fetch(`${BASE}/weather?q=${city},IN&appid=${API_KEY}&units=metric`).then(r => r.json()),
      fetch(`${BASE}/forecast?q=${city},IN&appid=${API_KEY}&units=metric&cnt=40`).then(r => r.json()),
    ]);
    if (curr.cod !== 200) return mockWeather(city);
    return { current: formatCurrent(curr), forecast: formatForecast(fore), isMock: false };
  } catch { return mockWeather(city); }
};

const formatCurrent = (d) => ({
  city: d.name, temp: Math.round(d.main.temp),
  feelsLike: Math.round(d.main.feels_like),
  tempMin: Math.round(d.main.temp_min), tempMax: Math.round(d.main.temp_max),
  humidity: d.main.humidity, pressure: d.main.pressure,
  windSpeed: Math.round((d.wind?.speed || 0) * 3.6),
  windDeg: d.wind?.deg || 0,
  condition: d.weather[0].main, description: d.weather[0].description,
  icon: d.weather[0].icon, rain1h: d.rain?.['1h'] || 0,
  clouds: d.clouds.all, visibility: Math.round((d.visibility || 10000) / 1000),
  sunrise: new Date(d.sys.sunrise * 1000).toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' }),
  sunset: new Date(d.sys.sunset * 1000).toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' }),
});

const formatForecast = (data) => {
  const daily = {};
  (data.list || []).forEach(item => {
    const d = new Date(item.dt * 1000).toLocaleDateString('hi-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    if (!daily[d]) daily[d] = { day: d, temps: [], humidity: [], rain: 0, icon: item.weather[0].icon, condition: item.weather[0].main };
    daily[d].temps.push(item.main.temp);
    daily[d].humidity.push(item.main.humidity);
    daily[d].rain += item.rain?.['3h'] || 0;
  });
  return Object.values(daily).slice(0, 7).map(d => ({
    ...d,
    tempMax: Math.round(Math.max(...d.temps)),
    tempMin: Math.round(Math.min(...d.temps)),
    humidity: Math.round(d.humidity.reduce((a, b) => a + b, 0) / d.humidity.length),
    rain: Math.round(d.rain * 10) / 10,
  }));
};

export const getWeatherEmoji = (c) => ({ Clear:'☀️', Clouds:'⛅', Rain:'🌧️', Drizzle:'🌦️', Thunderstorm:'⛈️', Snow:'❄️', Mist:'🌫️', Fog:'🌫️', Haze:'🌫️' }[c] || '🌤️');

export const getCropWeatherAdvice = (cropName, w) => {
  const rules = {
    'Wheat': [
      { check: () => w.temp >= 35, level:'warning', msg:'🌡️ Garmi zyada — subah-shaam paani dein' },
      { check: () => w.rain1h >= 20, level:'warning', msg:'🌊 Bhaari barish — blight ka risk hai, fungicide spray karein' },
      { check: () => w.humidity >= 80, level:'info', msg:'💧 Humidity zyada — rust check karein' },
    ],
    'Rice': [
      { check: () => w.temp >= 38, level:'critical', msg:'🔴 Bahut garmi — dhan ki growth ruk sakti hai' },
      { check: () => w.rain1h >= 40, level:'info', msg:'🌧️ Achhi barish — drainage check karein' },
    ],
    'Soybean': [
      { check: () => w.temp >= 36, level:'warning', msg:'🌡️ Garmi — phool jhad sakte hain, irrigation karein' },
      { check: () => w.windSpeed >= 40, level:'warning', msg:'💨 Tej hawa — paudhe gir sakte hain' },
    ],
    'Cotton': [
      { check: () => w.temp >= 40, level:'critical', msg:'🔴 Extreme garmi — cotton ke liye hanikarak' },
      { check: () => w.rain1h >= 15, level:'warning', msg:'🌧️ Barish mein picking mat karein' },
    ],
    'Maize': [
      { check: () => w.temp >= 38, level:'warning', msg:'🌡️ Garmi — pollen sterility ho sakti hai' },
      { check: () => w.windSpeed >= 45, level:'critical', msg:'💨 Aandhi — makka gir sakta hai' },
    ],
  };
  const cropRules = rules[cropName] || [];
  const triggered = cropRules.find(r => r.check());
  return triggered || { level: 'good', msg: `✅ ${cropName} ke liye aaj mausam sahi hai` };
};

const mockWeather = (city) => ({
  isMock: true,
  current: {
    city, temp: 28, feelsLike: 31, tempMin: 21, tempMax: 34,
    humidity: 65, pressure: 1012, windSpeed: 14, windDeg: 220,
    condition: 'Clouds', description: 'thodi badli',
    icon: '02d', rain1h: 0, clouds: 40, visibility: 8,
    sunrise: '6:15 AM', sunset: '6:48 PM',
  },
  forecast: ['Aaj','Kal','Parson','Guruwar','Shukravar','Shanivaar','Ravivaar'].map((day, i) => ({
    day, tempMax: 28 + Math.round(Math.random() * 6), tempMin: 18 + Math.round(Math.random() * 4),
    humidity: 60 + Math.round(Math.random() * 20), rain: i === 2 || i === 5 ? Math.round(Math.random() * 15 + 5) : 0,
    icon: i === 2 ? '10d' : i === 5 ? '09d' : '02d', condition: i === 2 ? 'Rain' : 'Clouds',
  })),
});

export const INDIAN_CITIES = [
  'Bhopal','Indore','Jabalpur','Gwalior','Ujjain','Rewa','Sagar',
  'Delhi','Mumbai','Pune','Nagpur','Nashik','Aurangabad',
  'Lucknow','Kanpur','Varanasi','Agra','Bareilly','Allahabad',
  'Jaipur','Jodhpur','Kota','Udaipur','Bikaner','Ajmer',
  'Amritsar','Ludhiana','Jalandhar','Chandigarh','Patiala',
  'Ahmedabad','Surat','Vadodara','Rajkot','Bhavnagar',
  'Patna','Gaya','Muzaffarpur','Bhagalpur',
  'Raipur','Bilaspur','Durg','Bhilai',
  'Ranchi','Jamshedpur','Dhanbad','Bokaro',
  'Hyderabad','Warangal','Nizamabad','Karimnagar',
  'Bangalore','Mysore','Hubli','Dharwad','Mangalore',
  'Chennai','Coimbatore','Madurai','Tiruchirappalli',
  'Kolkata','Howrah','Durgapur','Asansol',
  'Bhubaneswar','Cuttack','Rourkela','Sambalpur',
  'Guwahati','Dibrugarh','Silchar',
];
