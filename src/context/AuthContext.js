// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCurrentUser, logoutUser } from '../services/mockDB';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u = getCurrentUser();
    setUser(u);
    setLoading(false);
  }, []);

  const login = (userData) => {
    setUser(userData);
  };

  const logout = () => {
    logoutUser();
    setUser(null);
  };

  const refreshUser = () => {
    const u = getCurrentUser();
    setUser(u);
  };

  return (
    <AuthContext.Provider value={{
      user, loading, login, logout, refreshUser,
      isAdmin: user?.role === 'admin',
      isFarmer: user?.role === 'farmer',
      isSetupDone: user?.setupComplete,
      isDashboardReady: user?.dashboardReady,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
