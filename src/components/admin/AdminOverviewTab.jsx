/**
 * @file AdminOverviewTab.jsx
 * Administrator Overview tab showing key metrics, doctor-wise stats, and recent audit activity.
 * Self-loading with auto-refresh on data updates.
 */

import React, { useState, useEffect } from 'react';
import { getStats, getAppointments, getDoctors, getAuditLog, getFollowUpStats } from '../../services';
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Users,
  Activity,
  TrendingUp,
  Ticket,
  ArrowRight,
  RefreshCw,
  CalendarClock,
  Tag,
  Stethoscope
} from 'lucide-react';

export const AdminOverviewTab = ({
  stats: initialStats,
  appointments: initialAppointments,
  doctors: initialDoctors,
  auditLogs: initialAuditLogs,
  onNavigateTab,
  onNavigate
}) => {
  const [stats, setStats] = useState(initialStats || { total: 0, new: 0, called: 0, confirmed: 0, visited: 0, cancelled: 0, noShow: 0 });
  const [appointments, setAppointments] = useState(initialAppointments || []);
  const [doctors, setDoctors] = useState(initialDoctors || []);
  const [auditLogs, setAuditLogs] = useState(initialAuditLogs || []);
  const [followUpStats, setFollowUpStats] = useState({ total: 0, dueToday: 0, upcoming: 0, overdue: 0, completed: 0, cancelled: 0 });
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, aptsData, docsData, logsData, fuStatsData] = await Promise.all([
        getStats(),
        getAppointments(),
        getDoctors(),
        getAuditLog(10),
        getFollowUpStats()
      ]);
      setStats(statsData || { total: 0, new: 0, called: 0, confirmed: 0, visited: 0, cancelled: 0, noShow: 0 });
      setAppointments(aptsData || []);
      setDoctors(docsData || []);
      setAuditLogs(logsData || []);
      setFollowUpStats(fuStatsData || { total: 0, dueToday: 0, upcoming: 0, overdue: 0, completed: 0, cancelled: 0 });
    } catch (err) {
      console.error('Failed to load overview data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Listen to real-time storage update events
    const handleStorageUpdate = () => {
      loadData();
    };

    window.addEventListener('srh_storage_update', handleStorageUpdate);
    window.addEventListener('storage', handleStorageUpdate);
    return () => {
      window.removeEventListener('srh_storage_update', handleStorageUpdate);
      window.removeEventListener('storage', handleStorageUpdate);
    };
  }, []);

  const totalDoctors = doctors.length;
  const activeDoctors = doctors.filter((d) => d.isActive !== false).length;

  const totalApts = appointments.length;
  const confirmedApts = appointments.filter((a) => a.status === 'Confirmed' || a.status === 'Visited').length;
  const newRequests = appointments.filter((a) => a.status === 'New').length;
  const cancelledApts = appointments.filter((a) => a.status === 'Cancelled').length;
  const visitedApts = appointments.filter((a) => a.status === 'Visited').length;

  return (
    <div className="space-y-6">
      
      {/* Top Banner / Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E3DC] dark:border-[#2E2A27] pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#B8643C]">
            Hospital Executive Dashboard
          </span>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-0.5">
            Operational Overview
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
            Live Data Service: <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">LocalStorage Adapter (Active)</span>
          </div>
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="p-1.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-stone-600 dark:text-stone-300 hover:text-[#B8643C] cursor-pointer"
            title="Refresh Overview"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 6 Primary Key Metric KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        {/* Total Appointments */}
        <div className="p-3.5 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl shadow-soft">
          <div className="flex items-center justify-between text-[#6B6A72] dark:text-[#9BA3AF]">
            <span className="text-[10px] font-bold uppercase tracking-wider">All-Time Bookings</span>
            <Calendar className="w-3.5 h-3.5 text-[#B8643C]" />
          </div>
          <p className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-1.5">
            {totalApts}
          </p>
          <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5 block">Total registered</span>
        </div>

        {/* Today's Bookings */}
        <div className="p-3.5 bg-white dark:bg-[#1E1C1A] border border-amber-200 dark:border-amber-900/40 rounded-xl shadow-soft">
          <div className="flex items-center justify-between text-amber-800 dark:text-amber-300">
            <span className="text-[10px] font-bold uppercase tracking-wider">Today&apos;s Bookings</span>
            <Clock className="w-3.5 h-3.5" />
          </div>
          <p className="font-serif text-2xl font-bold text-amber-900 dark:text-amber-200 mt-1.5">
            {stats.total}
          </p>
          <span className="text-[10px] text-amber-700/80 dark:text-amber-400 mt-0.5 block">Scheduled today</span>
        </div>

        {/* Pending / New Requests */}
        <div className="p-3.5 bg-white dark:bg-[#1E1C1A] border border-blue-200 dark:border-blue-900/40 rounded-xl shadow-soft">
          <div className="flex items-center justify-between text-blue-800 dark:text-blue-300">
            <span className="text-[10px] font-bold uppercase tracking-wider">Pending Action</span>
            <Activity className="w-3.5 h-3.5" />
          </div>
          <p className="font-serif text-2xl font-bold text-blue-900 dark:text-blue-200 mt-1.5">
            {stats.new}
          </p>
          <span className="text-[10px] text-blue-700/80 dark:text-blue-400 mt-0.5 block">Awaiting confirmation</span>
        </div>

        {/* Confirmed / Token Assigned */}
        <div className="p-3.5 bg-white dark:bg-[#1E1C1A] border border-emerald-200 dark:border-emerald-900/40 rounded-xl shadow-soft">
          <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-300">
            <span className="text-[10px] font-bold uppercase tracking-wider">Confirmed</span>
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
          <p className="font-serif text-2xl font-bold text-emerald-900 dark:text-emerald-200 mt-1.5">
            {stats.confirmed}
          </p>
          <span className="text-[10px] text-emerald-700/80 dark:text-emerald-400 mt-0.5 block">Tokens assigned</span>
        </div>

        {/* Cancelled / NoShow */}
        <div className="p-3.5 bg-white dark:bg-[#1E1C1A] border border-stone-200 dark:border-stone-800 rounded-xl shadow-soft">
          <div className="flex items-center justify-between text-stone-600 dark:text-stone-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Cancelled</span>
            <XCircle className="w-3.5 h-3.5" />
          </div>
          <p className="font-serif text-2xl font-bold text-stone-700 dark:text-stone-300 mt-1.5">
            {stats.cancelled + stats.noShow}
          </p>
          <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5 block">Cancelled / No-shows</span>
        </div>

        {/* Active Medical Staff */}
        <div className="p-3.5 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl shadow-soft">
          <div className="flex items-center justify-between text-[#6B6A72] dark:text-[#9BA3AF]">
            <span className="text-[10px] font-bold uppercase tracking-wider">Specialists</span>
            <Users className="w-3.5 h-3.5 text-[#B8643C]" />
          </div>
          <p className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-1.5">
            {activeDoctors} <span className="text-xs font-normal text-[#6B6A72]">/ {totalDoctors}</span>
          </p>
          <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5 block">Active OPD roster</span>
        </div>

      </div>

      {/* Quick Action Navigation Shortcuts */}
      {onNavigateTab && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onNavigateTab('patients')}
            className="p-3 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]/50 rounded-xl shadow-soft flex items-center justify-between text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-center text-[#B8643C]">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#1C1917] dark:text-[#EDEBE6] group-hover:text-[#B8643C] transition-colors">
                  Patient Directory
                </div>
                <div className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
                  Central hospital registry
                </div>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#B8643C] transition-colors" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('coupons')}
            className="p-3 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]/50 rounded-xl shadow-soft flex items-center justify-between text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-center text-[#B8643C]">
                <Tag className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#1C1917] dark:text-[#EDEBE6] group-hover:text-[#B8643C] transition-colors">
                  Discount Coupons
                </div>
                <div className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
                  Manage billing promos
                </div>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#B8643C] transition-colors" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('appointments')}
            className="p-3 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]/50 rounded-xl shadow-soft flex items-center justify-between text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-center text-[#B8643C]">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#1C1917] dark:text-[#EDEBE6] group-hover:text-[#B8643C] transition-colors">
                  All Appointments
                </div>
                <div className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
                  Full OPD logs & tokens
                </div>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#B8643C] transition-colors" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('doctors')}
            className="p-3 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]/50 rounded-xl shadow-soft flex items-center justify-between text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-center text-[#B8643C]">
                <Stethoscope className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#1C1917] dark:text-[#EDEBE6] group-hover:text-[#B8643C] transition-colors">
                  Specialist Doctors
                </div>
                <div className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
                  Roster & timings
                </div>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#B8643C] transition-colors" />
          </button>
        </div>
      )}

      {/* Follow-up Reminders Overview Strip */}
      <div className="p-4 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl shadow-soft space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#B8643C]/10 text-[#B8643C]">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-sm text-[#1C1917] dark:text-[#EDEBE6]">
                Doctor-Recommended Follow-ups &amp; WhatsApp Reminders
              </h3>
              <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                Automated clinical follow-up tracking and patient communication status
              </p>
            </div>
          </div>
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab('followups')}
              className="text-xs font-bold text-[#B8643C] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Manage Follow-ups</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
          <div className="p-2.5 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27]">
            <span className="text-[10px] font-bold uppercase text-[#6B6A72] block">Total Follow-ups</span>
            <span className="font-serif text-xl font-bold text-[#1C1917] dark:text-[#EDEBE6]">{followUpStats.total}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50">
            <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300 block">Due Today</span>
            <span className="font-serif text-xl font-bold text-amber-800 dark:text-amber-200">{followUpStats.dueToday}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/50">
            <span className="text-[10px] font-bold uppercase text-sky-700 dark:text-sky-300 block">Upcoming</span>
            <span className="font-serif text-xl font-bold text-sky-800 dark:text-sky-200">{followUpStats.upcoming}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50">
            <span className="text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300 block">Overdue</span>
            <span className="font-serif text-xl font-bold text-rose-800 dark:text-rose-200">{followUpStats.overdue}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/50">
            <span className="text-[10px] font-bold uppercase text-purple-700 dark:text-purple-300 block">Completed</span>
            <span className="font-serif text-xl font-bold text-purple-800 dark:text-purple-200">{followUpStats.completed}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-stone-50 dark:bg-stone-900/30 border border-stone-200 dark:border-stone-800">
            <span className="text-[10px] font-bold uppercase text-stone-600 dark:text-stone-400 block">Cancelled</span>
            <span className="font-serif text-xl font-bold text-stone-700 dark:text-stone-300">{followUpStats.cancelled}</span>
          </div>
        </div>
      </div>

      {/* Grid: Doctor-wise Today Load & Recent Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Doctor-wise Today Load */}
        <div className="lg:col-span-7 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-5 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                Today&apos;s Doctor Consultation Load
              </h3>
              <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
                Breakdown of active OPD queues and token distribution
              </p>
            </div>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('doctors')}
                className="text-xs font-semibold text-[#B8643C] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Manage Doctors</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-3">
            {doctors.filter((d) => d.isActive !== false).map((doc) => {
              const docApts = appointments.filter((a) => a.doctorId === doc.id && a.date === stats.date);
              const total = docApts.length;
              const confirmed = docApts.filter((a) => a.status === 'Confirmed' || a.status === 'Visited').length;
              const pct = stats.total > 0 ? Math.round((total / stats.total) * 100) : 0;

              return (
                <div
                  key={doc.id}
                  className="p-3 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2]/60 dark:bg-[#24221F]/60 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="min-w-0 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-md overflow-hidden bg-slate-200 shrink-0">
                        <img
                          src={doc.imagePath}
                          alt={doc.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = '/images/hospital/logo.png';
                          }}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-[#1C1917] dark:text-[#EDEBE6] truncate">
                          {doc.name}
                        </p>
                        <p className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] truncate">
                          {doc.role} • Room: {doc.opdRoom || 'OPD'}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono font-bold text-sm text-[#1C1917] dark:text-[#EDEBE6]">
                        {total}
                      </span>
                      <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] ml-1">
                        ({confirmed} confirmed)
                      </span>
                    </div>
                  </div>

                  {/* Visual Progress bar */}
                  <div className="w-full bg-[#E7E3DC] dark:bg-[#2E2A27] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#B8643C] h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Recent Activity & Audit Log Summary */}
        <div className="lg:col-span-5 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-5 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                Recent Audit Activity
              </h3>
              <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
                Append-only record of system changes
              </p>
            </div>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('audit')}
                className="text-xs font-semibold text-[#B8643C] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Full Audit Log</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="divide-y divide-[#E7E3DC]/70 dark:divide-[#2E2A27]">
            {auditLogs.slice(0, 6).map((log) => {
              const timeStr = new Date(log.timestamp).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit'
              });

              return (
                <div key={log.id} className="py-2.5 text-xs space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-[#B8643C] uppercase tracking-wider">
                      {log.action}
                    </span>
                    <span className="text-[#6B6A72] dark:text-[#9BA3AF]">{timeStr}</span>
                  </div>
                  <p className="text-[#2A2A2E] dark:text-[#EDEBE6] leading-snug break-words">
                    {log.details}
                  </p>
                  <p className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
                    Actor: <strong className="text-[#1C1917] dark:text-stone-300">{log.actor}</strong> • Target: {log.targetType}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};

export default AdminOverviewTab;
