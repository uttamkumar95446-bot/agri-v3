// src/services/firebase.js
// ═══════════════════════════════════════════════════════
// FIREBASE SETUP GUIDE (FREE - Google ka service)
// ═══════════════════════════════════════════════════════
// 1. console.firebase.google.com pe jao
// 2. "Create a project" → naam: agri-monitor-pro
// 3. Authentication → Sign-in method enable karo:
//    - Email/Password ✅
//    - Phone ✅ (SMS OTP free hai - 10k/month)
// 4. Project Settings → Your apps → Web app add karo
// 5. Firebase config copy karo aur neeche paste karo
// 6. Authentication → Settings → Authorized domains mein
//    apna Amplify URL add karo
// ═══════════════════════════════════════════════════════

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// ── Apni Firebase config yahan paste karo ────────────
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "DEMO_MODE",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "demo.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "agri-monitor-demo",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "agri-monitor-demo.appspot.com",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "000000000000",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:000000000000:web:demo",
};

let app, auth, db, storage;

const DEMO_MODE = firebaseConfig.apiKey === "DEMO_MODE";

if (!DEMO_MODE) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
}

export { auth, db, storage, DEMO_MODE };
export {
  RecaptchaVerifier, signInWithPhoneNumber,
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendEmailVerification, firebaseSignOut, onAuthStateChanged,
};
