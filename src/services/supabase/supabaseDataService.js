/**
 * @file supabaseDataService.js
 * Supabase production adapter stub.
 * 
 * ------------------------------------------------------------------------------
 * FUTURE SUPABASE INTEGRATION SPECIFICATION:
 * ------------------------------------------------------------------------------
 * When switching VITE_DATA_MODE=supabase, connect the official @supabase/supabase-js
 * client and replace these stubbed calls with real SQL / Postgres queries.
 * 
 * Target Database Tables:
 * 1. public.doctors (id text primary key, name text, role text, qualifications text,
 *    degrees text, department_id text, department_name text, opd_room text,
 *    opd_timings text, available_days text[], experience_years int, is_active boolean)
 * 2. public.hospital_settings (id text primary key, name text, emergency_phone text,
 *    appointment_phone text, whatsapp_number text, address text, opd_timings text)
 * 3. public.appointments (id uuid primary key, ref text unique, doctor_id text references doctors(id),
 *    date date, slot text, patient_name text, phone text, reason text, status text,
 *    token_number int, source text, is_demo boolean, created_at timestamptz, updated_at timestamptz,
 *    updated_by text, notes text)
 * 4. public.staff_members (id uuid primary key, name text, username text unique, role text,
 *    is_active boolean)
 * 5. public.audit_logs (id uuid primary key, timestamp timestamptz, actor text, action text,
 *    target_type text, target_id text, details text)
 */

const NOT_IMPLEMENTED_ERROR =
  'Supabase adapter is not connected yet. Set VITE_DATA_MODE=mock in your .env file to use the local localStorage adapter.';

export const getHospitalInfo = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const saveHospitalInfo = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getDoctors = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getDoctorById = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const saveDoctor = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const toggleDoctorActive = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const deleteDoctor = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getServices = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const saveServices = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getFacilities = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const saveFacilities = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getAppointments = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const createAppointment = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const updateAppointmentStatus = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const assignToken = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getStats = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getStaff = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const saveStaff = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const toggleStaffActive = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const deleteStaff = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const deleteAppointment = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getSettings = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const saveSettings = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getAuditLog = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const logAuditAction = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getDoctorAvailability = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const saveDoctorAvailability = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getAvailableSlots = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const updateSlotAvailability = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const setDoctorUnavailable = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const addCustomSlot = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const calculateFollowUpDate = () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getFollowUps = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getFollowUpById = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const createFollowUp = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const updateFollowUp = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const updateFollowUpStatus = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const cancelFollowUp = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getFollowUpHistory = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const createReminderHistory = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const updateReminderStatus = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const recordContactAttempt = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const linkFollowUpAppointment = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getFollowUpStats = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getCoupons = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const saveCoupon = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const toggleCouponActive = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const deleteCoupon = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getPatients = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getPatientByUhid = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const savePatient = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};

export const getPatientAppointmentHistory = async () => {
  throw new Error(NOT_IMPLEMENTED_ERROR);
};
