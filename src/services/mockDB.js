// src/services/mockDB.js
// Local demo database - Firebase setup ke baad replace hoga
import { v4 as uuidv4 } from 'uuid';

// ── In-memory database ────────────────────────────────
let DB = {
  users: [
    {
      uid: 'admin-001', email: 'admin@agrimonitor.com',
      phone: '+919999999999', password: 'Admin@123',
      role: 'admin', name: 'AgriMonitor Admin',
      createdAt: '2025-01-01T00:00:00Z',
    },
    {
      uid: 'farmer-demo-001', email: 'ram@example.com',
      phone: '+919876543210', password: 'Farm@123',
      role: 'farmer', name: 'Ram Kishan Sharma',
      isVerified: true, dashboardReady: true,
      setupComplete: true,
      profile: {
        language: 'hi', country: 'India',
        state: 'Madhya Pradesh', district: 'Bhopal',
        city: 'Bhopal', farmName: 'Kishan Farm',
        totalArea: 45, farmingType: 'Mixed',
      },
      createdAt: '2025-01-10T10:00:00Z',
      lastLogin: '2025-03-17T08:30:00Z',
    },
    {
      uid: 'farmer-pending-001', email: 'suresh@example.com',
      phone: '+919876500001', password: 'Farm@123',
      role: 'farmer', name: 'Suresh Yadav',
      isVerified: true, dashboardReady: false,
      setupComplete: true,
      profile: {
        language: 'hi', country: 'India',
        state: 'Madhya Pradesh', district: 'Indore',
        city: 'Indore', farmName: 'Yadav Farm',
        totalArea: 28, farmingType: 'Kharif',
      },
      createdAt: '2025-02-15T09:00:00Z',
      lastLogin: '2025-03-16T07:00:00Z',
    },
  ],

  farmData: {
    'farmer-demo-001': {
      crops: [
        { id: 'c1', name: 'Wheat', area: 20, health: 88, stage: 'Flowering', plantDate: '2024-11-15', harvestDate: '2025-04-20', ndvi: 0.78, moisture: 68, temperature: 24, color: '#f59e0b', expectedYield: 42 },
        { id: 'c2', name: 'Rice', area: 15, health: 76, stage: 'Vegetative', plantDate: '2024-06-10', harvestDate: '2024-11-05', ndvi: 0.65, moisture: 80, temperature: 28, color: '#10b981', expectedYield: 38 },
        { id: 'c3', name: 'Soybean', area: 10, health: 92, stage: 'Maturation', plantDate: '2024-07-01', harvestDate: '2024-10-15', ndvi: 0.82, moisture: 62, temperature: 26, color: '#6366f1', expectedYield: 28 },
      ],
      alerts: [
        { id: 'a1', type: 'flood', severity: 'critical', title: 'Flood Risk Alert', description: 'Agle 48 ghante mein bhaari barish expected hai', action: 'Drainage channels clear karein', date: '2025-03-17', isRead: false },
        { id: 'a2', type: 'pest', severity: 'warning', title: 'Aphid Detection', description: 'Gehun ke khet mein aphid detected', action: 'Neem oil spray karein', date: '2025-03-15', isRead: false },
      ],
      soilReport: {
        grade: 'B+', nitrogen: 68, phosphorus: 45, potassium: 72,
        ph: 6.8, organicMatter: 2.3, moisture: 64,
        recommendation: 'Nitrogen thoda kam hai — DAP khaad 1 bag/acre daalein. pH sahi hai.',
        lastTested: '2025-03-01',
      },
      farmPhotos: [],
      mandiData: { wheat: 2150, rice: 2080, soybean: 4200 },
      notifications: [
        { id: 'n1', title: 'Dashboard Update', message: 'Aapka dashboard update ho gaya hai!', time: '2025-03-17T10:00:00Z', isRead: false, type: 'success' },
        { id: 'n2', title: 'Weather Alert', message: 'Aaj barish expected hai. Fasal ka dhyan rakhein.', time: '2025-03-17T06:00:00Z', isRead: true, type: 'warning' },
      ],
      growthHistory: [
        { month: 'Oct', ndvi: 0.55, health: 70, yield: 0 },
        { month: 'Nov', ndvi: 0.62, health: 75, yield: 0 },
        { month: 'Dec', ndvi: 0.68, health: 80, yield: 0 },
        { month: 'Jan', ndvi: 0.74, health: 84, yield: 0 },
        { month: 'Feb', ndvi: 0.78, health: 88, yield: 0 },
        { month: 'Mar', ndvi: 0.81, health: 90, yield: 0 },
      ],
      farms: [
        { id: 'f1', name: 'Kishan Farm - Main', location: 'Bhopal North', area: 30, crops: ['c1', 'c2'] },
        { id: 'f2', name: 'Kishan Farm - East', location: 'Bhopal East', area: 15, crops: ['c3'] },
      ],
    },
  },

  otpStore: {}, // { phone/email: { otp, expiry } }
  pendingRegistrations: [], // New registrations waiting for admin
};

const delay = (ms) => new Promise(r => setTimeout(r, ms));
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// ── OTP Functions ─────────────────────────────────────
export const sendOTP = async (contact, type) => {
  await delay(800);
  const otp = generateOTP();
  const expiry = Date.now() + 10 * 60 * 1000; // 10 min
  DB.otpStore[contact] = { otp, expiry, type };
  console.log(`📱 OTP for ${contact}: ${otp}`); // Demo mein console mein dikhega
  // Production mein: Firebase Phone Auth ya Email OTP
  return { success: true, otp: otp }; // Demo ke liye OTP return karte hain
};

export const verifyOTP = async (contact, enteredOTP) => {
  await delay(500);
  const stored = DB.otpStore[contact];
  if (!stored) throw new Error('OTP expired ya nahi bheja gaya. Dobara try karein.');
  if (Date.now() > stored.expiry) {
    delete DB.otpStore[contact];
    throw new Error('OTP expire ho gaya. Dobara bhejein.');
  }
  if (stored.otp !== enteredOTP) throw new Error('OTP galat hai. Dobara check karein.');
  delete DB.otpStore[contact];
  return true;
};

// ── Auth Functions ────────────────────────────────────
export const registerUser = async ({ name, email, phone, password }) => {
  await delay(600);
  const existing = DB.users.find(u => u.email === email || u.phone === phone);
  if (existing) throw new Error('Yeh email ya mobile number pehle se registered hai.');
  const newUser = {
    uid: 'farmer-' + uuidv4().slice(0, 8),
    email, phone, password, name,
    role: 'farmer', isVerified: true,
    dashboardReady: false, setupComplete: false,
    createdAt: new Date().toISOString(),
    lastLogin: null, profile: null,
  };
  DB.users.push(newUser);
  DB.pendingRegistrations.push({ ...newUser, registeredAt: new Date().toISOString() });
  return newUser;
};

export const loginUser = async (contact, password) => {
  await delay(600);
  const user = DB.users.find(u =>
    (u.email === contact || u.phone === contact || u.phone === `+91${contact}`) &&
    u.password === password
  );
  if (!user) throw new Error('Email/Mobile ya Password galat hai.');
  if (user.role !== 'admin' && !user.isVerified) throw new Error('Account verify nahi hai.');
  user.lastLogin = new Date().toISOString();
  localStorage.setItem('agri_session', JSON.stringify({ uid: user.uid, role: user.role }));
  return user;
};

export const logoutUser = () => {
  localStorage.removeItem('agri_session');
};

export const getCurrentUser = () => {
  const session = localStorage.getItem('agri_session');
  if (!session) return null;
  const { uid } = JSON.parse(session);
  return DB.users.find(u => u.uid === uid) || null;
};

export const saveUserSetup = async (uid, profile) => {
  await delay(400);
  const user = DB.users.find(u => u.uid === uid);
  if (!user) throw new Error('User nahi mila');
  user.profile = profile;
  user.setupComplete = true;
  // Update pending registration
  const pending = DB.pendingRegistrations.find(p => p.uid === uid);
  if (pending) { pending.profile = profile; pending.setupComplete = true; }
  return user;
};

// ── Farmer Data Functions ─────────────────────────────
export const getFarmerData = async (uid) => {
  await delay(300);
  return DB.farmData[uid] || null;
};

export const addFarmPhoto = async (uid, photoData) => {
  await delay(400);
  if (!DB.farmData[uid]) return;
  DB.farmData[uid].farmPhotos = DB.farmData[uid].farmPhotos || [];
  DB.farmData[uid].farmPhotos.push({
    id: uuidv4(), ...photoData, uploadedAt: new Date().toISOString(),
  });
  return true;
};

export const markNotificationRead = async (uid, notifId) => {
  if (!DB.farmData[uid]) return;
  const notif = DB.farmData[uid].notifications?.find(n => n.id === notifId);
  if (notif) notif.isRead = true;
};

export const markAlertRead = async (uid, alertId) => {
  if (!DB.farmData[uid]) return;
  const alert = DB.farmData[uid].alerts?.find(a => a.id === alertId);
  if (alert) alert.isRead = true;
};

// ── Admin Functions ───────────────────────────────────
export const getAllFarmers = async () => {
  await delay(300);
  return DB.users.filter(u => u.role === 'farmer');
};

export const getPendingRegistrations = async () => {
  await delay(200);
  return DB.pendingRegistrations.filter(p => !p.dashboardReady && p.setupComplete);
};

export const getAdminStats = async () => {
  await delay(200);
  const farmers = DB.users.filter(u => u.role === 'farmer');
  const allFarmData = Object.values(DB.farmData);
  const allAlerts = allFarmData.flatMap(d => d.alerts || []);
  const allCrops = allFarmData.flatMap(d => d.crops || []);
  return {
    totalFarmers: farmers.length,
    activeFarmers: farmers.filter(f => f.isVerified).length,
    dashboardReadyFarmers: farmers.filter(f => f.dashboardReady).length,
    pendingDashboards: farmers.filter(f => f.setupComplete && !f.dashboardReady).length,
    totalAlerts: allAlerts.filter(a => !a.isRead).length,
    criticalAlerts: allAlerts.filter(a => a.severity === 'critical').length,
    totalCrops: allCrops.length,
    avgHealth: allCrops.length ? Math.round(allCrops.reduce((s, c) => s + c.health, 0) / allCrops.length) : 0,
    newRegistrationsToday: farmers.filter(f => {
      const d = new Date(f.createdAt);
      const today = new Date();
      return d.toDateString() === today.toDateString();
    }).length,
  };
};

export const adminUpdateFarmerDashboard = async (uid, data) => {
  await delay(500);
  if (!DB.farmData[uid]) {
    DB.farmData[uid] = { crops: [], alerts: [], notifications: [], farmPhotos: [], growthHistory: [], soilReport: {}, mandiData: {}, farms: [] };
  }
  DB.farmData[uid] = { ...DB.farmData[uid], ...data };
  // Mark dashboard as ready
  const user = DB.users.find(u => u.uid === uid);
  if (user) user.dashboardReady = true;
  // Add notification to farmer
  const notif = {
    id: 'n' + uuidv4().slice(0, 6),
    title: 'Dashboard Update Ho Gaya! 🎉',
    message: 'Aapka AgriMonitor dashboard ab ready hai. Apni fasal ki jaankari dekh sakte hain.',
    time: new Date().toISOString(), isRead: false, type: 'success',
  };
  if (!DB.farmData[uid].notifications) DB.farmData[uid].notifications = [];
  DB.farmData[uid].notifications.unshift(notif);
  // Simulate email/SMS (console log in demo)
  console.log(`📧 Email/SMS sent to ${user?.email} / ${user?.phone}: Dashboard ready!`);
  return true;
};

export const adminAddCrop = async (uid, cropData) => {
  await delay(400);
  if (!DB.farmData[uid]) return;
  const crop = { id: 'c' + uuidv4().slice(0, 6), ...cropData };
  DB.farmData[uid].crops.push(crop);
  return crop;
};

export const adminUpdateCrop = async (uid, cropId, data) => {
  await delay(400);
  if (!DB.farmData[uid]) return;
  const idx = DB.farmData[uid].crops.findIndex(c => c.id === cropId);
  if (idx >= 0) DB.farmData[uid].crops[idx] = { ...DB.farmData[uid].crops[idx], ...data };
};

export const adminDeleteCrop = async (uid, cropId) => {
  await delay(300);
  if (!DB.farmData[uid]) return;
  DB.farmData[uid].crops = DB.farmData[uid].crops.filter(c => c.id !== cropId);
};

export const adminSendAlert = async (uids, alertData) => {
  await delay(500);
  for (const uid of uids) {
    if (!DB.farmData[uid]) DB.farmData[uid] = { crops: [], alerts: [], notifications: [], farmPhotos: [], growthHistory: [], soilReport: {}, mandiData: {}, farms: [] };
    const alert = { id: 'a' + uuidv4().slice(0, 6), ...alertData, date: new Date().toISOString().split('T')[0], isRead: false };
    DB.farmData[uid].alerts.unshift(alert);
    const notif = { id: 'n' + uuidv4().slice(0, 6), title: `Alert: ${alertData.title}`, message: alertData.description, time: new Date().toISOString(), isRead: false, type: alertData.severity };
    if (!DB.farmData[uid].notifications) DB.farmData[uid].notifications = [];
    DB.farmData[uid].notifications.unshift(notif);
  }
  return true;
};

export const adminUpdateSoilReport = async (uid, soilData) => {
  await delay(400);
  if (!DB.farmData[uid]) return;
  DB.farmData[uid].soilReport = { ...DB.farmData[uid].soilReport, ...soilData, lastTested: new Date().toISOString().split('T')[0] };
};

export const adminToggleFarmer = async (uid) => {
  const user = DB.users.find(u => u.uid === uid);
  if (user) user.isVerified = !user.isVerified;
  return user;
};

export const adminDeleteFarmer = async (uid) => {
  DB.users = DB.users.filter(u => u.uid !== uid);
  delete DB.farmData[uid];
};
