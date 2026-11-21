/**
 * @file initialSeed.js
 * Initial seed data preserving all real hospital and doctor profiles from
 * src/data/hospitalData.js and src/data/doctorsData.js.
 * 
 * ⚠️ DEMO APPOINTMENTS:
 * All sample appointment records are explicitly marked with `isDemo: true` and
 * patient names prefixed with "[DEMO DATA]" to guarantee they are never confused
 * with actual hospital patients.
 */

import { HOSPITAL_INFO, FACILITIES, CLINICAL_SPECIALTIES } from '../../data/hospitalData';
import { DOCTORS_DATA } from '../../data/doctorsData';

export const INITIAL_HOSPITAL_INFO = {
  ...HOSPITAL_INFO,
  opdMorningHours: "09:30 AM – 02:00 PM",
  opdEveningHours: "05:00 PM – 08:30 PM",
  emergencyNotice: "24/7 Casualty, Emergency Obstetrics & Level-II NICU Open 365 Days"
};

export const INITIAL_DOCTORS = DOCTORS_DATA.map((doc) => ({
  ...doc,
  isActive: true,
  availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  opdTimings: doc.availability || "09:30 AM - 01:30 PM & 05:00 PM - 08:30 PM"
}));

export const INITIAL_SERVICES = [...CLINICAL_SPECIALTIES];
export const INITIAL_FACILITIES = [...FACILITIES];

export const INITIAL_STAFF = [
  {
    id: 'staff-1',
    name: 'Hospital Administration',
    username: 'admin',
    role: 'admin',
    email: 'admin@sriraghuramahospitals.com',
    phone: '9440123456',
    isActive: true,
    isDemo: true,
    createdAt: '2026-01-01T09:00:00.000Z'
  },
  {
    id: 'staff-2',
    name: 'OPD Reception Desk',
    username: 'receptionist',
    role: 'receptionist',
    email: 'reception@sriraghuramahospitals.com',
    phone: '9440123456',
    isActive: true,
    isDemo: true,
    createdAt: '2026-01-01T09:00:00.000Z'
  }
];

// Helper to get local ISO date string (YYYY-MM-DD)
const getTodayStr = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const todayStr = getTodayStr();

export const INITIAL_APPOINTMENTS = [
  {
    id: 'demo-apt-001',
    ref: 'SRH-DEMO-001',
    doctorId: 'doctor-1',
    doctorName: 'Dr. B. Sarada Devi',
    date: todayStr,
    slot: '10:00 AM',
    patientName: '[DEMO DATA] Ramesh Varma (Sample)',
    phone: '9848012345',
    reason: 'Routine antenatal trimester review (demo sample)',
    status: 'Confirmed',
    tokenNumber: 1,
    source: 'online',
    isDemo: true,
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    updatedBy: 'receptionist',
    notes: 'Token #1 issued for morning OPD suite 101'
  },
  {
    id: 'demo-apt-002',
    ref: 'SRH-DEMO-002',
    doctorId: 'doctor-1',
    doctorName: 'Dr. B. Sarada Devi',
    date: todayStr,
    slot: '10:30 AM',
    patientName: '[DEMO DATA] Lakshmi Devi (Sample)',
    phone: '9849054321',
    reason: 'Follicular scan & consultation (demo sample)',
    status: 'Confirmed',
    tokenNumber: 2,
    source: 'whatsapp',
    isDemo: true,
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 1).toISOString(),
    updatedBy: 'receptionist',
    notes: 'Token #2 issued. Patient alerted on WhatsApp'
  },
  {
    id: 'demo-apt-003',
    ref: 'SRH-DEMO-003',
    doctorId: 'doctor-1',
    doctorName: 'Dr. B. Sarada Devi',
    date: todayStr,
    slot: '11:00 AM',
    patientName: '[DEMO DATA] Bhavani Prasad (Sample)',
    phone: '9440511223',
    reason: 'Gynaecology general consultation (demo sample)',
    status: 'New',
    tokenNumber: null,
    source: 'online',
    isDemo: true,
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    updatedAt: new Date(Date.now() - 1800000).toISOString(),
    updatedBy: 'system',
    notes: ''
  },
  {
    id: 'demo-apt-004',
    ref: 'SRH-DEMO-004',
    doctorId: 'doctor-2',
    doctorName: 'Dr. I.A. Raghuram',
    date: todayStr,
    slot: '10:00 AM',
    patientName: '[DEMO DATA] Master Arjun (Sample)',
    phone: '9988776655',
    reason: '6-month baby immunization & growth checkup (demo sample)',
    status: 'Confirmed',
    tokenNumber: 1,
    source: 'walkin',
    isDemo: true,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    updatedAt: new Date(Date.now() - 5400000).toISOString(),
    updatedBy: 'receptionist',
    notes: 'Walk-in registration at front desk'
  },
  {
    id: 'demo-apt-005',
    ref: 'SRH-DEMO-005',
    doctorId: 'doctor-2',
    doctorName: 'Dr. I.A. Raghuram',
    date: todayStr,
    slot: '10:30 AM',
    patientName: '[DEMO DATA] Baby of Swathi (Sample)',
    phone: '9123456780',
    reason: 'Neonatal bilirubin follow-up check (demo sample)',
    status: 'Visited',
    tokenNumber: 2,
    source: 'online',
    isDemo: true,
    createdAt: new Date(Date.now() - 14400000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    updatedBy: 'receptionist',
    notes: 'Consultation completed by Dr. Raghuram'
  },
  {
    id: 'demo-apt-006',
    ref: 'SRH-DEMO-006',
    doctorId: 'doctor-3',
    doctorName: 'Dr. M. Krishna Murthy',
    date: todayStr,
    slot: '11:30 AM',
    patientName: '[DEMO DATA] Venkata Rao (Sample)',
    phone: '9848123456',
    reason: 'Chronic migraine consultation (demo sample)',
    status: 'Called',
    tokenNumber: null,
    source: 'phone',
    isDemo: true,
    createdAt: new Date(Date.now() - 5400000).toISOString(),
    updatedAt: new Date(Date.now() - 1800000).toISOString(),
    updatedBy: 'receptionist',
    notes: 'Patient called reception, scheduled for confirmation'
  }
];

export const INITIAL_AUDIT_LOG = [
  {
    id: 'audit-001',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    actor: 'system',
    action: 'SYSTEM_INIT',
    targetType: 'system',
    targetId: 'system',
    details: 'Initial mock hospital data layer initialized with verified clinic profiles.'
  },
  {
    id: 'audit-002',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    actor: 'receptionist',
    action: 'STATUS_CHANGE',
    targetType: 'appointment',
    targetId: 'demo-apt-001',
    details: 'Changed status to Confirmed. Assigned OPD Token #1.'
  }
];

export const INITIAL_SETTINGS = {
  slotDurationMinutes: 15,
  maxDailyAppointmentsPerDoctor: 40,
  emergencyNoticeEnabled: true,
  allowOnlineBooking: true,
  autoAssignTokenOnConfirm: true,
  closedDays: ['Sunday'],
  clinicHolidays: ['2026-01-26', '2026-08-15', '2026-10-02'],
  tokenResetDaily: true
};

// Date math helper for seed follow-ups
const addDays = (dateStr, days) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  const year = dt.getFullYear();
  const month = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const INITIAL_FOLLOW_UPS = [
  {
    id: 'fu-demo-001',
    ref: 'FU-202611-1001',
    originalAppointmentId: 'demo-apt-005',
    originalAppointmentRef: 'SRH-DEMO-005',
    patientName: '[DEMO DATA] Baby of Swathi (Sample)',
    phone: '9123456780',
    doctorId: 'doctor-2',
    doctorName: 'Dr. I.A. Raghuram',
    consultationDate: addDays(todayStr, -3),
    interval: '3 days',
    intervalDays: 3,
    followUpDate: todayStr, // Due today!
    doctorAdvice: 'Review neonatal bilirubin levels and weight gain after phototherapy discharge.',
    receptionistNotes: 'Mother requested morning consultation slot.',
    status: 'Due Today',
    cancellationReason: null,
    linkedAppointmentId: null,
    linkedAppointmentRef: null,
    createdBy: 'receptionist',
    createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
    updatedBy: 'receptionist',
    updatedAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
    isDemo: true,
    reminderHistory: []
  },
  {
    id: 'fu-demo-002',
    ref: 'FU-202611-1002',
    originalAppointmentId: 'demo-apt-001',
    originalAppointmentRef: 'SRH-DEMO-001',
    patientName: '[DEMO DATA] Ramesh Varma (Sample)',
    phone: '9848012345',
    doctorId: 'doctor-1',
    doctorName: 'Dr. B. Sarada Devi',
    consultationDate: addDays(todayStr, -2),
    interval: '5 days',
    intervalDays: 5,
    followUpDate: addDays(todayStr, 3), // Upcoming
    doctorAdvice: 'Review fasting blood sugar and HbA1c lab reports for gestational diabetes monitoring.',
    receptionistNotes: 'Reminded patient to bring latest fasting blood sugar report.',
    status: 'Upcoming',
    cancellationReason: null,
    linkedAppointmentId: null,
    linkedAppointmentRef: null,
    createdBy: 'receptionist',
    createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    updatedBy: 'receptionist',
    updatedAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    isDemo: true,
    reminderHistory: [
      {
        id: 'rem-demo-001',
        attemptNumber: 1,
        sentAt: new Date(Date.now() - 3600000 * 12).toISOString(),
        initiatedBy: 'receptionist',
        status: 'Manually Marked Sent',
        patientPhone: '9848012345',
        note: 'WhatsApp reminder sent for lab reports review.'
      }
    ]
  },
  {
    id: 'fu-demo-003',
    ref: 'FU-202611-1003',
    originalAppointmentId: 'demo-apt-002',
    originalAppointmentRef: 'SRH-DEMO-002',
    patientName: '[DEMO DATA] Lakshmi Devi (Sample)',
    phone: '9849054321',
    doctorId: 'doctor-1',
    doctorName: 'Dr. B. Sarada Devi',
    consultationDate: addDays(todayStr, -9),
    interval: '7 days',
    intervalDays: 7,
    followUpDate: addDays(todayStr, -2), // Overdue!
    doctorAdvice: 'Post-operative wound dressing check and suture assessment.',
    receptionistNotes: 'Called patient on phone, will send WhatsApp reminder today.',
    status: 'Overdue',
    cancellationReason: null,
    linkedAppointmentId: null,
    linkedAppointmentRef: null,
    createdBy: 'receptionist',
    createdAt: new Date(Date.now() - 3600000 * 24 * 9).toISOString(),
    updatedBy: 'receptionist',
    updatedAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    isDemo: true,
    reminderHistory: []
  },
  {
    id: 'fu-demo-004',
    ref: 'FU-202611-1004',
    originalAppointmentId: 'demo-apt-006',
    originalAppointmentRef: 'SRH-DEMO-006',
    patientName: '[DEMO DATA] Venkata Rao (Sample)',
    phone: '9848123456',
    doctorId: 'doctor-3',
    doctorName: 'Dr. M. Krishna Murthy',
    consultationDate: addDays(todayStr, -15),
    interval: '15 days',
    intervalDays: 15,
    followUpDate: todayStr, // Due Today and Confirmed!
    doctorAdvice: 'Migraine medication dosage titration and response review.',
    receptionistNotes: 'Patient confirmed return consultation.',
    status: 'Appointment Confirmed',
    cancellationReason: null,
    linkedAppointmentId: 'demo-apt-006',
    linkedAppointmentRef: 'SRH-DEMO-006',
    createdBy: 'receptionist',
    createdAt: new Date(Date.now() - 3600000 * 24 * 15).toISOString(),
    updatedBy: 'receptionist',
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    isDemo: true,
    reminderHistory: [
      {
        id: 'rem-demo-002',
        attemptNumber: 1,
        sentAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        initiatedBy: 'receptionist',
        status: 'Manually Marked Sent',
        patientPhone: '9848123456',
        note: 'WhatsApp reminder sent; patient confirmed via call.'
      }
    ]
  },
  {
    id: 'fu-demo-005',
    ref: 'FU-202611-1005',
    originalAppointmentId: 'demo-apt-004',
    originalAppointmentRef: 'SRH-DEMO-004',
    patientName: '[DEMO DATA] Master Arjun (Sample)',
    phone: '9988776655',
    doctorId: 'doctor-2',
    doctorName: 'Dr. I.A. Raghuram',
    consultationDate: addDays(todayStr, -10),
    interval: '7 days',
    intervalDays: 7,
    followUpDate: addDays(todayStr, -3),
    doctorAdvice: 'Vaccination reaction monitoring and post-vaccination fever check.',
    receptionistNotes: 'Patient attended follow-up on time.',
    status: 'Completed',
    cancellationReason: null,
    linkedAppointmentId: null,
    linkedAppointmentRef: null,
    createdBy: 'receptionist',
    createdAt: new Date(Date.now() - 3600000 * 24 * 10).toISOString(),
    updatedBy: 'receptionist',
    updatedAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
    isDemo: true,
    reminderHistory: []
  }
];
