/**
 * @file index.js
 * Unified public entry point for Sri Raghurama Multi Speciality Hospital data services.
 * All screens (Public website, Receptionist dashboard, Admin panel) consume data
 * exclusively through these exported functions.
 */

import { IS_SUPABASE_MODE } from '../config/dataConfig';
import * as mockService from './mock/mockDataService';
import * as supabaseService from './supabase/supabaseDataService';
import { login, logout, getCurrentUser, canAccessRoute, DEMO_CREDENTIALS } from './authService';

const activeService = IS_SUPABASE_MODE ? supabaseService : mockService;

export const {
  getHospitalInfo,
  saveHospitalInfo,
  getDoctors,
  getDoctorById,
  saveDoctor,
  toggleDoctorActive,
  deleteDoctor,
  getServices,
  saveServices,
  getFacilities,
  saveFacilities,
  getAppointments,
  getAppointmentById,
  updateAppointmentNotes,
  recordAppointmentContact,
  getAppointmentPayments,
  getOpdDoctors,
  createAuditLog,
  createAppointment,
  updateAppointmentStatus,
  assignToken,
  deleteAppointment,
  getStats,
  getStaff,
  saveStaff,
  toggleStaffActive,
  deleteStaff,
  getSettings,
  saveSettings,
  getAuditLog,
  logAuditAction,
  getDoctorAvailability,
  saveDoctorAvailability,
  getAvailableSlots,
  updateSlotAvailability,
  setDoctorUnavailable,
  addCustomSlot,
  getFollowUps,
  getFollowUpById,
  calculateFollowUpDate,
  createFollowUp,
  updateFollowUp,
  updateFollowUpStatus,
  cancelFollowUp,
  getFollowUpHistory,
  createReminderHistory,
  updateReminderStatus,
  recordContactAttempt,
  linkFollowUpAppointment,
  getFollowUpStats,
  getCoupons,
  saveCoupon,
  toggleCouponActive,
  deleteCoupon,
  getPatients,
  getPatientByUhid,
  savePatient,
  getPatientAppointmentHistory
} = activeService;

export { login, logout, getCurrentUser, canAccessRoute, DEMO_CREDENTIALS };

export * from './whatsappTemplates';

export default {
  ...activeService,
  login,
  logout,
  getCurrentUser,
  canAccessRoute,
  DEMO_CREDENTIALS
};
