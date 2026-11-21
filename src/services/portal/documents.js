// src/services/portal/documents.js
// Appointment documents stored in IndexedDB. Patients and doctors share one collection
// per Appointment ID, so anything either side uploads is visible to the other.

import { notifyChange } from './storage';
import { newLocalId } from './ids';

const DB_NAME = 'srh_portal_documents';
const DB_VERSION = 1;
const STORE = 'documents';
export const DOCS_CHANGE_KEY = 'documents';

export const MAX_DOCS_PER_UPLOADER = 5;
export const MAX_DOC_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_TYPES = {
  'application/pdf': 'PDF',
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
};
export const ACCEPT_ATTR = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png';
const ALLOWED_EXTENSIONS = /\.(pdf|jpe?g|png)$/i;

export const PATIENT_CATEGORIES = ['Previous Prescription', 'Lab Report', 'Scan / X-Ray', 'Insurance / ID', 'Other'];
export const DOCTOR_CATEGORIES = ['Prescription', 'Lab Report', 'Medical Report', 'Discharge Summary', 'Other'];

const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('srh_portal_documents') : null;
if (channel) channel.onmessage = () => notifyChange(DOCS_CHANGE_KEY);

const broadcast = () => {
  notifyChange(DOCS_CHANGE_KEY);
  channel?.postMessage('changed');
};

let dbPromise = null;
const openDb = () => {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('This browser does not support IndexedDB, so documents cannot be stored.'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore(STORE, { keyPath: 'id' });
      store.createIndex('appointmentId', 'appointmentId');
      store.createIndex('uhid', 'uhid');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open document storage.'));
  });
  dbPromise.catch(() => {
    dbPromise = null;
  });
  return dbPromise;
};

const run = async (mode, fn) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const result = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(result?.result ?? result);
    tx.onerror = () => reject(tx.error || new Error('Document storage error.'));
    tx.onabort = () => reject(tx.error || new Error('Document storage was full or blocked.'));
  });
};

const byNewest = (a, b) => b.uploadedAt.localeCompare(a.uploadedAt);

export const listDocumentsForAppointment = async (appointmentId) => {
  const docs = await run('readonly', (store) => store.index('appointmentId').getAll(appointmentId));
  return docs.sort(byNewest);
};

export const listDocumentsForUhids = async (uhids) => {
  const groups = await Promise.all(uhids.map((uhid) => run('readonly', (store) => store.index('uhid').getAll(uhid))));
  return groups.flat().sort(byNewest);
};

export const validateFile = (file) => {
  if (!ACCEPTED_TYPES[file.type] || !ALLOWED_EXTENSIONS.test(file.name)) {
    return `${file.name}: only PDF, JPG, JPEG and PNG files are allowed.`;
  }
  if (file.size > MAX_DOC_BYTES) return `${file.name}: file is larger than 5 MB.`;
  if (file.size === 0) return `${file.name}: file is empty.`;
  return '';
};

// uploader: { role: 'patient' | 'doctor', name: string }
export const uploadDocument = async ({ appointment, file, category, uploader }) => {
  const error = validateFile(file);
  if (error) throw new Error(error);
  const existing = await listDocumentsForAppointment(appointment.id);
  const mine = existing.filter((d) => d.uploadedBy === uploader.role).length;
  if (mine >= MAX_DOCS_PER_UPLOADER) {
    throw new Error(`Maximum ${MAX_DOCS_PER_UPLOADER} documents per appointment reached. Delete one to upload another.`);
  }
  const record = {
    id: newLocalId('doc'),
    appointmentId: appointment.id,
    uhid: appointment.uhid,
    name: file.name,
    category,
    mimeType: file.type,
    size: file.size,
    uploadedBy: uploader.role,
    uploaderName: uploader.name,
    uploadedAt: new Date().toISOString(),
    blob: file,
  };
  await run('readwrite', (store) => store.add(record));
  broadcast();
  return record;
};

// Each side may delete only what it uploaded.
export const deleteDocument = async (doc, role) => {
  if (doc.uploadedBy !== role) throw new Error('You can delete only documents you uploaded.');
  await run('readwrite', (store) => store.delete(doc.id));
  broadcast();
};

export const putSeedDocument = async (record) => {
  await run('readwrite', (store) => store.put(record));
  broadcast();
};

export const downloadDocument = (doc) => {
  const url = URL.createObjectURL(doc.blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = doc.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const formatBytes = (bytes) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
