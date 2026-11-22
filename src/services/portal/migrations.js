// src/services/portal/migrations.js
// One-time, non-destructive data migrations so every module reads ONE appointment store.
// Nothing is deleted: legacy keys are left in place, only copied/normalised.

import { read, write, list } from './storage';
import { newAppointmentId } from './ids';
import { todayKey } from './dates';
import { STATUS } from './appointments';
import { receptionStatusOf } from './reception';
import { findOrCreateWalkInPatient } from './patients';
import { to24h } from './schedule';
import { getDoctor, resolveDoctorId, DOCTOR_ID_ALIASES } from '../../data/portal/doctors';
import { OPD_REGISTRATION_FEE } from '../../data/portal/billing';

const FLAG = 'migrations';
const LEGACY_APPOINTMENTS_KEY = 'srh_appointments_v1';
const LEGACY_FOLLOW_UPS_KEY = 'srh_follow_ups_v1';

const readRaw = (key) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

// Untouched sample records shipped with the old prototype seed are not imported.
export const isLegacySeedRecord = (record) => Boolean(record?.isDemo && /^(demo-apt-|fu-demo-)/.test(record.id || ''));

const aliasDoctorIds = () => {
  const fix = (items) => {
    let changed = false;
    const next = items.map((item) => {
      if (!DOCTOR_ID_ALIASES[item.doctorId]) return item;
      changed = true;
      const doctor = getDoctor(item.doctorId);
      return { ...item, doctorId: doctor.id, doctorName: doctor.name, ...(item.room && { room: doctor.room }) };
    });
    return { next, changed };
  };
  ['appointments', 'transactions'].forEach((key) => {
    const { next, changed } = fix(list(key));
    if (changed) write(key, next);
  });
  const session = read('doctor_session', null);
  if (session && DOCTOR_ID_ALIASES[session.doctorId]) write('doctor_session', { ...session, doctorId: resolveDoctorId(session.doctorId) });
};

const backfillReceptionFields = () => {
  const items = list('appointments');
  let changed = false;
  const next = items.map((a) => {
    if (a.receptionStatus && a.ref && a.source) return a;
    changed = true;
    return {
      ...a,
      ref: a.ref || a.id,
      source: a.source || 'online',
      receptionStatus: receptionStatusOf(a),
      receptionHistory: a.receptionHistory || [],
      receptionNotes: a.receptionNotes || [],
      contactLog: a.contactLog || [],
      tokenNumber: a.tokenNumber ?? null,
      reason: a.reason || '',
    };
  });
  if (changed) write('appointments', next);
};

const clinicalFromLegacy = (legacy) => {
  if (legacy.status === 'Cancelled') return STATUS.CANCELLED;
  if (legacy.status === 'NoShow') return STATUS.NO_SHOW;
  if (legacy.status === 'Visited') return legacy.date < todayKey() ? STATUS.COMPLETED : STATUS.CHECKED_IN;
  return STATUS.SCHEDULED;
};

const importLegacyAppointments = () => {
  const legacy = readRaw(LEGACY_APPOINTMENTS_KEY) || [];
  const map = read('legacy_appointment_map', {});
  const existing = list('appointments');
  const additions = [];
  legacy.filter((l) => !isLegacySeedRecord(l) && !map[l.id]).forEach((l) => {
    const doctor = getDoctor(l.doctorId);
    let patient = null;
    try {
      patient = findOrCreateWalkInPatient({ fullName: l.patientName, mobile: l.phone }).patient;
    } catch {
      patient = null;
    }
    const id = newAppointmentId();
    map[l.id] = id;
    const status = clinicalFromLegacy(l);
    additions.push({
      id,
      ref: l.ref || id,
      legacyId: l.id,
      source: l.source || 'walkin',
      receptionStatus: l.status || 'New',
      receptionHistory: [{ status: l.status || 'New', at: l.updatedAt || l.createdAt, by: l.updatedBy || 'legacy import' }],
      tokenNumber: l.tokenNumber ?? null,
      reason: l.reason || '',
      receptionNotes: l.notes ? [{ id: `note-${l.id}`, text: l.notes, at: l.updatedAt || l.createdAt, by: l.updatedBy || 'receptionist' }] : [],
      contactLog: [],
      uhid: patient?.uhid || null,
      mobile: l.phone,
      patientName: l.patientName,
      doctorId: doctor?.id || l.doctorId,
      doctorName: doctor?.name || l.doctorName,
      specialityId: doctor?.specialityId || '',
      date: l.date,
      time: to24h(l.slot),
      room: doctor?.room || '',
      fees: { consultation: doctor?.fee || 0, opd: OPD_REGISTRATION_FEE },
      status,
      paymentStatus: 'pay_at_desk',
      holdStartedAt: l.createdAt,
      createdAt: l.createdAt,
      updatedAt: l.updatedAt || l.createdAt,
      updatedBy: l.updatedBy || 'legacy import',
      statusHistory: [{ status, at: l.updatedAt || l.createdAt, by: 'legacy import' }],
      payment: null,
      consultation: null,
      isDemo: Boolean(l.isDemo),
    });
  });
  if (additions.length) {
    write('appointments', [...existing, ...additions]);
    write('legacy_appointment_map', map);
  }
  return map;
};

// Re-point follow-up links from legacy appointment IDs to the unified IDs (in the existing store).
const relinkFollowUps = (map) => {
  const followUps = readRaw(LEGACY_FOLLOW_UPS_KEY);
  if (!Array.isArray(followUps)) return;
  let changed = false;
  const next = followUps.map((f) => {
    const original = map[f.originalAppointmentId];
    const linked = map[f.linkedAppointmentId];
    if (!original && !linked) return f;
    changed = true;
    return {
      ...f,
      ...(original && { originalAppointmentId: original }),
      ...(linked && { linkedAppointmentId: linked }),
      doctorId: resolveDoctorId(f.doctorId),
    };
  });
  if (changed) window.localStorage.setItem(LEGACY_FOLLOW_UPS_KEY, JSON.stringify(next));
};

export const runMigrations = () => {
  try {
    aliasDoctorIds();
    backfillReceptionFields();
    const done = read(FLAG, {});
    // Legacy import runs on every start so records created by older tabs are never lost; it is idempotent.
    const map = importLegacyAppointments();
    relinkFollowUps(map);
    if (!done.v2) write(FLAG, { ...done, v2: new Date().toISOString() });
  } catch (err) {
    console.error('Data migration failed; existing data was left unchanged.', err);
  }
};
