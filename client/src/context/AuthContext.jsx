import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest, getToken, setToken } from '../utils/api';

const AuthContext = createContext(null);

function normalizeLightTheme(val) {
  return val === 'pure' ? 'pure' : 'light';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setThemeState] = useState(() => normalizeLightTheme(localStorage.getItem('pulsefit_theme')));

  function setTheme(next) {
    setThemeState(normalizeLightTheme(next));
  }

  // Always enforce clean light theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('pulsefit_theme', theme);
  }, [theme]);

  const loadUser = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/auth/me');
      setUser(data.user);
      setTheme(data.user?.preferences?.theme);
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  async function login(identifier, password) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { identifier, password },
    });
    setToken(data.token);
    setUser(data.user);
    setTheme(data.user?.preferences?.theme);
    return data.user;
  }

  async function register(formData) {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: formData,
    });
    setToken(data.token);
    setUser(data.user);
    setTheme(data.user?.preferences?.theme);
    return data.user;
  }

  function logout() {
    setToken(null);
    setUser(null);
  }

  const units = user?.preferences?.units || 'metric';

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, login, register, logout, refreshUser: loadUser, theme, setTheme, units }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
