/**
 * @file ReceptionDashboardPage.jsx
 * Complete Receptionist Dashboard for Sri Raghurama Multi Speciality Hospital.
 * Fully responsive (mobile cards < 768px, desktop table >= 768px),
 * 1-tap call & WhatsApp triggers, sequential OPD token assignment,
 * walk-in patient registration, search/filters, doctor availability,
 * follow-up management, and full audit logging.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  getAppointments,
  getDoctors,
  createAppointment,
  updateAppointmentStatus,
  getFollowUpStats
} from '../services';
import NoIndexMeta from '../components/common/NoIndexMeta';
import AppointmentCard from '../components/reception/AppointmentCard';
import AppointmentTable from '../components/reception/AppointmentTable';
import DoctorQueueSummary from '../components/reception/DoctorQueueSummary';
import AddWalkInModal from '../components/reception/AddWalkInModal';
import CallPatientModal from '../components/reception/CallPatientModal';
import CancelAppointmentModal from '../components/reception/CancelAppointmentModal';
import DoctorAvailabilityManager from '../components/reception/DoctorAvailabilityManager';
import PatientDetailsModal from '../components/common/PatientDetailsModal';
import AppointmentWhatsAppModal from '../components/common/AppointmentWhatsAppModal';
import UpcomingAppointmentsSection from '../components/reception/UpcomingAppointmentsSection';
import FollowUpManagement from '../components/followup/FollowUpManagement';
import AddFollowUpModal from '../components/followup/AddFollowUpModal';
import {
  Search,
  Filter,
  UserPlus,
  RefreshCw,
  Calendar,
  Stethoscope,
  Clock,
  Ticket,
  LayoutGrid,
  Table as TableIcon,
  CheckCircle2,
  AlertCircle,
  CalendarRange,
  CalendarDays,
  ArrowRight,
  Users,
  CalendarClock,
  Globe,
  LogOut,
  UserCheck,
  XCircle,
  X,
  CreditCard
} from 'lucide-react';

export const ReceptionDashboardPage = ({ onNavigate }) => {
  const { user, logout } = useAuth();

  // Robust client local calendar date helper (prevents UTC timezone shift errors)
  const getLocalDateStr = (d = new Date()) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayStr = getLocalDateStr(new Date());
  const tomorrowObj = new Date();
  tomorrowObj.setDate(tomorrowObj.getDate() + 1);
  const tomorrowStr = getLocalDateStr(tomorrowObj);

  // Format readable human date
  const formatDateDisplay = (dateString) => {
    if (!dateString) return 'All Scheduled Dates';
    if (dateString === todayStr) {
      return (
        'Today (' +
        new Date(dateString + 'T00:00:00').toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short'
        }) +
        ')'
      );
    }
    if (dateString === tomorrowStr) {
      return (
        'Tomorrow (' +
        new Date(dateString + 'T00:00:00').toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short'
        }) +
        ')'
      );
    }
    try {
      return new Date(dateString + 'T00:00:00').toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  // State
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUpdatingId, setIsUpdatingId] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Filters (selectedDate: todayStr by default, or tomorrowStr, or '' for All Dates)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isUpcomingOnly, setIsUpcomingOnly] = useState(false);
  const [viewMode, setViewMode] = useState('auto'); // 'auto', 'cards', 'table'

  // Active Tab: 'queue', 'availability', or 'followups'
  const [activeTab, setActiveTab] = useState('queue');
  const [followUpStats, setFollowUpStats] = useState({ total: 0, dueToday: 0 });

  // Modals
  const [isWalkInModalOpen, setIsWalkInModalOpen] = useState(false);
  const [selectedAppointmentForModal, setSelectedAppointmentForModal] = useState(null);
  const [selectedAppointmentForWhatsApp, setSelectedAppointmentForWhatsApp] = useState(null);
  const [selectedAppointmentForCall, setSelectedAppointmentForCall] = useState(null);
  const [selectedAppointmentForCancel, setSelectedAppointmentForCancel] = useState(null);
  const [selectedAppointmentForFollowUp, setSelectedAppointmentForFollowUp] = useState(null);

  // Fetch initial data
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [aptsRes, docsRes, fuStatsRes] = await Promise.all([
        getAppointments(),
        getDoctors({ includeInactive: true }),
        getFollowUpStats()
      ]);
      setAppointments(aptsRes || []);
      setDoctors(docsRes || []);
      setFollowUpStats(fuStatsRes || { total: 0, dueToday: 0 });
    } catch (err) {
      console.error('Failed to load appointments & stats:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();

    // Listen to storage update events
    const handleStorageUpdate = () => {
      fetchData();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('srh_storage_update', handleStorageUpdate);
      window.addEventListener('storage', handleStorageUpdate);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('srh_storage_update', handleStorageUpdate);
        window.removeEventListener('storage', handleStorageUpdate);
      }
    };
  }, [fetchData]);

  // Toast notification helper
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 4000);
  };

  // Status Change Handler
  const handleStatusChange = async (id, newStatus, note = '') => {
    setIsUpdatingId(id);
    try {
      const updated = await updateAppointmentStatus(
        id,
        newStatus,
        user?.username || 'receptionist',
        note
      );

      // Optimistically update local list
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? updated : a))
      );

      if (newStatus === 'Confirmed' && updated.tokenNumber) {
        showToast(`✓ Confirmed! Assigned OPD Token #${updated.tokenNumber} for ${updated.doctorName}.`);
      } else {
        showToast(`✓ Status updated to "${newStatus}" for ${updated.patientName}.`);
      }
    } catch (err) {
      console.error('Status update failed:', err);
      showToast(`⚠️ ${err.message || 'Could not update status. Please try again.'}`);
    } finally {
      setIsUpdatingId(null);
    }
  };

  // Walk-in Registration Handler
  const handleAddWalkIn = async (newAptData) => {
    try {
      const created = await createAppointment({
        ...newAptData,
        updatedBy: user?.username || 'receptionist'
      });

      // If registered with immediate confirmation, assign token
      let finalApt = created;
      if (newAptData.status === 'Confirmed') {
        finalApt = await updateAppointmentStatus(
          created.id,
          'Confirmed',
          user?.username || 'receptionist',
          'Immediate walk-in confirmation'
        );
      }

      setAppointments((prev) => [finalApt, ...prev]);

      // If registered for a different date, switch view to that date so receptionist immediately sees it
      if (finalApt.date && selectedDate !== '' && finalApt.date !== selectedDate) {
        setSelectedDate(finalApt.date);
      }

      showToast(
        `✓ Walk-in registered for ${finalApt.patientName}! ${
          finalApt.tokenNumber ? `Assigned Token #${finalApt.tokenNumber}.` : ''
        }`
      );
    } catch (err) {
      console.error('Walk-in creation failed:', err);
      showToast(`⚠️ ${err.message || 'Failed to register walk-in patient.'}`);
      throw err;
    }
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await logout();
      if (onNavigate) {
        onNavigate('/staff/login');
      } else {
        window.location.href = '/staff/login';
      }
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  // Filtered Appointments
  const filteredAppointments = appointments.filter((apt) => {
    // Search query match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const nameMatch = apt.patientName?.toLowerCase().includes(q);
      const phoneMatch = apt.phone?.replace(/\D/g, '').includes(q);
      const refMatch = apt.ref?.toLowerCase().includes(q);
      const docMatch = apt.doctorName?.toLowerCase().includes(q);
      if (!nameMatch && !phoneMatch && !refMatch && !docMatch) return false;
    }

    // Doctor filter
    if (selectedDoctorId && apt.doctorId !== selectedDoctorId) {
      return false;
    }

    // Upcoming only filter
    if (isUpcomingOnly) {
      if (apt.date <= todayStr || apt.status === 'Cancelled') return false;
    } else {
      // Date filter (empty string means "All Scheduled Dates")
      if (selectedDate && apt.date !== selectedDate) {
        return false;
      }
    }

    // Status filter
    if (selectedStatus) {
      if (selectedStatus === 'PendingConfirmation') {
        if (apt.status !== 'New' && apt.status !== 'Called') return false;
      } else if (selectedStatus === 'VisitedCompleted') {
        if (apt.status !== 'Visited' && apt.status !== 'Completed') return false;
      } else if (apt.status !== selectedStatus) {
        return false;
      }
    }

    return true;
  });

  // Date breakdowns
  const todayAppointments = appointments.filter((a) => a.date === todayStr);
  const tomorrowAppointments = appointments.filter((a) => a.date === tomorrowStr);
  const upcomingAppointments = appointments
    .filter((a) => a.date > todayStr && a.status !== 'Cancelled')
    .sort((a, b) => a.date.localeCompare(b.date) || (a.slot || '').localeCompare(b.slot || ''));

  // Seven exact summary metrics required by Prompt Section 3
  const summaryTodayQueue = todayAppointments.length;
  const summaryTomorrowBookings = tomorrowAppointments.length;
  const summaryPendingConfirmation = appointments.filter(
    (a) => a.status === 'New' || a.status === 'Called'
  ).length;
  const summaryConfirmed = appointments.filter(
    (a) => a.status === 'Confirmed'
  ).length;
  const summaryCompleted = appointments.filter(
    (a) => a.status === 'Visited' || a.status === 'Completed'
  ).length;
  const summaryCancelled = appointments.filter(
    (a) => a.status === 'Cancelled'
  ).length;
  const summaryAllScheduled = appointments.length;

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedDoctorId('');
    setSelectedStatus('');
    setIsUpcomingOnly(false);
    setSelectedDate(todayStr);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] dark:bg-[#141312] text-[#2A2A2E] dark:text-[#EDEBE6]">
      <NoIndexMeta />

      {/* Floating Success Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917] px-4 py-3 rounded-xl shadow-soft-lg border border-[#B8643C] flex items-center gap-2 text-xs font-semibold animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-4 h-4 text-[#B8643C] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 2. RECEPTIONIST APP HEADER                                            */}
      {/* Displays: Logo, Sri Raghurama Hospitals, OPD Reception Desk,          */}
      {/* Account name & role, Refresh, +Add Walk-in, Public Site, Logout      */}
      {/* ==================================================================== */}
      <header className="bg-white dark:bg-[#1E1C1A] border-b border-[#E7E3DC] dark:border-[#2E2A27] px-3.5 sm:px-6 py-3 shrink-0 shadow-soft-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          
          {/* Hospital Identity & OPD Reception Desk */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-center p-1.5 shrink-0 shadow-soft-sm">
              <img
                src="/images/hospital/logo.png"
                alt="Sri Raghurama Hospitals Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif font-bold text-sm sm:text-base text-[#1C1917] dark:text-[#EDEBE6] leading-tight">
                  Sri Raghurama Hospitals
                </h1>
                <span className="text-[10px] font-bold bg-[#B8643C] text-white px-2 py-0.5 rounded uppercase tracking-wider">
                  OPD Reception Desk
                </span>
              </div>
              <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] flex items-center gap-1.5">
                <span>Prathipadu, Andhra Pradesh</span>
                <span className="text-stone-300 dark:text-stone-700">•</span>
                <span className="font-semibold text-[#1C1917] dark:text-[#EDEBE6]">
                  {user?.name || user?.username || 'Receptionist'} (Reception Desk)
                </span>
              </p>
            </div>
          </div>

          {/* Quick Header Actions: Refresh, +Add Walk-in, Public Site, Logout */}
          <div className="flex items-center gap-2 ml-auto flex-wrap">
            {/* Refresh Button */}
            <button
              type="button"
              onClick={fetchData}
              title="Refresh queue and statistics"
              className="p-2 sm:p-2.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] hover:bg-stone-200 dark:hover:bg-stone-800 text-[#6B6A72] hover:text-[#1C1917] dark:hover:text-white transition-all shadow-soft-sm cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#B8643C]' : ''}`} />
            </button>

            {/* Add Walk-in Patient Button */}
            <button
              type="button"
              onClick={() => setIsWalkInModalOpen(true)}
              className="min-h-[38px] btn-premium-accent inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold shadow-soft cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Add Walk-In</span>
            </button>

            {/* Public Site Navigation */}
            <button
              type="button"
              onClick={() => onNavigate ? onNavigate('/') : (window.location.href = '/')}
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] hover:bg-[#FAF7F2] dark:hover:bg-[#2E2A27] text-stone-700 dark:text-stone-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Navigate to Sri Raghurama Public Website"
            >
              <Globe className="w-3.5 h-3.5 text-[#B8643C]" />
              <span className="hidden sm:inline">Public Site</span>
            </button>

            {/* Logout Button */}
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/60 dark:bg-rose-950/30 hover:bg-rose-100 text-rose-700 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Log out of receptionist session"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-600" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3.5 sm:p-6 space-y-5">
        
        {/* Navigation Tabs: OPD Queue, Doctor Availability, Follow-up Reminders */}
        <div className="flex items-center gap-2 border-b border-[#E7E3DC] dark:border-[#2E2A27] pb-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('queue')}
            className={`min-h-[44px] px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'queue'
                ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917] shadow-soft-sm'
                : 'bg-white dark:bg-[#1E1C1A] text-[#6B6A72] hover:text-[#1C1917] border border-[#E7E3DC] dark:border-[#2E2A27]'
            }`}
          >
            <Users className="w-4 h-4 text-[#B8643C]" />
            <span>OPD Queue &amp; Appointments</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#B8643C] text-white">
              {appointments.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('availability')}
            className={`min-h-[44px] px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'availability'
                ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917] shadow-soft-sm'
                : 'bg-white dark:bg-[#1E1C1A] text-[#6B6A72] hover:text-[#1C1917] border border-[#E7E3DC] dark:border-[#2E2A27]'
            }`}
          >
            <CalendarRange className="w-4 h-4 text-[#B8643C]" />
            <span>Doctor Availability &amp; Slots</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 font-semibold">
              Live Scheduler
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('followups')}
            className={`min-h-[44px] px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'followups'
                ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917] shadow-soft-sm'
                : 'bg-white dark:bg-[#1E1C1A] text-[#6B6A72] hover:text-[#1C1917] border border-[#E7E3DC] dark:border-[#2E2A27]'
            }`}
          >
            <CalendarClock className="w-4 h-4 text-[#B8643C]" />
            <span>Follow-up Reminders</span>
            {followUpStats?.dueToday > 0 ? (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-rose-500 text-white font-bold animate-pulse">
                {followUpStats.dueToday} Due
              </span>
            ) : (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 font-semibold">
                {followUpStats?.total || 0}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'availability' ? (
          <DoctorAvailabilityManager
            showToast={showToast}
            onSelectAppointment={(apt) => setSelectedAppointmentForModal(apt)}
          />
        ) : activeTab === 'followups' ? (
          <FollowUpManagement userRole="receptionist" showToast={showToast} />
        ) : (
          <>
            {/* ==================================================================== */}
            {/* 3. OPD QUEUE: ALL 7 DASHBOARD SUMMARY CARDS (Prompt Section 3)      */}
            {/* Display: Today's Queue, Tomorrow's Bookings, Pending Confirmation,   */}
            {/* Confirmed Appointments, Completed Consultations, Cancelled, All      */}
            {/* ==================================================================== */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              
              {/* 1. Today's Queue */}
              <button
                type="button"
                onClick={() => {
                  setSelectedDate(todayStr);
                  setIsUpcomingOnly(false);
                  setSelectedStatus('');
                }}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedDate === todayStr && !isUpcomingOnly && !selectedStatus
                    ? 'bg-amber-50/80 dark:bg-amber-950/30 border-[#B8643C] ring-2 ring-[#B8643C]/20 shadow-soft-sm'
                    : 'bg-white dark:bg-[#1E1C1A] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]/60'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] flex items-center justify-between">
                  <span>Today&apos;s Queue</span>
                  {selectedDate === todayStr && !isUpcomingOnly && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B8643C]"></span>
                  )}
                </span>
                <p className="font-serif text-xl sm:text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-0.5">
                  {summaryTodayQueue}
                </p>
                <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
                  Active OPD Queue
                </span>
              </button>

              {/* 2. Tomorrow's Bookings */}
              <button
                type="button"
                onClick={() => {
                  setSelectedDate(tomorrowStr);
                  setIsUpcomingOnly(false);
                  setSelectedStatus('');
                }}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedDate === tomorrowStr && !isUpcomingOnly && !selectedStatus
                    ? 'bg-sky-50/80 dark:bg-sky-950/30 border-sky-500 ring-2 ring-sky-500/20 shadow-soft-sm'
                    : 'bg-white dark:bg-[#1E1C1A] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-sky-400'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300 flex items-center justify-between">
                  <span>Tomorrow</span>
                  {selectedDate === tomorrowStr && (
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                  )}
                </span>
                <p className="font-serif text-xl sm:text-2xl font-bold text-sky-800 dark:text-sky-200 mt-0.5">
                  {summaryTomorrowBookings}
                </p>
                <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
                  Advance Bookings
                </span>
              </button>

              {/* 3. Pending Confirmation */}
              <button
                type="button"
                onClick={() => {
                  setSelectedStatus('PendingConfirmation');
                  setIsUpcomingOnly(false);
                }}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedStatus === 'PendingConfirmation'
                    ? 'bg-amber-100/70 dark:bg-amber-950/50 border-amber-600 ring-2 ring-amber-500/20 shadow-soft-sm'
                    : 'bg-white dark:bg-[#1E1C1A] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-amber-400'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center justify-between">
                  <span>Pending Conf.</span>
                  {selectedStatus === 'PendingConfirmation' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
                  )}
                </span>
                <p className="font-serif text-xl sm:text-2xl font-bold text-amber-900 dark:text-amber-200 mt-0.5">
                  {summaryPendingConfirmation}
                </p>
                <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
                  New / Called
                </span>
              </button>

              {/* 4. Confirmed Appointments */}
              <button
                type="button"
                onClick={() => {
                  setSelectedStatus('Confirmed');
                  setIsUpcomingOnly(false);
                }}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedStatus === 'Confirmed'
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-600 ring-2 ring-emerald-500/20 shadow-soft-sm'
                    : 'bg-white dark:bg-[#1E1C1A] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-emerald-400'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center justify-between">
                  <span>Confirmed</span>
                  {selectedStatus === 'Confirmed' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                  )}
                </span>
                <p className="font-serif text-xl sm:text-2xl font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">
                  {summaryConfirmed}
                </p>
                <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
                  Tokens Assigned
                </span>
              </button>

              {/* 5. Completed Consultations */}
              <button
                type="button"
                onClick={() => {
                  setSelectedStatus('VisitedCompleted');
                  setIsUpcomingOnly(false);
                }}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedStatus === 'VisitedCompleted'
                    ? 'bg-blue-50/80 dark:bg-blue-950/30 border-blue-600 ring-2 ring-blue-500/20 shadow-soft-sm'
                    : 'bg-white dark:bg-[#1E1C1A] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-blue-400'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300 flex items-center justify-between">
                  <span>Completed</span>
                  {selectedStatus === 'VisitedCompleted' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                  )}
                </span>
                <p className="font-serif text-xl sm:text-2xl font-bold text-blue-900 dark:text-blue-200 mt-0.5">
                  {summaryCompleted}
                </p>
                <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
                  Visited Doctor
                </span>
              </button>

              {/* 6. Cancelled Appointments */}
              <button
                type="button"
                onClick={() => {
                  setSelectedStatus('Cancelled');
                  setIsUpcomingOnly(false);
                }}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedStatus === 'Cancelled'
                    ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-600 ring-2 ring-rose-500/20 shadow-soft-sm'
                    : 'bg-white dark:bg-[#1E1C1A] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-rose-400'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 flex items-center justify-between">
                  <span>Cancelled</span>
                  {selectedStatus === 'Cancelled' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
                  )}
                </span>
                <p className="font-serif text-xl sm:text-2xl font-bold text-rose-900 dark:text-rose-200 mt-0.5">
                  {summaryCancelled}
                </p>
                <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
                  With Cancellation Log
                </span>
              </button>

              {/* 7. All Scheduled Appointments */}
              <button
                type="button"
                onClick={() => {
                  setSelectedDate('');
                  setIsUpcomingOnly(false);
                  setSelectedStatus('');
                }}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedDate === '' && !isUpcomingOnly && !selectedStatus
                    ? 'bg-purple-50/80 dark:bg-purple-950/30 border-purple-600 ring-2 ring-purple-500/20 shadow-soft-sm'
                    : 'bg-white dark:bg-[#1E1C1A] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-purple-400'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800 dark:text-purple-300 flex items-center justify-between">
                  <span>All Scheduled</span>
                  {selectedDate === '' && !isUpcomingOnly && !selectedStatus && (
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-600"></span>
                  )}
                </span>
                <p className="font-serif text-xl sm:text-2xl font-bold text-purple-900 dark:text-purple-200 mt-0.5">
                  {summaryAllScheduled}
                </p>
                <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
                  Total In System
                </span>
              </button>

            </div>

            {/* Doctor Consultation Queue Strip */}
            <DoctorQueueSummary
              doctors={doctors}
              appointments={selectedDate ? appointments.filter((a) => a.date === selectedDate) : appointments}
              selectedDoctorId={selectedDoctorId}
              onSelectDoctor={(docId) => setSelectedDoctorId(docId)}
              dateLabel={
                isUpcomingOnly
                  ? 'Upcoming Dates'
                  : selectedDate === todayStr
                  ? 'Today'
                  : selectedDate === tomorrowStr
                  ? 'Tomorrow'
                  : selectedDate
                  ? formatDateDisplay(selectedDate)
                  : 'All Scheduled Dates'
              }
            />

            {/* Notice Banner: If on Today and appointments exist for Tomorrow */}
            {selectedDate === todayStr && !isUpcomingOnly && tomorrowAppointments.length > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 sm:px-4 bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/50 rounded-xl text-xs text-sky-900 dark:text-sky-200 shadow-soft-sm">
                <div className="flex items-center gap-2.5">
                  <div className="w-2 h-2 rounded-full bg-sky-500 shrink-0 animate-pulse" />
                  <span>
                    Notice: <strong>{tomorrowAppointments.length} appointment{tomorrowAppointments.length > 1 ? 's are' : ' is'}</strong> booked for <strong>Tomorrow ({formatDateDisplay(tomorrowStr)})</strong>.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDate(tomorrowStr)}
                  className="inline-flex items-center gap-1.5 font-bold text-sky-700 dark:text-sky-300 hover:text-sky-900 hover:underline cursor-pointer shrink-0 ml-auto sm:ml-0"
                >
                  <span>Switch to Tomorrow&apos;s Queue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Search & Filter Bar */}
            <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-3.5 sm:p-4 shadow-soft space-y-3">
              
              {/* Quick Date Presets Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E7E3DC]/70 dark:border-[#2E2A27]">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] flex items-center gap-1.5">
                    <CalendarDays className="w-3.5 h-3.5 text-[#B8643C]" />
                    <span>Queue Date:</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate(todayStr);
                      setIsUpcomingOnly(false);
                    }}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
                      selectedDate === todayStr && !isUpcomingOnly
                        ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917] border-transparent shadow-soft-sm'
                        : 'bg-[#FAF7F2] dark:bg-[#24221F] text-[#6B6A72] dark:text-[#9BA3AF] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]'
                    }`}
                  >
                    <span>Today</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      selectedDate === todayStr && !isUpcomingOnly ? 'bg-[#B8643C] text-white' : 'bg-[#E7E3DC] dark:bg-[#2E2A27] text-[#1C1917] dark:text-[#EDEBE6]'
                    }`}>
                      {todayAppointments.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate(tomorrowStr);
                      setIsUpcomingOnly(false);
                    }}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
                      selectedDate === tomorrowStr && !isUpcomingOnly
                        ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917] border-transparent shadow-soft-sm'
                        : 'bg-[#FAF7F2] dark:bg-[#24221F] text-[#6B6A72] dark:text-[#9BA3AF] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]'
                    }`}
                  >
                    <span>Tomorrow</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      selectedDate === tomorrowStr && !isUpcomingOnly ? 'bg-[#B8643C] text-white' : 'bg-[#E7E3DC] dark:bg-[#2E2A27] text-[#1C1917] dark:text-[#EDEBE6]'
                    }`}>
                      {tomorrowAppointments.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsUpcomingOnly(true);
                      setSelectedDate('');
                    }}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
                      isUpcomingOnly
                        ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917] border-transparent shadow-soft-sm'
                        : 'bg-[#FAF7F2] dark:bg-[#24221F] text-[#6B6A72] dark:text-[#9BA3AF] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]'
                    }`}
                  >
                    <span>Upcoming</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isUpcomingOnly ? 'bg-[#B8643C] text-white' : 'bg-[#E7E3DC] dark:bg-[#2E2A27] text-[#1C1917] dark:text-[#EDEBE6]'
                    }`}>
                      {upcomingAppointments.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate('');
                      setIsUpcomingOnly(false);
                    }}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
                      selectedDate === '' && !isUpcomingOnly
                        ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917] border-transparent shadow-soft-sm'
                        : 'bg-[#FAF7F2] dark:bg-[#24221F] text-[#6B6A72] dark:text-[#9BA3AF] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]'
                    }`}
                  >
                    <span>All Dates</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      selectedDate === '' && !isUpcomingOnly ? 'bg-[#B8643C] text-white' : 'bg-[#E7E3DC] dark:bg-[#2E2A27] text-[#1C1917] dark:text-[#EDEBE6]'
                    }`}>
                      {appointments.length}
                    </span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                  <span>Viewing:</span>
                  <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                    {isUpcomingOnly ? 'Upcoming Future Dates' : formatDateDisplay(selectedDate)}
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                
                {/* Search Input (Name, Phone, Ref, Doctor) */}
                <div className="sm:col-span-4 relative">
                  <Search className="w-4 h-4 text-[#6B6A72] absolute left-3 top-3.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search patient, phone, ref, doctor..."
                    className="w-full text-xs pl-9 pr-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
                  />
                </div>

                {/* Doctor Filter Dropdown */}
                <div className="sm:col-span-3">
                  <select
                    value={selectedDoctorId}
                    onChange={(e) => setSelectedDoctorId(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C] cursor-pointer"
                  >
                    <option value="">All Consultant Doctors</option>
                    {doctors.filter((d) => d.isActive !== false).map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.name} ({doc.role})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Status Filter */}
                <div className="sm:col-span-3">
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C] cursor-pointer"
                  >
                    <option value="">All Appointment Statuses</option>
                    <option value="PendingConfirmation">Pending Confirmation (New/Called)</option>
                    <option value="New">New Requests</option>
                    <option value="Called">Called Patients</option>
                    <option value="Confirmed">Confirmed (Tokens Issued)</option>
                    <option value="Visited">Visited</option>
                    <option value="VisitedCompleted">Visited / Completed</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="NoShow">No Show</option>
                  </select>
                </div>

                {/* Custom Date Input */}
                <div className="sm:col-span-2 flex items-center gap-1.5">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setIsUpcomingOnly(false);
                    }}
                    title="Custom calendar date"
                    className="w-full text-xs px-2.5 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
                  />
                  {selectedDate && (
                    <button
                      type="button"
                      onClick={() => setSelectedDate('')}
                      className="min-h-[44px] px-2.5 bg-[#FAF7F2] dark:bg-[#24221F] hover:bg-[#E7E3DC] text-[10px] font-bold rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72] hover:text-[#1C1917] shrink-0"
                      title="Clear date filter to view all dates"
                    >
                      All
                    </button>
                  )}
                </div>

              </div>

              {/* Active Filter Clear Tags */}
              {(searchQuery || selectedDoctorId || selectedStatus || isUpcomingOnly || selectedDate !== todayStr) && (
                <div className="flex items-center gap-2 pt-2 border-t border-[#E7E3DC]/60 dark:border-[#2E2A27] flex-wrap text-xs">
                  <span className="text-[#6B6A72] dark:text-[#9BA3AF] text-[11px] font-medium">Active filters:</span>
                  {searchQuery && (
                    <span className="bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] px-2 py-0.5 rounded text-[11px]">
                      Search: &quot;{searchQuery}&quot;
                    </span>
                  )}
                  {selectedDoctorId && (
                    <span className="bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] px-2 py-0.5 rounded text-[11px]">
                      Doctor: {doctors.find((d) => d.id === selectedDoctorId)?.name}
                    </span>
                  )}
                  {selectedStatus && (
                    <span className="bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] px-2 py-0.5 rounded text-[11px]">
                      Status: {selectedStatus}
                    </span>
                  )}
                  {isUpcomingOnly && (
                    <span className="bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] px-2 py-0.5 rounded text-[11px]">
                      Upcoming Only
                    </span>
                  )}
                  {!isUpcomingOnly && selectedDate !== todayStr && (
                    <span className="bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] px-2 py-0.5 rounded text-[11px]">
                      Date: {formatDateDisplay(selectedDate)}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-xs font-semibold text-[#B8643C] hover:underline ml-1 cursor-pointer inline-flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    <span>Clear All Filters</span>
                  </button>
                </div>
              )}

            </div>

            {/* Appointment List Header & View Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                  Appointments Queue – {isUpcomingOnly ? 'Upcoming Dates' : formatDateDisplay(selectedDate)}
                </h2>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] text-[#1C1917] dark:text-[#EDEBE6]">
                  {filteredAppointments.length} {filteredAppointments.length === 1 ? 'appointment' : 'appointments'}
                </span>
                {!isUpcomingOnly && selectedDate === todayStr && (
                  <span className="text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 px-2 py-0.5 rounded">
                    Today
                  </span>
                )}
                {!isUpcomingOnly && selectedDate === tomorrowStr && (
                  <span className="text-[10px] font-bold uppercase bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 px-2 py-0.5 rounded">
                    Tomorrow
                  </span>
                )}
              </div>

              {/* Desktop/Tablet View Mode Switcher */}
              <div className="hidden sm:flex items-center gap-1 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={`p-1.5 rounded-md text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                    viewMode === 'table' || viewMode === 'auto'
                      ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917]'
                      : 'text-[#6B6A72] hover:text-[#1C1917]'
                  }`}
                  title="Table View"
                >
                  <TableIcon className="w-3.5 h-3.5" />
                  <span>Table</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  className={`p-1.5 rounded-md text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                    viewMode === 'cards'
                      ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917]'
                      : 'text-[#6B6A72] hover:text-[#1C1917]'
                  }`}
                  title="Card View"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Cards</span>
                </button>
              </div>
            </div>

            {/* Appointments Content */}
            {filteredAppointments.length === 0 ? (
              <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-10 text-center space-y-3 shadow-soft">
                <div className="w-12 h-12 rounded-full bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-center mx-auto text-[#6B6A72]">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                    No Appointments Found
                  </h3>
                  <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] mt-1 max-w-sm mx-auto">
                    No appointment records matched your current search or filter criteria. Try clearing filters or register a walk-in patient.
                  </p>
                </div>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] hover:bg-stone-200 cursor-pointer"
                  >
                    Clear Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsWalkInModalOpen(true)}
                    className="btn-premium-accent px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Add Walk-In Patient</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Mobile View: Cards */}
                <div className={`space-y-3 ${viewMode === 'table' ? 'hidden' : viewMode === 'cards' ? 'block' : 'block md:hidden'}`}>
                  {filteredAppointments.map((apt) => (
                    <AppointmentCard
                      key={apt.id}
                      appointment={apt}
                      onStatusChange={handleStatusChange}
                      isUpdating={isUpdatingId === apt.id}
                      onViewDetails={(appointment) => setSelectedAppointmentForModal(appointment)}
                      onOpenWhatsApp={(appointment) => setSelectedAppointmentForWhatsApp(appointment)}
                      onCallPatient={(appointment) => setSelectedAppointmentForCall(appointment)}
                      onCancelAppointment={(appointment) => setSelectedAppointmentForCancel(appointment)}
                    />
                  ))}
                </div>

                {/* Desktop View: Table */}
                <div className={`${viewMode === 'cards' ? 'hidden' : viewMode === 'table' ? 'block' : 'hidden md:block'}`}>
                  <AppointmentTable
                    appointments={filteredAppointments}
                    onStatusChange={handleStatusChange}
                    isUpdatingId={isUpdatingId}
                    onViewDetails={(appointment) => setSelectedAppointmentForModal(appointment)}
                    onOpenWhatsApp={(appointment) => setSelectedAppointmentForWhatsApp(appointment)}
                    onCallPatient={(appointment) => setSelectedAppointmentForCall(appointment)}
                    onCancelAppointment={(appointment) => setSelectedAppointmentForCancel(appointment)}
                  />
                </div>
              </>
            )}

            {/* Upcoming Appointments (Tomorrow & Future Scheduled Dates) */}
            <UpcomingAppointmentsSection
              upcomingAppointments={upcomingAppointments}
              todayStr={todayStr}
              tomorrowStr={tomorrowStr}
              onSelectDate={(targetDate) => {
                setSelectedDate(targetDate);
                setIsUpcomingOnly(false);
              }}
              onViewDetails={(appointment) => setSelectedAppointmentForModal(appointment)}
              onOpenWhatsApp={(appointment) => setSelectedAppointmentForWhatsApp(appointment)}
            />
          </>
        )}

      </main>

      {/* Patient Full Details Slide-Over Drawer / Modal */}
      <PatientDetailsModal
        isOpen={!!selectedAppointmentForModal}
        appointment={selectedAppointmentForModal}
        onClose={() => setSelectedAppointmentForModal(null)}
        onOpenWhatsApp={(appointment) => setSelectedAppointmentForWhatsApp(appointment)}
        onCallPatient={(appointment) => setSelectedAppointmentForCall(appointment)}
        onCreateFollowUp={(appointment) => {
          setSelectedAppointmentForModal(null);
          setSelectedAppointmentForFollowUp(appointment);
        }}
        onStatusChange={(id, newStatus, notes) => {
          handleStatusChange(id, newStatus, notes);
          setSelectedAppointmentForModal((prev) =>
            prev && prev.id === id ? { ...prev, status: newStatus, notes } : prev
          );
        }}
        userRole={user?.role || 'receptionist'}
        isUpdating={isUpdatingId === selectedAppointmentForModal?.id}
      />

      {/* Call Patient Logger Modal */}
      <CallPatientModal
        isOpen={!!selectedAppointmentForCall}
        appointment={selectedAppointmentForCall}
        onClose={() => setSelectedAppointmentForCall(null)}
        onSuccess={(updatedApt, msg) => {
          setAppointments((prev) =>
            prev.map((a) => (a.id === updatedApt.id ? updatedApt : a))
          );
          if (selectedAppointmentForModal?.id === updatedApt.id) {
            setSelectedAppointmentForModal(updatedApt);
          }
          showToast(`✓ ${msg}`);
        }}
      />

      {/* Cancel Appointment with Reason Modal */}
      <CancelAppointmentModal
        isOpen={!!selectedAppointmentForCancel}
        appointment={selectedAppointmentForCancel}
        onClose={() => setSelectedAppointmentForCancel(null)}
        onSuccess={(updatedApt, msg) => {
          setAppointments((prev) =>
            prev.map((a) => (a.id === updatedApt.id ? updatedApt : a))
          );
          if (selectedAppointmentForModal?.id === updatedApt.id) {
            setSelectedAppointmentForModal(updatedApt);
          }
          showToast(`✓ ${msg}`);
        }}
      />

      {/* Walk-in Registration Modal */}
      <AddWalkInModal
        isOpen={isWalkInModalOpen}
        onClose={() => setIsWalkInModalOpen(false)}
        doctors={doctors}
        onAddWalkIn={handleAddWalkIn}
      />

      {/* Bilingual WhatsApp Preview Modal for Appointments */}
      <AppointmentWhatsAppModal
        isOpen={!!selectedAppointmentForWhatsApp}
        appointment={selectedAppointmentForWhatsApp}
        onClose={() => setSelectedAppointmentForWhatsApp(null)}
      />

      {/* Add Follow-Up Modal triggered directly from patient details */}
      <AddFollowUpModal
        isOpen={!!selectedAppointmentForFollowUp}
        initialAppointment={selectedAppointmentForFollowUp}
        doctors={doctors}
        onClose={() => setSelectedAppointmentForFollowUp(null)}
        onSuccess={(newFollowUp) => {
          showToast(`✓ Follow-up recommendation recorded for ${newFollowUp.patientName}!`);
          setActiveTab('followups');
          fetchData();
        }}
      />

    </div>
  );
};

export default ReceptionDashboardPage;
