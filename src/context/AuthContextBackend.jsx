import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, clearAccessToken, getAccessToken, setAccessToken } from '../services/apiClient';
import { adminApi } from '../services/adminApi';

const AuthContext = createContext(null);
const REMEMBERED_USER_KEY = 'er_remembered_user';
const AUTH_SYNC_KEY = 'er_auth_sync';

const safeGet = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
const safeSet = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
};
const safeRemove = (key) => {
  try { localStorage.removeItem(key); } catch {}
};
const safeSessionSet = (key, value) => {
  try { sessionStorage.setItem(key, value); } catch {}
};
const safeSessionRemove = (key) => {
  try { sessionStorage.removeItem(key); } catch {}
};

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();
const normalizeRole = (role) => {
  const value = String(role || '').toUpperCase();
  if (value === 'SUPER_ADMIN') return 'superadmin';
  if (value === 'MID_ADMIN') return 'midadmin';
  return 'user';
};
const normalizeUser = (user) => user ? { ...user, role: normalizeRole(user.role) } : null;
const stripPasswordHash = (user) => {
  if (!user) return user;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
};

const hashPassword = async (password) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'easyride_salt_2024');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
};

const broadcastAuthEvent = (type, user = null) => {
  safeSet(AUTH_SYNC_KEY, { type, user: stripPasswordHash(user), ts: Date.now() });
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);

  const persistBackendSession = useCallback((response, rememberMe = false) => {
    if (!response?.token || !response?.user) throw new Error('Invalid authentication response.');
    setAccessToken(response.token, rememberMe);
    const user = normalizeUser(stripPasswordHash(response.user));
    safeSessionSet('er_session', JSON.stringify(user));
    if (rememberMe) safeSet(REMEMBERED_USER_KEY, user);
    else safeRemove(REMEMBERED_USER_KEY);
    setCurrentUser(user);
    broadcastAuthEvent('login', user);
    return user;
  }, []);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) return undefined;

    let active = true;
    authApi.me()
      .then(user => {
        if (!active) return;
        const safeUser = normalizeUser(stripPasswordHash(user));
        safeSessionSet('er_session', JSON.stringify(safeUser));
        setCurrentUser(safeUser);
      })
      .catch(() => {
        if (!active) return;
        clearAccessToken();
        safeSessionRemove('er_session');
        safeRemove(REMEMBERED_USER_KEY);
        setCurrentUser(null);
      });

    return () => { active = false; };
  }, []);

  const register = useCallback(async (userData) => {
    const response = await authApi.register({
      name: String(userData.name || '').trim(),
      email: normalizeEmail(userData.email),
      phone: String(userData.phone || '').trim(),
      password: userData.password,
      state: userData.state,
      city: userData.city,
      district: userData.district,
    });
    // Registration intentionally keeps the existing UX: the user returns to Login.
    clearAccessToken();
    return normalizeUser(stripPasswordHash(response?.user));
  }, []);

  const login = useCallback(async (email, password, rememberMe = false) => {
    const response = await authApi.login({
      email: normalizeEmail(email),
      password,
    });
    return persistBackendSession(response, rememberMe);
  }, [persistBackendSession]);

  const logout = useCallback(() => {
    clearAccessToken();
    safeSessionRemove('er_session');
    safeRemove(REMEMBERED_USER_KEY);
    setCurrentUser(null);
    broadcastAuthEvent('logout');
  }, []);

  const accountExists = useCallback((email) => {
    // Kept only as a compatibility contract for the current Forgot Password UI.
    // It is not used for authentication and never grants access.
    const normalized = normalizeEmail(email);
    if (!normalized) return false;
    return false;
  }, []);

  const updateProfile = useCallback(async (updates) => {
    if (!currentUser || !getAccessToken()) throw new Error('No active session found.');

    const response = await authApi.updateProfile({
      email: normalizeEmail(updates.email || currentUser.email),
      state: updates.state,
      city: updates.city,
      district: updates.district,
      password: updates.password || null,
    });

    return persistBackendSession(
      response,
      !!getAccessToken() && !!safeGet(REMEMBERED_USER_KEY, null)
    );
  }, [currentUser, persistBackendSession]);

  const resetPassword = useCallback(async () => {
    throw new Error('Password recovery is temporarily unavailable until verified backend recovery is enabled.');
  }, []);

  const createMidAdmin = useCallback(async (data) => {
    if (!currentUser || currentUser.role !== 'superadmin' || !getAccessToken()) {
      throw new Error('Super Admin authentication is required.');
    }

    return adminApi.createMidAdmin({
      name: String(data.name || '').trim(),
      email: normalizeEmail(data.email),
      phone: String(data.phone || '').trim(),
      password: data.password,
      state: data.state || null,
      city: data.assignedCity || data.city || null,
      district: data.district || null,
    });
  }, [currentUser]);

  const isLoggedIn = !!currentUser && !!getAccessToken();
  const isSuperAdmin = currentUser?.role === 'superadmin';
  const isMidAdmin = currentUser?.role === 'midadmin';
  const isUser = currentUser?.role === 'user';

  return (
    <AuthContext.Provider value={{
      currentUser, isLoggedIn, isSuperAdmin, isMidAdmin, isUser,
      register, login, logout, updateProfile, createMidAdmin,
      hashPassword, accountExists, resetPassword,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be inside AuthProvider');
  return context;
};
