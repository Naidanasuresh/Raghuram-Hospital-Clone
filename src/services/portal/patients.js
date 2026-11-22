// src/services/portal/patients.js
// Patient registration and profile lookup. One mobile number may own many UHIDs,
// but Title + Full Name must be unique per mobile number.

import { list, insert, update } from './storage';
import { newUhid } from './ids';
import { calculateAge, todayKey } from './dates';

const KEY = 'patients';

export const TITLES = ['Mr.', 'Mrs.', 'Ms.', 'Miss', 'Master', 'Baby', 'Dr.'];
export const GENDERS = ['Male', 'Female', 'Other'];
export const MARITAL_STATUSES = ['Single', 'Married', 'Divorced', 'Widowed'];

const normaliseName = (name) => name.trim().replace(/\s+/g, ' ').toLowerCase();

export const isValidMobile = (mobile) => /^[6-9]\d{9}$/.test(mobile);

export const validatePatient = (data) => {
  const errors = {};
  const name = (data.fullName || '').trim();
  if (!TITLES.includes(data.title)) errors.title = 'Select a title.';
  if (!name) errors.fullName = 'Enter the full name.';
  else if (!/^[A-Za-z][A-Za-z .']{1,59}$/.test(name)) {
    errors.fullName = 'Use letters, spaces, dots or apostrophes only (2–60 characters).';
  }
  if (!data.dateOfBirth) errors.dateOfBirth = 'Enter the date of birth.';
  else if (data.dateOfBirth > todayKey()) errors.dateOfBirth = 'Date of birth cannot be in the future.';
  else if (calculateAge(data.dateOfBirth).years > 120) errors.dateOfBirth = 'Enter a valid date of birth.';
  if (!GENDERS.includes(data.gender)) errors.gender = 'Select a gender.';
  if (!MARITAL_STATUSES.includes(data.maritalStatus)) errors.maritalStatus = 'Select a marital status.';
  if (!isValidMobile(data.mobile || '')) errors.mobile = 'Enter a valid 10-digit Indian mobile number.';
  if (!/^[1-9]\d{5}$/.test(data.pincode || '')) errors.pincode = 'Enter a valid 6-digit pincode.';
  const address = (data.address || '').trim();
  if (address.length < 10) errors.address = 'Enter the full address (at least 10 characters).';
  else if (address.length > 250) errors.address = 'Address is too long (max 250 characters).';
  return errors;
};

const findDuplicate = ({ mobile, title, fullName }, ignoreUhid) =>
  list(KEY).find(
    (p) =>
      p.uhid !== ignoreUhid &&
      p.mobile === mobile &&
      p.title === title &&
      normaliseName(p.fullName) === normaliseName(fullName),
  );

export const registerPatient = (data) => {
  const errors = validatePatient(data);
  if (Object.keys(errors).length) {
    throw Object.assign(new Error('Please correct the highlighted fields.'), { fields: errors });
  }
  const existing = findDuplicate(data) || list(KEY).find(
    (p) => p.mobile === data.mobile && p.profileIncomplete && normaliseName(p.fullName) === normaliseName(data.fullName),
  );
  if (existing) {
    throw Object.assign(
      new Error(`${data.title} ${data.fullName.trim()} is already registered on this mobile (UHID ${existing.uhid}).`),
      { existingUhid: existing.uhid },
    );
  }
  const uhid = newUhid();
  return insert(KEY, {
    id: uhid,
    uhid,
    title: data.title,
    fullName: data.fullName.trim().replace(/\s+/g, ' '),
    dateOfBirth: data.dateOfBirth,
    gender: data.gender,
    maritalStatus: data.maritalStatus,
    mobile: data.mobile,
    pincode: data.pincode,
    address: data.address.trim(),
    createdAt: new Date().toISOString(),
  });
};

export const updatePatient = (uhid, data) => {
  const errors = validatePatient(data);
  if (Object.keys(errors).length) {
    throw Object.assign(new Error('Please correct the highlighted fields.'), { fields: errors });
  }
  if (findDuplicate(data, uhid)) {
    throw new Error('Another profile on this mobile already uses this title and name.');
  }
  return update(KEY, uhid, {
    title: data.title,
    fullName: data.fullName.trim().replace(/\s+/g, ' '),
    dateOfBirth: data.dateOfBirth,
    gender: data.gender,
    maritalStatus: data.maritalStatus,
    pincode: data.pincode,
    address: data.address.trim(),
    profileIncomplete: false,
    updatedAt: new Date().toISOString(),
  });
};

export const getPatient = (uhid) => list(KEY).find((p) => p.uhid === uhid) || null;

export const listAllPatients = () => list(KEY);

export const updatePatientDemographics = (uhid, data) => {
  const current = getPatient(uhid);
  if (!current) throw new Error(`Patient ${uhid} not found.`);

  const name = (data.fullName || current.fullName || '').trim().replace(/\s+/g, ' ');
  if (!/^[A-Za-z][A-Za-z .']{1,59}$/.test(name)) {
    throw new Error('Name must contain only letters, dots, and spaces (2-60 characters).');
  }

  const mobile = (data.mobile || current.mobile || '').trim();
  if (!isValidMobile(mobile)) {
    throw new Error('Enter a valid 10-digit Indian mobile number.');
  }

  const gender = data.gender || current.gender;
  if (gender && !GENDERS.includes(gender)) {
    throw new Error('Select a valid gender.');
  }

  let ageYears = data.ageYears != null && data.ageYears !== '' ? Number(data.ageYears) : current.ageYears;
  if (ageYears != null && (!Number.isInteger(ageYears) || ageYears < 0 || ageYears > 120)) {
    throw new Error('Age must be a valid number between 0 and 120.');
  }

  return update(KEY, uhid, {
    fullName: name,
    title: data.title !== undefined ? data.title : current.title,
    mobile,
    gender: gender || '',
    dateOfBirth: data.dateOfBirth !== undefined ? data.dateOfBirth : current.dateOfBirth,
    ageYears: ageYears ?? null,
    maritalStatus: data.maritalStatus !== undefined ? data.maritalStatus : current.maritalStatus,
    address: data.address !== undefined ? data.address.trim() : current.address,
    pincode: data.pincode !== undefined ? data.pincode.trim() : current.pincode,
    updatedAt: new Date().toISOString(),
  });
};

export const getPatientsByMobile = (mobile) => list(KEY).filter((p) => p.mobile === mobile);

export const patientDisplayName = (p) => (p ? [p.title, p.fullName].filter(Boolean).join(' ') : 'Unknown patient');

// Walk-in records may hold only an age (no date of birth).
export const patientAge = (p) => {
  if (!p) return '—';
  if (p.dateOfBirth) return calculateAge(p.dateOfBirth)?.label || '—';
  return p.ageYears != null && p.ageYears !== '' ? `${p.ageYears} yrs` : '—';
};

// Reception desk: reuse an existing record (same mobile + same name) or create a minimal one.
// Returns { patient, reused }.
export const findOrCreateWalkInPatient = ({ uhid, fullName, mobile, ageYears, gender }) => {
  if (uhid) {
    const existing = getPatient(uhid);
    if (!existing) throw new Error(`Patient record ${uhid} was not found.`);
    return { patient: existing, reused: true };
  }
  const name = (fullName || '').trim().replace(/\s+/g, ' ');
  if (!/^[A-Za-z][A-Za-z .']{1,59}$/.test(name)) throw new Error('Enter the patient name (letters only, 2-60 characters).');
  if (!isValidMobile(mobile || '')) throw new Error('Enter a valid 10-digit Indian mobile number (starting 6-9).');
  if (ageYears !== '' && ageYears != null && !(Number.isInteger(Number(ageYears)) && Number(ageYears) >= 0 && Number(ageYears) <= 120)) {
    throw new Error('Age must be a whole number between 0 and 120.');
  }
  if (gender && !GENDERS.includes(gender)) throw new Error('Select a valid gender.');
  const match = getPatientsByMobile(mobile).find((p) => normaliseName(p.fullName) === normaliseName(name));
  if (match) return { patient: match, reused: true };
  const newId = newUhid();
  const patient = insert(KEY, {
    id: newId,
    uhid: newId,
    title: '',
    fullName: name,
    dateOfBirth: '',
    ageYears: ageYears === '' || ageYears == null ? null : Number(ageYears),
    gender: gender || '',
    maritalStatus: '',
    mobile,
    pincode: '',
    address: '',
    registrationType: 'walkin',
    profileIncomplete: true,
    createdAt: new Date().toISOString(),
  });
  return { patient, reused: false };
};
