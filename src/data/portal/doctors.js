// src/data/portal/doctors.js
// OPD doctor directory for online booking (demo data).
// Fees, schedules and fictional doctors are sample data for this static demo.
// `image` is set only for the hospital's own doctors; others render an illustrated avatar.
// Schedule: `days` uses JS weekday numbers (0 = Sunday). Sessions are 24h "HH:MM".

const MORNING = { start: '09:30', end: '13:00' };
const EVENING = { start: '17:00', end: '20:00' };
const MON_SAT = [1, 2, 3, 4, 5, 6];

export const DOCTORS = [
  // Cardiology
  {
    id: 'doc-card-01', specialityId: 'cardiology', name: 'Dr. Arvind Rao Kotha', gender: 'male',
    designation: 'Senior Consultant Cardiologist', qualifications: 'MBBS, MD (Medicine), DM (Cardiology)',
    experienceYears: 18, fee: 700, languages: ['English', 'Telugu', 'Hindi'],
    about: 'Focuses on preventive cardiology, hypertension and long-term heart failure management.',
    schedule: { days: [1, 3, 5], sessions: [MORNING] }, slotMinutes: 20, room: 'OPD 201',
  },
  {
    id: 'doc-card-02', specialityId: 'cardiology', name: 'Dr. Meenakshi Pillai', gender: 'female',
    designation: 'Consultant Cardiologist', qualifications: 'MBBS, MD (Medicine), DM (Cardiology)',
    experienceYears: 12, fee: 600, languages: ['English', 'Telugu', 'Malayalam'],
    about: 'Special interest in women’s heart health, echocardiography and arrhythmia evaluation.',
    schedule: { days: [2, 4, 6], sessions: [MORNING, EVENING] }, slotMinutes: 20, room: 'OPD 202',
  },
  {
    id: 'doc-card-03', specialityId: 'cardiology', name: 'Dr. Suresh Varma Penmetsa', gender: 'male',
    designation: 'Associate Consultant Cardiologist', qualifications: 'MBBS, DNB (Medicine), DNB (Cardiology)',
    experienceYears: 9, fee: 500, languages: ['English', 'Telugu'],
    about: 'Manages chest pain evaluation, lipid disorders and post-angioplasty follow-up.',
    schedule: { days: MON_SAT, sessions: [EVENING] }, slotMinutes: 15, room: 'OPD 203',
  },
  {
    id: 'doc-card-04', specialityId: 'cardiology', name: 'Dr. Farhan Siddiqui', gender: 'male',
    designation: 'Interventional Cardiologist', qualifications: 'MBBS, MD, DM (Cardiology), FSCAI',
    experienceYears: 15, fee: 800, languages: ['English', 'Hindi', 'Urdu'],
    about: 'Interventional cardiology consultations, coronary artery disease and valve disorders.',
    schedule: { days: [1, 2, 4], sessions: [EVENING] }, slotMinutes: 20, room: 'OPD 204',
  },

  // Neurology
  {
    id: 'doc-neuro-01', specialityId: 'neurology', name: 'Dr. Krishna Bhaskar', gender: 'male',
    designation: 'Senior Consultant Neurologist', qualifications: 'MBBS, DNB (Internal Medicine), DM (Neurology)',
    experienceYears: 12, fee: 600, languages: ['English', 'Telugu'],
    image: '/images/doctors/dr-krishna-bhaskar-portrait.jpg',
    about: 'Stroke care, epilepsy, chronic headache and movement disorder management.',
    schedule: { days: MON_SAT, sessions: [{ start: '11:00', end: '15:00' }] }, slotMinutes: 20, room: 'OPD 301',
  },
  {
    id: 'doc-neuro-02', specialityId: 'neurology', name: 'Dr. Lakshmi Prasanna Gade', gender: 'female',
    designation: 'Consultant Neurologist', qualifications: 'MBBS, MD (Medicine), DM (Neurology)',
    experienceYears: 10, fee: 550, languages: ['English', 'Telugu', 'Tamil'],
    about: 'Migraine, neuropathy, sleep disorders and neuromuscular conditions.',
    schedule: { days: [1, 3, 5], sessions: [EVENING] }, slotMinutes: 20, room: 'OPD 302',
  },
  {
    id: 'doc-neuro-03', specialityId: 'neurology', name: 'Dr. Rahul Menon', gender: 'male',
    designation: 'Associate Consultant Neurologist', qualifications: 'MBBS, DNB (Neurology)',
    experienceYears: 7, fee: 500, languages: ['English', 'Hindi', 'Malayalam'],
    about: 'Vertigo, seizure follow-up and cognitive memory clinic.',
    schedule: { days: [2, 4, 6], sessions: [MORNING] }, slotMinutes: 15, room: 'OPD 303',
  },

  // Orthopaedics
  {
    id: 'doc-ortho-01', specialityId: 'orthopaedics', name: 'Dr. Manikumar', gender: 'male',
    designation: 'Senior Consultant Orthopaedic Surgeon', qualifications: 'MS (Orthopaedics), FIJR, FIAS, FISS',
    experienceYears: 14, fee: 500, languages: ['English', 'Telugu'],
    image: '/images/doctors/dr-manikumar-portrait.jpg',
    about: 'Joint replacement, arthroscopy, spine care and complex trauma.',
    schedule: { days: MON_SAT, sessions: [MORNING] }, slotMinutes: 15, room: 'OPD 101',
  },
  {
    id: 'doc-ortho-02', specialityId: 'orthopaedics', name: 'Dr. Venkata Ramana Reddy', gender: 'male',
    designation: 'Consultant Orthopaedician', qualifications: 'MBBS, MS (Orthopaedics)',
    experienceYears: 20, fee: 600, languages: ['English', 'Telugu'],
    about: 'Arthritis, osteoporosis and fracture management for adults and seniors.',
    schedule: { days: [1, 3, 5], sessions: [EVENING] }, slotMinutes: 20, room: 'OPD 102',
  },
  {
    id: 'doc-ortho-03', specialityId: 'orthopaedics', name: 'Dr. Priya Chowdary', gender: 'female',
    designation: 'Sports Medicine Specialist', qualifications: 'MBBS, MS (Orthopaedics), Fellowship in Sports Medicine',
    experienceYears: 8, fee: 450, languages: ['English', 'Telugu', 'Hindi'],
    about: 'Ligament injuries, shoulder pain, rehabilitation and return-to-sport planning.',
    schedule: { days: [2, 4, 6], sessions: [EVENING] }, slotMinutes: 20, room: 'OPD 103',
  },
  {
    id: 'doc-ortho-04', specialityId: 'orthopaedics', name: 'Dr. Imran Shaik', gender: 'male',
    designation: 'Consultant Spine Surgeon', qualifications: 'MBBS, DNB (Orthopaedics), Fellowship in Spine Surgery',
    experienceYears: 11, fee: 550, languages: ['English', 'Telugu', 'Urdu'],
    about: 'Back and neck pain, disc prolapse and minimally invasive spine care.',
    schedule: { days: [1, 2, 4, 5], sessions: [{ start: '14:00', end: '17:00' }] }, slotMinutes: 20, room: 'OPD 104',
  },

  // Dermatology
  {
    id: 'doc-derm-01', specialityId: 'dermatology', name: 'Dr. Anjali Deshpande', gender: 'female',
    designation: 'Senior Consultant Dermatologist', qualifications: 'MBBS, MD (Dermatology, Venereology & Leprosy)',
    experienceYears: 13, fee: 500, languages: ['English', 'Hindi', 'Marathi'],
    about: 'Psoriasis, eczema, autoimmune skin disorders and paediatric dermatology.',
    schedule: { days: MON_SAT, sessions: [MORNING] }, slotMinutes: 15, room: 'OPD 401',
  },
  {
    id: 'doc-derm-02', specialityId: 'dermatology', name: 'Dr. Kiran Kumar Yalla', gender: 'male',
    designation: 'Consultant Dermatologist', qualifications: 'MBBS, MD (DVL)',
    experienceYears: 9, fee: 400, languages: ['English', 'Telugu'],
    about: 'Acne, fungal infections, allergies and hair and scalp disorders.',
    schedule: { days: [1, 3, 5], sessions: [EVENING] }, slotMinutes: 15, room: 'OPD 402',
  },
  {
    id: 'doc-derm-03', specialityId: 'dermatology', name: 'Dr. Sowmya Ravuri', gender: 'female',
    designation: 'Consultant Dermatologist & Cosmetologist', qualifications: 'MBBS, DDVL, Fellowship in Aesthetic Medicine',
    experienceYears: 6, fee: 450, languages: ['English', 'Telugu'],
    about: 'Pigmentation, acne scars, hair fall and skin-care counselling.',
    schedule: { days: [2, 4, 6], sessions: [EVENING] }, slotMinutes: 20, room: 'OPD 403',
  },

  // General Medicine
  {
    id: 'doc-gm-01', specialityId: 'general-medicine', name: 'Dr. D. Sreeram Chandramouli', gender: 'male',
    designation: 'Senior Consultant Physician', qualifications: 'MBBS, MD (General Medicine)',
    experienceYears: 15, fee: 400, languages: ['English', 'Telugu'],
    image: '/images/doctors/dr-sreeram-portrait.jpg',
    about: 'Fevers, diabetes, hypertension and complex multi-system medical conditions.',
    schedule: { days: MON_SAT, sessions: [MORNING, EVENING] }, slotMinutes: 15, room: 'OPD 001',
  },
  {
    id: 'doc-gm-02', specialityId: 'general-medicine', name: 'Dr. Padmavathi Alluri', gender: 'female',
    designation: 'Consultant Physician', qualifications: 'MBBS, MD (General Medicine)',
    experienceYears: 22, fee: 450, languages: ['English', 'Telugu'],
    about: 'Thyroid disorders, women’s health check-ups and geriatric care.',
    schedule: { days: [1, 2, 3, 4, 5], sessions: [MORNING] }, slotMinutes: 15, room: 'OPD 002',
  },
  {
    id: 'doc-gm-03', specialityId: 'general-medicine', name: 'Dr. Naveen Kumar Bonam', gender: 'male',
    designation: 'Associate Consultant Physician', qualifications: 'MBBS, DNB (General Medicine)',
    experienceYears: 8, fee: 300, languages: ['English', 'Telugu', 'Hindi'],
    about: 'Infections, seasonal illnesses, lifestyle disorders and preventive health.',
    schedule: { days: [0, 2, 4, 6], sessions: [EVENING] }, slotMinutes: 15, room: 'OPD 003',
  },
  {
    id: 'doc-gm-04', specialityId: 'general-medicine', name: 'Dr. Sameera Begum', gender: 'female',
    designation: 'Consultant Physician & Diabetologist', qualifications: 'MBBS, MD (General Medicine), CCEBDM',
    experienceYears: 10, fee: 350, languages: ['English', 'Telugu', 'Urdu'],
    about: 'Diabetes care, metabolic health and chronic disease follow-up.',
    schedule: { days: [1, 3, 5, 6], sessions: [{ start: '10:00', end: '13:00' }] }, slotMinutes: 15, room: 'OPD 004',
  },
];

export const getDoctor = (id) => DOCTORS.find((d) => d.id === id) || null;

export const getDoctorsBySpeciality = (specialityId) =>
  DOCTORS.filter((d) => d.specialityId === specialityId);
