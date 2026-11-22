// src/services/portal/storage.js
// Tiny localStorage-backed collection store with change notifications.
// Same-tab listeners get a custom event; other tabs get the native `storage` event.

const PREFIX = 'srh_portal_v1_';
export const CHANGE_EVENT = 'srh_portal_change';
const LEGACY_EVENT = 'srh_storage_update';

const cache = new Map();

const fullKey = (key) => `${PREFIX}${key}`;

export const read = (key, fallback) => {
  if (cache.has(key)) return cache.get(key);
  let value = fallback;
  try {
    const raw = window.localStorage.getItem(fullKey(key));
    if (raw !== null) value = JSON.parse(raw);
  } catch (err) {
    console.error(`Failed to read ${key} from storage`, err);
  }
  cache.set(key, value);
  return value;
};

export const write = (key, value) => {
  cache.set(key, value);
  try {
    window.localStorage.setItem(fullKey(key), JSON.stringify(value));
  } catch (err) {
    console.error(`Failed to write ${key} to storage`, err);
    throw new Error('Browser storage is full or unavailable. Please free up space and retry.');
  }
  notifyChange(key);
};

export const remove = (key) => {
  cache.delete(key);
  try {
    window.localStorage.removeItem(fullKey(key));
  } catch (err) {
    console.error(`Failed to remove ${key} from storage`, err);
  }
  notifyChange(key);
};

// Portal changes are also announced on the existing service event so Admin/Reception screens
// (which listen to `srh_storage_update`) refresh too.
export const notifyChange = (key) => {
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { key } }));
  window.dispatchEvent(new CustomEvent(LEGACY_EVENT, { detail: { key: `${PREFIX}${key}` } }));
};

// Collection helpers (arrays of objects with an `id`).
export const list = (key) => read(key, []);

export const insert = (key, item) => {
  write(key, [...list(key), item]);
  return item;
};

export const update = (key, id, patch) => {
  let updated = null;
  const next = list(key).map((item) => {
    if (item.id !== id) return item;
    updated = { ...item, ...(typeof patch === 'function' ? patch(item) : patch) };
    return updated;
  });
  if (!updated) throw new Error(`Record ${id} not found.`);
  write(key, next);
  return updated;
};

if (typeof window !== 'undefined') {
  // Other tabs: any hospital key (portal or existing service store) changed.
  window.addEventListener('storage', (event) => {
    if (!event.key || !event.key.startsWith('srh_')) return;
    if (event.key.startsWith(PREFIX)) {
      const key = event.key.slice(PREFIX.length);
      cache.delete(key);
      notifyChange(key);
    } else {
      window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { key: event.key } }));
    }
  });
  // Same tab: existing service store changed (e.g. reception edited a doctor schedule).
  window.addEventListener(LEGACY_EVENT, (event) => {
    if (event.detail?.key?.startsWith(PREFIX)) return;
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { key: event.detail?.key } }));
  });
}
