import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

// Safe storage
const safeGet = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
const safeSet = (key, val) => {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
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

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    // Check session
    const session = sessionStorage.getItem('er_session');
    if (session) {
      try { return JSON.parse(session); } catch {}
    }
    // Check remember me
    const remembered = safeGet('er_remembered_user', null);
    return remembered;
  });

  const [loginAttempts, setLoginAttempts] = useState(() => safeGet('er_login_attempts', {}));
  const [lockouts, setLockouts] = useState(() => safeGet('er_lockouts', {}));

  // Session timeout is now handled dynamically by SessionManager in App.jsx

  // Register user
  const register = useCallback(async (userData) => {
    const users = safeGet('er_users', []);
    const midAdmins = safeGet('er_mid_admins', []);

    // Check duplicate email
    const emailExists = users.some(u => u.email === userData.email.toLowerCase())
      || midAdmins.some(m => m.email === userData.email.toLowerCase())
      || userData.email.toLowerCase() === SUPER_ADMIN.email;
    if (emailExists) throw new Error('Email already registered.');

    // Check duplicate phone
    const phoneExists = users.some(u => u.phone === userData.phone)
      || midAdmins.some(m => m.phone === userData.phone);
    if (phoneExists) throw new Error('Mobile number already registered.');

    const hash = await hashPassword(userData.password);
    const newUser = {
      id: 'U' + Date.now().toString(36).toUpperCase(),
      name: sanitize(userData.name),
      email: userData.email.toLowerCase().trim(),
      phone: userData.phone.trim(),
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
    const emailLower = email.toLowerCase().trim();

    // Check lockout
    const lockout = lockouts[emailLower];
    if (lockout && Date.now() < lockout) {
      const mins = Math.ceil((lockout - Date.now()) / 60000);
      throw new Error(`Too many attempts. Try again in ${mins} minute${mins > 1 ? 's' : ''}.`);
    }

    const hash = await hashPassword(password);

    // Check Super Admin
    const saHash = await hashPassword('SuperAdmin@1234');
    if (emailLower === SUPER_ADMIN.email) {
      if (hash !== saHash) {
        handleFailedAttempt(emailLower);
        throw new Error('Invalid password');
      }
      const user = { ...SUPER_ADMIN };
      setSession(user, rememberMe);
      return user;
    }

    // Check Mid Admins
    const midAdmins = safeGet('er_mid_admins', []);
    const midAdmin = midAdmins.find(m => m.email === emailLower);
    if (midAdmin) {
      if (midAdmin.blocked) throw new Error('Your account has been blocked. Contact Super Admin.');
      if (midAdmin.passwordHash !== hash) {
        handleFailedAttempt(emailLower);
        throw new Error('Invalid password');
      }
      setSession(midAdmin, rememberMe);
      resetAttempts(emailLower);
      return midAdmin;
    }

    // Check Normal Users
    const users = safeGet('er_users', []);
    const userIndex = users.findIndex(u => u.email === emailLower);
    if (userIndex === -1) throw new Error('User not found');
    const user = users[userIndex];
    if (user.blocked) throw new Error('Your account has been blocked. Contact support.');
    if (user.passwordHash !== hash) {
      handleFailedAttempt(emailLower);
      throw new Error('Invalid password');
    }
    // Update last login
    user.lastLogin = new Date().toISOString();
    users[userIndex] = user;
    safeSet('er_users', users);

    setSession(user, rememberMe);
    resetAttempts(emailLower);
    return user;
  }, [lockouts]);

  const handleFailedAttempt = (email) => {
    const attempts = safeGet('er_login_attempts', {});
    attempts[email] = (attempts[email] || 0) + 1;
    safeSet('er_login_attempts', attempts);
    setLoginAttempts({ ...attempts });
    if (attempts[email] >= 5) {
      const newLockouts = { ...lockouts, [email]: Date.now() + 15 * 60 * 1000 };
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
  };

  const setSession = (user, rememberMe) => {
    const safeUser = { ...user, passwordHash: undefined };
    sessionStorage.setItem('er_session', JSON.stringify(safeUser));
    if (rememberMe) safeSet('er_remembered_user', safeUser);
    setCurrentUser(safeUser);
  };

  const logout = useCallback(() => {
    sessionStorage.removeItem('er_session');
    localStorage.removeItem('er_remembered_user');
    setCurrentUser(null);
  }, []);

  // Update profile
  const updateProfile = useCallback(async (updates) => {
    const users = safeGet('er_users', []);
    const idx = users.findIndex(u => u.id === currentUser.id);
    if (idx === -1) return;

    const updated = { ...users[idx], ...updates };
    if (updates.password) {
      updated.passwordHash = await hashPassword(updates.password);
      delete updated.password;
    }
    users[idx] = updated;
    safeSet('er_users', users);

    const safeUpdated = { ...updated, passwordHash: undefined };
    sessionStorage.setItem('er_session', JSON.stringify(safeUpdated));
    setCurrentUser(safeUpdated);
    return safeUpdated;
  }, [currentUser]);

  // Create Mid Admin (Super Admin only)
  const createMidAdmin = useCallback(async (data) => {
    const midAdmins = safeGet('er_mid_admins', []);
    const users = safeGet('er_users', []);

    const emailExists = midAdmins.some(m => m.email === data.email.toLowerCase())
      || users.some(u => u.email === data.email.toLowerCase())
      || data.email.toLowerCase() === SUPER_ADMIN.email;
    if (emailExists) throw new Error('Email already in use.');

    const hash = await hashPassword(data.password);
    const count = midAdmins.length + 1;
    const newAdmin = {
      id: `MA${String(count).padStart(3, '0')}`,
      name: sanitize(data.name),
      email: data.email.toLowerCase().trim(),
      phone: data.phone,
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
      hashPassword,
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
