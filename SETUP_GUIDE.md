# 🌾 AgriMonitor Pro v3.0 — Setup Guide

## Demo Login (Turant Shuru Karein)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@agrimonitor.com | Admin@123 |
| Farmer (Dashboard Ready) | ram@example.com | Farm@123 |
| Farmer (Dashboard Pending) | suresh@example.com | Farm@123 |

---

## Local Development (Computer pe chalana)

```bash
# 1. ZIP extract karein
# 2. Folder open karein terminal mein

npm install      # Dependencies install karein
npm start        # App chalu karein - http://localhost:3000
```

---

## Free APIs Setup

### 1. OpenWeatherMap (Mausam - FREE)
1. openweathermap.org pe jaayein
2. Free account banayein
3. API Keys section mein apni key copy karein
4. `.env` file mein daalen:
   ```
   REACT_APP_WEATHER_API_KEY=apni_key_yahan
   ```
5. **Free Plan:** 1,000 API calls/day, 7-day forecast ✅

### 2. data.gov.in (Mandi Prices - FREE)
1. data.gov.in pe jaayein
2. Register karein (free)
3. My Account → API Console → Key copy karein
4. `.env` file mein daalen:
   ```
   REACT_APP_AGMARKNET_KEY=apni_key_yahan
   ```
5. **Free Plan:** Unlimited calls ✅

### 3. Firebase Authentication (OTP - FREE)
1. console.firebase.google.com pe jaayein
2. New project banayein: "agri-monitor-pro"
3. Authentication → Get Started
4. Enable karein:
   - ✅ Email/Password
   - ✅ Phone (SMS OTP)
5. Project Settings → Your Apps → Web App add karein
6. Config copy karein `.env` mein:
   ```
   REACT_APP_FIREBASE_API_KEY=...
   REACT_APP_FIREBASE_AUTH_DOMAIN=...
   REACT_APP_FIREBASE_PROJECT_ID=...
   ```
7. **Free Plan:** 10,000 SMS/month ✅

---

## AWS Amplify Deployment (FREE hosting)

```bash
# 1. GitHub pe repository banayein
git init
git add .
git commit -m "AgriMonitor Pro v3"
git remote add origin https://github.com/aapka-username/agri-monitor.git
git push -u origin main

# 2. AWS Console pe jaayein
#    amplify.aws.amazon.com → New App → Host web app
#    GitHub se connect karein
#    Build settings: amplify.yml auto-detect hoga
#    Deploy!
```

**AWS Free Tier:** 1000 build minutes/month, 15 GB storage, 15 GB bandwidth ✅

---

## WhatsApp Notifications (FREE - Meta Business)

Jab WhatsApp Notifications add karni ho:
1. business.whatsapp.com pe jaayein
2. Meta Business Account banayein (free)
3. WhatsApp Business API access milega
4. 1,000 user-initiated conversations/month free ✅

---

## App Features

### Farmer Dashboard
- ✅ Register with Email/Mobile + OTP
- ✅ Language + Location Setup
- ✅ Dashboard Pending Screen
- ✅ Live Weather + 7-day Forecast
- ✅ Crop Health Monitoring
- ✅ Mandi Prices (with MSP comparison)
- ✅ Soil Report (Grade A/B/C)
- ✅ Alerts & Notifications
- ✅ Farm Photo Gallery
- ✅ Growth History Charts
- ✅ Simple View Toggle

### Admin Panel
- ✅ Overview Dashboard with Stats
- ✅ Pending Registrations Management
- ✅ All Farmers List (Filter/Block/Delete)
- ✅ Dashboard Update Panel (Crops + Soil)
- ✅ Send Alerts (Single/All Farmers)
- ✅ Live Weather Monitoring

### Languages Supported
- 🇮🇳 Hindi (हिंदी)
- 🇬🇧 English
- 🇮🇳 Marathi (मराठी)
- 🇮🇳 Punjabi (ਪੰਜਾਬੀ)
- 🇮🇳 Gujarati (ગુજરાતી)
- 🇮🇳 Telugu (తెలుగు)
- 🇮🇳 Tamil (தமிழ்)
- 🇮🇳 Bengali (বাংলা)

---

## Support
Email: support@agrimonitor.com
