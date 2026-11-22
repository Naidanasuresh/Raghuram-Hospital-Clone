// src/services/portal/schedule.js
// Doctor day schedules: the ONE availability store shared by reception and public booking.
// Records live in the existing mock-service key `srh_doctor_availability_v1`, keyed
// `${doctorId}_${date}`, in the existing 12-hour format ("09:30 AM"). When no record has been
// saved for a day, the doctor's weekly OPD template from the doctor directory is used.
// Bookings are overlaid by appointments.js (getSlotGrid); this module never reads appointments.

import { getItem, setItem, STORAGE_KEYS } from '../mock/localStorageAdapter';
import { getDoctor } from '../../data/portal/doctors';
import { parseDateKey, toMinutes, fromMinutes } from './dates';

export const to12h = (time24) => {
  const [h, m] = time24.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${String(((h + 11) % 12) + 1).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
};

export const to24h = (time12) => {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec((time12 || '').trim());
  if (!match) return (time12 || '').trim();
  let h = Number(match[1]) % 12;
  if (match[3].toUpperCase() === 'PM') h += 12;
  return `${String(h).padStart(2, '0')}:${match[2]}`;
};

const sessionName = (startMinutes) => (startMinutes < 12 * 60 ? 'Morning OPD' : startMinutes < 16 * 60 ? 'Afternoon OPD' : 'Evening OPD');

export const buildSlots = (sessions, slotDuration) => {
  const slots = [];
  sessions.filter((s) => !s.isBreak).forEach((s) => {
    const start = toMinutes(to24h(s.startTime));
    const end = toMinutes(to24h(s.endTime));
    for (let m = start; m + slotDuration <= end; m += slotDuration) {
      const time = to12h(fromMinutes(m));
      slots.push({ id: `slot-${fromMinutes(m).replace(':', '')}`, time, status: 'available', sessionName: s.name, isCustom: false });
    }
  });
  return slots;
};

export const defaultSchedule = (doctor, date) => {
  const works = doctor.schedule.days.includes(parseDateKey(date).getDay());
  const sessions = [];
  doctor.schedule.sessions.forEach((s, i) => {
    if (i > 0) {
      const prevEnd = doctor.schedule.sessions[i - 1].end;
      if (toMinutes(s.start) > toMinutes(prevEnd)) {
        sessions.push({ id: `break-${i}`, name: 'Break / Lunch', startTime: to12h(prevEnd), endTime: to12h(s.start), isBreak: true });
      }
    }
    sessions.push({ id: `session-${i}`, name: sessionName(toMinutes(s.start)), startTime: to12h(s.start), endTime: to12h(s.end), isBreak: false });
  });
  return {
    doctorId: doctor.id,
    doctorName: doctor.name,
    date,
    isAvailable: works,
    unavailableReason: works ? '' : 'Weekly day off',
    isDayOff: !works,
    slotDuration: doctor.slotMinutes,
    sessions,
    slots: works ? buildSlots(sessions, doctor.slotMinutes) : [],
    configured: false,
    updatedAt: null,
    updatedBy: 'system',
  };
};

const scheduleKey = (doctorId, date) => `${doctorId}_${date}`;

// Saved record for the day, or the weekly template. No booking information.
export const getBaseSchedule = (doctorId, date) => {
  const doctor = getDoctor(doctorId);
  if (!doctor) return null;
  const saved = getItem(STORAGE_KEYS.DOCTOR_AVAILABILITY, {})[scheduleKey(doctor.id, date)];
  if (!saved) return defaultSchedule(doctor, date);
  return { ...saved, doctorId: doctor.id, doctorName: doctor.name, configured: true };
};

// Persists a day record. Validation and conflict checks are done by the caller (mock service).
export const writeSchedule = (doctorId, date, record) => {
  const all = getItem(STORAGE_KEYS.DOCTOR_AVAILABILITY, {});
  const next = { ...all, [scheduleKey(doctorId, date)]: record };
  setItem(STORAGE_KEYS.DOCTOR_AVAILABILITY, next);
  const check = getItem(STORAGE_KEYS.DOCTOR_AVAILABILITY, {})[scheduleKey(doctorId, date)];
  if (!check || check.updatedAt !== record.updatedAt) {
    throw new Error('The schedule could not be saved (browser storage unavailable or full).');
  }
  return record;
};
