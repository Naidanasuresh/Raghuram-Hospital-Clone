// src/services/portal/appointments.js
// THE appointment store for the whole application (online booking, reception, doctors,
// patients, admin). Slots come from the shared doctor schedule (schedule.js).
// Three independent status dimensions are kept on every appointment:
//   status          - clinical visit journey (doctor / patient portal)
//   receptionStatus - reception workflow: New, Called, Confirmed, Visited, Cancelled, NoShow
//   paymentStatus   - pending, paid, pay_at_desk, refund_initiated, not_paid
// A successful payment never confirms an appointment or assigns an OPD token.

import { list, insert, update } from './storage';
import { newAppointmentId, newLocalId } from './ids';
import { todayKey, addDays, toMinutes, nowMinutes } from './dates';
import { getBaseSchedule, to12h, to24h } from './schedule';
import { getDoctor, listDoctors } from '../../data/portal/doctors';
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
  NO_SHOW: 'no_show',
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
  no_show: 'No-show',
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

export const blocksSlot = (appt) =>
  !appt.archivedAt &&
  (ACTIVE_STATUSES.has(appt.status) || (appt.status === STATUS.PENDING_PAYMENT && !holdExpired(appt)));

// Archived records (admin soft-delete) are hidden everywhere but never physically removed.
export const activeAppointments = () => list(KEY).filter((a) => !a.archivedAt);

// Doctors see records ready for care: paid online bookings and every desk booking.
export const visibleToDoctors = (a) =>
  !a.archivedAt && a.status !== STATUS.PENDING_PAYMENT && (a.paymentStatus === 'paid' || (a.source && a.source !== 'online'));

export const holdSecondsLeft = (appt) =>
  Math.max(0, Math.floor((new Date(appt.holdStartedAt).getTime() + HOLD_MINUTES * 60000 - Date.now()) / 1000));

const sessionLabel = (mins) => (mins < 12 * 60 ? 'Morning' : mins < 16 * 60 ? 'Afternoon' : 'Evening');

// Day grid shared by reception and public booking: schedule slots + live bookings.
// Slot status: available | booked | unavailable | break. Bookings outside the schedule are kept
// (never silently dropped) and flagged `outsideSchedule`.
export const getSlotGrid = (doctorId, dateKey, { ignoreAppointmentId } = {}) => {
  const doctor = getDoctor(doctorId);
  if (!doctor) return null;
  const schedule = getBaseSchedule(doctor.id, dateKey);
  const bookings = activeAppointments().filter(
    (a) => a.doctorId === doctor.id && a.date === dateKey && a.id !== ignoreAppointmentId && blocksSlot(a),
  );
  const byTime = new Map(bookings.map((a) => [a.time, a]));
  const slots = (schedule.slots || []).map((slot) => {
    const time24 = to24h(slot.time);
    const appointment = byTime.get(time24) || null;
    byTime.delete(time24);
    let status = slot.status || 'available';
    let derivedUnavailable = false;
    if (appointment) status = 'booked';
    else if (!schedule.isAvailable && status === 'available') {
      status = 'unavailable';
      derivedUnavailable = true; // comes from the whole-day setting, not from this slot
    }
    return { ...slot, time24, status, appointment, derivedUnavailable };
  });
  byTime.forEach((appointment, time24) => {
    slots.push({
      id: `slot-out-${time24}`, time: to12h(time24), time24, status: 'booked', sessionName: 'Outside schedule',
      isCustom: true, outsideSchedule: true, appointment,
    });
  });
  slots.sort((a, b) => a.time24.localeCompare(b.time24));
  return { schedule, slots };
};

export const getSlots = (doctorId, dateKey, opts = {}) => {
  const grid = getSlotGrid(doctorId, dateKey, opts);
  if (!grid || !grid.schedule.isAvailable) return [];
  const isToday = dateKey === todayKey();
  const cutoff = nowMinutes() + SAME_DAY_BUFFER_MINUTES;
  return grid.slots
    .filter((s) => !s.outsideSchedule && s.status !== 'break')
    .map((s) => {
      const m = toMinutes(s.time24);
      const past = isToday && m < cutoff;
      return { time: s.time24, session: sessionLabel(m), available: !past && s.status === 'available', past };
    });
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
  if (!doctor || !doctor.isActive || !doctor.onlineBooking) throw new Error('Selected doctor is not available for online booking.');
  const patient = getPatient(uhid);
  if (!patient) throw new Error('Selected patient profile was not found.');
  if (!isUpcomingDate(date)) throw new Error('Choose a date within the booking window.');
  const slot = getSlots(doctorId, date).find((s) => s.time === time);
  if (!slot) throw new Error('This time is not part of the doctor’s schedule.');
  if (!slot.available) throw new Error('Sorry, this slot was just taken. Please pick another time.');
  const clash = activeAppointments().find(
    (a) => a.uhid === uhid && a.doctorId === doctorId && a.date === date && blocksSlot(a),
  );
  if (clash) {
    throw new Error(`${patientDisplayName(patient)} already has appointment ${clash.id} with this doctor on this date.`);
  }

  const now = new Date().toISOString();
  const id = newAppointmentId();
  return insert(KEY, {
    id,
    ref: id,
    source: 'online',
    receptionStatus: 'New',
    receptionHistory: [{ status: 'New', at: now, by: 'Online booking' }],
    tokenNumber: null,
    reason: '',
    receptionNotes: [],
    contactLog: [],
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

export const getAppointment = (id) => activeAppointments().find((a) => a.id === id || a.ref === id) || null;

const byDateDesc = (a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`);
const byDateAsc = (a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);

export const listAppointmentsForMobile = (mobile) => activeAppointments().filter((a) => a.mobile === mobile).sort(byDateDesc);

export const listAppointmentsForUhid = (uhid) => activeAppointments().filter((a) => a.uhid === uhid).sort(byDateDesc);

// Doctors only ever see their own appointments that are paid online or booked at the desk.
export const listAppointmentsForDoctor = (doctorId) =>
  activeAppointments().filter((a) => a.doctorId === doctorId && visibleToDoctors(a)).sort(byDateAsc);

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
    receptionStatus: 'Cancelled',
    receptionHistory: [...(a.receptionHistory || []), { status: 'Cancelled', at: now, by: 'Patient', note: 'Cancelled by patient online' }],
    paymentStatus: a.paymentStatus === 'paid' ? 'refund_initiated' : a.paymentStatus === 'pending' ? 'not_paid' : a.paymentStatus,
    statusHistory: [...a.statusHistory, { status: STATUS.CANCELLED, at: now, by: 'Patient' }],
  }));
};

const assertDoctorOwns = (id, doctorId) => {
  const appt = getAppointment(id);
  if (!appt || appt.doctorId !== doctorId) throw new Error('This appointment is not assigned to you.');
  if (!visibleToDoctors(appt)) throw new Error('Appointment is not confirmed.');
  return appt;
};

export const updateVisitStatus = (id, doctorId, status) => {
  const appt = assertDoctorOwns(id, doctorId);
  if (!VISIT_FLOW.includes(status)) throw new Error('Unknown visit status.');
  if (appt.status === status) return appt;
  if ([STATUS.CANCELLED, STATUS.NO_SHOW].includes(appt.status)) throw new Error('This appointment is closed.');
  const doctor = getDoctor(doctorId);
  const now = new Date().toISOString();
  return update(KEY, id, (a) => {
    // A completed consultation means the patient attended: reflect it at reception.
    const markVisited = status === STATUS.COMPLETED && ['New', 'Called', 'Confirmed'].includes(a.receptionStatus);
    return {
      status,
      statusHistory: [...a.statusHistory, { status, at: now, by: doctor.name }],
      ...(markVisited && {
        receptionStatus: 'Visited',
        receptionHistory: [...(a.receptionHistory || []), { status: 'Visited', at: now, by: doctor.name, note: 'Consultation completed' }],
      }),
    };
  });
};

// Sequential OPD token per doctor per date. Tokens ever issued for that queue (including
// cancelled appointments and tokens moved away by referral) are never reused.
export const usedTokensFor = (doctorId, date) => {
  const used = new Set();
  list(KEY).forEach((a) => {
    if (a.doctorId === doctorId && a.date === date && a.tokenNumber != null) used.add(Number(a.tokenNumber));
    (a.tokenHistory || []).forEach((t) => {
      if (t.doctorId === doctorId && t.date === date) used.add(Number(t.token));
    });
  });
  return used;
};

export const nextTokenFor = (doctorId, date) => {
  const used = usedTokensFor(doctorId, date);
  return used.size ? Math.max(...used) + 1 : 1;
};

// ---------------------------------------------------------------------------
// Referral: the assigned doctor hands the appointment to another doctor of the
// same speciality (e.g. on leave / in emergency surgery). The referring doctor keeps
// read-only visibility; patient and both doctors see the referral history.
// ---------------------------------------------------------------------------

export const REFERABLE_STATUSES = [STATUS.SCHEDULED, STATUS.CHECKED_IN, STATUS.WAITING];

export const latestReferral = (appt) => (appt.referrals?.length ? appt.referrals[appt.referrals.length - 1] : null);

export const canRefer = (appt, doctorId) =>
  appt.doctorId === doctorId && visibleToDoctors(appt) && REFERABLE_STATUSES.includes(appt.status);

// Same-speciality doctors, with whether they are free at the appointment's current slot.
export const getReferralTargets = (appt) => {
  const current = getDoctor(appt.doctorId);
  return listDoctors().filter((d) => d.specialityId === current.specialityId && d.id !== appt.doctorId).map((d) => {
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
  const clash = activeAppointments().find(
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
  // A confirmed patient gets a fresh sequential token in the new doctor's queue; the old one is kept in history.
  const token = appt.tokenNumber != null ? nextTokenFor(to.id, date) : null;
  return update(KEY, id, (a) => ({
    ...(token != null && {
      tokenNumber: token,
      tokenHistory: [...(a.tokenHistory || []), { doctorId: a.doctorId, date: a.date, token: a.tokenNumber, replacedAt: now }],
    }),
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
  activeAppointments()
    .filter((a) => a.doctorId !== doctorId && visibleToDoctors(a) && (a.referrals || []).some((r) => r.fromDoctorId === doctorId))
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
