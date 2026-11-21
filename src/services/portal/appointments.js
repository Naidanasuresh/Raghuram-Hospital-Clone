// src/services/portal/appointments.js
// Slot availability, appointment lifecycle and doctor consultation records.

import { list, insert, update } from './storage';
import { newAppointmentId, newLocalId } from './ids';
import { todayKey, addDays, parseDateKey, toMinutes, fromMinutes, nowMinutes } from './dates';
import { getDoctor, DOCTORS } from '../../data/portal/doctors';
import { OPD_REGISTRATION_FEE } from '../../data/portal/billing';
import { getPatient, patientDisplayName } from './patients';

const KEY = 'appointments';

export const BOOKING_WINDOW_DAYS = 14;
export const HOLD_MINUTES = 15;
const SAME_DAY_BUFFER_MINUTES = 15;

export const STATUS = {
  PENDING_PAYMENT: 'pending_payment',
  SCHEDULED: 'scheduled',
  CHECKED_IN: 'checked_in',
  WAITING: 'waiting',
  IN_CONSULTATION: 'in_consultation',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired',
};

export const STATUS_LABELS = {
  pending_payment: 'Payment Pending',
  scheduled: 'Scheduled',
  checked_in: 'Checked In',
  waiting: 'Waiting',
  in_consultation: 'Consultation in Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
  expired: 'Payment Window Expired',
  referred: 'Referred',
};

// Ordered hospital-visit journey shown to patients and controlled by doctors.
export const VISIT_FLOW = [
  STATUS.SCHEDULED,
  STATUS.CHECKED_IN,
  STATUS.WAITING,
  STATUS.IN_CONSULTATION,
  STATUS.COMPLETED,
];

const ACTIVE_STATUSES = new Set(VISIT_FLOW);

const holdExpired = (appt) =>
  appt.status === STATUS.PENDING_PAYMENT &&
  Date.now() - new Date(appt.holdStartedAt).getTime() > HOLD_MINUTES * 60 * 1000;

export const effectiveStatus = (appt) => (holdExpired(appt) ? STATUS.EXPIRED : appt.status);

const blocksSlot = (appt) =>
  ACTIVE_STATUSES.has(appt.status) || (appt.status === STATUS.PENDING_PAYMENT && !holdExpired(appt));

export const holdSecondsLeft = (appt) =>
  Math.max(0, Math.floor((new Date(appt.holdStartedAt).getTime() + HOLD_MINUTES * 60000 - Date.now()) / 1000));

const sessionLabel = (mins) => (mins < 12 * 60 ? 'Morning' : mins < 16 * 60 ? 'Afternoon' : 'Evening');

export const getSlots = (doctorId, dateKey, { ignoreAppointmentId } = {}) => {
  const doctor = getDoctor(doctorId);
  if (!doctor) return [];
  const weekday = parseDateKey(dateKey).getDay();
  if (!doctor.schedule.days.includes(weekday)) return [];
  const taken = new Set(
    list(KEY)
      .filter((a) => a.doctorId === doctorId && a.date === dateKey && a.id !== ignoreAppointmentId && blocksSlot(a))
      .map((a) => a.time),
  );
  const isToday = dateKey === todayKey();
  const cutoff = nowMinutes() + SAME_DAY_BUFFER_MINUTES;
  const slots = [];
  doctor.schedule.sessions.forEach(({ start, end }) => {
    for (let m = toMinutes(start); m + doctor.slotMinutes <= toMinutes(end); m += doctor.slotMinutes) {
      const time = fromMinutes(m);
      const past = isToday && m < cutoff;
      slots.push({ time, session: sessionLabel(m), available: !past && !taken.has(time), past });
    }
  });
  return slots;
};

export const getBookableDates = (doctorId) =>
  Array.from({ length: BOOKING_WINDOW_DAYS }, (_, i) => {
    const date = addDays(todayKey(), i);
    const slots = getSlots(doctorId, date);
    const free = slots.filter((s) => s.available).length;
    return { date, works: slots.length > 0, free };
  });

const isUpcomingDate = (dateKey) => dateKey >= todayKey() && dateKey <= addDays(todayKey(), BOOKING_WINDOW_DAYS - 1);

export const createAppointment = ({ doctorId, date, time, uhid }) => {
  const doctor = getDoctor(doctorId);
  if (!doctor) throw new Error('Selected doctor was not found.');
  const patient = getPatient(uhid);
  if (!patient) throw new Error('Selected patient profile was not found.');
  if (!isUpcomingDate(date)) throw new Error('Choose a date within the booking window.');
  const slot = getSlots(doctorId, date).find((s) => s.time === time);
  if (!slot) throw new Error('This time is not part of the doctor’s schedule.');
  if (!slot.available) throw new Error('Sorry, this slot was just taken. Please pick another time.');
  const clash = list(KEY).find(
    (a) => a.uhid === uhid && a.doctorId === doctorId && a.date === date && blocksSlot(a),
  );
  if (clash) {
    throw new Error(`${patientDisplayName(patient)} already has appointment ${clash.id} with this doctor on this date.`);
  }

  const now = new Date().toISOString();
  const id = newAppointmentId();
  return insert(KEY, {
    id,
    uhid,
    mobile: patient.mobile,
    patientName: patientDisplayName(patient),
    doctorId,
    doctorName: doctor.name,
    specialityId: doctor.specialityId,
    date,
    time,
    room: doctor.room,
    fees: { consultation: doctor.fee, opd: OPD_REGISTRATION_FEE },
    status: STATUS.PENDING_PAYMENT,
    paymentStatus: 'pending',
    holdStartedAt: now,
    createdAt: now,
    statusHistory: [{ status: STATUS.PENDING_PAYMENT, at: now, by: 'Patient' }],
    payment: null,
    consultation: null,
  });
};

export const getAppointment = (id) => list(KEY).find((a) => a.id === id) || null;

const byDateDesc = (a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`);
const byDateAsc = (a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);

export const listAppointmentsForMobile = (mobile) => list(KEY).filter((a) => a.mobile === mobile).sort(byDateDesc);

export const listAppointmentsForUhid = (uhid) => list(KEY).filter((a) => a.uhid === uhid).sort(byDateDesc);

// Doctors only ever see paid (or later) appointments assigned to them.
export const listAppointmentsForDoctor = (doctorId) =>
  list(KEY).filter((a) => a.doctorId === doctorId && a.paymentStatus === 'paid').sort(byDateAsc);

export const isUpcoming = (appt) =>
  appt.date > todayKey() || (appt.date === todayKey() && effectiveStatus(appt) !== STATUS.COMPLETED);

// Reserve the slot again before a payment retry.
export const refreshHold = (id) => {
  const appt = getAppointment(id);
  if (!appt) throw new Error('Appointment not found.');
  if (appt.status !== STATUS.PENDING_PAYMENT) return appt;
  if (holdExpired(appt)) {
    const slot = getSlots(appt.doctorId, appt.date, { ignoreAppointmentId: id }).find((s) => s.time === appt.time);
    if (!slot || !slot.available) {
      throw new Error('The reserved slot is no longer available. Please book a new slot.');
    }
  }
  return update(KEY, id, { holdStartedAt: new Date().toISOString() });
};

export const markPaid = (id, payment) => {
  const now = new Date().toISOString();
  return update(KEY, id, (a) => ({
    status: STATUS.SCHEDULED,
    paymentStatus: 'paid',
    payment,
    statusHistory: [...a.statusHistory, { status: STATUS.SCHEDULED, at: now, by: 'Payment gateway' }],
  }));
};

export const cancelAppointment = (id, mobile) => {
  const appt = getAppointment(id);
  if (!appt || appt.mobile !== mobile) throw new Error('Appointment not found for this account.');
  const status = effectiveStatus(appt);
  if (![STATUS.PENDING_PAYMENT, STATUS.SCHEDULED, STATUS.EXPIRED].includes(status)) {
    throw new Error('Only appointments that have not started can be cancelled.');
  }
  const now = new Date().toISOString();
  return update(KEY, id, (a) => ({
    status: STATUS.CANCELLED,
    paymentStatus: a.paymentStatus === 'paid' ? 'refund_initiated' : a.paymentStatus === 'pending' ? 'not_paid' : a.paymentStatus,
    statusHistory: [...a.statusHistory, { status: STATUS.CANCELLED, at: now, by: 'Patient' }],
  }));
};

const assertDoctorOwns = (id, doctorId) => {
  const appt = getAppointment(id);
  if (!appt || appt.doctorId !== doctorId) throw new Error('This appointment is not assigned to you.');
  if (appt.paymentStatus !== 'paid') throw new Error('Appointment is not confirmed.');
  return appt;
};

export const updateVisitStatus = (id, doctorId, status) => {
  const appt = assertDoctorOwns(id, doctorId);
  if (!VISIT_FLOW.includes(status)) throw new Error('Unknown visit status.');
  if (appt.status === status) return appt;
  const doctor = getDoctor(doctorId);
  return update(KEY, id, (a) => ({
    status,
    statusHistory: [...a.statusHistory, { status, at: new Date().toISOString(), by: doctor.name }],
  }));
};

// ---------------------------------------------------------------------------
// Referral: the assigned doctor hands the appointment to another doctor of the
// same speciality (e.g. on leave / in emergency surgery). The referring doctor keeps
// read-only visibility; patient and both doctors see the referral history.
// ---------------------------------------------------------------------------

export const REFERABLE_STATUSES = [STATUS.SCHEDULED, STATUS.CHECKED_IN, STATUS.WAITING];

export const latestReferral = (appt) => (appt.referrals?.length ? appt.referrals[appt.referrals.length - 1] : null);

export const canRefer = (appt, doctorId) =>
  appt.doctorId === doctorId && appt.paymentStatus === 'paid' && REFERABLE_STATUSES.includes(appt.status);

// Same-speciality doctors, with whether they are free at the appointment's current slot.
export const getReferralTargets = (appt) => {
  const current = getDoctor(appt.doctorId);
  return DOCTORS.filter((d) => d.specialityId === current.specialityId && d.id !== appt.doctorId).map((d) => {
    const sameSlot = getSlots(d.id, appt.date).find((s) => s.time === appt.time);
    return { doctor: d, freeAtSameTime: Boolean(sameSlot && sameSlot.available) };
  });
};

export const referAppointment = (id, fromDoctorId, { toDoctorId, date, time, reason }) => {
  const appt = assertDoctorOwns(id, fromDoctorId);
  if (!REFERABLE_STATUSES.includes(appt.status)) {
    throw new Error('Only scheduled, checked-in or waiting appointments can be referred.');
  }
  const from = getDoctor(fromDoctorId);
  const to = getDoctor(toDoctorId);
  if (!to || to.id === from.id) throw new Error('Select another doctor to refer to.');
  if (to.specialityId !== from.specialityId) throw new Error('Referral must be to a doctor of the same speciality.');
  if (!reason || reason.trim().length < 5) throw new Error('Enter a reason for the referral (at least 5 characters).');
  if (!date || !time) throw new Error('Select a date and time with the new doctor.');
  if (!isUpcomingDate(date)) throw new Error('Choose a date within the booking window.');
  const slot = getSlots(to.id, date).find((s) => s.time === time);
  if (!slot || !slot.available) throw new Error(`${to.name} is not available at the selected time.`);
  const clash = list(KEY).find(
    (a) => a.id !== id && a.uhid === appt.uhid && a.doctorId === to.id && a.date === date && blocksSlot(a),
  );
  if (clash) throw new Error(`The patient already has appointment ${clash.id} with ${to.name} on this date.`);

  const now = new Date().toISOString();
  const referral = {
    id: newLocalId('ref'),
    fromDoctorId: from.id,
    fromDoctorName: from.name,
    toDoctorId: to.id,
    toDoctorName: to.name,
    reason: reason.trim(),
    previousDate: appt.date,
    previousTime: appt.time,
    previousRoom: appt.room,
    newDate: date,
    newTime: time,
    at: now,
  };
  // A patient already at the hospital keeps their check-in only if the visit stays on the same day.
  const status = date === appt.date ? appt.status : STATUS.SCHEDULED;
  return update(KEY, id, (a) => ({
    doctorId: to.id,
    doctorName: to.name,
    room: to.room,
    date,
    time,
    status,
    referrals: [...(a.referrals || []), referral],
    statusHistory: [
      ...a.statusHistory,
      { status: 'referred', at: now, by: from.name, note: `Referred to ${to.name}: ${referral.reason}` },
    ],
  }));
};

// Appointments this doctor referred to someone else (read-only for them).
export const listReferredOutForDoctor = (doctorId) =>
  list(KEY)
    .filter((a) => a.doctorId !== doctorId && a.paymentStatus === 'paid' && (a.referrals || []).some((r) => r.fromDoctorId === doctorId))
    .sort(byDateDesc);

export const wasReferredBy = (appt, doctorId) => (appt.referrals || []).some((r) => r.fromDoctorId === doctorId);

export const validateConsultation = (appt, data) => {
  const errors = {};
  if (data.followUpDate && data.followUpDate <= appt.date) {
    errors.followUpDate = 'Follow-up date must be after the appointment date.';
  }
  (data.prescription || []).forEach((row, i) => {
    if (!row.medicine.trim()) errors[`rx-${i}`] = 'Medicine name is required.';
  });
  return errors;
};

export const saveConsultation = (id, doctorId, data) => {
  const appt = assertDoctorOwns(id, doctorId);
  const errors = validateConsultation(appt, data);
  if (Object.keys(errors).length) {
    throw Object.assign(new Error('Please fix the highlighted fields.'), { fields: errors });
  }
  return update(KEY, id, {
    consultation: {
      notes: data.notes.trim(),
      diagnosis: data.diagnosis.trim(),
      advice: data.advice.trim(),
      followUpDate: data.followUpDate || '',
      prescription: (data.prescription || []).map((row) => ({
        id: row.id || newLocalId('rx'),
        medicine: row.medicine.trim(),
        dosage: row.dosage.trim(),
        frequency: row.frequency.trim(),
        duration: row.duration.trim(),
        instructions: row.instructions.trim(),
      })),
      updatedAt: new Date().toISOString(),
      doctorName: getDoctor(doctorId).name,
    },
  });
};
