// src/App.js
import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './components/auth/AuthPage';
import SetupPage from './components/auth/SetupPage';
import PendingPage from './components/farmer/PendingPage';
import FarmerApp from './components/farmer/FarmerApp';
import AdminApp from './components/admin/AdminApp';
import './index.css';

const Router = () => {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg,#f0fdf4,#dcfce7)', fontFamily:'Poppins,sans-serif' }}>
      <div style={{ fontSize:60, marginBottom:16, animation:'spin 2s linear infinite' }}>🌾</div>
      <div style={{ fontSize:20, fontWeight:700, color:'#16a34a' }}>AgriMonitor Pro</div>
      <div style={{ fontSize:13, color:'#7a9486', marginTop:6 }}>Loading...</div>
      <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  // Not logged in
  if (!user) return <AuthPage />;

  // Admin
  if (user.role === 'admin') return <AdminApp />;

  // Farmer - setup not done
  if (!user.setupComplete) return <SetupPage />;

  // Farmer - dashboard not ready yet
  if (!user.dashboardReady) return <PendingPage />;

  // Farmer - full dashboard
  return <FarmerApp />;
};

const App = () => (
  <AuthProvider>
    <Router />
  </AuthProvider>
);

export default App;
