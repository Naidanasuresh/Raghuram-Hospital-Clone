// src/services/portal/reception.js
// Reception-desk workflow on the unified appointment store (synchronous core).
// The async, audited public API is exposed through services/mock/mockDataService.js.

import { list, insert, update } from './storage';
import { newAppointmentId, newLocalId } from './ids';
import { todayKey, addDays, toMinutes, nowMinutes } from './dates';
import {
  activeAppointments, getAppointment, getSlotGrid, blocksSlot, nextTokenFor, usedTokensFor, STATUS,
} from './appointments';
import { findOrCreateWalkInPatient, patientDisplayName } from './patients';
import { getDoctor } from '../../data/portal/doctors';
import { OPD_REGISTRATION_FEE } from '../../data/portal/billing';

const KEY = 'appointments';

export const RECEPTION_STATUSES = ['New', 'Called', 'Confirmed', 'Visited', 'Cancelled', 'NoShow'];
export const RECEPTION_STATUS_LABELS = {
  New: 'New', Called: 'Called', Confirmed: 'Confirmed', Visited: 'Visited', Cancelled: 'Cancelled', NoShow: 'No-show',
};
export const PENDING_CONFIRMATION = ['New', 'Called'];
export const CALL_OUTCOMES = ['Call attempted', 'Call connected', 'Patient unavailable', 'Call completed'];
export const STAFF_BOOKING_WINDOW_DAYS = 90;

const TRANSITIONS = {
  New: ['Called', 'Confirmed', 'Cancelled', 'NoShow'],
  Called: ['Confirmed', 'Cancelled', 'NoShow'],
  Confirmed: ['Visited', 'Cancelled', 'NoShow'],
  Visited: [],
  Cancelled: [],
  NoShow: [],
};

// Older records may predate the reception fields.
export const receptionStatusOf = (a) => {
  if (a.receptionStatus) return a.receptionStatus;
  if (a.status === STATUS.CANCELLED) return 'Cancelled';
  if (a.status === STATUS.NO_SHOW) return 'NoShow';
  if ([STATUS.CHECKED_IN, STATUS.WAITING, STATUS.IN_CONSULTATION, STATUS.COMPLETED].includes(a.status)) return 'Visited';
  return 'New';
};

// Why a transition is not allowed right now ('' = allowed).
export const transitionBlocker = (a, next) => {
  const current = receptionStatusOf(a);
  if (!TRANSITIONS[current]?.includes(next)) return `Cannot change a ${RECEPTION_STATUS_LABELS[current]} appointment to ${RECEPTION_STATUS_LABELS[next]}.`;
  const today = todayKey();
  if (next === 'Confirmed') {
    if (a.date < today) return 'Past appointments cannot be confirmed.';
    if (a.source === 'online' && a.paymentStatus !== 'paid') return 'Online payment is not completed yet, so this request cannot be confirmed.';
  }
  if (next === 'Visited' && a.date > today) return 'A future appointment cannot be marked as visited.';
  if (next === 'NoShow') {
    if (a.date > today) return 'A future appointment cannot be marked as no-show.';
    if ([STATUS.CHECKED_IN, STATUS.WAITING, STATUS.IN_CONSULTATION, STATUS.COMPLETED].includes(a.status)) {
      return 'The patient has already checked in with the doctor.';
    }
  }
  return '';
};

export const allowedTransitions = (a) => (TRANSITIONS[receptionStatusOf(a)] || []).filter((s) => !transitionBlocker(a, s));

const requireAppointment = (id) => {
  const appt = getAppointment(id);
  if (!appt) throw new Error(`Appointment ${id} was not found.`);
  return appt;
};

// Returns { appointment, previousStatus, tokenAssigned }.
export const changeReceptionStatus = (id, next, { actor = 'receptionist', note = '' } = {}) => {
  const appt = requireAppointment(id);
  if (!RECEPTION_STATUSES.includes(next)) throw new Error(`Unknown appointment status "${next}".`);
  const previousStatus = receptionStatusOf(appt);
  if (previousStatus === next) return { appointment: appt, previousStatus, tokenAssigned: null };
  const blocker = transitionBlocker(appt, next);
  if (blocker) throw new Error(blocker);
  if (next === 'Cancelled' && !note.trim()) throw new Error('Enter a reason for cancelling the appointment.');

  const now = new Date().toISOString();
  let tokenAssigned = null;
  const updated = update(KEY, appt.id, (a) => {
    const patch = {
      receptionStatus: next,
      receptionHistory: [...(a.receptionHistory || []), { status: next, at: now, by: actor, note: note.trim() }],
      updatedAt: now,
      updatedBy: actor,
    };
    const clinical = (status) => {
      patch.status = status;
      patch.statusHistory = [...(a.statusHistory || []), { status, at: now, by: `Reception (${actor})` }];
    };
    if (next === 'Confirmed' && a.tokenNumber == null) {
      tokenAssigned = nextTokenFor(a.doctorId, a.date);
      patch.tokenNumber = tokenAssigned;
      patch.tokenAssignedAt = now;
      patch.tokenAssignedBy = actor;
    }
    if (next === 'Visited' && a.status === STATUS.SCHEDULED) clinical(STATUS.CHECKED_IN);
    if (next === 'NoShow') clinical(STATUS.NO_SHOW);
    if (next === 'Cancelled') {
      clinical(STATUS.CANCELLED);
      patch.cancellationReason = note.trim();
      if (a.paymentStatus === 'paid') patch.paymentStatus = 'refund_initiated';
      else if (a.paymentStatus === 'pending') patch.paymentStatus = 'not_paid';
    }
    return patch;
  });
  return { appointment: updated, previousStatus, tokenAssigned };
};

// Explicit token assignment for a confirmed appointment. Never overwrites an existing token.
export const assignTokenNumber = (id, customToken, actor = 'receptionist') => {
  const appt = requireAppointment(id);
  if (receptionStatusOf(appt) !== 'Confirmed') throw new Error('Tokens are assigned only to confirmed appointments.');
  if (appt.tokenNumber != null) throw new Error(`Token #${appt.tokenNumber} is already assigned and cannot be changed.`);
  let token = nextTokenFor(appt.doctorId, appt.date);
  if (customToken != null && customToken !== '') {
    token = Number(customToken);
    if (!Number.isInteger(token) || token < 1) throw new Error('Token must be a positive whole number.');
    if (usedTokensFor(appt.doctorId, appt.date).has(token)) throw new Error(`Token #${token} is already used in this doctor's queue.`);
  }
  const now = new Date().toISOString();
  return update(KEY, appt.id, { tokenNumber: token, tokenAssignedAt: now, tokenAssignedBy: actor, updatedAt: now, updatedBy: actor });
};

export const addReceptionNote = (id, text, actor = 'receptionist') => {
  const note = (text || '').trim();
  if (!note) throw new Error('Note cannot be empty.');
  if (note.length > 500) throw new Error('Note is too long (max 500 characters).');
  const appt = requireAppointment(id);
  const now = new Date().toISOString();
  return update(KEY, appt.id, (a) => ({
    receptionNotes: [...(a.receptionNotes || []), { id: newLocalId('note'), text: note, at: now, by: actor }],
    updatedAt: now,
    updatedBy: actor,
  }));
};

// Logs what actually happened. Opening tel:/wa.me links never logs "contacted" by itself.
export const recordAppointmentContact = (id, { channel = 'call', outcome, note = '', actor = 'receptionist' }) => {
  const allowed = channel === 'call' ? CALL_OUTCOMES : ['WhatsApp Opened', 'Manually Marked Sent', 'WhatsApp Unavailable'];
  if (!allowed.includes(outcome)) throw new Error('Select a valid contact outcome.');
  const appt = requireAppointment(id);
  const now = new Date().toISOString();
  return update(KEY, appt.id, (a) => ({
    contactLog: [...(a.contactLog || []), { id: newLocalId('contact'), channel, outcome, note: note.trim(), at: now, by: actor }],
    updatedAt: now,
    updatedBy: actor,
  }));
};

// Desk booking (walk-in, phone, follow-up). Creates or reuses the patient record.
// Returns { appointment, patient, reusedPatient }.
export const createDeskAppointment = ({
  uhid, patientName, mobile, ageYears, gender, doctorId, date, time, reason = '', notes = '', source = 'walkin',
  actor = 'receptionist', followUpId = null,
}) => {
  const doctor = getDoctor(doctorId);
  if (!doctor) throw new Error('Select a consultant doctor.');
  if (!doctor.isActive) throw new Error(`${doctor.name} is not currently taking appointments.`);
  const today = todayKey();
  if (!date || date < today) throw new Error('Appointment date must be today or later.');
  if (date > addDays(today, STAFF_BOOKING_WINDOW_DAYS)) throw new Error(`Appointments can be booked up to ${STAFF_BOOKING_WINDOW_DAYS} days ahead.`);
  if (!/^\d{2}:\d{2}$/.test(time || '')) throw new Error('Select an available time slot.');

  const grid = getSlotGrid(doctor.id, date);
  if (!grid.schedule.isAvailable) {
    throw new Error(`${doctor.name} is not available on this date${grid.schedule.unavailableReason ? ` (${grid.schedule.unavailableReason})` : ''}.`);
  }
  const slot = grid.slots.find((s) => s.time24 === time);
  if (!slot || slot.outsideSchedule) throw new Error('This time is not part of the doctor’s schedule for the day.');
  if (slot.status === 'booked') throw new Error(`The ${slot.time} slot is already booked for ${slot.appointment.patientName}.`);
  if (slot.status !== 'available') throw new Error(`The ${slot.time} slot is marked ${slot.status}.`);
  if (date === today && toMinutes(time) < nowMinutes() - 5) throw new Error('This time slot has already passed.');

  const { patient, reused } = findOrCreateWalkInPatient({ uhid, fullName: patientName, mobile, ageYears, gender });
  const clash = activeAppointments().find(
    (a) => a.uhid === patient.uhid && a.doctorId === doctor.id && a.date === date && blocksSlot(a),
  );
  if (clash) throw new Error(`${patientDisplayName(patient)} already has appointment ${clash.ref || clash.id} with ${doctor.name} on this date.`);

  const now = new Date().toISOString();
  const id = newAppointmentId();
  const appointment = insert(KEY, {
    id,
    ref: id,
    source,
    receptionStatus: 'New',
    receptionHistory: [{ status: 'New', at: now, by: actor, note: `${source === 'walkin' ? 'Walk-in' : source} booking at reception` }],
    tokenNumber: null,
    reason: reason.trim(),
    receptionNotes: notes.trim() ? [{ id: newLocalId('note'), text: notes.trim(), at: now, by: actor }] : [],
    contactLog: [],
    followUpId,
    uhid: patient.uhid,
    mobile: patient.mobile,
    patientName: patientDisplayName(patient),
    doctorId: doctor.id,
    doctorName: doctor.name,
    specialityId: doctor.specialityId,
    date,
    time,
    room: doctor.room,
    fees: { consultation: doctor.fee, opd: OPD_REGISTRATION_FEE },
    status: STATUS.SCHEDULED,
    paymentStatus: 'pay_at_desk',
    holdStartedAt: now,
    createdAt: now,
    updatedAt: now,
    updatedBy: actor,
    statusHistory: [{ status: STATUS.SCHEDULED, at: now, by: `Reception (${actor})` }],
    payment: null,
    consultation: null,
  });
  return { appointment, patient, reusedPatient: reused };
};

// Admin soft-delete: hidden from every list, kept in storage and audit history.
export const archiveAppointment = (id, actor = 'admin', reason = '') => {
  const appt = requireAppointment(id);
  const now = new Date().toISOString();
  return update(KEY, appt.id, { archivedAt: now, archivedBy: actor, archiveReason: reason });
};

export const listForReception = () => activeAppointments();

export const listAllIncludingArchived = () => list(KEY);
