// src/services/portal/ids.js
// Unique identifier generation. Every issued ID is recorded in a registry so it is never reused,
// even if the owning record is later deleted.

import { read, write } from './storage';

const REGISTRY_KEY = 'id_registry';

const randomDigits = (count) => {
  const bytes = new Uint32Array(count);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b % 10).join('');
};

const issue = (kind, makeCandidate) => {
  const registry = read(REGISTRY_KEY, {});
  const used = new Set(registry[kind] || []);
  for (let attempt = 0; attempt < 5000; attempt += 1) {
    const candidate = makeCandidate();
    if (!used.has(candidate)) {
      write(REGISTRY_KEY, { ...registry, [kind]: [...used, candidate] });
      return candidate;
    }
  }
  throw new Error(`Could not generate a unique ${kind}. Please try again.`);
};

// 9 digits, never starting with 0.
export const newUhid = () => issue('uhid', () => `${1 + Number(randomDigits(1)) % 9}${randomDigits(8)}`);

// 7 digits, always starting with 6.
export const newAppointmentId = () => issue('appointment', () => `6${randomDigits(6)}`);

// TRN + 10 digits.
export const newTransactionId = () => issue('transaction', () => `TRN${randomDigits(10)}`);

export const newLocalId = (prefix) => `${prefix}-${Date.now().toString(36)}-${randomDigits(4)}`;
