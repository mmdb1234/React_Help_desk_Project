import React, { createContext, useState, useEffect, useContext } from 'react';
import { login as loginService, logout as logoutService } from '../services/auth';
import { getUser, clearTokens } from '../services/tokenService';
import { isTokenChecked } from '../services/auth';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // بررسی وضعیت احراز هویت در شروع برنامه
    const checkAuth = () => {
      const storedUser = getUser();
      const tokenValid = isTokenChecked();
      
      if (storedUser && tokenValid) {
        setUser(storedUser);
        setIsAuthenticated(true);
      } else {
        clearTokens();
        setUser(null);
        setIsAuthenticated(false);
      }
      setLoading(false);
    };
    
    checkAuth();
    
    // بررسی دوره‌ای توکن (هر 5 دقیقه)
    const interval = setInterval(() => {
      if (isAuthenticated && !isTokenChecked()) {
        logoutService();
      }
    }, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const login = async (username, password) => {
    const result = await loginService(username, password);
    if (result.success) {
      setUser(result.user);
      setIsAuthenticated(true);
    }
    return result;
  };

  const logout = () => {
    logoutService();
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};