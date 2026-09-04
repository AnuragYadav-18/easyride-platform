import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, clearAccessToken, getAccessToken, setAccessToken } from '../services/apiClient';

const AuthContext = createContext(null);
const SUPER_ADMIN_STORAGE_KEY = 'er_super_admin';
const REMEMBERED_USER_KEY = 'er_remembered_user';
const AUTH_SYNC_KEY = 'er_auth_sync';
const DEFAULT_SUPER_ADMIN_PASSWORD = 'SuperAdmin@1234';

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
const safeSessionGet = (key) => {
  try { return sessionStorage.getItem(key); } catch { return null; }
};
const safeSessionSet = (key, value) => {
  try { sessionStorage.setItem(key, value); } catch {}
};
const safeSessionRemove = (key) => {
  try { sessionStorage.removeItem(key); } catch {}
};

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();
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

const sanitize = (str) => String(str || '').replace(/[<>'"]/g, '');

const SUPER_ADMIN = {
  id: 'SA001', email: 'superadmin@easyride.in', passwordHash: null,
  name: 'Super Admin', role: 'superadmin', phone: '9999999999',
  state: 'Karnataka', city: 'Bangalore', district: 'Bangalore Urban',
};
const getStoredSuperAdmin = () => ({ ...SUPER_ADMIN, ...safeGet(SUPER_ADMIN_STORAGE_KEY, {}) });
const broadcastAuthEvent = (type, user = null) => {
  safeSet(AUTH_SYNC_KEY, { type, user: stripPasswordHash(user), ts: Date.now() });
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const session = safeSessionGet('er_session');
    if (session) { try { return JSON.parse(session); } catch {} }
    return safeGet(REMEMBERED_USER_KEY, null);
  });
  const [loginAttempts, setLoginAttempts] = useState(() => safeGet('er_login_attempts', {}));
  const [lockouts, setLockouts] = useState(() => safeGet('er_lockouts', {}));

  const persistBackendSession = useCallback((response, rememberMe = false) => {
    if (!response?.token || !response?.user) throw new Error('Invalid authentication response.');
    setAccessToken(response.token, rememberMe);
    const user = stripPasswordHash(response.user);
    safeSessionSet('er_session', JSON.stringify(user));
    if (rememberMe) safeSet(REMEMBERED_USER_KEY, user);
    else safeRemove(REMEMBERED_USER_KEY);
    setCurrentUser(user);
    broadcastAuthEvent('login', user);
    return user;
  }, []);

  useEffect(() => {
    if (!getAccessToken()) return;
    let active = true;
    authApi.me()
      .then(user => {
        if (!active) return;
        const safeUser = stripPasswordHash(user);
        safeSessionSet('er_session', JSON.stringify(safeUser));
        setCurrentUser(safeUser);
      })
      .catch(() => {
        if (!active) return;
        clearAccessToken();
        safeSessionRemove('er_session');
        setCurrentUser(previous => previous?.role === 'superadmin' || previous?.role === 'midadmin' ? previous : null);
      });
    return () => { active = false; };
  }, []);

  const register = useCallback(async (userData) => {
    const response = await authApi.register({
      name: sanitize(userData.name), email: normalizeEmail(userData.email),
      phone: String(userData.phone || '').trim(), password: userData.password,
      state: userData.state, city: userData.city, district: userData.district,
    });
    // Preserve the existing Register page behavior: registration finishes on the login page.
    clearAccessToken();
    return stripPasswordHash(response?.user);
  }, []);

  const handleFailedAttempt = useCallback((email) => {
    const attempts = safeGet('er_login_attempts', {});
    attempts[email] = (attempts[email] || 0) + 1;
    safeSet('er_login_attempts', attempts);
    setLoginAttempts({ ...attempts });
    if (attempts[email] >= 5) {
      const lockouts = safeGet('er_lockouts', {});
      const next = { ...lockouts, [email]: Date.now() + 15 * 60 * 1000 };
      safeSet('er_lockouts', next);
      setLockouts(next);
      throw new Error('Too many failed attempts. Account locked for 15 minutes.');
    }
    throw new Error(`Invalid password. ${5 - attempts[email]} attempt${5 - attempts[email] !== 1 ? 's' : ''} remaining.`);
  }, []);

  const resetAttempts = useCallback((email) => {
    const attempts = safeGet('er_login_attempts', {});
    delete attempts[email];
    safeSet('er_login_attempts', attempts);
    setLoginAttempts(attempts);
    const lockouts = safeGet('er_lockouts', {});
    delete lockouts[email];
    safeSet('er_lockouts', lockouts);
    setLockouts(lockouts);
  }, []);

  const setLegacySession = useCallback((user, rememberMe) => {
    const safeUser = stripPasswordHash(user);
    safeSessionSet('er_session', JSON.stringify(safeUser));
    if (rememberMe) safeSet(REMEMBERED_USER_KEY, safeUser);
    else safeRemove(REMEMBERED_USER_KEY);
    setCurrentUser(safeUser);
    broadcastAuthEvent('login', safeUser);
    return safeUser;
  }, []);

  const login = useCallback(async (email, password, rememberMe = false) => {
    const emailLower = normalizeEmail(email);
    const localSuperAdmin = getStoredSuperAdmin();
    const localMidAdmin = safeGet('er_mid_admins', []).find(m => m.email === emailLower);

    try {
      const response = await authApi.login({ email: emailLower, password });
      return persistBackendSession(response, rememberMe);
    } catch (backendError) {
      // Transitional compatibility only: legacy admin accounts are still browser-backed until admin APIs are migrated.
      // Normal users never fall back to client-side password verification.
      if (emailLower !== localSuperAdmin.email && !localMidAdmin) throw backendError;

      const lockout = lockouts[emailLower];
      if (lockout && Date.now() < lockout) {
        const mins = Math.ceil((lockout - Date.now()) / 60000);
        throw new Error(`Too many attempts. Try again in ${mins} minute${mins > 1 ? 's' : ''}.`);
      }
      const hash = await hashPassword(password);
      const superHash = localSuperAdmin.passwordHash || await hashPassword(DEFAULT_SUPER_ADMIN_PASSWORD);
      if (emailLower === localSuperAdmin.email) {
        if (hash !== superHash) handleFailedAttempt(emailLower);
        resetAttempts(emailLower);
        return setLegacySession({ ...localSuperAdmin, passwordHash: superHash }, rememberMe);
      }
      if (localMidAdmin.blocked) throw new Error('Your account has been blocked. Contact Super Admin.');
      if (localMidAdmin.passwordHash !== hash) handleFailedAttempt(emailLower);
      resetAttempts(emailLower);
      return setLegacySession(localMidAdmin, rememberMe);
    }
  }, [handleFailedAttempt, lockouts, persistBackendSession, resetAttempts, setLegacySession]);

  const logout = useCallback(() => {
    clearAccessToken();
    safeSessionRemove('er_session');
    safeRemove(REMEMBERED_USER_KEY);
    setCurrentUser(null);
    broadcastAuthEvent('logout');
  }, []);

  const accountExists = useCallback((email) => {
    const emailLower = normalizeEmail(email);
    if (!emailLower) return false;
    if (emailLower === getStoredSuperAdmin().email) return true;
    if (safeGet('er_mid_admins', []).some(m => m.email === emailLower)) return true;
    return safeGet('er_users', []).some(u => u.email === emailLower);
  }, []);

  const persistCurrentSession = useCallback((user) => {
    const safeUser = stripPasswordHash(user);
    safeSessionSet('er_session', JSON.stringify(safeUser));
    const remembered = safeGet(REMEMBERED_USER_KEY, null);
    if (remembered?.id === safeUser.id && remembered?.role === safeUser.role) safeSet(REMEMBERED_USER_KEY, safeUser);
    setCurrentUser(safeUser);
    broadcastAuthEvent('profile', safeUser);
    return safeUser;
  }, []);

  const updateProfile = useCallback(async (updates) => {
    if (!currentUser) throw new Error('No active session found.');
    if (currentUser.role === 'user' && getAccessToken()) {
      const response = await authApi.updateProfile({
        email: normalizeEmail(updates.email || currentUser.email),
        state: updates.state, city: updates.city, district: updates.district,
        password: updates.password || null,
      });
      return persistBackendSession(response, !!safeGet(REMEMBERED_USER_KEY, null));
    }

    const nextEmail = normalizeEmail(updates.email || currentUser.email);
    const users = safeGet('er_users', []);
    const midAdmins = safeGet('er_mid_admins', []);
    const superAdmin = getStoredSuperAdmin();
    const inUse = users.some(u => u.email === nextEmail && u.id !== currentUser.id)
      || midAdmins.some(m => m.email === nextEmail && m.id !== currentUser.id)
      || (superAdmin.email === nextEmail && currentUser.role !== 'superadmin');
    if (inUse) throw new Error('Email already in use.');
    const cleaned = { ...updates, email: nextEmail };
    delete cleaned.passwordHash;
    let updated;
    if (currentUser.role === 'superadmin') {
      updated = { ...superAdmin, ...cleaned };
      if (updates.password) { updated.passwordHash = await hashPassword(updates.password); delete updated.password; }
      safeSet(SUPER_ADMIN_STORAGE_KEY, updated);
      return persistCurrentSession(updated);
    }
    if (currentUser.role === 'midadmin') {
      const idx = midAdmins.findIndex(m => m.id === currentUser.id);
      if (idx === -1) throw new Error('Account not found.');
      updated = { ...midAdmins[idx], ...cleaned };
      if (updates.password) { updated.passwordHash = await hashPassword(updates.password); delete updated.password; }
      midAdmins[idx] = updated;
      safeSet('er_mid_admins', midAdmins);
      return persistCurrentSession(updated);
    }
    throw new Error('Backend session is unavailable. Please sign in again.');
  }, [currentUser, persistBackendSession, persistCurrentSession]);

  const resetPassword = useCallback(async (email, password) => {
    // Password reset remains on the legacy path until a verified backend recovery/OTP flow exists.
    const emailLower = normalizeEmail(email);
    if (!emailLower) throw new Error('Enter your email.');
    const passwordHash = await hashPassword(password);
    const superAdmin = getStoredSuperAdmin();
    if (emailLower === superAdmin.email) {
      safeSet(SUPER_ADMIN_STORAGE_KEY, { ...superAdmin, passwordHash });
      resetAttempts(emailLower);
      return;
    }
    const midAdmins = safeGet('er_mid_admins', []);
    const midIdx = midAdmins.findIndex(m => m.email === emailLower);
    if (midIdx !== -1) {
      midAdmins[midIdx] = { ...midAdmins[midIdx], passwordHash };
      safeSet('er_mid_admins', midAdmins);
      resetAttempts(emailLower);
      return;
    }
    throw new Error('Password reset for user accounts requires backend recovery verification.');
  }, [resetAttempts]);

  const createMidAdmin = useCallback(async (data) => {
    const midAdmins = safeGet('er_mid_admins', []);
    const users = safeGet('er_users', []);
    const superAdmin = getStoredSuperAdmin();
    const email = normalizeEmail(data.email);
    const phone = String(data.phone || '').trim();
    if (midAdmins.some(m => m.email === email) || users.some(u => u.email === email) || email === superAdmin.email) throw new Error('Email already in use.');
    if (midAdmins.some(m => m.phone === phone) || users.some(u => u.phone === phone) || superAdmin.phone === phone) throw new Error('Mobile number already registered.');
    const hash = await hashPassword(data.password);
    const newAdmin = {
      id: `MA${String(midAdmins.length + 1).padStart(3, '0')}`,
      name: sanitize(data.name), email, phone, passwordHash: hash, role: 'midadmin',
      state: data.state, city: data.city, district: data.district, assignedCity: data.assignedCity,
      createdAt: new Date().toISOString(), blocked: false, createdBy: 'SA001',
    };
    safeSet('er_mid_admins', [newAdmin, ...midAdmins]);
    return newAdmin;
  }, []);

  const isLoggedIn = !!currentUser;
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
