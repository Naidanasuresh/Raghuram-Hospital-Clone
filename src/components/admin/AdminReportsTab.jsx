/**
 * @file AdminReportsTab.jsx
 * Administrator Reports and Analytics tab.
 * Displays status distribution, booking sources, and doctor-wise analytics with CSV export.
 * Self-loading with full service fallback and safe defaults.
 */

import React, { useState, useEffect } from 'react';
import { getAppointments, getDoctors } from '../../services';
import {
  BarChart3,
  PieChart,
  Calendar,
  Download,
  FileSpreadsheet,
  TrendingUp,
  Stethoscope,
  Filter,
  Users,
  RefreshCw
} from 'lucide-react';
import { APPOINTMENT_STATUSES, APPOINTMENT_SOURCES } from '../../types/dataTypes';

export const AdminReportsTab = ({
  appointments: propAppointments,
  doctors: propDoctors
}) => {
  const [localAppointments, setLocalAppointments] = useState(propAppointments || []);
  const [localDoctors, setLocalDoctors] = useState(propDoctors || []);
  const [loading, setLoading] = useState(!propAppointments || !propDoctors);
  const [reportRange, setReportRange] = useState('all'); // 'all', 'today', 'week', 'month'

  const loadData = async () => {
    setLoading(true);
    try {
      const [aptsData, docsData] = await Promise.all([getAppointments(), getDoctors()]);
      setLocalAppointments(aptsData || []);
      setLocalDoctors(docsData || []);
    } catch (err) {
      console.error('Failed to load reports data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!propAppointments || !propDoctors) {
      loadData();
    } else {
      if (propAppointments) setLocalAppointments(propAppointments);
      if (propDoctors) setLocalDoctors(propDoctors);
    }

    const handleStorageUpdate = () => {
      if (!propAppointments || !propDoctors) loadData();
    };
    window.addEventListener('srh_storage_update', handleStorageUpdate);
    window.addEventListener('storage', handleStorageUpdate);
    return () => {
      window.removeEventListener('srh_storage_update', handleStorageUpdate);
      window.removeEventListener('storage', handleStorageUpdate);
    };
  }, [propAppointments, propDoctors]);

  const appointments = propAppointments || localAppointments || [];
  const doctors = propDoctors || localDoctors || [];

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  // Helper for date filtering
  const filterByRange = (aptList = [], range) => {
    if (!Array.isArray(aptList)) return [];
    if (range === 'today') {
      return aptList.filter((a) => a && a.date === todayStr);
    }
    if (range === 'week') {
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 3600 * 1000).toISOString().split('T')[0];
      return aptList.filter((a) => a && a.date >= oneWeekAgo && a.date <= todayStr);
    }
    if (range === 'month') {
      const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 3600 * 1000).toISOString().split('T')[0];
      return aptList.filter((a) => a && a.date >= oneMonthAgo && a.date <= todayStr);
    }
    return aptList;
  };

  const filteredApts = filterByRange(appointments, reportRange);
  const total = filteredApts.length;

  // Status Distribution
  const statusCounts = APPOINTMENT_STATUSES.reduce((acc, st) => {
    acc[st] = filteredApts.filter((a) => a.status === st).length;
    return acc;
  }, {});

  // Source Distribution
  const sourceCounts = APPOINTMENT_SOURCES.reduce((acc, src) => {
    acc[src] = filteredApts.filter((a) => a.source === src).length;
    return acc;
  }, {});

  // Doctor Distribution
  const doctorCounts = (doctors || []).map((doc) => {
    const count = filteredApts.filter((a) => a.doctorId === doc.id).length;
    return {
      docId: doc.id,
      name: doc.name,
      role: doc.role,
      count,
      pct: total > 0 ? Math.round((count / total) * 100) : 0
    };
  }).sort((a, b) => b.count - a.count);

  // CSV Export for Report
  const exportReportCSV = () => {
    if (total === 0) return;

    const lines = [
      `"Sri Raghurama Multi Speciality Hospital - OPD Clinical Report"`,
      `"Report Range: ${reportRange.toUpperCase()} (Total Records: ${total})"`,
      `"Generated At: ${new Date().toLocaleString('en-IN')}"`,
      ``,
      `"STATUS BREAKDOWN"`,
      `"Status","Count","Percentage"`
    ];

    APPOINTMENT_STATUSES.forEach((st) => {
      const c = statusCounts[st] || 0;
      const pct = total > 0 ? Math.round((c / total) * 100) : 0;
      lines.push(`"${st}","${c}","${pct}%"`);
    });

    lines.push(``, `"BOOKING SOURCE DISTRIBUTION"`, `"Source","Count","Percentage"`);
    APPOINTMENT_SOURCES.forEach((src) => {
      const c = sourceCounts[src] || 0;
      const pct = total > 0 ? Math.round((c / total) * 100) : 0;
      lines.push(`"${src}","${c}","${pct}%"`);
    });

    lines.push(``, `"DOCTOR CONSULTATION METRICS"`, `"Doctor","Role","Count","Percentage"`);
    doctorCounts.forEach((d) => {
      lines.push(`"${d.name}","${d.role}","${d.count}","${d.pct}%"`);
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + lines.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `srh_report_${reportRange}_${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E3DC] dark:border-[#2E2A27] pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#B8643C]">
            Clinical Intelligence &amp; Performance
          </span>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-0.5">
            Reports &amp; Analytics
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {/* Range Selector */}
          <div className="flex items-center bg-[#FAF7F2] dark:bg-[#24221F] p-1 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27]">
            {['today', 'week', 'month', 'all'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setReportRange(r)}
                className={`px-3 py-1.5 text-xs font-bold rounded-md capitalize transition-colors cursor-pointer ${
                  reportRange === r
                    ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917]'
                    : 'text-[#6B6A72] dark:text-[#9BA3AF] hover:text-[#1C1917]'
                }`}
              >
                {r === 'all' ? 'All Time' : r}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="p-2 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-stone-600 dark:text-stone-300 hover:text-[#B8643C] cursor-pointer"
            title="Refresh Reports"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={exportReportCSV}
            disabled={total === 0}
            className="btn-premium px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 shadow-soft-sm cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report CSV</span>
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && appointments.length === 0 && (
        <div className="p-12 text-center text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
          Loading operational analytics...
        </div>
      )}

      {/* 2-Column Grid: Status Breakdown & Booking Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Status Distribution Visual Bars */}
        <div className="lg:col-span-7 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-5 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-bold text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#B8643C]" />
              <span>OPD Status Distribution ({total} Total)</span>
            </h3>
            <span className="text-[10px] uppercase font-bold text-[#6B6A72]">
              Range: {reportRange}
            </span>
          </div>

          <div className="space-y-3 pt-2">
            {APPOINTMENT_STATUSES.map((status) => {
              const count = statusCounts[status] || 0;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;

              let barColor = 'bg-stone-500';
              if (status === 'New') barColor = 'bg-blue-500';
              if (status === 'Called') barColor = 'bg-amber-500';
              if (status === 'Confirmed') barColor = 'bg-emerald-500';
              if (status === 'Visited') barColor = 'bg-teal-600';
              if (status === 'Cancelled') barColor = 'bg-rose-500';
              if (status === 'NoShow') barColor = 'bg-stone-400';

              return (
                <div key={status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1C1917] dark:text-[#EDEBE6]">
                      {status}
                    </span>
                    <span className="font-mono text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
                      <strong>{count}</strong> ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-[#E7E3DC] dark:bg-[#2E2A27] h-2 rounded-full overflow-hidden">
                    <div
                      className={`${barColor} h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Source Distribution Card */}
        <div className="lg:col-span-5 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-5 shadow-soft space-y-4">
          <h3 className="font-serif text-base font-bold text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#B8643C]" />
            <span>Booking Channels</span>
          </h3>

          <div className="divide-y divide-[#E7E3DC] dark:divide-[#2E2A27] text-xs">
            {APPOINTMENT_SOURCES.map((src) => {
              const count = sourceCounts[src] || 0;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;

              return (
                <div key={src} className="py-2.5 flex items-center justify-between">
                  <span className="capitalize font-medium text-[#1C1917] dark:text-[#EDEBE6]">
                    {src === 'walkin' ? 'OPD Walk-in Desk' : `${src} Booking`}
                  </span>
                  <div className="text-right">
                    <span className="font-mono font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                      {count}
                    </span>
                    <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] ml-1">
                      ({pct}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Doctor-wise Consultation Volume Table */}
      <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-5 shadow-soft space-y-4">
        <h3 className="font-serif text-base font-bold text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-2">
          <Stethoscope className="w-4 h-4 text-[#B8643C]" />
          <span>Doctor Consultation Volume &amp; Utilization</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF7F2] dark:bg-[#24221F] border-b border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72] dark:text-[#9BA3AF] uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3 font-bold">Specialist Doctor</th>
                <th className="py-2.5 px-3 font-bold">Clinical Role</th>
                <th className="py-2.5 px-3 font-bold text-center">Consultations</th>
                <th className="py-2.5 px-3 font-bold text-center">Share (%)</th>
                <th className="py-2.5 px-3 font-bold text-right">Volume Meter</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E3DC] dark:divide-[#2E2A27]">
              {doctorCounts.map((doc) => (
                <tr key={doc.docId} className="hover:bg-[#FAF7F2]/50">
                  <td className="py-2.5 px-3 font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                    {doc.name}
                  </td>
                  <td className="py-2.5 px-3 text-[#6B6A72] dark:text-[#9BA3AF]">
                    {doc.role}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold">
                    {doc.count}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono text-[#6B6A72]">
                    {doc.pct}%
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="w-24 ml-auto bg-[#E7E3DC] dark:bg-[#2E2A27] h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-[#B8643C] h-2 rounded-full"
                        style={{ width: `${Math.min(doc.pct * 2, 100)}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminReportsTab;
