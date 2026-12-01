import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { setUnauthorizedHandler, tokenStore } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  const logout = useCallback(async ({ silent = false } = {}) => {
    if (!silent && tokenStore.get()) api.post('/auth/logout').catch(() => {});
    tokenStore.clear();
    setAdmin(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => logout({ silent: true }));
    if (!tokenStore.get()) { setChecking(false); return; }
    api.get('/auth/me')
      .then((r) => setAdmin(r.data.admin))
      .catch(() => tokenStore.clear())
      .finally(() => setChecking(false));
  }, [logout]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    tokenStore.set(data.token);
    setAdmin(data.admin);
    return data.admin;
  };

  const replaceToken = (t) => tokenStore.set(t);

  return <AuthContext.Provider value={{ admin, checking, login, logout, replaceToken }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
