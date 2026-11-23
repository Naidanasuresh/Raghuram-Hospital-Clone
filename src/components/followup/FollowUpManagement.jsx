/**
 * @file FollowUpManagement.jsx
 * Complete Doctor-Recommended Follow-Up Management & WhatsApp Reminder Dashboard.
 * Responsive for mobile and desktop, with dynamic status evaluation, individual WhatsApp
 * click-to-chat triggers, and sequential token OPD appointment conversion.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  CalendarDays,
  Clock,
  User,
  Stethoscope,
  Phone,
  MessageCircle,
  Plus,
  Search,
  Filter,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Eye,
  CalendarCheck,
  Edit2,
  XCircle,
  Ticket,
  ChevronRight,
  Send,
  AlertCircle,
  HelpCircle,
  CalendarClock
} from 'lucide-react';
import {
  getFollowUps,
  getFollowUpStats,
  getOpdDoctors,
  updateFollowUpStatus
} from '../../services';
import AddFollowUpModal from './AddFollowUpModal';
import WhatsAppReminderModal from './WhatsAppReminderModal';
import FollowUpDetailsModal from './FollowUpDetailsModal';
import BookFollowUpAppointmentModal from './BookFollowUpAppointmentModal';
import CancelFollowUpModal from './CancelFollowUpModal';
import EditFollowUpModal from './EditFollowUpModal';
import FallbackContactModal from './FallbackContactModal';
import ModalErrorBoundary from '../common/ModalErrorBoundary';
import { useAuth } from '../../context/AuthContext';

export const FollowUpManagement = ({ userRole = 'receptionist', showToast }) => {
  const { user } = useAuth();

  const [followUps, setFollowUps] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    dueToday: 0,
    upcoming: 0,
    overdue: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0
  });
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [activeFilter, setActiveFilter] = useState('All'); // 'All', 'Due Today', 'Tomorrow', 'Upcoming', 'Overdue', 'Appointment Confirmed', 'Completed', 'Cancelled'
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedForWhatsApp, setSelectedForWhatsApp] = useState(null);
  const [selectedForFallback, setSelectedForFallback] = useState(null);
  const [selectedForDetails, setSelectedForDetails] = useState(null);
  const [selectedForBooking, setSelectedForBooking] = useState(null);
  const [selectedForCancel, setSelectedForCancel] = useState(null);
  const [selectedForEdit, setSelectedForEdit] = useState(null);

  // Toast helper fallback
  const notify = (msg) => {
    if (showToast) {
      showToast(msg);
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [allFollowUps, allStats, allDocs] = await Promise.all([
        getFollowUps(),
        getFollowUpStats(),
        getOpdDoctors({ includeInactive: true })
      ]);
      setFollowUps(allFollowUps);
      setStats(allStats);
      setDoctors(allDocs);
    } catch (err) {
      console.error('Failed to load follow-up records:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    // Cross-tab and local storage update listener
    const handleStorageUpdate = () => {
      loadData();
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
  }, [loadData]);

  // Mark Completed directly
  const handleMarkCompleted = async (fu) => {
    try {
      await updateFollowUpStatus(
        fu.id,
        'Completed',
        user?.name || user?.username || 'receptionist',
        'Marked completed after consultation attendance'
      );
      notify(`✓ Follow-up for ${fu.patientName} marked as Completed.`);
      loadData();
    } catch (err) {
      console.error('Failed to mark completed:', err);
      notify('⚠️ Could not update follow-up status.');
    }
  };

  // Filtered List
  const todayStr = (() => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  })();

  const tomorrowStr = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  })();

  const filteredFollowUps = followUps.filter((fu) => {
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const nameMatch = fu.patientName?.toLowerCase().includes(q);
      const phoneMatch = fu.phone?.includes(q);
      const refMatch = fu.ref?.toLowerCase().includes(q);
      const origMatch = fu.originalAppointmentRef?.toLowerCase().includes(q);
      const docMatch = fu.doctorName?.toLowerCase().includes(q);
      if (!nameMatch && !phoneMatch && !refMatch && !origMatch && !docMatch) return false;
    }

    // Doctor filter
    if (selectedDoctorId && fu.doctorId !== selectedDoctorId) {
      return false;
    }

    // Status / Date Tab filter
    if (activeFilter === 'Due Today') {
      return fu.status === 'Due Today' || fu.followUpDate === todayStr;
    }
    if (activeFilter === 'Tomorrow') {
      return fu.followUpDate === tomorrowStr;
    }
    if (activeFilter === 'Upcoming') {
      return fu.status === 'Upcoming';
    }
    if (activeFilter === 'Overdue') {
      return fu.status === 'Overdue';
    }
    if (activeFilter === 'Appointment Confirmed') {
      return fu.status === 'Appointment Confirmed';
    }
    if (activeFilter === 'Completed') {
      return fu.status === 'Completed';
    }
    if (activeFilter === 'Cancelled') {
      return fu.status === 'Cancelled';
    }

    return true;
  });

  const formatDateDisplay = (dateStr) => {
    if (!dateStr) return 'N/A';
    if (dateStr === todayStr) return 'Today';
    if (dateStr === tomorrowStr) return 'Tomorrow';
    try {
      return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short'
      });
    } catch {
      return dateStr;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Due Today':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-200 border border-amber-300 dark:border-amber-800">
            Due Today
          </span>
        );
      case 'Upcoming':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-100 text-sky-900 dark:bg-sky-950/80 dark:text-sky-200 border border-sky-300 dark:border-sky-800">
            Upcoming
          </span>
        );
      case 'Overdue':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-100 text-rose-900 dark:bg-rose-950/80 dark:text-rose-200 border border-rose-300 dark:border-rose-800">
            Overdue
          </span>
        );
      case 'Appointment Confirmed':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800">
            Confirmed
          </span>
        );
      case 'Completed':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-100 text-purple-900 dark:bg-purple-950/80 dark:text-purple-200 border border-purple-300 dark:border-purple-800">
            Completed
          </span>
        );
      case 'Cancelled':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300 border border-stone-300 dark:border-stone-700">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-stone-100 text-stone-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-4 min-w-0">
      
      {/* Top Action & Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <h2 className="font-serif font-bold text-lg sm:text-xl text-[#1C1917] dark:text-[#EDEBE6]">
              Follow-up Reminders &amp; Management
            </h2>
            <span className="text-[10px] font-bold uppercase bg-[#B8643C] text-white px-2 py-0.5 rounded">
              OPD Module
            </span>
          </div>
          <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
            Doctor-recommended intervals, automated date calculation &amp; individual WhatsApp click-to-chat reminders.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={loadData}
            title="Refresh records"
            className="p-2.5 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] hover:bg-stone-200 text-[#6B6A72] hover:text-[#1C1917] transition-all cursor-pointer shadow-soft-sm"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#B8643C]' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="min-h-[44px] btn-premium-accent inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold shadow-soft cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Follow-up</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2.5">
        <button
          type="button"
          onClick={() => setActiveFilter('All')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            activeFilter === 'All'
              ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917] border-transparent shadow-soft'
              : 'bg-white dark:bg-[#1E1C1A] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider block opacity-75">
            Total Follow-ups
          </span>
          <p className="font-serif text-xl sm:text-2xl font-bold mt-0.5">
            {stats.total}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('Due Today')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            activeFilter === 'Due Today'
              ? 'bg-amber-600 text-white border-transparent shadow-soft'
              : 'bg-white dark:bg-[#1E1C1A] border-amber-200 dark:border-amber-900/50 hover:border-amber-500'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${
            activeFilter === 'Due Today' ? 'text-amber-100' : 'text-amber-700 dark:text-amber-300'
          }`}>
            Due Today
          </span>
          <p className={`font-serif text-xl sm:text-2xl font-bold mt-0.5 ${
            activeFilter === 'Due Today' ? 'text-white' : 'text-amber-800 dark:text-amber-200'
          }`}>
            {stats.dueToday}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('Upcoming')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            activeFilter === 'Upcoming'
              ? 'bg-sky-600 text-white border-transparent shadow-soft'
              : 'bg-white dark:bg-[#1E1C1A] border-sky-200 dark:border-sky-900/50 hover:border-sky-500'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${
            activeFilter === 'Upcoming' ? 'text-sky-100' : 'text-sky-700 dark:text-sky-300'
          }`}>
            Upcoming
          </span>
          <p className={`font-serif text-xl sm:text-2xl font-bold mt-0.5 ${
            activeFilter === 'Upcoming' ? 'text-white' : 'text-sky-800 dark:text-sky-200'
          }`}>
            {stats.upcoming}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('Overdue')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            activeFilter === 'Overdue'
              ? 'bg-rose-600 text-white border-transparent shadow-soft'
              : 'bg-white dark:bg-[#1E1C1A] border-rose-200 dark:border-rose-900/50 hover:border-rose-500'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${
            activeFilter === 'Overdue' ? 'text-rose-100' : 'text-rose-700 dark:text-rose-300'
          }`}>
            Overdue
          </span>
          <p className={`font-serif text-xl sm:text-2xl font-bold mt-0.5 ${
            activeFilter === 'Overdue' ? 'text-white' : 'text-rose-800 dark:text-rose-200'
          }`}>
            {stats.overdue}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('Appointment Confirmed')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            activeFilter === 'Appointment Confirmed'
              ? 'bg-emerald-600 text-white border-transparent shadow-soft'
              : 'bg-white dark:bg-[#1E1C1A] border-emerald-200 dark:border-emerald-900/50 hover:border-emerald-500'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${
            activeFilter === 'Appointment Confirmed' ? 'text-emerald-100' : 'text-emerald-700 dark:text-emerald-300'
          }`}>
            Appointment Confirmed
          </span>
          <p className={`font-serif text-xl sm:text-2xl font-bold mt-0.5 ${
            activeFilter === 'Appointment Confirmed' ? 'text-white' : 'text-emerald-800 dark:text-emerald-200'
          }`}>
            {stats.confirmed}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('Completed')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            activeFilter === 'Completed'
              ? 'bg-purple-600 text-white border-transparent shadow-soft'
              : 'bg-white dark:bg-[#1E1C1A] border-purple-200 dark:border-purple-900/50 hover:border-purple-500'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${
            activeFilter === 'Completed' ? 'text-purple-100' : 'text-purple-700 dark:text-purple-300'
          }`}>
            Completed
          </span>
          <p className={`font-serif text-xl sm:text-2xl font-bold mt-0.5 ${
            activeFilter === 'Completed' ? 'text-white' : 'text-purple-800 dark:text-purple-200'
          }`}>
            {stats.completed}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('Cancelled')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            activeFilter === 'Cancelled'
              ? 'bg-stone-700 text-white border-transparent shadow-soft'
              : 'bg-white dark:bg-[#1E1C1A] border-stone-200 dark:border-stone-800 hover:border-stone-400'
          }`}
        >
          <span className={`text-[10px] font-bold uppercase tracking-wider block ${
            activeFilter === 'Cancelled' ? 'text-stone-300' : 'text-stone-600 dark:text-stone-400'
          }`}>
            Cancelled
          </span>
          <p className={`font-serif text-xl sm:text-2xl font-bold mt-0.5 ${
            activeFilter === 'Cancelled' ? 'text-white' : 'text-stone-700 dark:text-stone-300'
          }`}>
            {stats.cancelled}
          </p>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-3.5 sm:p-4 shadow-soft space-y-3">
        
        {/* Preset Status Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'All', label: 'All Records', count: stats.total },
            { id: 'Due Today', label: 'Due Today', count: stats.dueToday },
            { id: 'Tomorrow', label: 'Tomorrow' },
            { id: 'Upcoming', label: 'Upcoming', count: stats.upcoming },
            { id: 'Overdue', label: 'Overdue', count: stats.overdue },
            { id: 'Appointment Confirmed', label: 'Confirmed', count: stats.confirmed },
            { id: 'Completed', label: 'Completed', count: stats.completed },
            { id: 'Cancelled', label: 'Cancelled', count: stats.cancelled }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                activeFilter === tab.id
                  ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917] shadow-soft-sm'
                  : 'bg-[#FAF7F2] dark:bg-[#24221F] text-[#6B6A72] dark:text-[#9BA3AF] hover:text-[#1C1917] dark:hover:text-white border border-[#E7E3DC] dark:border-[#2E2A27]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  activeFilter === tab.id
                    ? 'bg-[#B8643C] text-white'
                    : 'bg-[#E7E3DC] dark:bg-[#2E2A27] text-stone-700 dark:text-stone-300'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Inputs Row */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
          {/* Search */}
          <div className="sm:col-span-7 relative">
            <Search className="w-4 h-4 text-[#6B6A72] absolute left-3 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by patient name, phone, ref, or doctor..."
              className="w-full text-xs pl-9 pr-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
            />
          </div>

          {/* Doctor filter */}
          <div className="sm:col-span-5">
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C] cursor-pointer"
            >
              <option value="">All Consulting Doctors</option>
              {doctors.filter((d) => d.isActive !== false).map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} ({doc.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filter Clear */}
        {(activeFilter !== 'All' || selectedDoctorId || searchQuery) && (
          <div className="flex items-center gap-2 pt-1 border-t border-[#E7E3DC]/60 dark:border-[#2E2A27] flex-wrap text-xs">
            <span className="text-[#6B6A72] text-[11px]">Filters active:</span>
            {activeFilter !== 'All' && (
              <span className="bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] px-2 py-0.5 rounded text-[11px]">
                Status: {activeFilter}
              </span>
            )}
            {selectedDoctorId && (
              <span className="bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] px-2 py-0.5 rounded text-[11px]">
                Doctor: {doctors.find((d) => d.id === selectedDoctorId)?.name}
              </span>
            )}
            {searchQuery && (
              <span className="bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] px-2 py-0.5 rounded text-[11px]">
                Search: &quot;{searchQuery}&quot;
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setActiveFilter('All');
                setSelectedDoctorId('');
                setSearchQuery('');
              }}
              className="text-xs font-semibold text-[#B8643C] hover:underline ml-1 cursor-pointer"
            >
              Clear All
            </button>
          </div>
        )}

      </div>

      {/* Main Records Section */}
      {filteredFollowUps.length === 0 ? (
        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-10 text-center space-y-3 shadow-soft">
          <div className="w-12 h-12 rounded-full bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-center mx-auto text-[#6B6A72]">
            <CalendarClock className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-bold text-[#1C1917] dark:text-[#EDEBE6]">
              No Follow-up Records Found
            </h3>
            <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] mt-1 max-w-sm mx-auto">
              No follow-up recommendations matched your current filter criteria.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="btn-premium-accent px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record New Follow-up</span>
          </button>
        </div>
      ) : (
        <>
          {/* Mobile View: Responsive Cards (< 768px) */}
          <div className="md:hidden space-y-3">
            {filteredFollowUps.map((fu) => {
              const cleanDigits = (fu.phone || '').replace(/\D/g, '');
              const reminderCount = (fu.reminderHistory || []).length;
              const lastReminder = reminderCount > 0 ? fu.reminderHistory[0] : null;

              return (
                <div
                  key={fu.id}
                  className="p-4 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] shadow-soft space-y-3"
                >
                  {/* Card Header: Patient & Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-bold text-sm text-[#1C1917] dark:text-[#EDEBE6]">
                          {fu.patientName}
                        </span>
                        {getStatusBadge(fu.status)}
                      </div>
                      <span className="text-[10px] font-mono text-[#B8643C] font-semibold">
                        {fu.ref}
                      </span>
                    </div>

                    <span className="text-[11px] font-mono font-bold text-stone-700 dark:text-stone-300">
                      +91 {cleanDigits}
                    </span>
                  </div>

                  {/* Doctor & Date */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-[#E7E3DC]/60 dark:border-[#2E2A27]">
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-[#6B6A72]">Consultant:</span>
                      <span className="font-semibold text-[#1C1917] dark:text-[#EDEBE6]">{fu.doctorName}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-[#6B6A72]">Follow-up Due:</span>
                      <span className="font-bold text-sky-800 dark:text-sky-300">
                        {formatDateDisplay(fu.followUpDate)} ({fu.interval})
                      </span>
                    </div>
                  </div>

                  {/* Doctor Advice preview */}
                  <div className="p-2.5 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] text-[11px] text-[#2A2A2E] dark:text-[#EDEBE6]">
                    <span className="font-bold text-[#B8643C]">Advice: </span>
                    <span>{fu.doctorAdvice}</span>
                  </div>

                  {/* Reminder Status Info */}
                  <div className="flex items-center justify-between text-[10px] pt-1 border-t border-[#E7E3DC]/40 dark:border-[#2E2A27]">
                    <span className="text-stone-500">Contact History: {reminderCount} attempt(s)</span>
                    {fu.lastContactStatus ? (
                      <span className={`px-2 py-0.5 rounded-full font-bold ${
                        fu.lastContactStatus === 'Manually Marked Sent' || fu.lastContactStatus === 'Call Completed'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : fu.lastContactStatus.includes('Unavailable') || fu.lastContactStatus === 'Contact Failed'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}>
                        {fu.lastContactStatus}
                      </span>
                    ) : lastReminder ? (
                      <span className="font-semibold text-[#25D366]">{lastReminder.status}</span>
                    ) : (
                      <span className="text-stone-400">Pending</span>
                    )}
                  </div>

                  {/* Actions & WhatsApp Button */}
                  <div className="pt-2 border-t border-[#E7E3DC]/60 dark:border-[#2E2A27] flex items-center justify-between gap-2 flex-wrap">
                    
                    {/* Individual WhatsApp Reminder Button */}
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => setSelectedForWhatsApp(fu)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-soft transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp Reminder</span>
                        {reminderCount > 0 && (
                          <span className="bg-white/20 text-white text-[9px] px-1.5 py-0.2 rounded-full">
                            {reminderCount}
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedForFallback(fu)}
                        className="text-[10px] font-bold text-amber-700 dark:text-amber-400 hover:underline text-left cursor-pointer"
                      >
                        WhatsApp Not Available?
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 ml-auto shrink-0">
                      <a
                        href={/^[6-9]\d{9}$/.test(cleanDigits) ? `tel:+91${cleanDigits}` : undefined}
                        aria-disabled={!/^[6-9]\d{9}$/.test(cleanDigits)}
                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 bg-stone-900 text-white hover:bg-stone-800 transition-colors shadow-soft-sm"
                        title="Call"
                      >
                        <Phone className="w-[18px] h-[18px] text-amber-400" />
                      </a>

                      {fu.status !== 'Completed' && fu.status !== 'Cancelled' && fu.status !== 'Appointment Confirmed' && (
                        <button
                          type="button"
                          onClick={() => setSelectedForBooking(fu)}
                          className="w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 bg-[#B8643C] text-white hover:bg-[#A35532] transition-colors cursor-pointer shadow-soft-sm"
                          title="Book Confirmed Slot"
                        >
                          <Ticket className="w-[18px] h-[18px]" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedForDetails(fu)}
                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#6B6A72] hover:text-[#1C1917] transition-colors cursor-pointer shadow-soft-sm"
                        title="View Full File"
                      >
                        <Eye className="w-[18px] h-[18px]" />
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop View: Full Responsive Table (>= 768px) */}
          <div className="hidden md:block bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl shadow-soft overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                
                <thead className="bg-[#FAF7F2] dark:bg-[#24221F] border-b border-[#E7E3DC] dark:border-[#2E2A27] text-[10px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF]">
                  <tr>
                    <th className="py-2.5 px-3">Patient Details</th>
                    <th className="py-2.5 px-2.5">Doctor</th>
                    <th className="py-2.5 px-2.5">Original Consultation</th>
                    <th className="py-2.5 px-2.5">Follow-up Due</th>
                    <th className="py-2.5 px-2.5">Doctor Advice</th>
                    <th className="py-2.5 px-2.5">Status</th>
                    <th className="py-2.5 px-2.5">WhatsApp Reminder</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#E7E3DC] dark:divide-[#2E2A27]">
                  {filteredFollowUps.map((fu) => {
                    const cleanDigits = (fu.phone || '').replace(/\D/g, '');
                    const reminderCount = (fu.reminderHistory || []).length;
                    const lastReminder = reminderCount > 0 ? fu.reminderHistory[0] : null;

                    return (
                      <tr
                        key={fu.id}
                        className="hover:bg-[#FAF7F2]/60 dark:hover:bg-[#24221F]/60 transition-colors"
                      >
                        {/* 1. Patient Details */}
                        <td className="py-2.5 px-3">
                          <p className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                            {fu.patientName}
                          </p>
                          <p className="font-mono text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                            +91 {cleanDigits}
                          </p>
                          <span className="font-mono text-[10px] text-[#B8643C]">
                            {fu.ref}
                          </span>
                        </td>

                        {/* 2. Doctor */}
                        <td className="py-2.5 px-2.5">
                          <p className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                            {fu.doctorName}
                          </p>
                        </td>

                        {/* 3. Original Consultation Date */}
                        <td className="py-2.5 px-2.5 whitespace-nowrap text-[#6B6A72] dark:text-[#9BA3AF]">
                          <p className="font-medium text-[#1C1917] dark:text-[#EDEBE6]">
                            {formatDateDisplay(fu.consultationDate)}
                          </p>
                          <span
                            className="font-mono text-[10px] text-stone-500 block truncate max-w-[125px]"
                            title={fu.originalAppointmentRef || 'Original'}
                          >
                            Ref: {fu.originalAppointmentRef || 'Original'}
                          </span>
                        </td>

                        {/* 4. Follow-up Due Date */}
                        <td className="py-2.5 px-2.5 whitespace-nowrap">
                          <p className="font-bold text-sky-900 dark:text-sky-200">
                            {formatDateDisplay(fu.followUpDate)}
                          </p>
                          <span className="text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                            {fu.interval || `${fu.intervalDays || 5} days`}
                          </span>
                        </td>

                        {/* 5. Doctor Advice */}
                        <td className="py-2.5 px-2.5 max-w-[180px]">
                          <p className="line-clamp-2 text-[#2A2A2E] dark:text-[#EDEBE6] text-[11px]" title={fu.doctorAdvice}>
                            {fu.doctorAdvice}
                          </p>
                        </td>

                        {/* 6. Status Badge */}
                        <td className="py-2.5 px-2.5 whitespace-nowrap">
                          {getStatusBadge(fu.status)}
                        </td>

                        {/* 7. Individual WhatsApp Reminder & Contact Status */}
                        <td className="py-2.5 px-2.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedForWhatsApp(fu)}
                            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-soft-sm transition-colors cursor-pointer"
                            title={`Send reminder to ${fu.patientName}`}
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>Remind</span>
                            {reminderCount > 0 && (
                              <span className="bg-black/20 text-white text-[9px] px-1.5 py-0.2 rounded-full">
                                #{reminderCount}
                              </span>
                            )}
                          </button>

                          {/* Fallback trigger */}
                          <button
                            type="button"
                            onClick={() => setSelectedForFallback(fu)}
                            className="text-[10px] font-bold text-amber-700 dark:text-amber-400 hover:underline block mt-0.5 cursor-pointer"
                            title="Fallback options: Phone call, Copy text, Record offline outcome"
                          >
                            WhatsApp Not Available?
                          </button>

                          {/* Latest Contact Status */}
                          {fu.lastContactStatus ? (
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block mt-0.5 max-w-[130px] truncate ${
                              fu.lastContactStatus === 'Manually Marked Sent' || fu.lastContactStatus === 'Call Completed'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : fu.lastContactStatus.includes('Unavailable') || fu.lastContactStatus === 'Contact Failed'
                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            }`}>
                              {fu.lastContactStatus}
                            </span>
                          ) : lastReminder ? (
                            <p className="text-[9px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5 truncate max-w-[120px]">
                              {lastReminder.status}
                            </p>
                          ) : (
                            <p className="text-[9px] text-stone-400 mt-0.5">Pending</p>
                          )}
                        </td>

                        {/* 8. Actions */}
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            
                            <a
                              href={/^[6-9]\d{9}$/.test(cleanDigits) ? `tel:+91${cleanDigits}` : undefined}
                              aria-disabled={!/^[6-9]\d{9}$/.test(cleanDigits)}
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 bg-stone-900 hover:bg-stone-800 text-white transition-colors shadow-soft-sm"
                              title={`Call ${fu.patientName}`}
                            >
                              <Phone className="w-[18px] h-[18px] text-amber-400" />
                            </a>

                            {fu.status !== 'Completed' && fu.status !== 'Cancelled' && fu.status !== 'Appointment Confirmed' && (
                              <button
                                type="button"
                                onClick={() => setSelectedForBooking(fu)}
                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 bg-[#B8643C] hover:bg-[#A35532] text-white transition-colors cursor-pointer shadow-soft-sm"
                                title="Book Confirmed Slot"
                              >
                                <Ticket className="w-[18px] h-[18px]" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setSelectedForDetails(fu)}
                              className="w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#6B6A72] hover:text-[#1C1917] transition-colors cursor-pointer shadow-soft-sm"
                              title="View Details"
                            >
                              <Eye className="w-[18px] h-[18px]" />
                            </button>

                            {fu.status !== 'Completed' && fu.status !== 'Cancelled' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setSelectedForEdit(fu)}
                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-stone-600 hover:text-[#1C1917] transition-colors cursor-pointer shadow-soft-sm"
                                  title="Edit"
                                >
                                  <Edit2 className="w-[18px] h-[18px]" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setSelectedForCancel(fu)}
                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 border border-rose-200 dark:border-rose-900 bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors cursor-pointer shadow-soft-sm"
                                  title="Cancel Follow-up"
                                >
                                  <XCircle className="w-[18px] h-[18px]" />
                                </button>
                              </>
                            )}

                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>

              </table>
            </div>
          </div>
        </>
      )}

      {/* Modals */}
      <AddFollowUpModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={(newFU) => {
          notify(`✓ Follow-up registered for ${newFU.patientName}! Due: ${newFU.followUpDate}`);
          loadData();
        }}
        doctors={doctors}
      />

      <ModalErrorBoundary title="WhatsApp Reminder Error" onClose={() => setSelectedForWhatsApp(null)}>
        <WhatsAppReminderModal
          isOpen={!!selectedForWhatsApp}
          followUp={selectedForWhatsApp}
          onClose={() => setSelectedForWhatsApp(null)}
          onOpenFallback={(fu) => setSelectedForFallback(fu)}
          onReminderLogged={(rem) => {
            notify(`✓ WhatsApp reminder logged (${rem.status}) for ${selectedForWhatsApp?.patientName}.`);
            loadData();
          }}
        />
      </ModalErrorBoundary>

      <FallbackContactModal
        isOpen={!!selectedForFallback}
        followUp={selectedForFallback}
        onClose={() => setSelectedForFallback(null)}
        onSuccess={(updatedFU) => {
          notify(`✓ Contact outcome (${updatedFU.lastContactStatus}) saved for ${updatedFU.patientName}.`);
          loadData();
        }}
      />

      <FollowUpDetailsModal
        isOpen={!!selectedForDetails}
        followUp={selectedForDetails}
        onClose={() => setSelectedForDetails(null)}
        onOpenWhatsApp={(fu) => setSelectedForWhatsApp(fu)}
        onOpenFallback={(fu) => setSelectedForFallback(fu)}
        onOpenBookAppointment={(fu) => setSelectedForBooking(fu)}
        onOpenEdit={(fu) => setSelectedForEdit(fu)}
        onOpenCancel={(fu) => setSelectedForCancel(fu)}
        onMarkCompleted={handleMarkCompleted}
      />

      <BookFollowUpAppointmentModal
        isOpen={!!selectedForBooking}
        followUp={selectedForBooking}
        onClose={() => setSelectedForBooking(null)}
        onSuccess={(confirmedApt, updatedFU) => {
          notify(`✓ Booked! OPD Token #${confirmedApt.tokenNumber} assigned for ${confirmedApt.patientName}.`);
          loadData();
        }}
      />

      <CancelFollowUpModal
        isOpen={!!selectedForCancel}
        followUp={selectedForCancel}
        onClose={() => setSelectedForCancel(null)}
        onSuccess={(cancelledFU) => {
          notify(`✓ Follow-up for ${cancelledFU.patientName} has been cancelled.`);
          loadData();
        }}
      />

      <EditFollowUpModal
        isOpen={!!selectedForEdit}
        followUp={selectedForEdit}
        onClose={() => setSelectedForEdit(null)}
        onSuccess={(updatedFU) => {
          notify(`✓ Follow-up details updated for ${updatedFU.patientName}.`);
          loadData();
        }}
      />

    </div>
  );
};

export default FollowUpManagement;
