// src/data/portal/doctorAccounts.js
// DEMO doctor login accounts. Only SHA-256 password hashes are kept in code (no plain text).
// The demo password is documented outside the app. A future Admin website will own
// doctor accounts and verify credentials server-side.

import { DOCTOR_CONFIG } from './doctors';

const DEMO_DOCTOR_PASSWORD_HASH = import.meta.env.VITE_DEMO_DOCTOR_PASSWORD_HASH
  || '63bbe564aa5c0882355f6dcd6f2241b6f8d02d6f39725966ae564cd310f07850';

const emailFor = (doctor) => {
  const parts = doctor.name
    .replace(/^Dr\.\s*/, '')
    .replace(/\b[A-Z]\.\s*/g, '')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  const local = parts.length > 1 ? `${parts[0]}.${parts[parts.length - 1]}` : parts[0];
  return `${local}@sriraghurama.demo`;
};

export const DOCTOR_ACCOUNTS = DOCTOR_CONFIG.map((doctor) => ({
  doctorId: doctor.id,
  email: emailFor(doctor),
  passwordHash: DEMO_DOCTOR_PASSWORD_HASH,
}));
