/**
 * @file AdminPatientsTab.jsx
 * Master Patient Directory & Demographics Management for Sri Raghurama Multi-Specialty Hospital.
 * Allows administrators to search the central patient registry, review historical visits across
 * all departments/doctors, and update patient demographic records with audit logging.
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  Phone,
  Calendar,
  Clock,
  MapPin,
  FileText,
  Edit2,
  Eye,
  X,
  RefreshCw,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Download,
  Copy,
  Check,
  Stethoscope,
  Ticket,
  AlertCircle
} from 'lucide-react';
import {
  getPatients,
  savePatient,
  getPatientAppointmentHistory,
  getDoctors
} from '../../services';
import StatusBadge from '../reception/StatusBadge';

export const AdminPatientsTab = ({ showToast }) => {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState('all');
  const [regTypeFilter, setRegTypeFilter] = useState('all'); // all | online | walkin
  const [copiedUhid, setCopiedUhid] = useState(null);

  // Patient History Drawer
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientHistory, setPatientHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Edit Demographic Modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [editFormData, setEditFormData] = useState({
    title: '',
    fullName: '',
    mobile: '',
    gender: '',
    dateOfBirth: '',
    ageYears: '',
    maritalStatus: '',
    address: '',
    pincode: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [patientsData, doctorsData] = await Promise.all([
        getPatients(),
        getDoctors()
      ]);
      setPatients(patientsData || []);
      setDoctors(doctorsData || []);
    } catch (err) {
      console.error('Failed to load patient directory:', err);
      showToast?.('Could not load patient directory.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    const handleUpdate = () => {
      loadData();
    };

    window.addEventListener('srh_storage_update', handleUpdate);
    window.addEventListener('srh_portal_change', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('srh_storage_update', handleUpdate);
      window.removeEventListener('srh_portal_change', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  // Filtered patients
  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      const q = searchQuery.trim().toLowerCase();
      const digits = q.replace(/\D/g, '');
      if (q) {
        const matchesName = (p.fullName || '').toLowerCase().includes(q);
        const matchesUhid = (p.uhid || '').toLowerCase().includes(q);
        const matchesPhone = digits.length >= 3 && (p.mobile || '').includes(digits);
        const matchesAddress = (p.address || '').toLowerCase().includes(q);
        if (!matchesName && !matchesUhid && !matchesPhone && !matchesAddress) return false;
      }

      if (genderFilter !== 'all' && (p.gender || '').toLowerCase() !== genderFilter.toLowerCase()) {
        return false;
      }

      if (regTypeFilter === 'walkin' && p.registrationType !== 'walkin' && !p.profileIncomplete) {
        return false;
      }
      if (regTypeFilter === 'online' && (p.registrationType === 'walkin' || p.profileIncomplete)) {
        return false;
      }

      return true;
    });
  }, [patients, searchQuery, genderFilter, regTypeFilter]);

  // Aggregate Stats
  const stats = useMemo(() => {
    const total = patients.length;
    const male = patients.filter((p) => (p.gender || '').toLowerCase() === 'male').length;
    const female = patients.filter((p) => (p.gender || '').toLowerCase() === 'female').length;
    const walkins = patients.filter((p) => p.registrationType === 'walkin' || p.profileIncomplete).length;
    const online = total - walkins;
    return { total, male, female, walkins, online };
  }, [patients]);

  const handleCopyUhid = (uhid) => {
    navigator.clipboard?.writeText(uhid);
    setCopiedUhid(uhid);
    setTimeout(() => setCopiedUhid(null), 2000);
  };

  // Open history drawer
  const handleViewHistory = async (patient) => {
    setSelectedPatient(patient);
    setHistoryLoading(true);
    try {
      const history = await getPatientAppointmentHistory(patient.uhid);
      setPatientHistory(history || []);
    } catch (err) {
      console.error('Failed to load patient history:', err);
      showToast?.('Could not load visit history.', 'error');
    } finally {
      setHistoryLoading(false);
    }
  };

  // Open edit modal
  const handleOpenEdit = (patient) => {
    setEditingPatient(patient);
    setEditFormData({
      title: patient.title || '',
      fullName: patient.fullName || '',
      mobile: patient.mobile || '',
      gender: patient.gender || 'Male',
      dateOfBirth: patient.dateOfBirth || '',
      ageYears: patient.ageYears != null ? String(patient.ageYears) : '',
      maritalStatus: patient.maritalStatus || 'Single',
      address: patient.address || '',
      pincode: patient.pincode || ''
    });
    setFormErrors({});
    setEditModalOpen(true);
  };

  // Validate Demographic Edit
  const validateEditForm = () => {
    const errors = {};
    const name = (editFormData.fullName || '').trim();
    if (!name) {
      errors.fullName = 'Patient full name is required.';
    } else if (!/^[A-Za-z][A-Za-z .']{1,59}$/.test(name)) {
      errors.fullName = 'Use letters, dots, and spaces only (2–60 characters).';
    }

    const mobile = (editFormData.mobile || '').trim();
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      errors.mobile = 'Enter a valid 10-digit Indian mobile number.';
    }

    if (editFormData.ageYears !== '') {
      const age = Number(editFormData.ageYears);
      if (isNaN(age) || age < 0 || age > 120) {
        errors.ageYears = 'Age must be between 0 and 120.';
      }
    }

    if (editFormData.pincode && !/^\d{6}$/.test(editFormData.pincode.trim())) {
      errors.pincode = 'Pincode must be 6 digits.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit Demographic Edit
  const handleSavePatient = async (e) => {
    e.preventDefault();
    if (!validateEditForm()) return;

    try {
      setSubmitting(true);
      await savePatient({
        uhid: editingPatient.uhid,
        ...editFormData,
        fullName: editFormData.fullName.trim(),
        mobile: editFormData.mobile.trim(),
        ageYears: editFormData.ageYears !== '' ? Number(editFormData.ageYears) : null,
        address: editFormData.address.trim(),
        pincode: editFormData.pincode.trim()
      });

      showToast?.(`Demographics for UHID ${editingPatient.uhid} updated successfully.`, 'success');
      setEditModalOpen(false);
      loadData();

      // If drawer is open for this patient, update selected patient
      if (selectedPatient?.uhid === editingPatient.uhid) {
        setSelectedPatient((prev) => ({
          ...prev,
          ...editFormData,
          fullName: editFormData.fullName.trim(),
          mobile: editFormData.mobile.trim()
        }));
      }
    } catch (err) {
      console.error('Failed to update patient:', err);
      showToast?.(err.message || 'Failed to update patient record.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Export Patients as CSV
  const handleExportCSV = () => {
    if (!filteredPatients.length) return;
    const headers = ['UHID', 'Title', 'Full Name', 'Gender', 'Mobile', 'Age/DOB', 'Registration Type', 'Address', 'Pincode', 'Created At'];
    const rows = filteredPatients.map((p) => [
      `"${p.uhid || ''}"`,
      `"${p.title || ''}"`,
      `"${p.fullName || ''}"`,
      `"${p.gender || ''}"`,
      `"${p.mobile || ''}"`,
      `"${p.ageYears ? `${p.ageYears} yrs` : p.dateOfBirth || ''}"`,
      `"${p.registrationType === 'walkin' || p.profileIncomplete ? 'Walk-in' : 'Online'}"`,
      `"${(p.address || '').replace(/"/g, '""')}"`,
      `"${p.pincode || ''}"`,
      `"${p.createdAt ? p.createdAt.slice(0, 10) : ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `srh_patients_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast?.('Patient directory exported to CSV.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E3DC] dark:border-[#2E2A27] pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#B8643C]">
            Hospital Central Registry
          </span>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-0.5">
            Master Patient Directory
          </h2>
          <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] mt-1">
            Access unified demographic records, patient UHIDs, and complete historical visit timelines across departments.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            className="p-2 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72] hover:text-[#1C1917] dark:hover:text-[#EDEBE6] hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] transition-colors cursor-pointer"
            title="Refresh patient records"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#B8643C]' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredPatients.length === 0}
            className="btn-premium-outline px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft">
          <div className="flex items-center justify-between text-[#6B6A72] dark:text-[#9BA3AF] text-xs">
            <span>Total Registered</span>
            <Users className="w-4 h-4 text-[#B8643C]" />
          </div>
          <div className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-1">
            {stats.total}
          </div>
          <div className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5">
            Permanent Hospital UHIDs
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft">
          <div className="flex items-center justify-between text-[#6B6A72] dark:text-[#9BA3AF] text-xs">
            <span>Online Portal Registered</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-serif text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">
            {stats.online}
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-500 mt-0.5">
            Self-registered online
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft">
          <div className="flex items-center justify-between text-[#6B6A72] dark:text-[#9BA3AF] text-xs">
            <span>Walk-in OPD Registered</span>
            <MapPin className="w-4 h-4 text-amber-600" />
          </div>
          <div className="font-serif text-2xl font-bold text-amber-700 dark:text-amber-400 mt-1">
            {stats.walkins}
          </div>
          <div className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5">
            Reception Desk walk-ins
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft">
          <div className="flex items-center justify-between text-[#6B6A72] dark:text-[#9BA3AF] text-xs">
            <span>Demographics</span>
            <ShieldCheck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="font-serif text-lg font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-1.5">
            {stats.male} M • {stats.female} F
          </div>
          <div className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5">
            Gender breakdown
          </div>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-3 shadow-soft flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B6A72]" />
          <input
            type="text"
            placeholder="Search by Patient Name, UHID, Mobile, or Address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Gender Filter */}
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="text-xs px-2.5 py-2 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
          >
            <option value="all">All Genders</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>

          {/* Registration Type Filter */}
          <select
            value={regTypeFilter}
            onChange={(e) => setRegTypeFilter(e.target.value)}
            className="text-xs px-2.5 py-2 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
          >
            <option value="all">All Channels</option>
            <option value="online">Online Portal</option>
            <option value="walkin">Reception Walk-in</option>
          </select>

          {(searchQuery || genderFilter !== 'all' || regTypeFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setGenderFilter('all');
                setRegTypeFilter('all');
              }}
              className="text-xs text-[#B8643C] hover:underline px-2 py-1"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Patient Table / List */}
      {filteredPatients.length === 0 ? (
        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-8 text-center space-y-3 shadow-soft">
          <Users className="w-10 h-10 mx-auto text-stone-300 dark:text-stone-600" />
          <h3 className="font-serif font-bold text-base text-[#1C1917] dark:text-[#EDEBE6]">
            No patient records found
          </h3>
          <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] max-w-sm mx-auto">
            {searchQuery || genderFilter !== 'all' || regTypeFilter !== 'all'
              ? 'No registered patients match your search or filter criteria.'
              : 'The patient registry is currently empty.'}
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl shadow-soft overflow-hidden">
          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] dark:bg-[#24221F] text-[#6B6A72] dark:text-[#9BA3AF] border-b border-[#E7E3DC] dark:border-[#2E2A27]">
                <tr>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px]">UHID</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px]">Patient Details</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px]">Contact</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px]">Address / Location</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px]">Source</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px]">Registered</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E3DC] dark:divide-[#2E2A27]">
                {filteredPatients.map((patient) => {
                  const isWalkin = patient.registrationType === 'walkin' || patient.profileIncomplete;
                  const displayAge = patient.ageYears ? `${patient.ageYears} yrs` : (patient.dateOfBirth || '—');

                  return (
                    <tr
                      key={patient.uhid}
                      className="hover:bg-stone-50/70 dark:hover:bg-[#24221F]/60 transition-colors"
                    >
                      {/* UHID */}
                      <td className="py-3 px-4 font-mono font-bold text-xs text-[#1C1917] dark:text-[#EDEBE6] whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span>{patient.uhid}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyUhid(patient.uhid)}
                            className="p-1 text-stone-400 hover:text-[#B8643C] transition-colors"
                            title="Copy UHID"
                          >
                            {copiedUhid === patient.uhid ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Name & Demographics */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                          {[patient.title, patient.fullName].filter(Boolean).join(' ')}
                        </div>
                        <div className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                          {patient.gender || 'Not specified'} • {displayAge}
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 font-mono text-xs text-[#1C1917] dark:text-[#EDEBE6]">
                          <Phone className="w-3.5 h-3.5 text-[#B8643C]" />
                          <a href={`tel:${patient.mobile}`} className="hover:underline">
                            {patient.mobile}
                          </a>
                        </div>
                      </td>

                      {/* Address */}
                      <td className="py-3 px-4 max-w-[200px]">
                        <div className="text-xs text-[#2A2A2E] dark:text-[#EDEBE6] truncate" title={patient.address || '—'}>
                          {patient.address || '—'}
                        </div>
                        {patient.pincode && (
                          <div className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                            PIN: {patient.pincode}
                          </div>
                        )}
                      </td>

                      {/* Registration Source */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            isWalkin
                              ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-900/40'
                              : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/40'
                          }`}
                        >
                          {isWalkin ? 'Walk-in Desk' : 'Online Booking'}
                        </span>
                      </td>

                      {/* Created At */}
                      <td className="py-3 px-4 text-[#6B6A72] dark:text-[#9BA3AF] text-[11px] whitespace-nowrap">
                        {patient.createdAt ? patient.createdAt.slice(0, 10) : '—'}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleViewHistory(patient)}
                            className="btn-premium-outline px-2.5 py-1 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                            title="View patient history and appointments"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#B8643C]" />
                            <span>History</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenEdit(patient)}
                            className="p-1.5 text-stone-500 hover:text-[#B8643C] hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
                            title="Edit demographic details"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Card View */}
          <div className="lg:hidden divide-y divide-[#E7E3DC] dark:divide-[#2E2A27]">
            {filteredPatients.map((patient) => {
              const isWalkin = patient.registrationType === 'walkin' || patient.profileIncomplete;
              const displayAge = patient.ageYears ? `${patient.ageYears} yrs` : (patient.dateOfBirth || '—');

              return (
                <div key={patient.uhid} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-xs text-[#B8643C] bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-900/40">
                          {patient.uhid}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            isWalkin
                              ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                              : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          }`}
                        >
                          {isWalkin ? 'Walk-in' : 'Online'}
                        </span>
                      </div>
                      <h4 className="font-serif font-bold text-sm text-[#1C1917] dark:text-[#EDEBE6] mt-1">
                        {[patient.title, patient.fullName].filter(Boolean).join(' ')}
                      </h4>
                      <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
                        {patient.gender || 'Not specified'} • {displayAge}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(patient)}
                        className="p-2 text-stone-500 hover:text-[#B8643C] rounded-lg"
                        title="Edit Demographics"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleViewHistory(patient)}
                        className="p-2 text-[#B8643C] hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg"
                        title="View History"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs space-y-1 text-[#6B6A72] dark:text-[#9BA3AF]">
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#B8643C]" />
                      <a href={`tel:${patient.mobile}`} className="font-mono text-[#1C1917] dark:text-[#EDEBE6]">
                        {patient.mobile}
                      </a>
                    </div>
                    {patient.address && (
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#B8643C] shrink-0 mt-0.5" />
                        <span className="truncate">{patient.address} {patient.pincode ? `(${patient.pincode})` : ''}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Patient History & Visit Timeline Drawer */}
      {selectedPatient && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/80 backdrop-blur-sm flex justify-end animate-in fade-in duration-200"
          onClick={() => setSelectedPatient(null)}
        >
          <div
            className="w-full max-w-xl bg-white dark:bg-[#1E1C1A] h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              {/* Drawer Top */}
              <div className="flex items-start justify-between pb-4 border-b border-[#E7E3DC] dark:border-[#2E2A27]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] text-[#B8643C] px-2.5 py-1 rounded-md">
                      {selectedPatient.uhid}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 px-2 py-0.5 rounded-full">
                      Patient Record
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-xl text-[#1C1917] dark:text-[#EDEBE6] mt-1.5">
                    {[selectedPatient.title, selectedPatient.fullName].filter(Boolean).join(' ')}
                  </h3>
                  <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
                    {selectedPatient.gender} • {selectedPatient.ageYears ? `${selectedPatient.ageYears} years` : selectedPatient.dateOfBirth || 'Age not specified'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedPatient(null)}
                  className="p-2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Patient Demographics Box */}
              <div className="bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 space-y-2 text-xs">
                <div className="font-bold text-[#1C1917] dark:text-[#EDEBE6] flex items-center justify-between">
                  <span>Demographic Profile</span>
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(selectedPatient)}
                    className="text-xs text-[#B8643C] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[#6B6A72] dark:text-[#9BA3AF] block text-[11px]">Mobile Phone</span>
                    <span className="font-mono font-semibold text-[#1C1917] dark:text-[#EDEBE6]">{selectedPatient.mobile}</span>
                  </div>
                  <div>
                    <span className="text-[#6B6A72] dark:text-[#9BA3AF] block text-[11px]">Marital Status</span>
                    <span className="font-semibold text-[#1C1917] dark:text-[#EDEBE6]">{selectedPatient.maritalStatus || '—'}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[#6B6A72] dark:text-[#9BA3AF] block text-[11px]">Residential Address</span>
                    <span className="text-[#1C1917] dark:text-[#EDEBE6]">{selectedPatient.address || '—'} {selectedPatient.pincode ? `(PIN: ${selectedPatient.pincode})` : ''}</span>
                  </div>
                </div>
              </div>

              {/* Appointments History Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#B8643C]" />
                    <h4 className="font-serif font-bold text-base text-[#1C1917] dark:text-[#EDEBE6]">
                      Consultation History ({patientHistory.length})
                    </h4>
                  </div>
                  <span className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                    All Hospital Departments
                  </span>
                </div>

                {historyLoading ? (
                  <div className="p-8 text-center text-xs text-[#6B6A72]">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto text-[#B8643C] mb-2" />
                    Loading visit history...
                  </div>
                ) : patientHistory.length === 0 ? (
                  <div className="p-6 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] text-center text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
                    No historical appointments found for this patient.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {patientHistory.map((appt) => (
                      <div
                        key={appt.id}
                        className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-xs text-[#1C1917] dark:text-[#EDEBE6]">
                                {appt.ref || appt.id}
                              </span>
                              {appt.tokenNumber && (
                                <span className="bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 font-bold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <Ticket className="w-3 h-3" />
                                  <span>Token #{appt.tokenNumber}</span>
                                </span>
                              )}
                            </div>
                            <h5 className="font-bold text-xs text-[#1C1917] dark:text-[#EDEBE6] mt-1 flex items-center gap-1.5">
                              <Stethoscope className="w-3.5 h-3.5 text-[#B8643C]" />
                              <span>{appt.doctorName || 'Specialist Doctor'}</span>
                            </h5>
                          </div>

                          <StatusBadge status={appt.status || 'New'} />
                        </div>

                        <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-[#B8643C]" />
                            <span>{appt.date}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#B8643C]" />
                            <span>{appt.time || appt.slot || 'OPD Hours'}</span>
                          </div>
                          <div>
                            <span>Fee: </span>
                            <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                              ₹{appt.fees?.consultation ? appt.fees.consultation + (appt.fees.opd || 0) : appt.payment?.amount || 450}
                            </span>
                            <span className="text-[10px] ml-1 uppercase text-emerald-600 font-bold">
                              ({appt.paymentStatus || 'pay_at_desk'})
                            </span>
                          </div>
                        </div>

                        {appt.reason && (
                          <p className="text-xs bg-stone-50 dark:bg-stone-900/40 p-2 rounded-lg text-[#2A2A2E] dark:text-[#EDEBE6]">
                            <span className="font-semibold text-stone-500">Reason: </span>
                            {appt.reason}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E7E3DC] dark:border-[#2E2A27]">
              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                className="w-full btn-premium-outline py-2.5 text-xs font-semibold cursor-pointer"
              >
                Close History Drawer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Demographic Modal */}
      {editModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200"
          onClick={() => setEditModalOpen(false)}
        >
          <div
            className="relative w-full max-w-lg bg-white dark:bg-[#1E1C1A] rounded-2xl shadow-soft-lg border border-[#E7E3DC] dark:border-[#2E2A27] p-6 space-y-5 my-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E3DC] dark:border-[#2E2A27]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-center text-[#B8643C]">
                  <Edit2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-[#1C1917] dark:text-[#EDEBE6]">
                    Edit Patient Profile: {editingPatient?.uhid}
                  </h3>
                  <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                    All corrections are permanently recorded in the audit log.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSavePatient} className="space-y-4">
              {/* Row 1: Title & Full Name */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] mb-1">
                    Title
                  </label>
                  <select
                    value={editFormData.title}
                    onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
                  >
                    <option value="">Select</option>
                    <option value="Mr.">Mr.</option>
                    <option value="Mrs.">Mrs.</option>
                    <option value="Ms.">Ms.</option>
                    <option value="Miss">Miss</option>
                    <option value="Master">Master</option>
                    <option value="Baby">Baby</option>
                    <option value="Dr.">Dr.</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editFormData.fullName}
                    onChange={(e) => setEditFormData({ ...editFormData, fullName: e.target.value })}
                    placeholder="Patient name"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
                  />
                  {formErrors.fullName && (
                    <p className="text-[11px] text-rose-600 mt-1">{formErrors.fullName}</p>
                  )}
                </div>
              </div>

              {/* Row 2: Mobile & Gender */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] mb-1">
                    Mobile Phone <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={editFormData.mobile}
                    onChange={(e) => setEditFormData({ ...editFormData, mobile: e.target.value.replace(/\D/g, '') })}
                    placeholder="10-digit mobile number"
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
                  />
                  {formErrors.mobile && (
                    <p className="text-[11px] text-rose-600 mt-1">{formErrors.mobile}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] mb-1">
                    Gender <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={editFormData.gender}
                    onChange={(e) => setEditFormData({ ...editFormData, gender: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Age & Date of Birth */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] mb-1">
                    Age (Years)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    value={editFormData.ageYears}
                    onChange={(e) => setEditFormData({ ...editFormData, ageYears: e.target.value })}
                    placeholder="e.g. 35"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
                  />
                  {formErrors.ageYears && (
                    <p className="text-[11px] text-rose-600 mt-1">{formErrors.ageYears}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] mb-1">
                    Date of Birth (Optional)
                  </label>
                  <input
                    type="date"
                    value={editFormData.dateOfBirth}
                    onChange={(e) => setEditFormData({ ...editFormData, dateOfBirth: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
                  />
                </div>
              </div>

              {/* Row 4: Address & Pincode */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    value={editFormData.address}
                    onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                    placeholder="Village / Town / Street"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] mb-1">
                    Pincode
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={editFormData.pincode}
                    onChange={(e) => setEditFormData({ ...editFormData, pincode: e.target.value.replace(/\D/g, '') })}
                    placeholder="6-digit PIN"
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
                  />
                  {formErrors.pincode && (
                    <p className="text-[11px] text-rose-600 mt-1">{formErrors.pincode}</p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#E7E3DC] dark:border-[#2E2A27]">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72] hover:text-[#1C1917] dark:hover:text-[#EDEBE6] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-premium px-5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {submitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Demographic Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPatientsTab;
