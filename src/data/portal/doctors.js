// src/data/portal/doctors.js
// Single OPD doctor directory used by online booking, the doctor portal and the reception desk.
//
// - The hospital's real doctors keep their real IDs (doctor-1 … doctor-10), names, photographs,
//   rooms and OPD timings from src/data/doctorsData.js. Admin profile edits (stored by the
//   existing mock data service under `srh_doctors_v1`) are merged in at runtime.
// - Additional consultants exist only for the five online-booking specialities (demo profiles,
//   illustrated avatars, never real photographs).
// - Fees are demo values. Schedule `days` use JS weekday numbers (0 = Sunday), sessions are 24h.
// - `onlineBooking: false` doctors are bookable at reception (walk-ins) but not on the public site.

import { DOCTORS_DATA } from '../doctorsData';

const MORNING = { start: '09:30', end: '13:00' };
const EVENING = { start: '17:00', end: '20:00' };
const MON_SAT = [1, 2, 3, 4, 5, 6];

const faculty = (id, opd) => {
  const f = DOCTORS_DATA.find((d) => d.id === id);
  return {
    id,
    facultyId: id,
    name: f.name,
    gender: f.gender,
    designation: f.role,
    qualifications: f.degrees,
    experienceYears: parseInt(f.experience, 10) || 10,
    image: f.imagePath,
    room: f.opdRoom,
    languages: ['English', 'Telugu'],
    about: f.bio ? `${f.bio.split('. ')[0]}.` : '',
    onlineBooking: false,
    ...opd,
  };
};

export const DOCTOR_CONFIG = [
  // Hospital faculty (real doctors)
  faculty('doctor-1', { specialityId: 'obgyn', fee: 500, slotMinutes: 15, schedule: { days: MON_SAT, sessions: [{ start: '10:00', end: '14:00' }, { start: '17:30', end: '20:30' }] } }),
  faculty('doctor-2', { specialityId: 'pediatrics', fee: 400, slotMinutes: 15, schedule: { days: MON_SAT, sessions: [{ start: '09:30', end: '13:30' }, { start: '17:00', end: '20:30' }] } }),
  faculty('doctor-3', { specialityId: 'neurology', fee: 600, slotMinutes: 20, onlineBooking: true, schedule: { days: MON_SAT, sessions: [{ start: '11:00', end: '15:00' }] } }),
  faculty('doctor-4', { specialityId: 'orthopaedics', fee: 500, slotMinutes: 15, onlineBooking: true, schedule: { days: MON_SAT, sessions: [{ start: '10:30', end: '14:30' }, { start: '18:00', end: '20:30' }] } }),
  faculty('doctor-5', { specialityId: 'urology', fee: 500, slotMinutes: 20, schedule: { days: MON_SAT, sessions: [{ start: '16:30', end: '20:30' }] } }),
  faculty('doctor-6', { specialityId: 'surgery', fee: 500, slotMinutes: 20, schedule: { days: MON_SAT, sessions: [{ start: '10:00', end: '14:00' }, { start: '18:00', end: '20:30' }] } }),
  faculty('doctor-7', { specialityId: 'cardiology', fee: 600, slotMinutes: 20, onlineBooking: true, schedule: { days: MON_SAT, sessions: [{ start: '11:00', end: '14:00' }, { start: '18:00', end: '20:30' }] } }),
  faculty('doctor-8', { specialityId: 'general-medicine', fee: 400, slotMinutes: 15, onlineBooking: true, schedule: { days: MON_SAT, sessions: [{ start: '09:30', end: '13:30' }, { start: '17:00', end: '20:30' }] } }),
  faculty('doctor-9', { specialityId: 'diabetology', fee: 400, slotMinutes: 15, schedule: { days: MON_SAT, sessions: [{ start: '10:00', end: '14:00' }, { start: '17:30', end: '20:30' }] } }),
  faculty('doctor-10', { specialityId: 'ent', fee: 450, slotMinutes: 15, schedule: { days: MON_SAT, sessions: [{ start: '10:00', end: '13:30' }, { start: '17:30', end: '20:30' }] } }),

  // Cardiology (demo consultants)
  {
    id: 'doc-card-01', specialityId: 'cardiology', name: 'Dr. Arvind Rao Kotha', gender: 'male', onlineBooking: true,
    designation: 'Senior Consultant Cardiologist', qualifications: 'MBBS, MD (Medicine), DM (Cardiology)',
    experienceYears: 18, fee: 700, languages: ['English', 'Telugu', 'Hindi'],
    about: 'Focuses on preventive cardiology, hypertension and long-term heart failure management.',
    schedule: { days: [1, 3, 5], sessions: [MORNING] }, slotMinutes: 20, room: 'OPD 211, First Floor',
  },
  {
    id: 'doc-card-02', specialityId: 'cardiology', name: 'Dr. Meenakshi Pillai', gender: 'female', onlineBooking: true,
    designation: 'Consultant Cardiologist', qualifications: 'MBBS, MD (Medicine), DM (Cardiology)',
    experienceYears: 12, fee: 600, languages: ['English', 'Telugu', 'Malayalam'],
    about: 'Special interest in women’s heart health, echocardiography and arrhythmia evaluation.',
    schedule: { days: [2, 4, 6], sessions: [MORNING, EVENING] }, slotMinutes: 20, room: 'OPD 212, First Floor',
  },
  {
    id: 'doc-card-03', specialityId: 'cardiology', name: 'Dr. Suresh Varma Penmetsa', gender: 'male', onlineBooking: true,
    designation: 'Associate Consultant Cardiologist', qualifications: 'MBBS, DNB (Medicine), DNB (Cardiology)',
    experienceYears: 9, fee: 500, languages: ['English', 'Telugu'],
    about: 'Manages chest pain evaluation, lipid disorders and post-angioplasty follow-up.',
    schedule: { days: MON_SAT, sessions: [EVENING] }, slotMinutes: 15, room: 'OPD 213, First Floor',
  },
  {
    id: 'doc-card-04', specialityId: 'cardiology', name: 'Dr. Farhan Siddiqui', gender: 'male', onlineBooking: true,
    designation: 'Interventional Cardiologist', qualifications: 'MBBS, MD, DM (Cardiology), FSCAI',
    experienceYears: 15, fee: 800, languages: ['English', 'Hindi', 'Urdu'],
    about: 'Interventional cardiology consultations, coronary artery disease and valve disorders.',
    schedule: { days: [1, 2, 4], sessions: [EVENING] }, slotMinutes: 20, room: 'OPD 214, First Floor',
  },

  // Neurology (demo consultants)
  {
    id: 'doc-neuro-02', specialityId: 'neurology', name: 'Dr. Lakshmi Prasanna Gade', gender: 'female', onlineBooking: true,
    designation: 'Consultant Neurologist', qualifications: 'MBBS, MD (Medicine), DM (Neurology)',
    experienceYears: 10, fee: 550, languages: ['English', 'Telugu', 'Tamil'],
    about: 'Migraine, neuropathy, sleep disorders and neuromuscular conditions.',
    schedule: { days: [1, 3, 5], sessions: [EVENING] }, slotMinutes: 20, room: 'OPD 302, Third Floor',
  },
  {
    id: 'doc-neuro-03', specialityId: 'neurology', name: 'Dr. Rahul Menon', gender: 'male', onlineBooking: true,
    designation: 'Associate Consultant Neurologist', qualifications: 'MBBS, DNB (Neurology)',
    experienceYears: 7, fee: 500, languages: ['English', 'Hindi', 'Malayalam'],
    about: 'Vertigo, seizure follow-up and cognitive memory clinic.',
    schedule: { days: [2, 4, 6], sessions: [MORNING] }, slotMinutes: 15, room: 'OPD 303, Third Floor',
  },

  // Orthopaedics (demo consultants)
  {
    id: 'doc-ortho-02', specialityId: 'orthopaedics', name: 'Dr. Venkata Ramana Reddy', gender: 'male', onlineBooking: true,
    designation: 'Consultant Orthopaedician', qualifications: 'MBBS, MS (Orthopaedics)',
    experienceYears: 20, fee: 600, languages: ['English', 'Telugu'],
    about: 'Arthritis, osteoporosis and fracture management for adults and seniors.',
    schedule: { days: [1, 3, 5], sessions: [EVENING] }, slotMinutes: 20, room: 'OPD 206, Second Floor',
  },
  {
    id: 'doc-ortho-03', specialityId: 'orthopaedics', name: 'Dr. Priya Chowdary', gender: 'female', onlineBooking: true,
    designation: 'Sports Medicine Specialist', qualifications: 'MBBS, MS (Orthopaedics), Fellowship in Sports Medicine',
    experienceYears: 8, fee: 450, languages: ['English', 'Telugu', 'Hindi'],
    about: 'Ligament injuries, shoulder pain, rehabilitation and return-to-sport planning.',
    schedule: { days: [2, 4, 6], sessions: [EVENING] }, slotMinutes: 20, room: 'OPD 207, Second Floor',
  },
  {
    id: 'doc-ortho-04', specialityId: 'orthopaedics', name: 'Dr. Imran Shaik', gender: 'male', onlineBooking: true,
    designation: 'Consultant Spine Surgeon', qualifications: 'MBBS, DNB (Orthopaedics), Fellowship in Spine Surgery',
    experienceYears: 11, fee: 550, languages: ['English', 'Telugu', 'Urdu'],
    about: 'Back and neck pain, disc prolapse and minimally invasive spine care.',
    schedule: { days: [1, 2, 4, 5], sessions: [{ start: '14:00', end: '17:00' }] }, slotMinutes: 20, room: 'OPD 208, Second Floor',
  },

  // Dermatology (demo consultants)
  {
    id: 'doc-derm-01', specialityId: 'dermatology', name: 'Dr. Anjali Deshpande', gender: 'female', onlineBooking: true,
    designation: 'Senior Consultant Dermatologist', qualifications: 'MBBS, MD (Dermatology, Venereology & Leprosy)',
    experienceYears: 13, fee: 500, languages: ['English', 'Hindi', 'Marathi'],
    about: 'Psoriasis, eczema, autoimmune skin disorders and paediatric dermatology.',
    schedule: { days: MON_SAT, sessions: [MORNING] }, slotMinutes: 15, room: 'OPD 401, Fourth Floor',
  },
  {
    id: 'doc-derm-02', specialityId: 'dermatology', name: 'Dr. Kiran Kumar Yalla', gender: 'male', onlineBooking: true,
    designation: 'Consultant Dermatologist', qualifications: 'MBBS, MD (DVL)',
    experienceYears: 9, fee: 400, languages: ['English', 'Telugu'],
    about: 'Acne, fungal infections, allergies and hair and scalp disorders.',
    schedule: { days: [1, 3, 5], sessions: [EVENING] }, slotMinutes: 15, room: 'OPD 402, Fourth Floor',
  },
  {
    id: 'doc-derm-03', specialityId: 'dermatology', name: 'Dr. Sowmya Ravuri', gender: 'female', onlineBooking: true,
    designation: 'Consultant Dermatologist & Cosmetologist', qualifications: 'MBBS, DDVL, Fellowship in Aesthetic Medicine',
    experienceYears: 6, fee: 450, languages: ['English', 'Telugu'],
    about: 'Pigmentation, acne scars, hair fall and skin-care counselling.',
    schedule: { days: [2, 4, 6], sessions: [EVENING] }, slotMinutes: 20, room: 'OPD 403, Fourth Floor',
  },

  // General Medicine (demo consultants)
  {
    id: 'doc-gm-02', specialityId: 'general-medicine', name: 'Dr. Padmavathi Alluri', gender: 'female', onlineBooking: true,
    designation: 'Consultant Physician', qualifications: 'MBBS, MD (General Medicine)',
    experienceYears: 22, fee: 450, languages: ['English', 'Telugu'],
    about: 'Thyroid disorders, women’s health check-ups and geriatric care.',
    schedule: { days: [1, 2, 3, 4, 5], sessions: [MORNING] }, slotMinutes: 15, room: 'OPD 107, Ground Floor',
  },
  {
    id: 'doc-gm-03', specialityId: 'general-medicine', name: 'Dr. Naveen Kumar Bonam', gender: 'male', onlineBooking: true,
    designation: 'Associate Consultant Physician', qualifications: 'MBBS, DNB (General Medicine)',
    experienceYears: 8, fee: 300, languages: ['English', 'Telugu', 'Hindi'],
    about: 'Infections, seasonal illnesses, lifestyle disorders and preventive health.',
    schedule: { days: [0, 2, 4, 6], sessions: [EVENING] }, slotMinutes: 15, room: 'OPD 108, Ground Floor',
  },
  {
    id: 'doc-gm-04', specialityId: 'general-medicine', name: 'Dr. Sameera Begum', gender: 'female', onlineBooking: true,
    designation: 'Consultant Physician & Diabetologist', qualifications: 'MBBS, MD (General Medicine), CCEBDM',
    experienceYears: 10, fee: 350, languages: ['English', 'Telugu', 'Urdu'],
    about: 'Diabetes care, metabolic health and chronic disease follow-up.',
    schedule: { days: [1, 3, 5, 6], sessions: [{ start: '10:00', end: '13:00' }] }, slotMinutes: 15, room: 'OPD 109, Ground Floor',
  },
];

// Earlier releases stored the three real online doctors under portal-only IDs.
export const DOCTOR_ID_ALIASES = { 'doc-neuro-01': 'doctor-3', 'doc-ortho-01': 'doctor-4', 'doc-gm-01': 'doctor-8' };

// Admin-managed faculty profiles (existing mock data service store). Read-only here.
const FACULTY_KEY = 'srh_doctors_v1';
let facultyCache = { raw: null, map: new Map() };

const facultyOverrides = () => {
  let raw = null;
  try {
    raw = window.localStorage.getItem(FACULTY_KEY);
  } catch {
    return facultyCache.map;
  }
  if (raw !== facultyCache.raw) {
    const map = new Map();
    try {
      (JSON.parse(raw) || []).forEach((d) => map.set(d.id, d));
    } catch {
      // corrupt admin store: fall back to static profiles
    }
    facultyCache = { raw, map };
  }
  return facultyCache.map;
};

const withOverrides = (doctor) => {
  const f = doctor.facultyId ? facultyOverrides().get(doctor.facultyId) : null;
  if (!f) return { ...doctor, isActive: true };
  return {
    ...doctor,
    name: f.name || doctor.name,
    image: f.imagePath || doctor.image,
    room: f.opdRoom || doctor.room,
    isActive: f.isActive !== false,
  };
};

export const resolveDoctorId = (id) => DOCTOR_ID_ALIASES[id] || id;

export const getDoctor = (id) => {
  const config = DOCTOR_CONFIG.find((d) => d.id === resolveDoctorId(id));
  return config ? withOverrides(config) : null;
};

// includeInactive: also return doctors the admin has deactivated.
// onlineOnly: only doctors offered on the public online-booking pages.
export const listDoctors = ({ includeInactive = false, onlineOnly = false } = {}) =>
  DOCTOR_CONFIG.map(withOverrides)
    .filter((d) => includeInactive || d.isActive)
    .filter((d) => !onlineOnly || d.onlineBooking);

export const getDoctorsBySpeciality = (specialityId) =>
  listDoctors({ onlineOnly: true }).filter((d) => d.specialityId === specialityId);
