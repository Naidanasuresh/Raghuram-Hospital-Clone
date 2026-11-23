/**
 * @file AdminDoctorsTab.jsx
 * Administrator Doctor Faculty Management.
 * List, add, edit, toggle active status, and manage OPD room and timings.
 * Self-loading with full service fallback and safe defaults.
 */

import React, { useState, useEffect } from 'react';
import {
  getDoctors,
  saveDoctor,
  toggleDoctorActive,
  deleteDoctor
} from '../../services';
import {
  Stethoscope,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Clock,
  MapPin,
  Award,
  Search,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import ConfirmModal from './ConfirmModal';

export const AdminDoctorsTab = ({
  doctors: propDoctors,
  onSaveDoctor,
  onToggleActive,
  onDeleteDoctor,
  showToast
}) => {
  const [localDoctors, setLocalDoctors] = useState(propDoctors || []);
  const [loading, setLoading] = useState(!propDoctors);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);

  const loadDoctors = async () => {
    setLoading(true);
    try {
      const data = await getDoctors();
      setLocalDoctors(data || []);
    } catch (err) {
      console.error('Failed to load doctors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!propDoctors) {
      loadDoctors();
    } else {
      setLocalDoctors(propDoctors);
    }

    const handleStorageUpdate = () => {
      if (!propDoctors) loadDoctors();
    };
    window.addEventListener('srh_storage_update', handleStorageUpdate);
    return () => window.removeEventListener('srh_storage_update', handleStorageUpdate);
  }, [propDoctors]);

  const doctors = propDoctors || localDoctors || [];

  // Confirmation modal states
  const [confirmData, setConfirmData] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    isDanger: false,
    action: () => {}
  });

  // Doctor Form State
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    specialization: '',
    qualifications: '',
    degrees: '',
    departmentName: 'General Medicine',
    departmentId: 'general-medicine',
    opdRoom: 'OPD Suite 101, Ground Floor',
    opdTimings: '09:30 AM - 01:30 PM & 05:00 PM - 08:30 PM',
    experienceYears: 10,
    imagePath: '/images/doctors/dr-sarada-portrait.jpg',
    isActive: true
  });
  const [errors, setErrors] = useState({});

  const presetImages = [
    { label: 'Dr. Sarada Portrait', path: '/images/doctors/dr-sarada-portrait.jpg' },
    { label: 'Dr. Raghuram Portrait', path: '/images/doctors/dr-raghuram-portrait.jpg' },
    { label: 'Dr. Krishna Murthy Portrait', path: '/images/doctors/dr-krishna-murthy-portrait.jpg' },
    { label: 'Hospital Logo Placeholder', path: '/images/hospital/logo.png' }
  ];

  const openAddModal = () => {
    setEditingDoctor(null);
    setFormData({
      name: '',
      role: '',
      specialization: '',
      qualifications: '',
      degrees: '',
      departmentName: 'General Medicine',
      departmentId: 'general-medicine',
      opdRoom: 'OPD Suite 101, Ground Floor',
      opdTimings: '09:30 AM - 01:30 PM & 05:00 PM - 08:30 PM',
      experienceYears: 10,
      imagePath: '/images/doctors/dr-sarada-portrait.jpg',
      isActive: true
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (doc) => {
    setEditingDoctor(doc);
    setFormData({
      name: doc.name || '',
      role: doc.role || '',
      specialization: doc.specialization || '',
      qualifications: doc.qualifications || doc.degrees || '',
      degrees: doc.degrees || '',
      departmentName: doc.departmentName || '',
      departmentId: doc.departmentId || '',
      opdRoom: doc.opdRoom || '',
      opdTimings: doc.opdTimings || doc.availability || '',
      experienceYears: doc.experienceYears || 10,
      imagePath: doc.imagePath || '/images/hospital/logo.png',
      isActive: doc.isActive !== false
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!formData.name?.trim() || formData.name.trim().length < 3) {
      errs.name = 'Doctor name must be at least 3 characters.';
    }
    if (!formData.role?.trim()) {
      errs.role = 'Clinical designation / role is required.';
    }
    if (!formData.degrees?.trim() && !formData.qualifications?.trim()) {
      errs.degrees = 'Degrees / qualifications are required.';
    }
    if (!formData.opdRoom?.trim()) {
      errs.opdRoom = 'OPD Room location is required.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...(editingDoctor ? { id: editingDoctor.id } : {}),
      ...formData,
      qualifications: formData.qualifications || formData.degrees
    };

    if (onSaveDoctor) {
      await onSaveDoctor(payload);
    } else {
      await saveDoctor(payload);
      if (showToast) showToast(`Doctor ${payload.name} saved successfully.`);
      await loadDoctors();
    }
    setIsModalOpen(false);
  };

  const handleToggleActiveClick = (doc) => {
    const newStatus = doc.isActive === false;
    setConfirmData({
      isOpen: true,
      title: `${newStatus ? 'Activate' : 'Deactivate'} Doctor Profile?`,
      message: `Are you sure you want to ${
        newStatus ? 'activate' : 'deactivate'
      } ${doc.name}? ${
        newStatus
          ? 'They will appear on the public website and be open for new bookings.'
          : 'They will be hidden from the public booking calendar.'
      }`,
      confirmLabel: newStatus ? 'Activate Doctor' : 'Deactivate Doctor',
      isDanger: !newStatus,
      action: async () => {
        if (onToggleActive) {
          await onToggleActive(doc.id, newStatus);
        } else {
          await toggleDoctorActive(doc.id, newStatus);
          if (showToast) showToast(`Doctor ${doc.name} ${newStatus ? 'activated' : 'deactivated'}.`);
          await loadDoctors();
        }
      }
    });
  };

  const handleDeleteClick = (doc) => {
    setConfirmData({
      isOpen: true,
      title: `Delete Doctor ${doc.name}?`,
      message: `Are you sure you want to permanently remove ${doc.name} from the medical faculty roster? This action cannot be undone.`,
      confirmLabel: 'Delete Record',
      isDanger: true,
      action: async () => {
        if (onDeleteDoctor) {
          await onDeleteDoctor(doc.id);
        } else {
          await deleteDoctor(doc.id);
          if (showToast) showToast(`Doctor ${doc.name} removed from roster.`);
          await loadDoctors();
        }
      }
    });
  };

  const filteredDoctors = (doctors || []).filter((doc) => {
    if (!doc) return false;
    const q = searchQuery.toLowerCase().trim();
    return (
      doc.name?.toLowerCase().includes(q) ||
      doc.role?.toLowerCase().includes(q) ||
      doc.departmentName?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5 min-w-0">
      
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E3DC] dark:border-[#2E2A27] pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#B8643C]">
            Clinical Faculty Administration
          </span>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-0.5">
            Doctors Roster ({doctors.length})
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadDoctors}
            disabled={loading}
            className="p-2 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-stone-600 dark:text-stone-300 hover:text-[#B8643C] cursor-pointer"
            title="Refresh Roster"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="btn-premium px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 shadow-soft-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Doctor</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="max-w-md relative">
        <Search className="w-4 h-4 text-[#6B6A72] absolute left-3 top-3.5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by doctor name, specialty, or department..."
          className="w-full text-xs pl-9 pr-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
        />
      </div>

      {/* Loading state */}
      {loading && doctors.length === 0 ? (
        <div className="p-12 text-center text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
          Loading medical faculty roster...
        </div>
      ) : null}

      {/* Doctors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredDoctors.map((doc) => {
          const isActive = doc.isActive !== false;

          return (
            <div
              key={doc.id}
              className={`bg-white dark:bg-[#1E1C1A] border rounded-xl p-4 shadow-soft transition-all space-y-3 flex flex-col justify-between min-w-0 overflow-hidden ${
                isActive
                  ? 'border-[#E7E3DC] dark:border-[#2E2A27]'
                  : 'border-stone-300 dark:border-stone-800 opacity-60 bg-stone-50/50 dark:bg-[#171615]'
              }`}
            >
              {/* Top Row: Doctor Info & Active Badge */}
              <div className="space-y-3 min-w-0">
                <div className="flex items-start justify-between gap-2.5 min-w-0">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="w-12 h-12 rounded-lg bg-stone-100 dark:bg-stone-800 border border-[#E7E3DC] dark:border-[#2E2A27] overflow-hidden shrink-0">
                      <img
                        src={doc.imagePath || '/images/hospital/logo.png'}
                        alt={doc.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = '/images/hospital/logo.png';
                        }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3
                        className="font-serif font-bold text-sm text-[#1C1917] dark:text-[#EDEBE6] truncate"
                        title={doc.name}
                      >
                        {doc.name}
                      </h3>
                      <p
                        className="text-xs text-[#B8643C] font-semibold truncate"
                        title={doc.role}
                      >
                        {doc.role}
                      </p>
                      <p
                        className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] truncate"
                        title={doc.departmentName}
                      >
                        {doc.departmentName}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                      isActive
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                    }`}
                  >
                    {isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                {/* Details List */}
                <div className="space-y-1.5 text-xs text-[#6B6A72] dark:text-[#9BA3AF] border-t border-[#E7E3DC]/70 dark:border-[#2E2A27] pt-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Award className="w-3.5 h-3.5 text-[#B8643C] shrink-0" />
                    <span
                      className="truncate"
                      title={doc.qualifications || doc.degrees || 'MBBS'}
                    >
                      {doc.qualifications || doc.degrees || 'MBBS'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-[#B8643C] shrink-0" />
                    <span
                      className="truncate"
                      title={doc.opdRoom || 'OPD Suite 101'}
                    >
                      {doc.opdRoom || 'OPD Suite 101'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Clock className="w-3.5 h-3.5 text-[#B8643C] shrink-0" />
                    <span
                      className="truncate"
                      title={doc.opdTimings || '09:30 AM - 01:30 PM & 05:00 PM - 08:30 PM'}
                    >
                      {doc.opdTimings || '09:30 AM - 01:30 PM & 05:00 PM - 08:30 PM'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => handleToggleActiveClick(doc)}
                  className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {isActive ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5 text-stone-500" />
                      <span>Deactivate</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Activate</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(doc)}
                    className="p-1.5 rounded-lg text-stone-600 dark:text-stone-300 hover:text-[#B8643C] hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] cursor-pointer"
                    title="Edit Doctor Profile"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteClick(doc)}
                    className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                    title="Delete Doctor"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredDoctors.length === 0 && !loading && (
        <div className="text-center py-12 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
          No doctor profiles found matching your search.
        </div>
      )}

      {/* Add / Edit Doctor Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E3DC] dark:border-[#2E2A27]">
              <div>
                <h3 className="font-serif font-bold text-lg text-[#1C1917] dark:text-[#EDEBE6]">
                  {editingDoctor ? 'Edit Doctor Profile' : 'Add New Doctor Profile'}
                </h3>
                <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
                  Manage clinical credentials, specialty department, and consultation room
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  Full Doctor Name (with Title) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Dr. V. Sri Raghuram"
                  className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                />
                {errors.name && <p className="text-rose-600 text-[11px] mt-1">{errors.name}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                    Designation / Specialty *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    placeholder="e.g. General Physician &amp; Diabetologist"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                  />
                  {errors.role && <p className="text-rose-600 text-[11px] mt-1">{errors.role}</p>}
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                    Department Name
                  </label>
                  <input
                    type="text"
                    value={formData.departmentName}
                    onChange={(e) => setFormData({ ...formData, departmentName: e.target.value })}
                    placeholder="e.g. General Medicine"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  Degrees &amp; Qualifications *
                </label>
                <input
                  type="text"
                  required
                  value={formData.degrees || formData.qualifications}
                  onChange={(e) =>
                    setFormData({ ...formData, degrees: e.target.value, qualifications: e.target.value })
                  }
                  placeholder="e.g. MBBS, MD (General Medicine)"
                  className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                />
                {errors.degrees && <p className="text-rose-600 text-[11px] mt-1">{errors.degrees}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                    OPD Room Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.opdRoom}
                    onChange={(e) => setFormData({ ...formData, opdRoom: e.target.value })}
                    placeholder="e.g. OPD Suite 101, Ground Floor"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                  />
                  {errors.opdRoom && <p className="text-rose-600 text-[11px] mt-1">{errors.opdRoom}</p>}
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    value={formData.experienceYears}
                    onChange={(e) => setFormData({ ...formData, experienceYears: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  OPD Consultation Timings
                </label>
                <input
                  type="text"
                  value={formData.opdTimings}
                  onChange={(e) => setFormData({ ...formData, opdTimings: e.target.value })}
                  placeholder="e.g. Mon - Sat: 09:30 AM - 01:30 PM &amp; 05:00 PM - 08:30 PM"
                  className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  Doctor Photograph (Select Preset or URL)
                </label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {presetImages.map((img) => (
                    <button
                      key={img.path}
                      type="button"
                      onClick={() => setFormData({ ...formData, imagePath: img.path })}
                      className={`p-2 rounded-lg border text-left flex items-center gap-2 cursor-pointer ${
                        formData.imagePath === img.path
                          ? 'border-[#B8643C] bg-amber-50/50 dark:bg-amber-950/30'
                          : 'border-[#E7E3DC] dark:border-[#2E2A27]'
                      }`}
                    >
                      <img src={img.path} alt="" className="w-8 h-8 rounded object-cover shrink-0" />
                      <span className="truncate text-[11px]">{img.label}</span>
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={formData.imagePath}
                  onChange={(e) => setFormData({ ...formData, imagePath: e.target.value })}
                  placeholder="/images/doctors/..."
                  className="w-full px-3 py-2 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#6B6A72] hover:text-[#1C1917] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-premium px-6 py-2.5 text-xs font-semibold shadow-soft-sm cursor-pointer"
                >
                  {editingDoctor ? 'Update Doctor Profile' : 'Save New Doctor'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmData.isOpen}
        title={confirmData.title}
        message={confirmData.message}
        confirmLabel={confirmData.confirmLabel}
        isDanger={confirmData.isDanger}
        onConfirm={confirmData.action}
        onClose={() => setConfirmData({ ...confirmData, isOpen: false })}
      />

    </div>
  );
};

export default AdminDoctorsTab;
