import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { login as apiLogin, getProfile } from '../services/api';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      if (!token) {
        setInitializing(false);
        return;
      }
      try {
        const res = await getProfile();
        if (!cancelled) setUser(res.data || res);
      } catch {
        if (!cancelled) {
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) setInitializing(false);
      }
    }
    bootstrap();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const setTokenAndUser = async (newToken) => {
    if (!newToken) {
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
      return;
    }
    localStorage.setItem('token', newToken);
    setToken(newToken);
    try {
      const res = await getProfile();
      setUser(res.data || res);
    } catch {
      // Profile fetch failure shouldn't crash auth; keep token.
    }
  };

  const login = async (email, password) => {
    const res = await apiLogin(email, password);
    const data = res.data || res;
    const newToken = data.token || data?.data?.token;
    if (newToken) {
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser({
        userId: data.userId,
        username: data.username,
        email: data.email,
        displayName: data.displayName,
        avatarUrl: data.avatarUrl,
        rating: data.rating,
        problemsSolved: data.problemsSolved,
      });
    }
    return { token: newToken, user: data };
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      initializing,
      isAuthenticated: !!token,
      login,
      logout,
      setTokenAndUser,
    }),
    [token, user, initializing],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

