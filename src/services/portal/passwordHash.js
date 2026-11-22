// src/services/portal/passwordHash.js
// SHA-256 hashing for DEMO logins, so no plain-text passwords live in the source code.
// This is still client-side demo authentication: a frontend bundle can never keep
// credentials secret. Production must verify credentials on a server.

export const sha256Hex = async (text) => {
  if (!window.crypto?.subtle) {
    throw new Error('Secure login needs HTTPS (or localhost) in a modern browser.');
  }
  const bytes = new TextEncoder().encode(text);
  const digest = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
};

// Constant-time-ish comparison of two hex strings.
export const hashesMatch = (a, b) => {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};
