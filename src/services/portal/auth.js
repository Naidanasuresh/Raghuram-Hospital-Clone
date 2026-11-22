// src/services/portal/auth.js
// DEMO authentication: simulated SMS OTP for patients, email/password for doctors.
// Nothing here is secure — sessions live in localStorage of this browser only.

import { read, write, remove } from './storage';
import { isValidMobile } from './patients';
import { DOCTOR_ACCOUNTS } from '../../data/portal/doctorAccounts';
import { getDoctor } from '../../data/portal/doctors';
import { sha256Hex, hashesMatch } from './passwordHash';

const OTP_KEY = 'otp_requests';
const PATIENT_SESSION_KEY = 'patient_session';
const DOCTOR_SESSION_KEY = 'doctor_session';

const OTP_TTL_MS = 5 * 60 * 1000;
export const OTP_RESEND_SECONDS = 30;
const OTP_MAX_ATTEMPTS = 5;

export const requestOtp = (mobile) => {
  if (!isValidMobile(mobile)) throw new Error('Enter a valid 10-digit Indian mobile number.');
  const requests = read(OTP_KEY, {});
  const previous = requests[mobile];
  if (previous && Date.now() - previous.sentAt < OTP_RESEND_SECONDS * 1000) {
    const wait = Math.ceil((OTP_RESEND_SECONDS * 1000 - (Date.now() - previous.sentAt)) / 1000);
    throw new Error(`Please wait ${wait}s before requesting another OTP.`);
  }
  const code = String(100000 + (window.crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
  write(OTP_KEY, { ...requests, [mobile]: { code, sentAt: Date.now(), attempts: 0 } });
  return { code, expiresInSeconds: OTP_TTL_MS / 1000 };
};

export const verifyOtp = (mobile, code) => {
  const requests = read(OTP_KEY, {});
  const entry = requests[mobile];
  if (!entry) throw new Error('Request an OTP first.');
  if (Date.now() - entry.sentAt > OTP_TTL_MS) throw new Error('OTP has expired. Please request a new one.');
  if (entry.attempts >= OTP_MAX_ATTEMPTS) throw new Error('Too many wrong attempts. Please request a new OTP.');
  if (String(code).trim() !== entry.code) {
    write(OTP_KEY, { ...requests, [mobile]: { ...entry, attempts: entry.attempts + 1 } });
    const left = OTP_MAX_ATTEMPTS - entry.attempts - 1;
    throw new Error(left > 0 ? `Incorrect OTP. ${left} attempt${left === 1 ? '' : 's'} left.` : 'Too many wrong attempts. Please request a new OTP.');
  }
  const { [mobile]: _used, ...rest } = requests;
  write(OTP_KEY, rest);
  return true;
};

// Patient session: a verified mobile number plus the currently selected UHID.
export const getPatientSession = () => read(PATIENT_SESSION_KEY, null);

export const startPatientSession = (mobile, activeUhid = null) =>
  write(PATIENT_SESSION_KEY, { mobile, activeUhid, startedAt: new Date().toISOString() });

export const setActiveUhid = (uhid) => {
  const session = getPatientSession();
  if (session) write(PATIENT_SESSION_KEY, { ...session, activeUhid: uhid });
};

export const endPatientSession = () => remove(PATIENT_SESSION_KEY);

// Doctor session (demo authentication; password verified against a SHA-256 hash).
export const loginDoctor = async (email, password) => {
  const account = DOCTOR_ACCOUNTS.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
  const hash = await sha256Hex(password);
  if (!account || !hashesMatch(hash, account.passwordHash)) throw new Error('Invalid email or password.');
  const doctor = getDoctor(account.doctorId);
  if (!doctor?.isActive) throw new Error('This doctor account is inactive. Please contact the hospital administrator.');
  write(DOCTOR_SESSION_KEY, { doctorId: account.doctorId, email: account.email, startedAt: new Date().toISOString() });
  return doctor;
};

export const getDoctorSession = () => {
  const session = read(DOCTOR_SESSION_KEY, null);
  if (!session) return null;
  const doctor = getDoctor(session.doctorId);
  return doctor ? { ...session, doctorId: doctor.id } : null;
};

export const logoutDoctor = () => remove(DOCTOR_SESSION_KEY);
