/**
 * @file authService.js
 * Demo client-side authentication service for Sri Raghurama Hospital.
 * 
 * ⚠️ SECURITY DISCLAIMER:
 * This authentication is strictly for local prototype demonstration.
 * Credentials come from VITE_ environment variables which are bundled into
 * client-side code and are visible in browser developer tools.
 * NEVER present this authentication as production-secure.
 * Passwords are NEVER stored in localStorage or sessionStorage.
 */

import { logAuditAction } from './mock/mockDataService';

const AUTH_SESSION_KEY = 'srh_demo_auth_session_v1';

// Read demo credentials from environment variables
const parseEnvCredential = (envValue, defaultUser, defaultPass) => {
  if (!envValue || !envValue.includes(':')) {
    return { username: defaultUser, password: defaultPass };
  }
  const [username, ...rest] = envValue.split(':');
  return { username: username.trim(), password: rest.join(':').trim() };
};

export const DEMO_CREDENTIALS = {
  admin: parseEnvCredential(import.meta.env.VITE_DEMO_ADMIN, 'admin', 'Admin@123'),
  receptionist: parseEnvCredential(import.meta.env.VITE_DEMO_RECEPTION, 'receptionist', 'Reception@123')
};

/**
 * Get current authenticated user session from browser storage.
 * Note: Contains only public profile & role. NEVER contains passwords.
 */
export const getCurrentUser = () => {
  try {
    if (typeof window === 'undefined') return null;
    const sessionStr = window.sessionStorage.getItem(AUTH_SESSION_KEY) || window.localStorage.getItem(AUTH_SESSION_KEY);
    if (!sessionStr) return null;
    const session = JSON.parse(sessionStr);
    if (session && session.username && session.role) {
      return session;
    }
    return null;
  } catch {
    return null;
  }
};

/**
 * Perform demo login against VITE_ environment credentials.
 * @param {string} username 
 * @param {string} password 
 * @param {boolean} rememberMe 
 */
export const login = async (username, password, rememberMe = true) => {
  const cleanUser = (username || '').trim().toLowerCase();
  const cleanPass = (password || '').trim();

  let matchedRole = null;
  let displayName = '';

  if (cleanUser === DEMO_CREDENTIALS.admin.username.toLowerCase() && cleanPass === DEMO_CREDENTIALS.admin.password) {
    matchedRole = 'admin';
    displayName = 'Hospital Administration';
  } else if (cleanUser === DEMO_CREDENTIALS.receptionist.username.toLowerCase() && cleanPass === DEMO_CREDENTIALS.receptionist.password) {
    matchedRole = 'receptionist';
    displayName = 'OPD Reception Desk';
  }

  if (!matchedRole) {
    return {
      success: false,
      error: 'Invalid username or password. Please check your demo credentials.'
    };
  }

  // Construct safe session object WITHOUT password
  const userSession = {
    username: cleanUser,
    role: matchedRole,
    name: displayName,
    loggedInAt: new Date().toISOString()
  };

  try {
    if (rememberMe) {
      window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(userSession));
    } else {
      window.sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(userSession));
    }
  } catch {
    // Fallback if storage access is restricted
  }

  // Log audit action
  await logAuditAction(
    cleanUser,
    'STAFF_LOGIN',
    'auth',
    cleanUser,
    `User logged in with ${matchedRole} role (Demo Mode).`
  );

  // Dispatch custom event to sync state across components
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('srh_auth_change', { detail: userSession }));
  }

  return {
    success: true,
    user: userSession
  };
};

/**
 * Log out current staff member and clear stored session.
 */
export const logout = async () => {
  const currentUser = getCurrentUser();
  const actor = currentUser?.username || 'unknown';

  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(AUTH_SESSION_KEY);
      window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    }
  } catch {
    // Ignore cleanup error
  }

  await logAuditAction(
    actor,
    'STAFF_LOGOUT',
    'auth',
    actor,
    `User logged out from session.`
  );

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('srh_auth_change', { detail: null }));
  }

  return true;
};

/**
 * Role permission check:
 * - Admin can access both 'admin' and 'reception' areas.
 * - Receptionist can access ONLY 'reception' areas.
 */
export const canAccessRoute = (user, route) => {
  if (!user || !user.role) return false;
  if (user.role === 'admin') return true; // Admin has full access to /admin and /reception
  if (user.role === 'receptionist') {
    return route === 'reception' || route === '/reception';
  }
  return false;
};
