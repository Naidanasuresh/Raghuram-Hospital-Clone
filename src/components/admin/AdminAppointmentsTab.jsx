/**
 * @file AdminAppointmentsTab.jsx
 * Administrator Appointment Management with redesigned patient readability,
 * desktop data table, mobile responsive cards, and dedicated Patient Details Drawer.
 */

import React, { useState, useEffect } from 'react';
import {
  getAppointments,
  getDoctors,
  updateAppointmentStatus,
  deleteAppointment
} from '../../services';
import {
  Calendar,
  Search,
  Filter,
  Download,
  Trash2,
  Phone,
  MessageCircle,
  Stethoscope,
  Clock,
  Ticket,
  FileSpreadsheet,
  AlertCircle,
  RefreshCw,
  Eye,
  User,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import StatusBadge from '../reception/StatusBadge';
import ConfirmModal from './ConfirmModal';
import PatientDetailsModal from '../common/PatientDetailsModal';
import { APPOINTMENT_STATUSES } from '../../types/dataTypes';

export const AdminAppointmentsTab = ({
  appointments: propAppointments,
  doctors: propDoctors,
  onStatusChange,
  onDeleteAppointment,
  showToast
}) => {
  const [localAppointments, setLocalAppointments] = useState(propAppointments || []);
  const [localDoctors, setLocalDoctors] = useState(propDoctors || []);
  const [loading, setLoading] = useState(!propAppointments);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Selected appointment for patient details panel
  const [activePatientDetails, setActivePatientDetails] = useState(null);

  const [confirmData, setConfirmData] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    isDanger: false,
    action: () => {}
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [aptsData, docsData] = await Promise.all([getAppointments(), getDoctors()]);
      setLocalAppointments(aptsData || []);
      setLocalDoctors(docsData || []);
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!propAppointments) {
      loadData();
    } else {
      if (propAppointments) setLocalAppointments(propAppointments);
      if (propDoctors) setLocalDoctors(propDoctors);
    }

    const handleStorageUpdate = () => {
      if (!propAppointments) loadData();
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

  // Filter appointments safely
  const filteredAppointments = (appointments || []).filter((apt) => {
    if (!apt) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = apt.patientName?.toLowerCase().includes(q);
      const matchPhone = apt.phone?.replace(/\D/g, '').includes(q);
      const matchRef = apt.ref?.toLowerCase().includes(q);
      if (!matchName && !matchPhone && !matchRef) return false;
    }

    if (selectedDoctorId && apt.doctorId !== selectedDoctorId) return false;
    if (selectedStatus && apt.status !== selectedStatus) return false;

    if (startDate && apt.date < startDate) return false;
    if (endDate && apt.date > endDate) return false;

    return true;
  });

  // CSV Export
  const exportToCSV = () => {
    if (filteredAppointments.length === 0) return;

    const headers = [
      'Reference ID',
      'Patient Name',
      'Phone Number',
      'Doctor Name',
      'Date',
      'Time Slot',
      'Status',
      'Token Number',
      'Channel Source',
      'Created At'
    ];

    const rows = filteredAppointments.map((apt) => [
      `"${apt.ref || ''}"`,
      `"${apt.patientName || ''}"`,
      `"${apt.phone || ''}"`,
      `"${apt.doctorName || ''}"`,
      `"${apt.date || ''}"`,
      `"${apt.slot || ''}"`,
      `"${apt.status || ''}"`,
      `"${apt.tokenNumber != null ? apt.tokenNumber : ''}"`,
      `"${apt.source || ''}"`,
      `"${apt.createdAt || ''}"`
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `srh_appointments_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleStatusChangeInternal = async (aptId, newStatus, note = '') => {
    try {
      if (onStatusChange) {
        await onStatusChange(aptId, newStatus, note);
      } else {
        await updateAppointmentStatus(aptId, newStatus, 'admin', note);
        if (showToast) showToast(`Appointment status updated to ${newStatus}.`);
        await loadData();
      }

      // Update active modal appointment state if open
      if (activePatientDetails && activePatientDetails.id === aptId) {
        setActivePatientDetails((prev) => ({
          ...prev,
          status: newStatus,
          notes: note ? (prev.notes ? `${prev.notes} | ${note}` : note) : prev.notes
        }));
      }
    } catch (err) {
      console.error('Failed to update status:', err);
      if (showToast) showToast('Failed to update status: ' + err.message, 'error');
    }
  };

  const handleDeleteClick = (apt) => {
    setConfirmData({
      isOpen: true,
      title: `Delete Appointment ${apt.ref}?`,
      message: `Are you sure you want to delete the appointment for "${apt.patientName}" on ${apt.date}? This action cannot be undone.`,
      confirmLabel: 'Delete Appointment',
      isDanger: true,
      action: async () => {
        try {
          if (onDeleteAppointment) {
            await onDeleteAppointment(apt.id);
          } else {
            await deleteAppointment(apt.id, 'Deleted by administrator');
            if (showToast) showToast(`Appointment ${apt.ref} deleted.`);
            await loadData();
          }
        } catch (err) {
          console.error('Failed to delete appointment:', err);
        }
      }
    });
  };

  const formatCleanPhone = (phoneStr) => {
    const raw = (phoneStr || '').replace(/\D/g, '');
    if (raw.length === 10) {
      return `+91 ${raw.slice(0, 5)} ${raw.slice(5)}`;
    }
    return phoneStr || '—';
  };

  return (
    <div className="space-y-5 min-w-0">
      
      {/* Top Header & Export */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E3DC] dark:border-[#2E2A27] pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#B8643C]">
            Central Clinical Records
          </span>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-0.5">
            All Appointments ({appointments.length})
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="p-2 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-stone-600 dark:text-stone-300 hover:text-[#B8643C] cursor-pointer"
            title="Refresh Appointments"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={exportToCSV}
            disabled={filteredAppointments.length === 0}
            className="btn-premium px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 shadow-soft-sm cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV ({filteredAppointments.length})</span>
          </button>
        </div>
      </div>

      {/* Multi-Filter Bar */}
      <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          
          {/* Free-text Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#6B6A72] absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search patient, phone, or ref..."
              className="w-full pl-9 pr-3 py-2 min-h-[38px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
            />
          </div>

          {/* Doctor Filter */}
          <div>
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              className="w-full px-3 py-2 min-h-[38px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C] cursor-pointer"
            >
              <option value="">All Specialist Doctors</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.role})
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 min-h-[38px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C] cursor-pointer"
            >
              <option value="">All Appointment Statuses</option>
              {APPOINTMENT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Date Range Start & End */}
          <div className="flex items-center gap-1.5">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              title="From date"
              className="w-full px-2.5 py-2 min-h-[38px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none"
            />
            <span className="text-stone-400">–</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              title="To date"
              className="w-full px-2.5 py-2 min-h-[38px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none"
            />
          </div>

        </div>

        {/* Clear Filters helper */}
        {(searchQuery || selectedDoctorId || selectedStatus || startDate || endDate) && (
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedDoctorId('');
                setSelectedStatus('');
                setStartDate('');
                setEndDate('');
              }}
              className="text-xs font-semibold text-[#B8643C] hover:underline cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>

      {/* Loading state */}
      {loading && appointments.length === 0 && (
        <div className="p-12 text-center text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
          Loading appointments registry...
        </div>
      )}

      {/* ========================================================
          DESKTOP TABLE (>= 768px): Redesigned 7-Column Layout
          ======================================================== */}
      <div className="hidden md:block bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl overflow-hidden shadow-soft">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF7F2] dark:bg-[#24221F] border-b border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72] dark:text-[#9BA3AF] uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4 font-bold w-[140px]">Reference ID</th>
                <th className="py-3 px-4 font-bold min-w-[200px]">Patient Details</th>
                <th className="py-3 px-4 font-bold min-w-[190px]">Specialist Doctor</th>
                <th className="py-3 px-4 font-bold w-[150px]">Date &amp; Slot</th>
                <th className="py-3 px-4 font-bold w-[110px]">Status</th>
                <th className="py-3 px-4 font-bold w-[90px] text-center">Token</th>
                <th className="py-3 px-4 font-bold w-[130px] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E3DC] dark:divide-[#2E2A27]">
              {filteredAppointments.length === 0 && !loading && (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-stone-500">
                    No appointments found matching your filter criteria.
                  </td>
                </tr>
              )}

              {filteredAppointments.map((apt) => {
                const doc = doctors.find((d) => d.id === apt.doctorId);
                const specialization = doc?.role || doc?.departmentName || 'Specialist';

                return (
                  <tr
                    key={apt.id}
                    onClick={() => setActivePatientDetails(apt)}
                    className="hover:bg-[#FAF7F2]/60 dark:hover:bg-[#24221F]/40 transition-colors cursor-pointer group"
                  >
                    {/* Column 1: Reference ID */}
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <span className="font-mono text-xs font-bold text-[#B8643C] group-hover:underline">
                        {apt.ref}
                      </span>
                    </td>

                    {/* Column 2: Patient Details */}
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-bold text-[#1C1917] dark:text-[#EDEBE6] text-sm leading-tight">
                        {apt.patientName}
                      </div>
                      <div className="font-mono text-xs text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5">
                        {formatCleanPhone(apt.phone)}
                      </div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="inline-block text-[10px] font-semibold uppercase tracking-wider bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 px-1.5 py-0.2 rounded">
                          {apt.source}
                        </span>
                        {apt.isDemo && (
                          <span className="inline-block text-[9px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 px-1.5 py-0.2 rounded uppercase">
                            Demo
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Column 3: Doctor */}
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                        {apt.doctorName}
                      </div>
                      <div className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5 line-clamp-1">
                        {specialization}
                      </div>
                    </td>

                    {/* Column 4: Appointment Date & Time */}
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <div className="font-medium text-[#1C1917] dark:text-[#EDEBE6]">
                        {apt.date}
                      </div>
                      <div className="text-[11px] text-[#B8643C] font-semibold mt-0.5 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{apt.slot}</span>
                      </div>
                    </td>

                    {/* Column 5: Status */}
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <StatusBadge status={apt.status} tokenNumber={apt.tokenNumber} />
                    </td>

                    {/* Column 6: Token Number */}
                    <td className="py-3.5 px-4 align-top text-center whitespace-nowrap">
                      {apt.tokenNumber != null ? (
                        <span className="inline-block font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                          #{apt.tokenNumber}
                        </span>
                      ) : (
                        <span className="text-stone-400 font-mono text-xs">—</span>
                      )}
                    </td>

                    {/* Column 7: Actions */}
                    <td className="py-3.5 px-4 align-top text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setActivePatientDetails(apt)}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] hover:bg-[#FAF7F2] dark:hover:bg-[#2E2A27] inline-flex items-center gap-1 cursor-pointer"
                          title="View complete patient details"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#B8643C]" />
                          <span>View</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteClick(apt)}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                          title="Delete appointment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================
          MOBILE CARDS (< 768px): Spacious, readable cards
          ======================================================== */}
      <div className="md:hidden space-y-3">
        {filteredAppointments.length === 0 && !loading && (
          <div className="p-8 text-center bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl text-xs text-stone-500">
            No appointments found matching your filter criteria.
          </div>
        )}

        {filteredAppointments.map((apt) => {
          const doc = doctors.find((d) => d.id === apt.doctorId);
          const specialization = doc?.role || doc?.departmentName || 'Specialist';

          return (
            <div
              key={apt.id}
              onClick={() => setActivePatientDetails(apt)}
              className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft space-y-3 transition-all cursor-pointer active:scale-[0.99]"
            >
              {/* Card Header: Ref, Source & Status */}
              <div className="flex items-center justify-between gap-2 border-b border-[#E7E3DC]/60 dark:border-[#2E2A27] pb-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-mono text-xs font-bold text-[#B8643C]">
                    {apt.ref}
                  </span>
                  <span className="text-[10px] font-semibold uppercase bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 px-1.5 py-0.2 rounded">
                    {apt.source}
                  </span>
                  {apt.isDemo && (
                    <span className="text-[9px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 px-1 py-0.2 rounded uppercase">
                      Demo
                    </span>
                  )}
                </div>

                <StatusBadge status={apt.status} tokenNumber={apt.tokenNumber} />
              </div>

              {/* Patient Name & Contact */}
              <div className="space-y-0.5">
                <h3 className="font-serif font-bold text-base text-[#1C1917] dark:text-[#EDEBE6]">
                  {apt.patientName}
                </h3>
                <p className="font-mono text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
                  {formatCleanPhone(apt.phone)}
                </p>
              </div>

              {/* Doctor & Schedule Grid */}
              <div className="p-2.5 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] space-y-1.5 text-xs">
                <div className="flex items-center gap-1.5 text-[#1C1917] dark:text-[#EDEBE6] font-semibold">
                  <Stethoscope className="w-3.5 h-3.5 text-[#B8643C] shrink-0" />
                  <span className="truncate">{apt.doctorName}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] pt-1 border-t border-[#E7E3DC]/60 dark:border-[#2E2A27]">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[#B8643C]" />
                    <span>{apt.date}</span>
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-[#1C1917] dark:text-[#EDEBE6]">
                    <Clock className="w-3 h-3 text-[#B8643C]" />
                    <span>{apt.slot}</span>
                  </span>
                </div>
              </div>

              {/* Card Footer: View Details & Actions */}
              <div className="pt-1 flex items-center justify-between text-xs" onClick={(e) => e.stopPropagation()}>
                <span className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                  Token: <strong className="font-mono text-[#B8643C]">{apt.tokenNumber ? `#${apt.tokenNumber}` : '—'}</strong>
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActivePatientDetails(apt)}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#1C1917] dark:bg-[#FAF7F2] text-white dark:text-[#1C1917] font-semibold text-xs inline-flex items-center gap-1"
                  >
                    <span>Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteClick(apt)}
                    className="min-h-[38px] p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    title="Delete appointment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirmation Modal for Deletion */}
      <ConfirmModal
        isOpen={confirmData.isOpen}
        title={confirmData.title}
        message={confirmData.message}
        confirmLabel={confirmData.confirmLabel}
        isDanger={confirmData.isDanger}
        onConfirm={confirmData.action}
        onClose={() => setConfirmData({ ...confirmData, isOpen: false })}
      />

      {/* Patient Details Sliding Drawer */}
      <PatientDetailsModal
        isOpen={!!activePatientDetails}
        appointment={activePatientDetails}
        onClose={() => setActivePatientDetails(null)}
        onStatusChange={handleStatusChangeInternal}
        onDelete={handleDeleteClick}
        userRole="admin"
      />

    </div>
  );
};

export default AdminAppointmentsTab;
