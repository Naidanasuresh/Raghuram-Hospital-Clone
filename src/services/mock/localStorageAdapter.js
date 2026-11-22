/**
 * @file localStorageAdapter.js
 * Safe wrapper around browser localStorage with in-memory fallback.
 * Allows mock changes (e.g. status updates, token assignments, doctor edits)
 * to persist across browser reloads without requiring an active database server.
 */

import {
  INITIAL_HOSPITAL_INFO,
  INITIAL_DOCTORS,
  INITIAL_SERVICES,
  INITIAL_FACILITIES,
  INITIAL_STAFF,
  INITIAL_AUDIT_LOG,
  INITIAL_SETTINGS
} from './initialSeed';

const STORAGE_KEYS = {
  HOSPITAL_INFO: 'srh_hospital_info_v1',
  DOCTORS: 'srh_doctors_v1',
  SERVICES: 'srh_services_v1',
  FACILITIES: 'srh_facilities_v1',
  STAFF: 'srh_staff_v1',
  APPOINTMENTS: 'srh_appointments_v1',
  AUDIT: 'srh_audit_v1',
  SETTINGS: 'srh_settings_v1',
  DOCTOR_AVAILABILITY: 'srh_doctor_availability_v1',
  FOLLOW_UPS: 'srh_follow_ups_v1',
  REMINDER_HISTORY: 'srh_reminder_history_v1',
  COUPONS: 'srh_portal_v1_coupons',
  PATIENTS: 'srh_portal_v1_patients'
};

// In-memory fallback if localStorage is disabled or throws
const memoryStorage = {};

const isStorageAvailable = () => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const testKey = '__srh_test__';
    window.localStorage.setItem(testKey, testKey);
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
};

const hasLocalStorage = isStorageAvailable();

export const getItem = (key, fallbackValue) => {
  if (hasLocalStorage) {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored !== null) {
        return JSON.parse(stored);
      }
    } catch {
      // In case of corrupt JSON, use fallback
    }
  } else if (memoryStorage[key] !== undefined) {
    return memoryStorage[key];
  }
  return fallbackValue;
};

export const setItem = (key, value) => {
  if (hasLocalStorage) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      // Never let callers report success for a save that did not happen.
      console.error(`Failed to save ${key}`, err);
      throw new Error('Could not save changes: browser storage is full or unavailable.');
    }
  }
  memoryStorage[key] = value;
  
  // Dispatch a custom event so other components in the same tab can reactively update
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('srh_storage_update', { detail: { key } }));
  }
};

/**
 * Initialize all storage collections on first launch if empty.
 */
export const initializeStorageIfEmpty = () => {
  if (!getItem(STORAGE_KEYS.HOSPITAL_INFO, null)) {
    setItem(STORAGE_KEYS.HOSPITAL_INFO, INITIAL_HOSPITAL_INFO);
  }
  if (!getItem(STORAGE_KEYS.DOCTORS, null)) {
    setItem(STORAGE_KEYS.DOCTORS, INITIAL_DOCTORS);
  }
  if (!getItem(STORAGE_KEYS.SERVICES, null)) {
    setItem(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
  }
  if (!getItem(STORAGE_KEYS.FACILITIES, null)) {
    setItem(STORAGE_KEYS.FACILITIES, INITIAL_FACILITIES);
  }
  if (!getItem(STORAGE_KEYS.STAFF, null)) {
    setItem(STORAGE_KEYS.STAFF, INITIAL_STAFF);
  }
  // Appointments now live in the unified store (services/portal/appointments.js).
  // The legacy key is no longer seeded with sample records; existing data is migrated, never deleted.
  if (!getItem(STORAGE_KEYS.AUDIT, null)) {
    setItem(STORAGE_KEYS.AUDIT, INITIAL_AUDIT_LOG);
  }
  if (!getItem(STORAGE_KEYS.SETTINGS, null)) {
    setItem(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
  }
};

// Run initialization immediately on load
initializeStorageIfEmpty();

export { STORAGE_KEYS };
