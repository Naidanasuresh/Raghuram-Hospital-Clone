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
  INITIAL_APPOINTMENTS,
  INITIAL_AUDIT_LOG,
  INITIAL_SETTINGS,
  INITIAL_FOLLOW_UPS
} from './initialSeed';

// Helper for generating human-readable reference IDs
const generateReferenceId = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `SRH-${year}${month}${day}-${randomSuffix}`;
};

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
// ==============================================================================

export const getAppointments = async (filters = {}) => {
  let appointments = getItem(STORAGE_KEYS.APPOINTMENTS, INITIAL_APPOINTMENTS);

  if (filters.doctorId) {
    appointments = appointments.filter((apt) => apt.doctorId === filters.doctorId);
  }

  if (filters.date) {
    appointments = appointments.filter((apt) => apt.date === filters.date);
  }

  if (filters.status) {
    appointments = appointments.filter((apt) => apt.status === filters.status);
  }

  if (filters.search) {
    const q = filters.search.trim().toLowerCase();
    appointments = appointments.filter(
      (apt) =>
        apt.patientName?.toLowerCase().includes(q) ||
        apt.phone?.includes(q) ||
        apt.ref?.toLowerCase().includes(q)
    );
  }

  // Sort descending by creation date by default
  return appointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

export const createAppointment = async (appointmentData) => {
  // Validate patient details
  const name = appointmentData.patientName?.trim() || '';
  if (!name || name.length < 2) {
    throw new Error('Patient name is required and must be at least 2 characters.');
  }

  const rawPhone = (appointmentData.phone || '').replace(/\D/g, '');
  if (!/^[6-9]\d{9}$/.test(rawPhone)) {
    throw new Error('Valid 10-digit mobile number starting with 6, 7, 8, or 9 is required.');
  }

  if (!appointmentData.doctorId) {
    throw new Error('Specialist doctor selection is required.');
  }

  if (!appointmentData.date) {
    throw new Error('Appointment date is required.');
  }

  if (!appointmentData.slot) {
    throw new Error('Appointment time slot is required.');
  }

  const appointments = await getAppointments();
  const doctors = await getDoctors({ includeInactive: true });
  const doctor = doctors.find((d) => d.id === appointmentData.doctorId);

  // Duplicate slot protection: prevent booking the same doctor, date, and time slot if active
  const existingActiveSlot = appointments.find(
    (a) =>
      a.doctorId === appointmentData.doctorId &&
      a.date === appointmentData.date &&
      a.slot === appointmentData.slot &&
      a.status !== 'Cancelled'
  );

  if (existingActiveSlot) {
    throw new Error(
      `The time slot "${appointmentData.slot}" on ${appointmentData.date} with ${
        doctor?.name || 'this specialist'
      } is already reserved. Please select another time slot or date.`
    );
  }

  const ref = appointmentData.ref || generateReferenceId();
  const newAppointment = {
    id: `apt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    ref,
    doctorId: appointmentData.doctorId,
    doctorName: doctor?.name || appointmentData.doctorName || 'Consultant Specialist',
    date: appointmentData.date,
    slot: appointmentData.slot,
    patientName: name,
    phone: rawPhone,
    reason: appointmentData.reason?.trim() || 'General OPD Consultation',
    status: appointmentData.status || 'New',
    tokenNumber: appointmentData.tokenNumber ?? null,
    source: appointmentData.source || 'online',
    isDemo: appointmentData.isDemo !== undefined ? appointmentData.isDemo : true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    updatedBy: appointmentData.updatedBy || 'online_patient',
    notes: appointmentData.notes || ''
  };

  const updatedList = [newAppointment, ...appointments];
  setItem(STORAGE_KEYS.APPOINTMENTS, updatedList);

  await logAuditAction(
    newAppointment.updatedBy,
    'APPOINTMENT_CREATED',
    'appointment',
    newAppointment.id,
    `New appointment request received for ${newAppointment.patientName} with ${newAppointment.doctorName} on ${newAppointment.date} (${newAppointment.slot}). Ref: ${ref}`
  );

  return newAppointment;
};

/**
 * Sequential token generator per doctor per day.
 * If an appointment already has a token, it MUST NOT be regenerated.
 */
const getNextSequentialToken = (appointments, doctorId, date) => {
  const existingTokens = appointments
    .filter((a) => a.doctorId === doctorId && a.date === date && a.tokenNumber != null)
    .map((a) => Number(a.tokenNumber))
    .filter((n) => !isNaN(n));

  return existingTokens.length > 0 ? Math.max(...existingTokens) + 1 : 1;
};

/**
 * Update an appointment status with safe sequential token assignment.
 * Requirement 3:
 * "OPD token assignment must be sequential per doctor per day. If an appointment is
 * already Confirmed and has a token, changing its status must not generate another token."
 */
export const updateAppointmentStatus = async (id, newStatus, updatedBy = 'receptionist', note = '') => {
  const appointments = await getAppointments();
  const index = appointments.findIndex((a) => a.id === id);
  if (index === -1) throw new Error(`Appointment with ID ${id} not found.`);

  const apt = appointments[index];
  const prevStatus = apt.status;
  let tokenNumber = apt.tokenNumber;

  // On transition to 'Confirmed', assign sequential token ONLY IF none has been assigned yet
  if (newStatus === 'Confirmed' && tokenNumber == null) {
    tokenNumber = getNextSequentialToken(appointments, apt.doctorId, apt.date);
  }

  const updatedAppointment = {
    ...apt,
    status: newStatus,
    tokenNumber,
    updatedAt: new Date().toISOString(),
    updatedBy,
    notes: note ? (apt.notes ? `${apt.notes} | ${note}` : note) : apt.notes
  };

  const updatedList = [...appointments];
  updatedList[index] = updatedAppointment;
  setItem(STORAGE_KEYS.APPOINTMENTS, updatedList);

  await logAuditAction(
    updatedBy,
    'STATUS_CHANGE',
    'appointment',
    id,
    `Changed status of ${apt.patientName} from ${prevStatus} to ${newStatus}.${tokenNumber ? ` OPD Token: #${tokenNumber}.` : ''}`
  );

  return updatedAppointment;
};

export const assignToken = async (id, customToken, updatedBy = 'receptionist') => {
  const appointments = await getAppointments();
  const index = appointments.findIndex((a) => a.id === id);
  if (index === -1) throw new Error(`Appointment with ID ${id} not found.`);

  const apt = appointments[index];
  const updatedAppointment = {
    ...apt,
    tokenNumber: Number(customToken),
    status: 'Confirmed',
    updatedAt: new Date().toISOString(),
    updatedBy
  };

  const updatedList = [...appointments];
  updatedList[index] = updatedAppointment;
  setItem(STORAGE_KEYS.APPOINTMENTS, updatedList);

  await logAuditAction(
    updatedBy,
    'TOKEN_MANUAL_ASSIGNMENT',
    'appointment',
    id,
    `Assigned custom token #${customToken} to patient ${apt.patientName}.`
  );

  return updatedAppointment;
};

// ==============================================================================
// 5. CLINICAL STATS & OVERVIEW METRICS
// ==============================================================================

export const getStats = async (dateStr = null) => {
  const appointments = await getAppointments();
  const targetDate = dateStr || new Date().toISOString().split('T')[0];

  const todayApts = appointments.filter((a) => a.date === targetDate);
  const total = todayApts.length;
  const confirmed = todayApts.filter((a) => a.status === 'Confirmed' || a.status === 'Visited').length;
  const visited = todayApts.filter((a) => a.status === 'Visited').length;
  const newRequests = todayApts.filter((a) => a.status === 'New').length;
  const called = todayApts.filter((a) => a.status === 'Called').length;
  const cancelled = todayApts.filter((a) => a.status === 'Cancelled').length;
  const noShow = todayApts.filter((a) => a.status === 'NoShow').length;

  const confirmationRate = total > 0 ? Math.round((confirmed / total) * 100) : 0;
  const noShowRate = total > 0 ? Math.round((noShow / total) * 100) : 0;

  // Breakdown by doctor
  const doctorMap = {};
  todayApts.forEach((apt) => {
    if (!doctorMap[apt.doctorId]) {
      doctorMap[apt.doctorId] = {
        doctorId: apt.doctorId,
        doctorName: apt.doctorName,
        total: 0,
        confirmed: 0,
        visited: 0,
        new: 0,
        cancelled: 0,
        tokens: []
      };
    }
    doctorMap[apt.doctorId].total += 1;
    if (apt.status === 'Confirmed') doctorMap[apt.doctorId].confirmed += 1;
    if (apt.status === 'Visited') doctorMap[apt.doctorId].visited += 1;
    if (apt.status === 'New') doctorMap[apt.doctorId].new += 1;
    if (apt.status === 'Cancelled') doctorMap[apt.doctorId].cancelled += 1;
    if (apt.tokenNumber) doctorMap[apt.doctorId].tokens.push(apt.tokenNumber);
  });

  return {
    date: targetDate,
    total,
    confirmed,
    visited,
    newRequests,
    called,
    cancelled,
    noShow,
    confirmationRate,
    noShowRate,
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

export const deleteAppointment = async (appointmentId, updatedBy = 'admin') => {
  const appointments = await getAppointments();
  const apt = appointments.find((a) => a.id === appointmentId);
  const updatedList = appointments.filter((a) => a.id !== appointmentId);
  setItem(STORAGE_KEYS.APPOINTMENTS, updatedList);

  await logAuditAction(
    updatedBy,
    'APPOINTMENT_DELETED',
    'appointment',
    appointmentId,
    `Deleted appointment record ${apt?.ref || appointmentId} for ${apt?.patientName}.`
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

  // Limit audit log in localStorage to 500 entries to prevent quota limits
  const updatedLog = [newEntry, ...log].slice(0, 500);
  setItem(STORAGE_KEYS.AUDIT, updatedLog);
  return newEntry;
};

// ==============================================================================
// 8. DOCTOR AVAILABILITY & SLOTS MANAGEMENT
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

  const hStr = String(hours).padStart(2, '0');
  const mStr = String(minutes).padStart(2, '0');
  return `${hStr}:${mStr} ${meridiem}`;
};

/**
 * Generate default slot list for a doctor when no custom daily schedule exists.
 */
export const generateDefaultSlots = (slotDuration = 30) => {
  const morningStart = timeStringToMinutes('09:30 AM');
  const morningEnd = timeStringToMinutes('01:00 PM');
  const eveningStart = timeStringToMinutes('05:00 PM');
  const eveningEnd = timeStringToMinutes('08:30 PM');

  const slots = [];

  // Morning session
  for (let m = morningStart; m < morningEnd; m += slotDuration) {
    const timeStr = minutesToTimeString(m);
    slots.push({
      id: `slot-${timeStr.replace(/[\s:]/g, '-').toLowerCase()}`,
      time: timeStr,
      status: 'available',
      sessionName: 'Morning OPD',
      isCustom: false
    });
  }

  // Evening session
  for (let m = eveningStart; m < eveningEnd; m += slotDuration) {
    const timeStr = minutesToTimeString(m);
    slots.push({
      id: `slot-${timeStr.replace(/[\s:]/g, '-').toLowerCase()}`,
      time: timeStr,
      status: 'available',
      sessionName: 'Evening OPD',
      isCustom: false
    });
  }

  return slots;
};

/**
 * Get doctor daily availability and slot list.
 * Syncs automatically with non-cancelled appointments so booked status is always real-time.
 */
export const getDoctorAvailability = async (doctorId, date) => {
  const allAvailability = getItem(STORAGE_KEYS.DOCTOR_AVAILABILITY, {});
  const key = `${doctorId}_${date}`;
  const saved = allAvailability[key];

  // Fetch appointments for this doctor on this date to reflect real bookings
  const dayAppointments = await getAppointments({ doctorId, date });
  const activeBookings = (dayAppointments || []).filter((a) => a.status !== 'Cancelled');

  let availability;

  if (saved) {
    availability = { ...saved };
  } else {
    // Generate default template if not explicitly configured yet
    const doctors = await getDoctors({ includeInactive: true });
    const doctor = doctors.find((d) => d.id === doctorId);

    const defaultSlots = generateDefaultSlots(30);

    availability = {
      doctorId,
      doctorName: doctor?.name || 'Specialist Doctor',
      date,
      isAvailable: true,
      unavailableReason: '',
      slotDuration: 30,
      sessions: [
        {
          id: 'session-morning',
          name: 'Morning OPD',
          startTime: '09:30 AM',
          endTime: '01:00 PM',
          isBreak: false
        },
        {
          id: 'session-lunch',
          name: 'Break / Rest',
          startTime: '01:00 PM',
          endTime: '05:00 PM',
          isBreak: true
        },
        {
          id: 'session-evening',
          name: 'Evening OPD',
          startTime: '05:00 PM',
          endTime: '08:30 PM',
          isBreak: false
        }
      ],
      slots: defaultSlots,
      updatedAt: new Date().toISOString(),
      updatedBy: 'system'
    };
  }

  // Synchronize slot statuses with actual appointments
  const slotMap = new Map();
  (availability.slots || []).forEach((slot) => {
    slotMap.set(slot.time, { ...slot });
  });

  // Mark slots with active appointments as 'booked'
  activeBookings.forEach((apt) => {
    if (slotMap.has(apt.slot)) {
      const existing = slotMap.get(apt.slot);
      slotMap.set(apt.slot, {
        ...existing,
        status: 'booked',
        appointmentId: apt.id,
        patientName: apt.patientName,
        appointmentRef: apt.ref,
        appointmentStatus: apt.status,
        tokenNumber: apt.tokenNumber
      });
    } else {
      // If appointment was booked outside standard generated slots (e.g. custom walk-in slot), preserve it!
      slotMap.set(apt.slot, {
        id: `slot-${apt.slot.replace(/[\s:]/g, '-').toLowerCase()}`,
        time: apt.slot,
        status: 'booked',
        appointmentId: apt.id,
        patientName: apt.patientName,
        appointmentRef: apt.ref,
        appointmentStatus: apt.status,
        tokenNumber: apt.tokenNumber,
        sessionName: 'Reserved Consultation',
        isCustom: true
      });
    }
  });

  // If doctor is marked completely unavailable for the date, mark unbooked slots as unavailable
  const syncedSlots = Array.from(slotMap.values()).map((slot) => {
    if (!availability.isAvailable && slot.status !== 'booked') {
      return { ...slot, status: 'unavailable' };
    }
    return slot;
  });

  // Sort slots chronologically
  syncedSlots.sort((a, b) => timeStringToMinutes(a.time) - timeStringToMinutes(b.time));

  return {
    ...availability,
    slots: syncedSlots
  };
};

/**
 * Save / configure daily schedule for a doctor.
 * Validates against past dates and preserves confirmed appointments.
 */
export const saveDoctorAvailability = async (doctorId, date, scheduleData, actor = 'receptionist') => {
  const todayStr = new Date().toISOString().split('T')[0];
  if (date < todayStr) {
    throw new Error('Historical doctor schedules cannot be modified.');
  }

  // Safety check: ensure existing confirmed appointments on that date are not silently removed
  const dayAppointments = await getAppointments({ doctorId, date });
  const confirmedAppointments = (dayAppointments || []).filter(
    (a) => a.status === 'Confirmed' || a.status === 'Visited'
  );

  const proposedSlots = scheduleData.slots || [];
  const proposedSlotTimes = new Set(proposedSlots.map((s) => s.time));

  for (const apt of confirmedAppointments) {
    if (!proposedSlotTimes.has(apt.slot)) {
      throw new Error(
        `Cannot remove slot ${apt.slot} because patient "${apt.patientName}" has a confirmed appointment (Ref: ${apt.ref}). Please reschedule or cancel the appointment first.`
      );
    }
  }

  const allAvailability = getItem(STORAGE_KEYS.DOCTOR_AVAILABILITY, {});
  const key = `${doctorId}_${date}`;
  const previous = allAvailability[key];

  const doctors = await getDoctors({ includeInactive: true });
  const doctor = doctors.find((d) => d.id === doctorId);

  const updatedRecord = {
    ...scheduleData,
    doctorId,
    doctorName: doctor?.name || 'Specialist Doctor',
    date,
    updatedAt: new Date().toISOString(),
    updatedBy: actor
  };

  allAvailability[key] = updatedRecord;
  setItem(STORAGE_KEYS.DOCTOR_AVAILABILITY, allAvailability);

  await logAuditAction(
    actor,
    'DOCTOR_AVAILABILITY_UPDATED',
    'doctor_availability',
    `${doctorId}_${date}`,
    `Updated OPD schedule for ${doctor?.name || doctorId} on ${date}. Active slots: ${
      updatedRecord.slots?.length || 0
    }. Duration: ${updatedRecord.slotDuration || 30} mins.`
  );

  return updatedRecord;
};

/**
 * Get available slots for a doctor on a specific date (for public booking calendar and reception).
 * Filters out booked, unavailable, and passed slots.
 */
export const getAvailableSlots = async (doctorId, date) => {
  const availability = await getDoctorAvailability(doctorId, date);
  if (!availability.isAvailable) return [];

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const isDateToday = date === todayStr;

  const availableSlots = (availability.slots || [])
    .filter((slot) => slot.status === 'available')
    .filter((slot) => {
      if (!isDateToday) return true;
      // Filter out past times for today
      const [timePart, meridiem] = slot.time.split(' ');
      let [h, m] = timePart.split(':').map(Number);
      if (meridiem === 'PM' && h < 12) h += 12;
      if (meridiem === 'AM' && h === 12) h = 0;
      const slotTime = new Date();
      slotTime.setHours(h, m, 0, 0);
      return slotTime > now;
    })
    .map((slot) => slot.time);

  return availableSlots;
};

/**
 * Toggle individual slot availability (e.g. mark unavailable or restore).
 * Throws if the slot has a confirmed appointment.
 */
export const updateSlotAvailability = async (
  doctorId,
  date,
  slotTime,
  newStatus,
  actor = 'receptionist',
  reason = ''
) => {
  const availability = await getDoctorAvailability(doctorId, date);
  const slot = (availability.slots || []).find((s) => s.time === slotTime);

  if (!slot) {
    throw new Error(`Slot "${slotTime}" not found for this date.`);
  }

  // Safety check: Cannot mark a confirmed appointment slot as unavailable or break
  if ((newStatus === 'unavailable' || newStatus === 'break') && slot.status === 'booked') {
    throw new Error(
      `Cannot mark slot "${slotTime}" as ${newStatus} because patient "${slot.patientName || 'Confirmed Patient'}" has an appointment. Please resolve the appointment first.`
    );
  }

  const updatedSlots = (availability.slots || []).map((s) => {
    if (s.time === slotTime) {
      return { ...s, status: newStatus };
    }
    return s;
  });

  return saveDoctorAvailability(
    doctorId,
    date,
    {
      ...availability,
      slots: updatedSlots
    },
    actor
  );
};

/**
 * Mark a doctor completely unavailable (or available) for an entire date.
 * Throws if confirmed appointments exist when marking unavailable.
 */
export const setDoctorUnavailable = async (
  doctorId,
  date,
  isUnavailable = true,
  reason = '',
  actor = 'receptionist'
) => {
  const dayAppointments = await getAppointments({ doctorId, date });
  const confirmed = (dayAppointments || []).filter(
    (a) => a.status === 'Confirmed' || a.status === 'Visited'
  );

  if (isUnavailable && confirmed.length > 0) {
    throw new Error(
      `Cannot mark doctor unavailable: There are ${confirmed.length} confirmed appointment(s) on ${date}. Please reschedule or cancel these appointments first.`
    );
  }

  const availability = await getDoctorAvailability(doctorId, date);

  return saveDoctorAvailability(
    doctorId,
    date,
    {
      ...availability,
      isAvailable: !isUnavailable,
      unavailableReason: isUnavailable ? reason || 'Doctor on leave / unavailable' : ''
    },
    actor
  );
};

/**
 * Add a custom time slot to a doctor's schedule for a specific date.
 */
export const addCustomSlot = async (doctorId, date, slotTime, actor = 'receptionist') => {
  const availability = await getDoctorAvailability(doctorId, date);
  const normalizedTime = minutesToTimeString(timeStringToMinutes(slotTime));

  const existing = (availability.slots || []).find((s) => s.time === normalizedTime);
  if (existing) {
    throw new Error(`Slot "${normalizedTime}" already exists in the schedule.`);
  }

  const newSlot = {
    id: `slot-custom-${Date.now()}`,
    time: normalizedTime,
    status: 'available',
    sessionName: 'Extra Slot',
    isCustom: true
  };

  const updatedSlots = [...(availability.slots || []), newSlot].sort(
    (a, b) => timeStringToMinutes(a.time) - timeStringToMinutes(b.time)
  );

  return saveDoctorAvailability(
    doctorId,
    date,
    {
      ...availability,
      slots: updatedSlots
    },
    actor
  );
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

  let followUps = getItem(STORAGE_KEYS.FOLLOW_UPS, INITIAL_FOLLOW_UPS);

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
    originalAppointmentId: followUpData.originalAppointmentId,
    originalAppointmentRef: followUpData.originalAppointmentRef || 'OPD-ORIGINAL',
    patientName,
    phone: rawPhone,
    doctorId: followUpData.doctorId,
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
    isDemo: true,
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
  const { followUpId, initiatedBy = 'receptionist', status = 'WhatsApp Opened', note = '' } = reminderData;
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
    attemptNumber,
    sentAt: new Date().toISOString(),
    initiatedBy,
    status, // 'WhatsApp Opened' | 'Manually Marked Sent' | 'Pending'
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
