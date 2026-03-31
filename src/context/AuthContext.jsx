import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const AuthContext = createContext(null);
const SUPER_ADMIN_STORAGE_KEY = 'er_super_admin';
const REMEMBERED_USER_KEY = 'er_remembered_user';
const AUTH_SYNC_KEY = 'er_auth_sync';
const DEFAULT_SUPER_ADMIN_PASSWORD = 'SuperAdmin@1234';

// Safe storage
const safeGet = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
const safeSet = (key, val) => {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
};
const safeRemove = (key) => {
  try { localStorage.removeItem(key); } catch {}
};
const safeSessionGet = (key) => {
  try { return sessionStorage.getItem(key); }
  catch { return null; }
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

// Password hashing using Web Crypto API
const hashPassword = async (password) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'easyride_salt_2024');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

// XSS sanitize
const sanitize = (str) => String(str || '').replace(/[<>'"]/g, '');

// Super Admin credentials (hardcoded)
const SUPER_ADMIN = {
  id: 'SA001',
  email: 'superadmin@easyride.in',
  passwordHash: null, // Will be set on first load
  name: 'Super Admin',
  role: 'superadmin',
  phone: '9999999999',
  state: 'Karnataka',
  city: 'Bangalore',
  district: 'Bangalore Urban',
};

const getStoredSuperAdmin = () => ({
  ...SUPER_ADMIN,
  ...safeGet(SUPER_ADMIN_STORAGE_KEY, {}),
});

const broadcastAuthEvent = (type, user = null) => {
  safeSet(AUTH_SYNC_KEY, {
    type,
    user: stripPasswordHash(user),
    ts: Date.now(),
  });
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    // Check session
    const session = safeSessionGet('er_session');
    if (session) {
      try { return JSON.parse(session); } catch {}
    }
    // Check remember me
    const remembered = safeGet(REMEMBERED_USER_KEY, null);
    return remembered;
  });

  const [loginAttempts, setLoginAttempts] = useState(() => safeGet('er_login_attempts', {}));
  const [lockouts, setLockouts] = useState(() => safeGet('er_lockouts', {}));

  // Session timeout is now handled dynamically by SessionManager in App.jsx

  // Register user
  const register = useCallback(async (userData) => {
    const users = safeGet('er_users', []);
    const midAdmins = safeGet('er_mid_admins', []);
    const superAdmin = getStoredSuperAdmin();
    const email = normalizeEmail(userData.email);
    const phone = String(userData.phone || '').trim();

    // Check duplicate email
    const emailExists = users.some(u => u.email === email)
      || midAdmins.some(m => m.email === email)
      || email === superAdmin.email;
    if (emailExists) throw new Error('Email already registered.');

    // Check duplicate phone
    const phoneExists = users.some(u => u.phone === phone)
      || midAdmins.some(m => m.phone === phone)
      || superAdmin.phone === phone;
    if (phoneExists) throw new Error('Mobile number already registered.');

    const hash = await hashPassword(userData.password);
    const newUser = {
      id: 'U' + Date.now().toString(36).toUpperCase(),
      name: sanitize(userData.name),
      email,
      phone,
      passwordHash: hash,
      role: 'user',
      state: userData.state,
      city: userData.city,
      district: userData.district,
      createdAt: new Date().toISOString(),
      blocked: false,
    };
    safeSet('er_users', [newUser, ...users]);
    return newUser;
  }, []);

  // Login
  const login = useCallback(async (email, password, rememberMe = false) => {
    const emailLower = normalizeEmail(email);

    // Check lockout
    const lockout = lockouts[emailLower];
    if (lockout && Date.now() < lockout) {
      const mins = Math.ceil((lockout - Date.now()) / 60000);
      throw new Error(`Too many attempts. Try again in ${mins} minute${mins > 1 ? 's' : ''}.`);
    }

    const hash = await hashPassword(password);

    // Check Super Admin
    const superAdmin = getStoredSuperAdmin();
    const saHash = superAdmin.passwordHash || await hashPassword(DEFAULT_SUPER_ADMIN_PASSWORD);
    if (emailLower === superAdmin.email) {
      if (hash !== saHash) {
        handleFailedAttempt(emailLower);
      }
      resetAttempts(emailLower);
      return setSession({ ...superAdmin, passwordHash: saHash }, rememberMe);
    }

    // Check Mid Admins
    const midAdmins = safeGet('er_mid_admins', []);
    const midAdmin = midAdmins.find(m => m.email === emailLower);
    if (midAdmin) {
      if (midAdmin.blocked) throw new Error('Your account has been blocked. Contact Super Admin.');
      if (midAdmin.passwordHash !== hash) {
        handleFailedAttempt(emailLower);
      }
      resetAttempts(emailLower);
      return setSession(midAdmin, rememberMe);
    }

    // Check Normal Users
    const users = safeGet('er_users', []);
    const userIndex = users.findIndex(u => u.email === emailLower);
    if (userIndex === -1) throw new Error('User not found');
    const user = users[userIndex];
    if (user.blocked) throw new Error('Your account has been blocked. Contact support.');
    if (user.passwordHash !== hash) {
      handleFailedAttempt(emailLower);
    }
    // Update last login
    user.lastLogin = new Date().toISOString();
    users[userIndex] = user;
    safeSet('er_users', users);

    resetAttempts(emailLower);
    return setSession(user, rememberMe);
  }, [lockouts]);

  const handleFailedAttempt = (email) => {
    const attempts = safeGet('er_login_attempts', {});
    attempts[email] = (attempts[email] || 0) + 1;
    safeSet('er_login_attempts', attempts);
    setLoginAttempts({ ...attempts });
    if (attempts[email] >= 5) {
      const currentLockouts = safeGet('er_lockouts', {});
      const newLockouts = { ...currentLockouts, [email]: Date.now() + 15 * 60 * 1000 };
      safeSet('er_lockouts', newLockouts);
      setLockouts(newLockouts);
      throw new Error('Too many failed attempts. Account locked for 15 minutes.');
    }
    throw new Error(`Invalid password. ${5 - attempts[email]} attempt${5 - attempts[email] !== 1 ? 's' : ''} remaining.`);
  };

  const resetAttempts = (email) => {
    const attempts = safeGet('er_login_attempts', {});
    delete attempts[email];
    safeSet('er_login_attempts', attempts);
    setLoginAttempts(attempts);

    const currentLockouts = safeGet('er_lockouts', {});
    delete currentLockouts[email];
    safeSet('er_lockouts', currentLockouts);
    setLockouts(currentLockouts);
  };

  const setSession = (user, rememberMe) => {
    const safeUser = stripPasswordHash(user);
    safeSessionSet('er_session', JSON.stringify(safeUser));
    if (rememberMe) safeSet(REMEMBERED_USER_KEY, safeUser);
    else safeRemove(REMEMBERED_USER_KEY);
    setCurrentUser(safeUser);
    broadcastAuthEvent('login', safeUser);
    return safeUser;
  };

  const logout = useCallback(() => {
    safeSessionRemove('er_session');
    safeRemove(REMEMBERED_USER_KEY);
    setCurrentUser(null);
    broadcastAuthEvent('logout');
  }, []);

  const accountExists = useCallback((email) => {
    const emailLower = normalizeEmail(email);
    if (!emailLower) return false;
    const superAdmin = getStoredSuperAdmin();
    if (emailLower === superAdmin.email) return true;

    const midAdmins = safeGet('er_mid_admins', []);
    if (midAdmins.some(m => m.email === emailLower)) return true;

    const users = safeGet('er_users', []);
    return users.some(u => u.email === emailLower);
  }, []);

  const persistCurrentSession = useCallback((user) => {
    const safeUser = stripPasswordHash(user);
    safeSessionSet('er_session', JSON.stringify(safeUser));

    const remembered = safeGet(REMEMBERED_USER_KEY, null);
    if (remembered?.id === safeUser.id && remembered?.role === safeUser.role) {
      safeSet(REMEMBERED_USER_KEY, safeUser);
    }

    setCurrentUser(safeUser);
    broadcastAuthEvent('profile', safeUser);
    return safeUser;
  }, []);

  const syncCurrentUser = useCallback(() => {
    setCurrentUser((previousUser) => {
      const activeUser = previousUser || currentUser;

      if (!activeUser) {
        const session = safeSessionGet('er_session');
        if (session) {
          try { return JSON.parse(session); } catch {}
        }
        return safeGet(REMEMBERED_USER_KEY, null);
      }

      if (activeUser.role === 'superadmin') {
        const refreshed = stripPasswordHash(getStoredSuperAdmin());
        safeSessionSet('er_session', JSON.stringify(refreshed));

        const remembered = safeGet(REMEMBERED_USER_KEY, null);
        if (remembered?.id === refreshed.id && remembered?.role === refreshed.role) {
          safeSet(REMEMBERED_USER_KEY, refreshed);
        }

        return refreshed;
      }

      const collectionKey = activeUser.role === 'midadmin' ? 'er_mid_admins' : 'er_users';
      const collection = safeGet(collectionKey, []);
      const refreshedUser = collection.find((item) => item.id === activeUser.id);

      if (!refreshedUser || refreshedUser.blocked) {
        safeSessionRemove('er_session');

        const remembered = safeGet(REMEMBERED_USER_KEY, null);
        if (remembered?.id === activeUser.id && remembered?.role === activeUser.role) {
          safeRemove(REMEMBERED_USER_KEY);
        }

        return null;
      }

      const safeUser = stripPasswordHash(refreshedUser);
      safeSessionSet('er_session', JSON.stringify(safeUser));

      const remembered = safeGet(REMEMBERED_USER_KEY, null);
      if (remembered?.id === safeUser.id && remembered?.role === safeUser.role) {
        safeSet(REMEMBERED_USER_KEY, safeUser);
      }

      return safeUser;
    });
  }, [currentUser]);

  useEffect(() => {
    const watchedKeys = new Set([
      AUTH_SYNC_KEY,
      REMEMBERED_USER_KEY,
      SUPER_ADMIN_STORAGE_KEY,
      'er_users',
      'er_mid_admins',
    ]);

    const handleStorage = (event) => {
      if (event.key === AUTH_SYNC_KEY) {
        const payload = safeGet(AUTH_SYNC_KEY, null);
        if (payload?.type === 'logout') {
          safeSessionRemove('er_session');
          setCurrentUser(null);
          return;
        }
      }

      if (!event.key || watchedKeys.has(event.key)) {
        syncCurrentUser();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncCurrentUser();
      }
    };

    window.addEventListener('storage', handleStorage);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('storage', handleStorage);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [syncCurrentUser]);

  // Update profile
  const updateProfile = useCallback(async (updates) => {
    if (!currentUser) throw new Error('No active session found.');

    const nextEmail = normalizeEmail(updates.email || currentUser.email);
    const users = safeGet('er_users', []);
    const midAdmins = safeGet('er_mid_admins', []);
    const superAdmin = getStoredSuperAdmin();

    const emailInUseBySomeoneElse =
      users.some(u => u.email === nextEmail && u.id !== currentUser.id) ||
      midAdmins.some(m => m.email === nextEmail && m.id !== currentUser.id) ||
      (superAdmin.email === nextEmail && currentUser.role !== 'superadmin');

    if (emailInUseBySomeoneElse) {
      throw new Error('Email already in use.');
    }

    const cleanedUpdates = { ...updates, email: nextEmail };
    delete cleanedUpdates.passwordHash;

    let updated;

    if (currentUser.role === 'superadmin') {
      updated = { ...superAdmin, ...cleanedUpdates };
      if (updates.password) {
        updated.passwordHash = await hashPassword(updates.password);
        delete updated.password;
      }
      safeSet(SUPER_ADMIN_STORAGE_KEY, updated);
      return persistCurrentSession(updated);
    }

    if (currentUser.role === 'midadmin') {
      const idx = midAdmins.findIndex(m => m.id === currentUser.id);
      if (idx === -1) throw new Error('Account not found.');

      updated = { ...midAdmins[idx], ...cleanedUpdates };
      if (updates.password) {
        updated.passwordHash = await hashPassword(updates.password);
        delete updated.password;
      }
      midAdmins[idx] = updated;
      safeSet('er_mid_admins', midAdmins);
      return persistCurrentSession(updated);
    }

    const idx = users.findIndex(u => u.id === currentUser.id);
    if (idx === -1) throw new Error('Account not found.');

    updated = { ...users[idx], ...cleanedUpdates };
    if (updates.password) {
      updated.passwordHash = await hashPassword(updates.password);
      delete updated.password;
    }
    users[idx] = updated;
    safeSet('er_users', users);
    return persistCurrentSession(updated);
  }, [currentUser, persistCurrentSession]);

  const resetPassword = useCallback(async (email, password) => {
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

    const users = safeGet('er_users', []);
    const userIdx = users.findIndex(u => u.email === emailLower);
    if (userIdx === -1) {
      throw new Error('No account found.');
    }

    users[userIdx] = { ...users[userIdx], passwordHash };
    safeSet('er_users', users);
    resetAttempts(emailLower);
  }, []);

  // Create Mid Admin (Super Admin only)
  const createMidAdmin = useCallback(async (data) => {
    const midAdmins = safeGet('er_mid_admins', []);
    const users = safeGet('er_users', []);
    const superAdmin = getStoredSuperAdmin();
    const email = normalizeEmail(data.email);
    const phone = String(data.phone || '').trim();

    const emailExists = midAdmins.some(m => m.email === email)
      || users.some(u => u.email === email)
      || email === superAdmin.email;
    if (emailExists) throw new Error('Email already in use.');

    const phoneExists = midAdmins.some(m => m.phone === phone)
      || users.some(u => u.phone === phone)
      || superAdmin.phone === phone;
    if (phoneExists) throw new Error('Mobile number already registered.');

    const hash = await hashPassword(data.password);
    const count = midAdmins.length + 1;
    const newAdmin = {
      id: `MA${String(count).padStart(3, '0')}`,
      name: sanitize(data.name),
      email,
      phone,
      passwordHash: hash,
      role: 'midadmin',
      state: data.state,
      city: data.city,
      district: data.district,
      assignedCity: data.assignedCity,
      createdAt: new Date().toISOString(),
      blocked: false,
      createdBy: 'SA001',
    };
    safeSet('er_mid_admins', [newAdmin, ...midAdmins]);
    return newAdmin;
  }, []);

  const isLoggedIn   = !!currentUser;
  const isSuperAdmin = currentUser?.role === 'superadmin';
  const isMidAdmin   = currentUser?.role === 'midadmin';
  const isUser       = currentUser?.role === 'user';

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
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
