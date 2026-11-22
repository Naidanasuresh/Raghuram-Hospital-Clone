/**
 * @file mockDataService.js
 * Mock data service adapter implementing the complete Sri Raghurama Hospital data contract.
 * Backed by browser localStorage so edits survive page refreshes.
 */

import { getItem, setItem, STORAGE_KEYS } from './localStorageAdapter';
import {
  INITIAL_HOSPITAL_INFO,
  INITIAL_DOCTORS,
  INITIAL_SERVICES,
  INITIAL_FACILITIES,
  INITIAL_STAFF,
  INITIAL_AUDIT_LOG,
  INITIAL_SETTINGS
} from './initialSeed';
import { getDoctor as getOpdDoctor, listDoctors as listOpdDoctors, resolveDoctorId } from '../../data/portal/doctors';
import { getSpeciality } from '../../data/portal/specialities';
import {
  getAppointment as getUnifiedAppointment,
  getSlotGrid,
  getSlots as getUnifiedSlots,
  blocksSlot,
  effectiveStatus,
  STATUS_LABELS
} from '../portal/appointments';
import {
  changeReceptionStatus,
  assignTokenNumber,
  addReceptionNote,
  recordAppointmentContact as recordUnifiedContact,
  createDeskAppointment,
  archiveAppointment,
  listForReception,
  receptionStatusOf
} from '../portal/reception';
import {
  listTransactionsForAppointment,
  getCoupons as portalGetCoupons,
  saveCoupon as portalSaveCoupon,
  deleteCoupon as portalDeleteCoupon,
  toggleCouponActive as portalToggleCouponActive
} from '../portal/payments';
import {
  getPatient,
  patientAge,
  listAllPatients as portalListAllPatients,
  updatePatientDemographics as portalUpdatePatientDemographics,
  registerPatient as portalRegisterPatient
} from '../portal/patients';
import { to12h, to24h, buildSlots, defaultSchedule, writeSchedule } from '../portal/schedule';
import { isLegacySeedRecord } from '../portal/migrations';
import { SLOT_DURATIONS as SLOT_DURATION_OPTIONS } from '../../types/dataTypes';

// ==============================================================================
// 1. HOSPITAL INFO
// ==============================================================================

export const getHospitalInfo = async () => {
  return getItem(STORAGE_KEYS.HOSPITAL_INFO, INITIAL_HOSPITAL_INFO);
};

export const saveHospitalInfo = async (updatedInfo, updatedBy = 'admin') => {
  const current = await getHospitalInfo();
  const merged = { ...current, ...updatedInfo };
  setItem(STORAGE_KEYS.HOSPITAL_INFO, merged);

  await logAuditAction(
    updatedBy,
    'HOSPITAL_INFO_UPDATED',
    'hospital_info',
    'hospital',
    `Updated hospital contact and profile information.`
  );

  return merged;
};

// ==============================================================================
// 2. DOCTORS MANAGEMENT
// ==============================================================================

export const getDoctors = async ({ includeInactive = true } = {}) => {
  let doctors = getItem(STORAGE_KEYS.DOCTORS, INITIAL_DOCTORS);
  // Ensure any newly added core doctors from INITIAL_DOCTORS exist in storage
  const existingIds = new Set(doctors.map((d) => d.id));
  const missingDoctors = INITIAL_DOCTORS.filter((d) => !existingIds.has(d.id));
  if (missingDoctors.length > 0) {
    doctors = [...doctors, ...missingDoctors];
    setItem(STORAGE_KEYS.DOCTORS, doctors);
  }
  if (!includeInactive) {
    return doctors.filter((doc) => doc.isActive !== false);
  }
  return doctors;
};

export const getDoctorById = async (id) => {
  const doctors = await getDoctors({ includeInactive: true });
  return doctors.find((doc) => doc.id === id) || null;
};

export const saveDoctor = async (doctorData, updatedBy = 'admin') => {
  const doctors = await getDoctors({ includeInactive: true });
  let updatedList;
  let action;

  if (doctorData.id) {
    // Edit existing doctor
    const index = doctors.findIndex((d) => d.id === doctorData.id);
    if (index !== -1) {
      updatedList = [...doctors];
      updatedList[index] = {
        ...updatedList[index],
        ...doctorData,
        updatedAt: new Date().toISOString()
      };
      action = 'DOCTOR_UPDATED';
    } else {
      updatedList = [...doctors, { ...doctorData, createdAt: new Date().toISOString() }];
      action = 'DOCTOR_CREATED';
    }
  } else {
    // New doctor
    const newId = `doctor-${doctors.length + 1}`;
    const newDoc = {
      ...doctorData,
      id: newId,
      isActive: doctorData.isActive ?? true,
      createdAt: new Date().toISOString()
    };
    updatedList = [...doctors, newDoc];
    action = 'DOCTOR_CREATED';
    doctorData.id = newId;
  }

  setItem(STORAGE_KEYS.DOCTORS, updatedList);

  await logAuditAction(
    updatedBy,
    action,
    'doctor',
    doctorData.id,
    `${action === 'DOCTOR_CREATED' ? 'Added new' : 'Updated'} doctor profile for ${doctorData.name}.`
  );

  return doctorData;
};

export const toggleDoctorActive = async (doctorId, isActive, updatedBy = 'admin') => {
  const doctors = await getDoctors({ includeInactive: true });
  const updatedList = doctors.map((doc) =>
    doc.id === doctorId ? { ...doc, isActive, updatedAt: new Date().toISOString() } : doc
  );
  setItem(STORAGE_KEYS.DOCTORS, updatedList);

  const doc = doctors.find((d) => d.id === doctorId);
  await logAuditAction(
    updatedBy,
    'DOCTOR_VISIBILITY_TOGGLED',
    'doctor',
    doctorId,
    `Set doctor ${doc?.name || doctorId} active state to ${isActive ? 'ACTIVE' : 'INACTIVE'}.`
  );

  return true;
};

export const deleteDoctor = async (doctorId, updatedBy = 'admin') => {
  const doctors = await getDoctors({ includeInactive: true });
  const doc = doctors.find((d) => d.id === doctorId);
  const updatedList = doctors.filter((d) => d.id !== doctorId);
  setItem(STORAGE_KEYS.DOCTORS, updatedList);

  await logAuditAction(
    updatedBy,
    'DOCTOR_DELETED',
    'doctor',
    doctorId,
    `Removed doctor ${doc?.name || doctorId} from faculty.`
  );

  return true;
};

// ==============================================================================
// 3. SERVICES & FACILITIES
// ==============================================================================

export const getServices = async () => {
  let services = getItem(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
  const existingIds = new Set(services.map((s) => s.id));
  const missingServices = INITIAL_SERVICES.filter((s) => !existingIds.has(s.id));
  if (missingServices.length > 0) {
    services = [...services, ...missingServices];
    setItem(STORAGE_KEYS.SERVICES, services);
  }
  return services;
};

export const saveServices = async (servicesList, updatedBy = 'admin') => {
  setItem(STORAGE_KEYS.SERVICES, servicesList);
  await logAuditAction(
    updatedBy,
    'SERVICES_UPDATED',
    'services',
    'services_list',
    'Updated clinical services list and ordering.'
  );
  return servicesList;
};

export const getFacilities = async () => {
  return getItem(STORAGE_KEYS.FACILITIES, INITIAL_FACILITIES);
};

export const saveFacilities = async (facilitiesList, updatedBy = 'admin') => {
  setItem(STORAGE_KEYS.FACILITIES, facilitiesList);
  await logAuditAction(
    updatedBy,
    'FACILITIES_UPDATED',
    'facilities',
    'facilities_list',
    'Updated hospital facilities cards and details.'
  );
  return facilitiesList;
};

// ==============================================================================
// 4. APPOINTMENTS & CLINICAL WORKFLOW
// All appointment functions are an adapter over the ONE unified appointment store
// (src/services/portal/appointments.js + reception.js). Online bookings, walk-ins,
// doctor updates and patient actions all live there. Returned records keep the
// existing service shape (ref, slot "10:00 AM", phone, status, tokenNumber, ...) and
// add the unified fields (uhid, paymentStatus, payment, clinicalStatus, ...).
// ==============================================================================

const RECEPTION_BADGE_STATUS = (a) => receptionStatusOf(a);

export const toServiceAppointment = (a) => {
  if (!a) return null;
  const doctor = getOpdDoctor(a.doctorId);
  const patient = a.uhid ? getPatient(a.uhid) : null;
  return {
    ...a,
    ref: a.ref || a.id,
    slot: to12h(a.time),
    phone: a.mobile,
    status: RECEPTION_BADGE_STATUS(a),
    clinicalStatus: a.status,
    clinicalStatusLabel: STATUS_LABELS[effectiveStatus(a)] || a.status,
    tokenNumber: a.tokenNumber ?? null,
    source: a.source || 'online',
    reason: a.reason || '',
    notes: (a.receptionNotes || []).map((n) => n.text).join(' | '),
    receptionNotes: a.receptionNotes || [],
    contactLog: a.contactLog || [],
    receptionHistory: a.receptionHistory || [],
    doctorName: doctor?.name || a.doctorName,
    doctorImage: doctor?.image || null,
    specialityName: getSpeciality(a.specialityId || doctor?.specialityId)?.name || '',
    room: a.room || doctor?.room || '',
    patientAge: patient ? patientAge(patient) : '',
    patientGender: patient?.gender || '',
    paymentStatus: a.paymentStatus,
    transactions: listTransactionsForAppointment(a.id),
    isDemo: Boolean(a.isDemo),
    updatedAt: a.updatedAt || a.createdAt,
    updatedBy: a.updatedBy || '',
  };
};

export const getAppointments = async (filters = {}) => {
  let appointments = listForReception().map(toServiceAppointment);

  if (filters.doctorId) appointments = appointments.filter((apt) => apt.doctorId === filters.doctorId);
  if (filters.date) appointments = appointments.filter((apt) => apt.date === filters.date);
  if (filters.status) appointments = appointments.filter((apt) => apt.status === filters.status);
  if (filters.search) {
    const q = filters.search.trim().toLowerCase();
    const digits = q.replace(/\D/g, '');
    appointments = appointments.filter(
      (apt) =>
        apt.patientName?.toLowerCase().includes(q) ||
        (digits.length >= 3 && apt.phone?.includes(digits)) ||
        apt.ref?.toLowerCase().includes(q) ||
        apt.uhid?.includes(q) ||
        apt.doctorName?.toLowerCase().includes(q)
    );
  }
  return appointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

export const getAppointmentById = async (id) => {
  const appt = getUnifiedAppointment(id);
  if (!appt) throw new Error(`Appointment ${id} was not found. Check the appointment reference.`);
  return toServiceAppointment(appt);
};

// Desk booking (walk-in / phone / follow-up). Online bookings go through the public booking flow.
export const createAppointment = async (appointmentData) => {
  const actor = appointmentData.updatedBy || 'receptionist';
  const { appointment, patient, reusedPatient } = createDeskAppointment({
    uhid: appointmentData.uhid,
    patientName: appointmentData.patientName,
    mobile: (appointmentData.phone || '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, ''),
    ageYears: appointmentData.age,
    gender: appointmentData.gender,
    doctorId: appointmentData.doctorId,
    date: appointmentData.date,
    time: to24h(appointmentData.slot || appointmentData.time || ''),
    reason: appointmentData.reason || '',
    notes: appointmentData.notes || '',
    source: appointmentData.source === 'online' ? 'walkin' : appointmentData.source || 'walkin',
    actor,
    followUpId: appointmentData.followUpId || null,
  });

  await logAuditAction(
    actor,
    'APPOINTMENT_CREATED',
    'appointment',
    appointment.id,
    `Created ${appointment.source} appointment ${appointment.ref} for ${appointment.patientName} (UHID ${patient.uhid}${reusedPatient ? ', existing patient record' : ', new patient record'}) with ${appointment.doctorName} on ${appointment.date} at ${to12h(appointment.time)}.`
  );
  return { ...toServiceAppointment(appointment), reusedPatient };
};

export const updateAppointmentStatus = async (id, newStatus, updatedBy = 'receptionist', note = '') => {
  const { appointment, previousStatus, tokenAssigned } = changeReceptionStatus(id, newStatus, { actor: updatedBy, note });
  if (previousStatus !== newStatus) {
    await logAuditAction(
      updatedBy,
      newStatus === 'Confirmed' ? 'APPOINTMENT_CONFIRMED' : newStatus === 'Cancelled' ? 'APPOINTMENT_CANCELLED' : 'STATUS_CHANGE',
      'appointment',
      appointment.id,
      `Changed ${appointment.patientName} (${appointment.ref}) from ${previousStatus} to ${newStatus}.${note ? ` Note: ${note}` : ''}`
    );
  }
  if (tokenAssigned != null) {
    await logAuditAction(
      updatedBy,
      'TOKEN_ASSIGNED',
      'appointment',
      appointment.id,
      `Assigned OPD token #${tokenAssigned} to ${appointment.patientName} for ${appointment.doctorName} on ${appointment.date}.`
    );
  }
  return toServiceAppointment(appointment);
};

// Assigns the next sequential token (or a specific unused one) to a confirmed appointment.
export const assignToken = async (id, customToken = null, updatedBy = 'receptionist') => {
  const appointment = assignTokenNumber(id, customToken, updatedBy);
  await logAuditAction(
    updatedBy,
    'TOKEN_ASSIGNED',
    'appointment',
    appointment.id,
    `Assigned OPD token #${appointment.tokenNumber} to ${appointment.patientName}.`
  );
  return toServiceAppointment(appointment);
};

export const updateAppointmentNotes = async (id, note, updatedBy = 'receptionist') => {
  const appointment = addReceptionNote(id, note, updatedBy);
  await logAuditAction(updatedBy, 'APPOINTMENT_NOTE_ADDED', 'appointment', appointment.id, `Added reception note for ${appointment.patientName}: ${note.trim()}`);
  return toServiceAppointment(appointment);
};

export const recordAppointmentContact = async (id, contact, updatedBy = 'receptionist') => {
  const appointment = recordUnifiedContact(id, { ...contact, actor: updatedBy });
  await logAuditAction(
    updatedBy,
    contact.channel === 'whatsapp' ? 'WHATSAPP_APPOINTMENT_MESSAGE' : 'PATIENT_CALL_LOGGED',
    'appointment',
    appointment.id,
    `${contact.channel === 'whatsapp' ? 'WhatsApp' : 'Call'} for ${appointment.patientName}: ${contact.outcome}.${contact.note ? ` ${contact.note}` : ''}`
  );
  return toServiceAppointment(appointment);
};

// Payment information (simulated demo gateway) for an appointment.
export const getAppointmentPayments = async (id) => {
  const appt = getUnifiedAppointment(id);
  if (!appt) throw new Error(`Appointment ${id} was not found.`);
  return { appointment: toServiceAppointment(appt), transactions: listTransactionsForAppointment(appt.id), simulated: true };
};

// Reception and admin both use the OPD doctor directory (real hospital doctors + online consultants).
export const getOpdDoctors = async ({ includeInactive = false } = {}) =>
  listOpdDoctors({ includeInactive }).map((d) => ({
    ...d,
    role: d.designation,
    imagePath: d.image,
    opdRoom: d.room,
    departmentId: d.specialityId,
    departmentName: getSpeciality(d.specialityId)?.name || '',
    specialization: d.designation,
  }));

// ==============================================================================
// 5. CLINICAL STATS & OVERVIEW METRICS (computed from the unified store)
// ==============================================================================

export const getStats = async (dateStr = null) => {
  const appointments = await getAppointments();
  const targetDate = dateStr || getLocalDateString(new Date());
  const todayApts = appointments.filter((a) => a.date === targetDate);
  const count = (s) => todayApts.filter((a) => a.status === s).length;
  const total = todayApts.length;
  const confirmed = todayApts.filter((a) => a.status === 'Confirmed' || a.status === 'Visited').length;
  const noShow = count('NoShow');

  const doctorMap = {};
  todayApts.forEach((apt) => {
    if (!doctorMap[apt.doctorId]) {
      doctorMap[apt.doctorId] = { doctorId: apt.doctorId, doctorName: apt.doctorName, total: 0, confirmed: 0, visited: 0, new: 0, cancelled: 0, tokens: [] };
    }
    const row = doctorMap[apt.doctorId];
    row.total += 1;
    if (apt.status === 'Confirmed') row.confirmed += 1;
    if (apt.status === 'Visited') row.visited += 1;
    if (apt.status === 'New') row.new += 1;
    if (apt.status === 'Cancelled') row.cancelled += 1;
    if (apt.tokenNumber) row.tokens.push(apt.tokenNumber);
  });

  return {
    date: targetDate,
    total,
    confirmed,
    visited: count('Visited'),
    newRequests: count('New'),
    called: count('Called'),
    cancelled: count('Cancelled'),
    noShow,
    confirmationRate: total > 0 ? Math.round((confirmed / total) * 100) : 0,
    noShowRate: total > 0 ? Math.round((noShow / total) * 100) : 0,
    doctorBreakdown: Object.values(doctorMap)
  };
};

// ==============================================================================
// 6. STAFF ROSTER & MANAGEMENT
// ==============================================================================

export const getStaff = async () => {
  return getItem(STORAGE_KEYS.STAFF, INITIAL_STAFF);
};

export const saveStaff = async (staffMember, updatedBy = 'admin') => {
  const staffList = await getStaff();
  let updatedList;

  if (staffMember.id) {
    updatedList = staffList.map((s) => (s.id === staffMember.id ? { ...s, ...staffMember } : s));
  } else {
    const newStaff = {
      ...staffMember,
      id: `staff-${Date.now()}`,
      isActive: true,
      createdAt: new Date().toISOString()
    };
    updatedList = [...staffList, newStaff];
    staffMember = newStaff;
  }

  setItem(STORAGE_KEYS.STAFF, updatedList);

  await logAuditAction(
    updatedBy,
    'STAFF_UPDATED',
    'staff',
    staffMember.id,
    `Updated staff record for ${staffMember.name} (${staffMember.role}).`
  );

  return staffMember;
};

export const toggleStaffActive = async (staffId, isActive, updatedBy = 'admin') => {
  const staffList = await getStaff();
  const staff = staffList.find((s) => s.id === staffId);
  const updatedList = staffList.map((s) =>
    s.id === staffId ? { ...s, isActive } : s
  );
  setItem(STORAGE_KEYS.STAFF, updatedList);

  await logAuditAction(
    updatedBy,
    'STAFF_STATUS_TOGGLED',
    'staff',
    staffId,
    `Set staff account ${staff?.name || staffId} active status to ${isActive ? 'ACTIVE' : 'INACTIVE'}.`
  );

  return true;
};

export const deleteStaff = async (staffId, updatedBy = 'admin') => {
  const staffList = await getStaff();
  const staff = staffList.find((s) => s.id === staffId);
  const updatedList = staffList.filter((s) => s.id !== staffId);
  setItem(STORAGE_KEYS.STAFF, updatedList);

  await logAuditAction(
    updatedBy,
    'STAFF_DELETED',
    'staff',
    staffId,
    `Removed staff account for ${staff?.name || staffId}.`
  );

  return true;
};

// Admin removal is a soft archive: hidden from lists, never physically deleted (patient history).
export const deleteAppointment = async (appointmentId, updatedBy = 'admin', reason = '') => {
  const archived = archiveAppointment(appointmentId, updatedBy, reason);
  await logAuditAction(
    updatedBy,
    'APPOINTMENT_ARCHIVED',
    'appointment',
    archived.id,
    `Archived appointment ${archived.ref || archived.id} for ${archived.patientName}.${reason ? ` Reason: ${reason}` : ''} The record is retained.`
  );
  return true;
};

// ==============================================================================
// 7. SETTINGS & CLINIC CONFIGURATION
// ==============================================================================

export const getSettings = async () => {
  return getItem(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
};

export const saveSettings = async (settingsData, updatedBy = 'admin') => {
  const current = await getSettings();
  const merged = { ...current, ...settingsData };
  setItem(STORAGE_KEYS.SETTINGS, merged);

  await logAuditAction(
    updatedBy,
    'SETTINGS_UPDATED',
    'settings',
    'clinic_settings',
    `Updated clinic operational settings and slot configurations.`
  );

  return merged;
};

// ==============================================================================
// 7. AUDIT TRAIL
// ==============================================================================

export const getAuditLog = async (filters = {}) => {
  let log = getItem(STORAGE_KEYS.AUDIT, INITIAL_AUDIT_LOG);

  if (filters.actor) {
    log = log.filter((entry) => entry.actor === filters.actor);
  }

  if (filters.targetType) {
    log = log.filter((entry) => entry.targetType === filters.targetType);
  }

  // Most recent first
  return log.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
};

export const logAuditAction = async (actor, action, targetType, targetId, details) => {
  const log = getItem(STORAGE_KEYS.AUDIT, INITIAL_AUDIT_LOG);
  const newEntry = {
    id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    actor: actor || 'system',
    action,
    targetType,
    targetId,
    details
  };

  // Audit history is append-only: never truncated or overwritten.
  setItem(STORAGE_KEYS.AUDIT, [newEntry, ...log]);
  return newEntry;
};

// Object-style alias: createAuditLog({ actor, action, targetType, targetId, details })
export const createAuditLog = async ({ actor, action, targetType, targetId, details }) =>
  logAuditAction(actor, action, targetType, targetId, details);

// ==============================================================================
// 8. DOCTOR AVAILABILITY & SLOTS MANAGEMENT
// One schedule store (`srh_doctor_availability_v1`) drives BOTH the reception schedule
// manager and the public online-booking page (services/portal/schedule.js).
// Booked slots come live from the unified appointment store.
// ==============================================================================

/**
 * Converts a 12-hour time string (e.g. "09:30 AM", "01:00 PM") to total minutes from midnight.
 */
export const timeStringToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const parts = timeStr.trim().split(/\s+/);
  if (parts.length < 2) return 0;
  const [timePart, meridiem] = parts;
  const [hStr, mStr] = timePart.split(':');
  let hours = parseInt(hStr, 10);
  const minutes = parseInt(mStr || '0', 10);
  const isPM = meridiem.toUpperCase() === 'PM';
  const isAM = meridiem.toUpperCase() === 'AM';

  if (isPM && hours < 12) hours += 12;
  if (isAM && hours === 12) hours = 0;

  return hours * 60 + minutes;
};

/**
 * Converts total minutes from midnight to a standard 12-hour time string (e.g. "09:30 AM").
 */
export const minutesToTimeString = (totalMinutes) => {
  const normalized = Math.max(0, totalMinutes % (24 * 60));
  let hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  const meridiem = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${meridiem}`;
};

/**
 * Generate slots for the given sessions (non-break sessions only) at the given duration.
 */
export const generateDefaultSlots = (slotDuration = 30, sessions = null) =>
  buildSlots(
    sessions || [
      { name: 'Morning OPD', startTime: '09:30 AM', endTime: '01:00 PM', isBreak: false },
      { name: 'Evening OPD', startTime: '05:00 PM', endTime: '08:30 PM', isBreak: false },
    ],
    Number(slotDuration)
  );

const CONFIRMED_LIKE = (a) =>
  ['Confirmed', 'Visited'].includes(receptionStatusOf(a)) ||
  ['checked_in', 'waiting', 'in_consultation', 'completed'].includes(a.status);

const describeBooking = (a) => `${to12h(a.time)} – ${a.patientName} (Ref ${a.ref || a.id}, ${receptionStatusOf(a)})`;

/**
 * Get doctor daily availability (schedule + live bookings) in the service shape.
 */
export const getDoctorAvailability = async (doctorId, date) => {
  const grid = getSlotGrid(doctorId, date);
  if (!grid) throw new Error('Doctor record was not found.');
  const { schedule, slots } = grid;
  return {
    doctorId: schedule.doctorId,
    doctorName: schedule.doctorName,
    date,
    isAvailable: schedule.isAvailable,
    unavailableReason: schedule.unavailableReason || '',
    isDayOff: Boolean(schedule.isDayOff),
    configured: Boolean(schedule.configured),
    slotDuration: schedule.slotDuration,
    sessions: schedule.sessions || [],
    slots: slots.map((s) => ({
      id: s.id,
      time: s.time,
      status: s.status,
      sessionName: s.sessionName,
      isCustom: Boolean(s.isCustom),
      outsideSchedule: Boolean(s.outsideSchedule),
      derivedUnavailable: Boolean(s.derivedUnavailable),
      blockReason: s.blockReason || '',
      ...(s.appointment && {
        appointmentId: s.appointment.id,
        patientName: s.appointment.patientName,
        appointmentRef: s.appointment.ref || s.appointment.id,
        appointmentStatus: receptionStatusOf(s.appointment),
        tokenNumber: s.appointment.tokenNumber ?? null,
      }),
    })),
    updatedAt: schedule.updatedAt,
    updatedBy: schedule.updatedBy,
  };
};

/**
 * Save / configure a doctor's schedule for a date.
 * - Confirmed appointments can never lose their slot (throws).
 * - Pending requests (New / Called) need explicit acknowledgement: pass
 *   options.acknowledgePending = true after warning the receptionist. They are preserved,
 *   never cancelled or moved, and stay visible as "outside schedule" bookings.
 */
export const saveDoctorAvailability = async (doctorId, date, scheduleData, actor = 'receptionist', options = {}) => {
  const todayStr = getLocalDateString(new Date());
  if (date < todayStr) throw new Error('Past schedules cannot be modified.');
  const doctor = getOpdDoctor(doctorId);
  if (!doctor) throw new Error('Doctor record was not found.');

  const slotDuration = Number(scheduleData.slotDuration);
  if (!SLOT_DURATION_OPTIONS.includes(slotDuration)) throw new Error('Slot duration must be 15, 20, 30 or 60 minutes.');
  const sessions = (scheduleData.sessions || []).map((s) => ({ ...s }));
  for (const s of sessions) {
    if (timeStringToMinutes(s.startTime) >= timeStringToMinutes(s.endTime)) {
      throw new Error(`Session "${s.name || 'OPD'}" must end after it starts.`);
    }
  }
  const isAvailable = scheduleData.isAvailable !== false;
  if (!isAvailable && !(scheduleData.unavailableReason || '').trim()) {
    throw new Error('Enter a reason when marking the doctor unavailable (e.g. leave, day off).');
  }

  // Store only the schedule itself; bookings are always derived live.
  const seen = new Set();
  const slots = (scheduleData.slots || [])
    .filter((s) => !s.outsideSchedule)
    .map((s) => ({
      id: s.id || `slot-${to24h(s.time).replace(':', '')}`,
      time: minutesToTimeString(timeStringToMinutes(s.time)),
      status: ['unavailable', 'break'].includes(s.status) && !(s.derivedUnavailable && s.status === 'unavailable') ? s.status : 'available',
      sessionName: s.sessionName || 'OPD',
      isCustom: Boolean(s.isCustom),
      ...(s.blockReason && { blockReason: s.blockReason }),
    }))
    .filter((s) => (seen.has(s.time) ? false : seen.add(s.time)))
    .sort((a, b) => timeStringToMinutes(a.time) - timeStringToMinutes(b.time));

  const bookable = new Set(isAvailable ? slots.filter((s) => s.status === 'available').map((s) => to24h(s.time)) : []);
  const displaced = listForReception().filter(
    (a) => a.doctorId === doctor.id && a.date === date && blocksSlot(a) && !bookable.has(a.time)
  );
  const confirmed = displaced.filter(CONFIRMED_LIKE);
  if (confirmed.length) {
    throw new Error(
      `This change would remove ${confirmed.length} confirmed appointment slot(s): ${confirmed.map(describeBooking).join('; ')}. Cancel or reschedule those appointments first.`
    );
  }
  if (displaced.length && !options.acknowledgePending) {
    const err = new Error(
      `${displaced.length} pending appointment request(s) are booked in slots this change would close: ${displaced.map(describeBooking).join('; ')}. They will be kept (not cancelled or moved). Confirm to continue.`
    );
    err.code = 'PENDING_CONFLICT';
    err.appointments = displaced.map(toServiceAppointment);
    throw err;
  }

  const record = {
    doctorId: doctor.id,
    doctorName: doctor.name,
    date,
    isAvailable,
    unavailableReason: isAvailable ? '' : scheduleData.unavailableReason.trim(),
    slotDuration,
    sessions,
    slots,
    updatedAt: new Date().toISOString(),
    updatedBy: actor,
  };
  writeSchedule(doctor.id, date, record);

  const blocked = slots.filter((s) => s.status !== 'available').length;
  await logAuditAction(
    actor,
    'DOCTOR_AVAILABILITY_UPDATED',
    'doctor_availability',
    `${doctor.id}_${date}`,
    `Updated OPD schedule for ${doctor.name} on ${date}: ${isAvailable ? `${slots.length} slots (${blocked} blocked), ${slotDuration}-min duration` : `marked unavailable (${record.unavailableReason})`}.${displaced.length ? ` ${displaced.length} pending request(s) preserved outside the schedule.` : ''}`
  );
  return getDoctorAvailability(doctor.id, date);
};

/**
 * Bookable times (12-hour strings) for a doctor on a date — same rules as the public booking page.
 */
export const getAvailableSlots = async (doctorId, date) =>
  getUnifiedSlots(doctorId, date).filter((s) => s.available).map((s) => to12h(s.time));

/**
 * Change one slot's status (available / unavailable / break). Booked slots cannot be changed.
 */
export const updateSlotAvailability = async (doctorId, date, slotTime, newStatus, actor = 'receptionist', reason = '') => {
  if (!['available', 'unavailable', 'break'].includes(newStatus)) throw new Error('Unknown slot status.');
  const availability = await getDoctorAvailability(doctorId, date);
  const slot = availability.slots.find((s) => s.time === slotTime);
  if (!slot) throw new Error(`Slot "${slotTime}" not found for this date.`);
  if (slot.status === 'booked') {
    throw new Error(`The ${slotTime} slot is booked for ${slot.patientName} (Ref ${slot.appointmentRef}). Resolve the appointment before changing this slot.`);
  }
  const slots = availability.slots.map((s) =>
    s.time === slotTime ? { ...s, status: newStatus, derivedUnavailable: false, blockReason: newStatus === 'available' ? '' : reason } : s
  );
  return saveDoctorAvailability(doctorId, date, { ...availability, slots }, actor);
};

/**
 * Mark a doctor unavailable (leave / day off) or available again for a date.
 */
export const setDoctorUnavailable = async (doctorId, date, isUnavailable = true, reason = '', actor = 'receptionist', options = {}) => {
  const availability = await getDoctorAvailability(doctorId, date);
  let slots = availability.slots;
  // Re-opening a weekly day off: build slots from the doctor's normal sessions.
  if (!isUnavailable && slots.filter((s) => !s.outsideSchedule).length === 0) {
    const doctor = getOpdDoctor(doctorId);
    const template = defaultSchedule({ ...doctor, schedule: { ...doctor.schedule, days: [0, 1, 2, 3, 4, 5, 6] } }, date);
    slots = template.slots;
    availability.sessions = template.sessions;
  }
  return saveDoctorAvailability(
    doctorId,
    date,
    { ...availability, slots, isAvailable: !isUnavailable, unavailableReason: isUnavailable ? (reason || '').trim() : '' },
    actor,
    options
  );
};

/**
 * Add an extra slot to a doctor's schedule for a date.
 */
export const addCustomSlot = async (doctorId, date, slotTime, actor = 'receptionist') => {
  if (!/^\d{1,2}:\d{2}\s*(AM|PM)$/i.test((slotTime || '').trim()) && !/^\d{2}:\d{2}$/.test((slotTime || '').trim())) {
    throw new Error('Enter the slot time, e.g. 07:30 PM.');
  }
  const normalizedTime = /M$/i.test(slotTime.trim()) ? minutesToTimeString(timeStringToMinutes(slotTime)) : to12h(slotTime.trim());
  const availability = await getDoctorAvailability(doctorId, date);
  if (!availability.isAvailable) throw new Error('The doctor is marked unavailable on this date. Mark the doctor available first.');
  if (availability.slots.some((s) => s.time === normalizedTime)) throw new Error(`Slot "${normalizedTime}" already exists in the schedule.`);
  const slots = [
    ...availability.slots,
    { id: `slot-custom-${Date.now()}`, time: normalizedTime, status: 'available', sessionName: 'Extra Slot', isCustom: true },
  ];
  return saveDoctorAvailability(doctorId, date, { ...availability, slots }, actor);
};

// ==============================================================================
// 8. DOCTOR-RECOMMENDED FOLLOW-UP MANAGEMENT & WHATSAPP REMINDERS
// ==============================================================================

const getLocalDateString = (d = new Date()) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const calculateFollowUpDate = (consultationDateStr, intervalDays) => {
  if (!consultationDateStr || intervalDays == null) return '';
  const [y, m, d] = consultationDateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + Number(intervalDays));
  return getLocalDateString(dt);
};

const resolveFollowUpDynamicStatus = (item, todayStr) => {
  if (['Completed', 'Cancelled', 'Appointment Confirmed'].includes(item.status)) {
    return item.status;
  }
  if (!item.followUpDate) return item.status || 'Upcoming';
  if (item.followUpDate === todayStr) return 'Due Today';
  if (item.followUpDate < todayStr) return 'Overdue';
  return 'Upcoming';
};

export const getFollowUps = async (filters = {}) => {
  const todayStr = getLocalDateString(new Date());
  const tomorrowObj = new Date();
  tomorrowObj.setDate(tomorrowObj.getDate() + 1);
  const tomorrowStr = getLocalDateString(tomorrowObj);

  // Untouched sample records from the old prototype seed are not shown (left in storage, not deleted).
  let followUps = getItem(STORAGE_KEYS.FOLLOW_UPS, []).filter((fu) => !isLegacySeedRecord(fu));

  // Synchronize dynamic statuses based on current calendar date
  let hasStatusUpdates = false;
  const synchronized = followUps.map((fu) => {
    const computed = resolveFollowUpDynamicStatus(fu, todayStr);
    if (computed !== fu.status) {
      hasStatusUpdates = true;
      return { ...fu, status: computed };
    }
    return fu;
  });

  if (hasStatusUpdates) {
    setItem(STORAGE_KEYS.FOLLOW_UPS, synchronized);
    followUps = synchronized;
  }

  // Filter by doctor
  if (filters.doctorId) {
    followUps = followUps.filter((fu) => fu.doctorId === filters.doctorId);
  }

  // Filter by status or preset tab
  if (filters.status) {
    const s = filters.status;
    if (s === 'Today' || s === 'Due Today') {
      followUps = followUps.filter((fu) => fu.status === 'Due Today' || fu.followUpDate === todayStr);
    } else if (s === 'Tomorrow') {
      followUps = followUps.filter((fu) => fu.followUpDate === tomorrowStr);
    } else if (s === 'Upcoming') {
      followUps = followUps.filter((fu) => fu.status === 'Upcoming');
    } else if (s === 'Overdue') {
      followUps = followUps.filter((fu) => fu.status === 'Overdue');
    } else if (s === 'Completed') {
      followUps = followUps.filter((fu) => fu.status === 'Completed');
    } else if (s === 'Cancelled') {
      followUps = followUps.filter((fu) => fu.status === 'Cancelled');
    } else if (s === 'Appointment Confirmed') {
      followUps = followUps.filter((fu) => fu.status === 'Appointment Confirmed');
    } else if (s !== 'All') {
      followUps = followUps.filter((fu) => fu.status === s);
    }
  }

  // Search filter
  if (filters.search) {
    const q = filters.search.trim().toLowerCase();
    followUps = followUps.filter(
      (fu) =>
        fu.patientName?.toLowerCase().includes(q) ||
        fu.phone?.includes(q) ||
        fu.ref?.toLowerCase().includes(q) ||
        fu.originalAppointmentRef?.toLowerCase().includes(q) ||
        fu.doctorName?.toLowerCase().includes(q)
    );
  }

  // Sort logic: Due Today & Overdue at the top, then upcoming chronological, then completed/cancelled
  return followUps.sort((a, b) => {
    const statusPriority = {
      'Due Today': 1,
      'Overdue': 2,
      'Upcoming': 3,
      'Appointment Confirmed': 4,
      'Completed': 5,
      'Cancelled': 6
    };
    const pA = statusPriority[a.status] || 99;
    const pB = statusPriority[b.status] || 99;
    if (pA !== pB) return pA - pB;
    return (a.followUpDate || '').localeCompare(b.followUpDate || '');
  });
};

export const getFollowUpById = async (id) => {
  const followUps = await getFollowUps();
  return followUps.find((fu) => fu.id === id) || null;
};

export const createFollowUp = async (followUpData) => {
  const patientName = (followUpData.patientName || '').trim();
  if (!patientName || patientName.length < 2) {
    throw new Error('Patient name is required and must be at least 2 characters.');
  }

  const rawPhone = (followUpData.phone || '').replace(/\D/g, '');
  if (!/^[6-9]\d{9}$/.test(rawPhone)) {
    throw new Error('Valid 10-digit mobile number starting with 6, 7, 8, or 9 is required.');
  }

  if (!followUpData.doctorId) {
    throw new Error('Consulting specialist doctor is required.');
  }

  if (!followUpData.originalAppointmentId) {
    throw new Error('Original consultation appointment reference is required.');
  }

  if (!followUpData.consultationDate) {
    throw new Error('Original consultation date is required.');
  }

  if (!followUpData.followUpDate) {
    throw new Error('Recommended follow-up date is required.');
  }

  if (!followUpData.doctorAdvice?.trim()) {
    throw new Error("Doctor's follow-up advice/recommendation is required.");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(followUpData.followUpDate) || followUpData.followUpDate <= followUpData.consultationDate) {
    throw new Error('Follow-up date must be a valid date after the original consultation date.');
  }

  const originalAppointment = getUnifiedAppointment(followUpData.originalAppointmentId);
  if (!originalAppointment) {
    throw new Error('The selected original appointment was not found. Search and select the consultation again.');
  }
  const existingOpen = getItem(STORAGE_KEYS.FOLLOW_UPS, []).find(
    (fu) => fu.originalAppointmentId === originalAppointment.id && !['Cancelled', 'Completed'].includes(fu.status)
  );
  if (existingOpen) {
    throw new Error(`A follow-up (${existingOpen.ref}) is already recorded for this consultation. Edit that record instead.`);
  }

  const todayStr = getLocalDateString(new Date());
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const ref = `FU-${year}${month}${day}-${randomSuffix}`;

  const currentList = await getFollowUps();

  const newFollowUp = {
    id: `fu-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    ref,
    originalAppointmentId: originalAppointment.id,
    originalAppointmentRef: originalAppointment.ref || originalAppointment.id,
    patientId: originalAppointment.uhid || followUpData.patientId || null,
    patientName,
    phone: rawPhone,
    doctorId: resolveDoctorId(followUpData.doctorId),
    doctorName: followUpData.doctorName || 'Specialist Consultant',
    department: followUpData.department || '',
    consultationDate: followUpData.consultationDate,
    interval: followUpData.interval || '5 days',
    intervalDays: followUpData.intervalDays || 5,
    followUpDate: followUpData.followUpDate,
    doctorAdvice: followUpData.doctorAdvice.trim(),
    receptionistNotes: (followUpData.receptionistNotes || '').trim(),
    status: resolveFollowUpDynamicStatus({ followUpDate: followUpData.followUpDate, status: 'Upcoming' }, todayStr),
    cancellationReason: null,
    linkedAppointmentId: null,
    linkedAppointmentRef: null,
    createdBy: followUpData.createdBy || 'receptionist',
    createdAt: now.toISOString(),
    updatedBy: followUpData.createdBy || 'receptionist',
    updatedAt: now.toISOString(),
    reminderHistory: []
  };

  const updatedList = [newFollowUp, ...currentList];
  setItem(STORAGE_KEYS.FOLLOW_UPS, updatedList);

  await logAuditAction(
    newFollowUp.createdBy,
    'FOLLOW_UP_CREATED',
    'follow_up',
    newFollowUp.id,
    `Recorded doctor's follow-up recommendation for ${patientName} with ${newFollowUp.doctorName}. Due: ${newFollowUp.followUpDate} (${newFollowUp.interval}). Ref: ${ref}`
  );

  return newFollowUp;
};

export const updateFollowUp = async (id, updatedData, updatedBy = 'receptionist') => {
  const followUps = await getFollowUps();
  const index = followUps.findIndex((fu) => fu.id === id);
  if (index === -1) throw new Error(`Follow-up record with ID ${id} not found.`);

  const current = followUps[index];
  const todayStr = getLocalDateString(new Date());

  const merged = {
    ...current,
    ...updatedData,
    updatedBy,
    updatedAt: new Date().toISOString()
  };

  merged.status = resolveFollowUpDynamicStatus(merged, todayStr);

  const updatedList = [...followUps];
  updatedList[index] = merged;
  setItem(STORAGE_KEYS.FOLLOW_UPS, updatedList);

  await logAuditAction(
    updatedBy,
    'FOLLOW_UP_UPDATED',
    'follow_up',
    id,
    `Updated follow-up details for ${merged.patientName}. Recommended date: ${merged.followUpDate}.`
  );

  return merged;
};

export const updateFollowUpStatus = async (id, newStatus, updatedBy = 'receptionist', note = '') => {
  const followUps = await getFollowUps();
  const index = followUps.findIndex((fu) => fu.id === id);
  if (index === -1) throw new Error(`Follow-up record with ID ${id} not found.`);

  const current = followUps[index];
  const prevStatus = current.status;

  const updated = {
    ...current,
    status: newStatus,
    updatedBy,
    updatedAt: new Date().toISOString()
  };

  const updatedList = [...followUps];
  updatedList[index] = updated;
  setItem(STORAGE_KEYS.FOLLOW_UPS, updatedList);

  await logAuditAction(
    updatedBy,
    'FOLLOW_UP_STATUS_CHANGED',
    'follow_up',
    id,
    `Changed follow-up status for ${current.patientName} from "${prevStatus}" to "${newStatus}". ${note ? `Note: ${note}` : ''}`
  );

  return updated;
};

export const cancelFollowUp = async (id, reason, updatedBy = 'receptionist') => {
  if (!reason || !reason.trim()) {
    throw new Error('A cancellation reason is required to cancel a follow-up record.');
  }

  const followUps = await getFollowUps();
  const index = followUps.findIndex((fu) => fu.id === id);
  if (index === -1) throw new Error(`Follow-up record with ID ${id} not found.`);

  const current = followUps[index];
  const now = new Date().toISOString();

  const cancelled = {
    ...current,
    status: 'Cancelled',
    cancellationReason: reason.trim(),
    cancelledBy: updatedBy,
    cancelledAt: now,
    updatedBy,
    updatedAt: now
  };

  const updatedList = [...followUps];
  updatedList[index] = cancelled;
  setItem(STORAGE_KEYS.FOLLOW_UPS, updatedList);

  await logAuditAction(
    updatedBy,
    'FOLLOW_UP_CANCELLED',
    'follow_up',
    id,
    `Cancelled follow-up for ${current.patientName}. Reason: ${reason.trim()}`
  );

  return cancelled;
};

export const getFollowUpHistory = async (id) => {
  const fu = await getFollowUpById(id);
  return fu?.reminderHistory || [];
};

export const createReminderHistory = async (reminderData) => {
  const {
    followUpId,
    initiatedBy = 'receptionist',
    status = 'WhatsApp Opened',
    note = '',
    language = 'te',
    receptionistId
  } = reminderData;
  const REMINDER_STATUSES = ['Pending Reminder', 'WhatsApp Opened', 'Manually Marked Sent', 'WhatsApp Unavailable'];
  if (!REMINDER_STATUSES.includes(status)) throw new Error(`Unknown reminder status "${status}".`);
  const followUps = await getFollowUps();
  const index = followUps.findIndex((fu) => fu.id === followUpId);
  if (index === -1) throw new Error(`Follow-up record with ID ${followUpId} not found.`);

  const current = followUps[index];
  const history = current.reminderHistory || [];
  const attemptNumber = history.length + 1;

  const newReminder = {
    id: `rem-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    followUpId,
    patientRef: current.ref,
    patientId: current.patientId || null,
    language,
    receptionistId: receptionistId || initiatedBy,
    attemptNumber,
    sentAt: new Date().toISOString(),
    initiatedBy,
    status, // 'Pending Reminder' | 'WhatsApp Opened' | 'Manually Marked Sent' | 'WhatsApp Unavailable'
    patientPhone: current.phone,
    patientName: current.patientName,
    doctorName: current.doctorName,
    followUpDate: current.followUpDate,
    note
  };

  const updatedFollowUp = {
    ...current,
    reminderHistory: [newReminder, ...history],
    updatedBy: initiatedBy,
    updatedAt: new Date().toISOString()
  };

  const updatedList = [...followUps];
  updatedList[index] = updatedFollowUp;
  setItem(STORAGE_KEYS.FOLLOW_UPS, updatedList);

  await logAuditAction(
    initiatedBy,
    'WHATSAPP_REMINDER_INITIATED',
    'follow_up_reminder',
    newReminder.id,
    `WhatsApp reminder #${attemptNumber} initiated for ${current.patientName} (${current.phone}) regarding follow-up with ${current.doctorName} on ${current.followUpDate}. Status: ${status}`
  );

  return newReminder;
};

export const updateReminderStatus = async (followUpId, reminderId, newStatus, updatedBy = 'receptionist') => {
  const followUps = await getFollowUps();
  const index = followUps.findIndex((fu) => fu.id === followUpId);
  if (index === -1) throw new Error(`Follow-up record with ID ${followUpId} not found.`);

  const REMINDER_STATUSES = ['Pending Reminder', 'WhatsApp Opened', 'Manually Marked Sent', 'WhatsApp Unavailable'];
  if (!REMINDER_STATUSES.includes(newStatus)) throw new Error(`Unknown reminder status "${newStatus}".`);
  const current = followUps[index];
  const history = current.reminderHistory || [];
  const remIndex = history.findIndex((r) => r.id === reminderId);
  if (remIndex === -1) throw new Error(`Reminder record with ID ${reminderId} not found.`);

  const updatedReminder = {
    ...history[remIndex],
    status: newStatus,
    updatedAt: new Date().toISOString(),
    confirmedBy: updatedBy
  };

  const updatedHistory = [...history];
  updatedHistory[remIndex] = updatedReminder;

  const updatedFollowUp = {
    ...current,
    lastContactStatus: newStatus,
    lastContactAt: new Date().toISOString(),
    reminderHistory: updatedHistory,
    updatedBy,
    updatedAt: new Date().toISOString()
  };

  const updatedList = [...followUps];
  updatedList[index] = updatedFollowUp;
  setItem(STORAGE_KEYS.FOLLOW_UPS, updatedList);

  await logAuditAction(
    updatedBy,
    'WHATSAPP_REMINDER_STATUS_UPDATED',
    'follow_up_reminder',
    reminderId,
    `Updated WhatsApp reminder status for ${current.patientName} to "${newStatus}".`
  );

  return updatedFollowUp;
};

/**
 * Record a contact attempt or manual communication outcome (WhatsApp fallback, Call, SMS notice).
 * Supported statuses:
 * - 'Pending'
 * - 'WhatsApp Opened'
 * - 'Manually Marked Sent'
 * - 'WhatsApp Unavailable (Manually Reported)'
 * - 'Call Required'
 * - 'Call Completed'
 * - 'SMS Sent (only when SMS provider integration exists)'
 * - 'Contact Failed'
 */
export const recordContactAttempt = async (contactData) => {
  const {
    followUpId,
    contactMethod = 'whatsapp',
    status = 'Pending',
    notes = '',
    alternativePhone = null,
    receptionistId = 'receptionist'
  } = contactData;

  const followUps = await getFollowUps();
  const index = followUps.findIndex((fu) => fu.id === followUpId);
  if (index === -1) throw new Error(`Follow-up record with ID ${followUpId} not found.`);

  const current = followUps[index];
  const history = current.reminderHistory || [];
  const attemptNumber = history.length + 1;

  const cleanAlt = alternativePhone ? alternativePhone.replace(/\D/g, '') : null;

  const newEntry = {
    id: `cont-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    followUpId,
    patientRef: current.ref,
    patientName: current.patientName,
    doctorName: current.doctorName,
    followUpDate: current.followUpDate,
    contactMethod, // 'whatsapp', 'call', 'sms', 'fallback'
    status, // One of the 8 statuses
    sentAt: new Date().toISOString(),
    initiatedBy: receptionistId,
    patientPhone: cleanAlt || current.alternativePhone || current.phone,
    alternativePhone: cleanAlt,
    note: notes ? notes.trim() : '',
    attemptNumber
  };

  const updatedFollowUp = {
    ...current,
    lastContactStatus: status,
    lastContactAt: newEntry.sentAt,
    alternativePhone: cleanAlt || current.alternativePhone || null,
    reminderHistory: [newEntry, ...history],
    updatedBy: receptionistId,
    updatedAt: new Date().toISOString()
  };

  const updatedList = [...followUps];
  updatedList[index] = updatedFollowUp;
  setItem(STORAGE_KEYS.FOLLOW_UPS, updatedList);

  await logAuditAction(
    receptionistId,
    'FOLLOW_UP_CONTACT_LOGGED',
    'follow_up_contact',
    newEntry.id,
    `Recorded follow-up contact attempt #${attemptNumber} (${contactMethod}) for ${current.patientName}. Status: "${status}". ${notes ? `Notes: ${notes.trim()}` : ''}`
  );

  return updatedFollowUp;
};

export const linkFollowUpAppointment = async (followUpId, appointmentId, updatedBy = 'receptionist') => {
  const followUps = await getFollowUps();
  const fuIndex = followUps.findIndex((fu) => fu.id === followUpId);
  if (fuIndex === -1) throw new Error(`Follow-up record with ID ${followUpId} not found.`);

  const appointments = await getAppointments();
  const appointment = appointments.find((a) => a.id === appointmentId);
  if (!appointment) throw new Error(`Appointment with ID ${appointmentId} not found.`);

  const current = followUps[fuIndex];
  const updatedFollowUp = {
    ...current,
    linkedAppointmentId: appointment.id,
    linkedAppointmentRef: appointment.ref,
    status: 'Appointment Confirmed',
    updatedBy,
    updatedAt: new Date().toISOString()
  };

  const updatedList = [...followUps];
  updatedList[fuIndex] = updatedFollowUp;
  setItem(STORAGE_KEYS.FOLLOW_UPS, updatedList);

  await logAuditAction(
    updatedBy,
    'FOLLOW_UP_APPOINTMENT_LINKED',
    'follow_up',
    followUpId,
    `Linked follow-up for ${current.patientName} to confirmed OPD Appointment ${appointment.ref} with Token #${appointment.tokenNumber || 'N/A'}.`
  );

  return updatedFollowUp;
};

export const getFollowUpStats = async () => {
  const followUps = await getFollowUps();
  const todayStr = getLocalDateString(new Date());

  return {
    total: followUps.length,
    dueToday: followUps.filter((f) => f.status === 'Due Today' || (f.followUpDate === todayStr && !['Completed', 'Cancelled'].includes(f.status))).length,
    upcoming: followUps.filter((f) => f.status === 'Upcoming').length,
    overdue: followUps.filter((f) => f.status === 'Overdue').length,
    confirmed: followUps.filter((f) => f.status === 'Appointment Confirmed').length,
    completed: followUps.filter((f) => f.status === 'Completed').length,
    cancelled: followUps.filter((f) => f.status === 'Cancelled').length
  };
};

// ==============================================================================
// 10. COUPONS & PROMOTIONAL DISCOUNTS MANAGEMENT
// ==============================================================================

export const getCoupons = async () => {
  return portalGetCoupons();
};

export const saveCoupon = async (couponData, updatedBy = 'admin') => {
  const saved = portalSaveCoupon(couponData);
  await logAuditAction(
    updatedBy,
    'COUPON_SAVED',
    'coupon',
    saved.code,
    `Saved coupon "${saved.code}" (${saved.type === 'percent' ? `${saved.value}%` : `₹${saved.value}`} off, ${saved.active ? 'Active' : 'Inactive'}).`
  );
  return saved;
};

export const toggleCouponActive = async (code, updatedBy = 'admin') => {
  const updated = portalToggleCouponActive(code);
  await logAuditAction(
    updatedBy,
    'COUPON_STATUS_TOGGLED',
    'coupon',
    code,
    `Set coupon "${code}" status to ${updated.active ? 'ACTIVE' : 'INACTIVE'}.`
  );
  return updated;
};

export const deleteCoupon = async (code, updatedBy = 'admin') => {
  portalDeleteCoupon(code);
  await logAuditAction(
    updatedBy,
    'COUPON_DELETED',
    'coupon',
    code,
    `Deleted coupon code "${code}".`
  );
  return true;
};

// ==============================================================================
// 11. PATIENT DIRECTORY & DEMOGRAPHICS MANAGEMENT
// ==============================================================================

export const getPatients = async (filters = {}) => {
  let patients = portalListAllPatients();

  if (filters.search) {
    const q = filters.search.trim().toLowerCase();
    const digits = q.replace(/\D/g, '');
    patients = patients.filter(
      (p) =>
        p.fullName?.toLowerCase().includes(q) ||
        p.uhid?.toLowerCase().includes(q) ||
        (digits.length >= 3 && p.mobile?.includes(digits)) ||
        p.address?.toLowerCase().includes(q)
    );
  }

  if (filters.gender) {
    patients = patients.filter((p) => p.gender?.toLowerCase() === filters.gender.toLowerCase());
  }

  if (filters.registrationType) {
    if (filters.registrationType === 'walkin') {
      patients = patients.filter((p) => p.registrationType === 'walkin' || p.profileIncomplete);
    } else if (filters.registrationType === 'online') {
      patients = patients.filter((p) => p.registrationType !== 'walkin' && !p.profileIncomplete);
    }
  }

  return [...patients].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
};

export const getPatientByUhid = async (uhid) => {
  return getPatient(uhid);
};

export const savePatient = async (patientData, updatedBy = 'admin') => {
  let updated;
  if (patientData.uhid) {
    updated = portalUpdatePatientDemographics(patientData.uhid, patientData);
    await logAuditAction(
      updatedBy,
      'PATIENT_UPDATED',
      'patient',
      patientData.uhid,
      `Updated demographic details for patient ${patientData.fullName} (UHID ${patientData.uhid}).`
    );
  } else {
    updated = portalRegisterPatient(patientData);
    await logAuditAction(
      updatedBy,
      'PATIENT_REGISTERED',
      'patient',
      updated.uhid,
      `Registered new patient ${updated.fullName} (UHID ${updated.uhid}).`
    );
  }
  return updated;
};

export const getPatientAppointmentHistory = async (uhid) => {
  const appointments = await getAppointments();
  return appointments
    .filter((a) => a.uhid === uhid)
    .sort((a, b) => new Date(b.date + ' ' + (b.time || '00:00')) - new Date(a.date + ' ' + (a.time || '00:00')));
};
