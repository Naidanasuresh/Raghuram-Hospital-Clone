// src/data/portal/doctorAccounts.js
// DEMO ONLY: doctor login credentials for the static demo.
// Plain-text passwords are acceptable here only because nothing is real.
// A future Admin website will own doctor accounts and credentials server-side.

import { DOCTORS } from './doctors';

export const DEMO_DOCTOR_PASSWORD = 'Doctor@123';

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

export const DOCTOR_ACCOUNTS = DOCTORS.map((doctor) => ({
  doctorId: doctor.id,
  email: emailFor(doctor),
  password: DEMO_DOCTOR_PASSWORD,
}));
