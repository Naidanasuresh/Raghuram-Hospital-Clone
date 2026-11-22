/**
 * @file authService.js
 * Demo client-side staff authentication (Admin and Receptionist roles).
 *
 * ⚠️ SECURITY DISCLAIMER:
 * This is demonstration-only authentication. Any check that runs in the browser can be
 * bypassed, so it must never be presented as production-secure.
 * - No plain-text passwords exist in the source code: only SHA-256 hashes (overridable via
 *   VITE_DEMO_ADMIN_HASH / VITE_DEMO_RECEPTION_HASH). Hashes in a bundle are still visible.
 * - Passwords are NEVER stored in localStorage or sessionStorage; sessions hold only the
 *   username, role and display name.
 * - Production must authenticate on a server and enforce roles server-side.
 */

import { logAuditAction, getStaff } from './mock/mockDataService';
import { sha256Hex, hashesMatch } from './portal/passwordHash';

const AUTH_SESSION_KEY = 'srh_demo_auth_session_v1';

// Staff accounts: username -> role + password hash (demo).
const STAFF_ACCOUNTS = [
  {
    username: (import.meta.env.VITE_DEMO_ADMIN_USER || 'admin').toLowerCase(),
    role: 'admin',
    passwordHash: import.meta.env.VITE_DEMO_ADMIN_HASH || 'e86f78a8a3caf0b60d8e74e5942aa6d86dc150cd3c03338aef25b7d2d7e3acc7',
    defaultName: 'Hospital Administration',
  },
  {
    username: (import.meta.env.VITE_DEMO_RECEPTION_USER || 'receptionist').toLowerCase(),
    role: 'receptionist',
    passwordHash: import.meta.env.VITE_DEMO_RECEPTION_HASH || '238f1cf33d39690fba3c171984fc1120a1181d236723d337e6a2fdc8d92ae88a',
    defaultName: 'OPD Reception Desk',
  },
];

// Kept for backwards compatibility with existing imports; contains no secrets.
export const DEMO_CREDENTIALS = {
  admin: { username: STAFF_ACCOUNTS[0].username },
  receptionist: { username: STAFF_ACCOUNTS[1].username },
};

const ROLES = new Set(['admin', 'receptionist']);

/**
 * Current staff session (public profile & role only — never a password).
 */
export const getCurrentUser = () => {
  try {
    if (typeof window === 'undefined') return null;
    const sessionStr = window.sessionStorage.getItem(AUTH_SESSION_KEY) || window.localStorage.getItem(AUTH_SESSION_KEY);
    if (!sessionStr) return null;
    const session = JSON.parse(sessionStr);
    const account = STAFF_ACCOUNTS.find((a) => a.username === session?.username);
    if (account && session.role === account.role && ROLES.has(session.role)) return session;
    return null;
  } catch {
    return null;
  }
};

/**
 * Demo staff login.
 * @param {string} username
 * @param {string} password
 * @param {boolean} rememberMe keep the session after the browser closes
 */
export const login = async (username, password, rememberMe = false) => {
  const cleanUser = (username || '').trim().toLowerCase();
  const account = STAFF_ACCOUNTS.find((a) => a.username === cleanUser);
  let hash = '';
  try {
    hash = await sha256Hex(password || '');
  } catch (err) {
    return { success: false, error: err.message };
  }
  if (!account || !hashesMatch(hash, account.passwordHash)) {
    return { success: false, error: 'Invalid username or password.' };
  }

  const staffRecord = (await getStaff()).find((s) => s.username?.toLowerCase() === cleanUser);
  if (staffRecord && staffRecord.isActive === false) {
    return { success: false, error: 'This staff account has been deactivated by the administrator.' };
  }

  const userSession = {
    username: cleanUser,
    role: account.role,
    name: staffRecord?.name || account.defaultName,
    staffId: staffRecord?.id || null,
    loggedInAt: new Date().toISOString()
  };

  try {
    const target = rememberMe ? window.localStorage : window.sessionStorage;
    target.setItem(AUTH_SESSION_KEY, JSON.stringify(userSession));
  } catch {
    return { success: false, error: 'Could not start a session: browser storage is unavailable.' };
  }

  await logAuditAction(cleanUser, 'STAFF_LOGIN', 'auth', cleanUser, `${userSession.name} signed in with the ${account.role} role (demo authentication).`);

  window.dispatchEvent(new CustomEvent('srh_auth_change', { detail: userSession }));
  return { success: true, user: userSession };
};

/**
 * Log out the current staff member and clear the stored session.
 */
export const logout = async () => {
  const currentUser = getCurrentUser();
  const actor = currentUser?.username || 'unknown';
  try {
    window.localStorage.removeItem(AUTH_SESSION_KEY);
    window.sessionStorage.removeItem(AUTH_SESSION_KEY);
  } catch {
    // Ignore cleanup error
  }
  try {
    await logAuditAction(actor, 'STAFF_LOGOUT', 'auth', actor, 'Staff member signed out.');
  } catch (err) {
    console.error('Could not record logout in the audit log', err);
  }
  window.dispatchEvent(new CustomEvent('srh_auth_change', { detail: null }));
  return true;
};

/**
 * Role permission check (client-side convenience only; not a security boundary):
 * - Admin: /admin and /reception.
 * - Receptionist: /reception only.
 */
export const canAccessRoute = (user, route) => {
  if (!user || !user.role) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'receptionist') return route === 'reception' || route === '/reception';
  return false;
};
