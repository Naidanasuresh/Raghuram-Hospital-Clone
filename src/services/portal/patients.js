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
  const existing = findDuplicate(data);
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
    updatedAt: new Date().toISOString(),
  });
};

export const getPatient = (uhid) => list(KEY).find((p) => p.uhid === uhid) || null;

export const getPatientsByMobile = (mobile) => list(KEY).filter((p) => p.mobile === mobile);

export const patientDisplayName = (p) => (p ? `${p.title} ${p.fullName}` : 'Unknown patient');

export const patientAge = (p) => calculateAge(p?.dateOfBirth)?.label || '—';
