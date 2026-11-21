/**
 * @file dataTypes.js
 * Comprehensive type definitions and contracts for Sri Raghurama Multi Speciality Hospital.
 * Used across the mock adapter, service layer, and future Supabase client.
 */

/**
 * @typedef {'New' | 'Called' | 'Confirmed' | 'Visited' | 'Cancelled' | 'NoShow'} AppointmentStatus
 */

/**
 * @typedef {'online' | 'walkin' | 'whatsapp' | 'phone'} AppointmentSource
 */

/**
 * @typedef {Object} Doctor
 * @property {string} id - Unique identifier (e.g. 'doctor-1')
 * @property {string} name - Full display name with title
 * @property {string} role - Clinical specialty / designation
 * @property {string} qualifications - Academic degrees & fellowships
 * @property {string} departmentName - Department name
 * @property {string} departmentId - Department identifier
 * @property {string} imagePath - Path in /public/images/
 * @property {string} opdRoom - OPD consultation room & floor
 * @property {string} opdTimings - OPD hours display string
 * @property {string[]} availableDays - Days available for OPD (e.g. ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
 * @property {string} [phone] - Direct contact or receptionist desk extension
 * @property {number} experienceYears - Clinical experience in years
 * @property {boolean} isActive - Active toggle for public site & appointment booking
 * @property {string[]} [specializations] - Key clinical focus areas
 */

/**
 * @typedef {Object} Appointment
 * @property {string} id - Unique internal record ID (UUID or generated)
 * @property {string} ref - Human-readable reference code (e.g. 'SRH-20261120-0042')
 * @property {string} doctorId - Doctor ID corresponding to Doctor.id
 * @property {string} doctorName - Cached doctor name for fast reporting
 * @property {string} date - Date string in ISO format 'YYYY-MM-DD'
 * @property {string} slot - Time slot (e.g. '10:00 AM', '05:30 PM')
 * @property {string} patientName - Patient full name
 * @property {string} phone - 10-digit Indian mobile number
 * @property {string} [reason] - Chief complaint or consultation query
 * @property {AppointmentStatus} status - Status in clinical workflow
 * @property {number|null} tokenNumber - Sequential daily token (1, 2, 3...) per doctor per day
 * @property {AppointmentSource} source - Channel through which appointment originated
 * @property {boolean} isDemo - Flag indicating if this is fake mock test data
 * @property {string} createdAt - ISO timestamp of record creation
 * @property {string} updatedAt - ISO timestamp of last modification
 * @property {string} updatedBy - Staff username who made the last change
 * @property {string} [notes] - Receptionist internal clinical/operational notes
 */

/**
 * @typedef {'admin' | 'receptionist'} StaffRole
 */

/**
 * @typedef {Object} Staff
 * @property {string} id - Staff unique ID
 * @property {string} name - Staff member full name
 * @property {string} username - Login username
 * @property {StaffRole} role - Role determining access permissions
 * @property {string} [email] - Official hospital email
 * @property {string} [phone] - Contact phone number
 * @property {boolean} isActive - Whether account is active
 * @property {string} createdAt - Account creation timestamp
 */

/**
 * @typedef {Object} HospitalInfo
 * @property {string} name - Official hospital name
 * @property {string} legalName - Legal entity name
 * @property {string} emergencyPhone - 24/7 Casualty phone number
 * @property {string} appointmentPhone - Reception OPD appointment desk number
 * @property {string} whatsappNumber - WhatsApp booking number
 * @property {string} email - Official hospital contact email
 * @property {string} address - Street address & locality
 * @property {string} landmark - Landmark / navigation cue
 * @property {string} cityState - City, District, State
 * @property {string} pincode - Postal PIN code
 * @property {string} fullAddress - Full formatted address string
 * @property {string} googleMapsDirectionsUrl - Public Google Maps directions URL
 * @property {string} opdMorningHours - OPD morning timing string
 * @property {string} opdEveningHours - OPD evening timing string
 * @property {string} emergencyNotice - Top emergency strip headline text
 */

/**
 * @typedef {Object} AuditEntry
 * @property {string} id - Unique audit log ID
 * @property {string} timestamp - ISO timestamp of the action
 * @property {string} actor - Username or identifier who triggered the change
 * @property {string} action - Action verb (e.g. 'STATUS_CHANGE', 'TOKEN_ASSIGNED', 'DOCTOR_EDITED')
 * @property {string} targetType - Target entity type ('appointment', 'doctor', 'hospital_info', 'staff')
 * @property {string} targetId - Identifier of target record
 * @property {string} details - Human-readable summary of what changed
 */

export const APPOINTMENT_STATUSES = [
  'New',
  'Called',
  'Confirmed',
  'Visited',
  'Cancelled',
  'NoShow'
];

export const APPOINTMENT_SOURCES = [
  'online',
  'walkin',
  'whatsapp',
  'phone'
];

/**
 * @typedef {'available' | 'booked' | 'unavailable' | 'break'} SlotStatus
 */

export const SLOT_STATUSES = [
  'available',
  'booked',
  'unavailable',
  'break'
];

export const SLOT_DURATIONS = [15, 20, 30, 60];
