// src/data/portal/specialities.js
// Bookable OPD specialities. Kept as plain config so a future Admin app can own this list.

export const SPECIALITIES = [
  {
    id: 'cardiology',
    name: 'Cardiology',
    tagline: 'Heart & vascular care',
    icon: 'HeartPulse',
    description:
      'Chest pain, hypertension, palpitations, heart failure follow-up, ECG and echo-guided evaluation.',
    conditions: ['Hypertension', 'Chest pain', 'Palpitations', 'Heart failure', 'High cholesterol'],
  },
  {
    id: 'neurology',
    name: 'Neurology',
    tagline: 'Brain, spine & nerves',
    icon: 'Brain',
    description:
      'Migraine and headache, seizures, stroke recovery, neuropathy, vertigo and movement disorders.',
    conditions: ['Migraine', 'Epilepsy', 'Stroke follow-up', 'Neuropathy', 'Vertigo'],
  },
  {
    id: 'orthopaedics',
    name: 'Orthopaedics',
    tagline: 'Bones, joints & sports injuries',
    icon: 'Bone',
    description:
      'Joint pain, fractures, back and neck pain, arthritis, ligament and sports injuries.',
    conditions: ['Knee pain', 'Fractures', 'Back pain', 'Arthritis', 'Sports injuries'],
  },
  {
    id: 'dermatology',
    name: 'Dermatology',
    tagline: 'Skin, hair & nails',
    icon: 'Sparkles',
    description:
      'Acne, eczema, psoriasis, fungal infections, pigmentation, hair fall and allergic skin conditions.',
    conditions: ['Acne', 'Eczema', 'Psoriasis', 'Hair fall', 'Pigmentation'],
  },
  {
    id: 'general-medicine',
    name: 'General Medicine',
    tagline: 'Adult & family physician care',
    icon: 'Stethoscope',
    description:
      'Fevers and infections, diabetes and thyroid care, routine check-ups and chronic disease management.',
    conditions: ['Fever', 'Diabetes', 'Thyroid', 'Infections', 'Health check-up'],
  },
];

// Hospital departments that run OPD at reception but are not offered for online booking.
export const RECEPTION_ONLY_DEPARTMENTS = [
  { id: 'obgyn', name: 'Obstetrics & Gynaecology', tagline: 'Maternity & women care', icon: 'HeartPulse', description: '', conditions: [] },
  { id: 'pediatrics', name: 'Paediatrics & Neonatology', tagline: 'Child health & NICU', icon: 'Stethoscope', description: '', conditions: [] },
  { id: 'urology', name: 'Urology & Andrology', tagline: 'Kidney & urinary care', icon: 'Stethoscope', description: '', conditions: [] },
  { id: 'surgery', name: 'General & Laparoscopic Surgery', tagline: 'Surgical care', icon: 'Stethoscope', description: '', conditions: [] },
  { id: 'diabetology', name: 'Diabetology', tagline: 'Diabetes & metabolic care', icon: 'Stethoscope', description: '', conditions: [] },
  { id: 'ent', name: 'ENT', tagline: 'Ear, nose & throat', icon: 'Stethoscope', description: '', conditions: [] },
];

export const getSpeciality = (id) =>
  SPECIALITIES.find((s) => s.id === id) || RECEPTION_ONLY_DEPARTMENTS.find((s) => s.id === id) || null;
