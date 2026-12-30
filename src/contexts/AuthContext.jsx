import React, { createContext, useState, useEffect, useContext } from 'react';
import { login as loginService, logout as logoutService } from '../services/auth';
import { getUser, setUser as storeUser, clearTokens } from '../services/tokenService';
import api from '../services/api';
import { isTokenChecked } from '../services/auth';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      const storedUser = getUser();
      if (storedUser && isTokenChecked()) {
        // Refresh permissions even for sessions saved before the last deployment.
        const { data } = await api.get('/users/me/').catch(() => ({ data: storedUser }));
        if (!active) return;
        storeUser(data);
        setUser(data);
        setIsAuthenticated(true);
      } else {
        clearTokens();
      }
      setLoading(false);
    }
    restoreSession();
    return () => { active = false; };
  }, []);

  useEffect(() => {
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
