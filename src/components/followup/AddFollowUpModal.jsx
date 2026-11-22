/**
 * @file AddFollowUpModal.jsx
 * Modal for receptionist to record a doctor's follow-up recommendation.
 * Links strictly to an existing patient consultation record and calculates follow-up dates.
 */

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Calendar,
  Clock,
  User,
  Stethoscope,
  Phone,
  Search,
  CheckCircle2,
  AlertCircle,
  FileText,
  CalendarDays
} from 'lucide-react';
import { getAppointments, calculateFollowUpDate, createFollowUp } from '../../services';
import { useAuth } from '../../context/AuthContext';

export const AddFollowUpModal = ({ isOpen, onClose, onSuccess, doctors = [], initialAppointment = null }) => {
  const { user } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loadingApts, setLoadingApts] = useState(false);
  const [searchPatient, setSearchPatient] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  // Form fields
  const [intervalOption, setIntervalOption] = useState('5'); // '3', '5', '7', '15', '30', 'customDate'
  const [calculatedDate, setCalculatedDate] = useState('');
  const [doctorAdvice, setDoctorAdvice] = useState('');
  const [receptionistNotes, setReceptionistNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Background scroll lock & Escape key handler
  useEffect(() => {
    if (!isOpen) return;

    loadAppointments();
    resetForm();
    if (initialAppointment) applyAppointment(initialAppointment);

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const loadAppointments = async () => {
    setLoadingApts(true);
    try {
      const allApts = await getAppointments();
      // Filter consultations that have been conducted or confirmed
      setAppointments(allApts);
    } catch (err) {
      console.error('Failed to load patient appointments:', err);
    } finally {
      setLoadingApts(false);
    }
  };

  const resetForm = () => {
    setSearchPatient('');
    setSelectedAppointment(null);
    setIntervalOption('5');
    setCalculatedDate('');
    setDoctorAdvice('');
    setReceptionistNotes('');
    setError('');
  };

  // Recalculate follow-up date from the original consultation date and the selected interval.
  // A custom date is entered directly by the receptionist (as advised by the doctor).
  useEffect(() => {
    if (intervalOption === 'customDate') return;
    if (!selectedAppointment?.date) {
      setCalculatedDate('');
      return;
    }
    setCalculatedDate(calculateFollowUpDate(selectedAppointment.date, Number(intervalOption)));
  }, [selectedAppointment, intervalOption]);

  const daysBetween = (from, to) => {
    if (!from || !to) return null;
    const [y1, m1, d1] = from.split('-').map(Number);
    const [y2, m2, d2] = to.split('-').map(Number);
    return Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 86400000);
  };

  // When the doctor already recorded a follow-up date in the consultation, use it.
  const applyAppointment = (apt) => {
    setSelectedAppointment(apt);
    if (apt.consultation?.followUpDate) {
      setIntervalOption('customDate');
      setCalculatedDate(apt.consultation.followUpDate);
    }
    if (apt.consultation?.advice) setDoctorAdvice(apt.consultation.advice);
  };

  // Filtered consultations for search
  const filteredAppointments = appointments.filter((apt) => {
    if (!searchPatient.trim() || apt.status === 'Cancelled') return false;
    const q = searchPatient.toLowerCase().trim();
    return (
      apt.patientName?.toLowerCase().includes(q) ||
      apt.phone?.includes(q) ||
      apt.ref?.toLowerCase().includes(q) ||
      apt.uhid?.includes(q)
    );
  });

  const handleSelectAppointment = (apt) => {
    applyAppointment(apt);
    setSearchPatient('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedAppointment) {
      setError('Please search and select the patient’s original consultation record.');
      return;
    }

    if (!calculatedDate) {
      setError('A valid follow-up date is required.');
      return;
    }

    if (calculatedDate <= selectedAppointment.date) {
      setError('The follow-up date must be after the original consultation date.');
      return;
    }

    if (!doctorAdvice.trim()) {
      setError('Doctor’s verbal advice or follow-up recommendation notes are required.');
      return;
    }

    const intervalDays = daysBetween(selectedAppointment.date, calculatedDate);
    const intervalLabel = intervalOption === 'customDate' ? 'Custom date' : `${intervalOption} days`;

    setIsSubmitting(true);
    try {
      const newFollowUp = await createFollowUp({
        originalAppointmentId: selectedAppointment.id,
        originalAppointmentRef: selectedAppointment.ref,
        patientName: selectedAppointment.patientName,
        phone: selectedAppointment.phone,
        doctorId: selectedAppointment.doctorId,
        doctorName: selectedAppointment.doctorName,
        consultationDate: selectedAppointment.date,
        interval: intervalLabel,
        intervalDays,
        patientId: selectedAppointment.uhid || null,
        followUpDate: calculatedDate,
        doctorAdvice: doctorAdvice.trim(),
        receptionistNotes: receptionistNotes.trim(),
        createdBy: user?.username || 'receptionist'
      });

      onSuccess(newFollowUp);
      onClose();
    } catch (err) {
      console.error('Failed to create follow-up:', err);
      setError(err.message || 'Failed to save follow-up recommendation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-followup-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-2xl shadow-soft-xl flex flex-col box-border overflow-hidden"
        style={{
          width: 'min(640px, calc(100vw - 24px))',
          maxHeight: 'calc(100dvh - 32px)',
          minHeight: 0,
          height: 'auto',
          boxSizing: 'border-box'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. Header (shrink-0) */}
        <header className="px-5 py-4 border-b border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between bg-[#FAF7F2] dark:bg-[#24221F] shrink-0">
          <div>
            <h2 id="add-followup-title" className="font-serif font-bold text-base sm:text-lg text-[#1C1917] dark:text-[#EDEBE6]">
              Record Doctor-Recommended Follow-up
            </h2>
            <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
              Logged by {user?.name || user?.username || 'Reception Desk'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-[#6B6A72] hover:text-[#1C1917] dark:hover:text-white hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Form Container with 3-Part Layout */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
          {/* 2. Scrollable Body (flex-1 min-h-0 overflow-y-auto) */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

          {/* 1. Patient Consultation Lookup */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
              1. Select Original Patient Consultation *
            </label>

            {!selectedAppointment ? (
              <div className="space-y-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#6B6A72] absolute left-3 top-3.5" />
                  <input
                    type="text"
                    value={searchPatient}
                    onChange={(e) => setSearchPatient(e.target.value)}
                    placeholder="Search by patient name, phone, patient ID (UHID) or appointment ref"
                    className="w-full pl-9 pr-3 py-2.5 min-h-[44px] rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
                  />
                </div>

                {searchPatient.trim() && (
                  <div className="max-h-48 overflow-y-auto rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] divide-y divide-[#E7E3DC] dark:divide-[#2E2A27] bg-white dark:bg-[#1E1C1A] shadow-soft-sm">
                    {loadingApts ? (
                      <p className="p-3 text-stone-500 text-center">Loading appointments...</p>
                    ) : filteredAppointments.length === 0 ? (
                      <p className="p-3 text-stone-500 text-center">No consultation found matching &quot;{searchPatient}&quot;.</p>
                    ) : (
                      filteredAppointments.map((apt) => (
                        <button
                          key={apt.id}
                          type="button"
                          onClick={() => handleSelectAppointment(apt)}
                          className="w-full text-left p-3 hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div>
                            <p className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">{apt.patientName}</p>
                            <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                              {apt.phone}{apt.uhid ? ` • UHID ${apt.uhid}` : ''} • {apt.doctorName} • {apt.date} ({apt.slot})
                            </p>
                          </div>
                          <span className="font-mono text-[10px] text-[#B8643C] font-semibold">
                            {apt.ref}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-emerald-900 dark:text-emerald-200 text-sm">
                      {selectedAppointment.patientName}
                    </span>
                    <span className="text-[10px] font-mono font-bold bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 px-2 py-0.5 rounded">
                      Ref: {selectedAppointment.ref}
                    </span>
                  </div>
                  <p className="text-[#6B6A72] dark:text-[#9BA3AF] text-[11px] flex items-center gap-2 flex-wrap">
                    <span>📞 {selectedAppointment.phone}</span>
                    <span>•</span>
                    <span>👨‍⚕️ {selectedAppointment.doctorName}</span>
                    <span>•</span>
                    <span>📅 Date: {selectedAppointment.date} ({selectedAppointment.slot})</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAppointment(null)}
                  className="text-[11px] font-bold text-rose-600 hover:underline shrink-0 cursor-pointer"
                >
                  Change
                </button>
              </div>
            )}
          </div>

          {/* 2. Doctor Recommendation & Interval */}
          <div className="space-y-2">
            <label className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
              2. Doctor&apos;s Recommended Interval *
            </label>
            <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
              Doctor says: &quot;Come again after X days&quot;
            </p>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {[
                { label: '3 Days', val: '3' },
                { label: '5 Days', val: '5' },
                { label: '7 Days', val: '7' },
                { label: '15 Days', val: '15' },
                { label: '30 Days', val: '30' },
                { label: 'Custom date', val: 'customDate' }
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setIntervalOption(opt.val)}
                  className={`py-2 px-2 rounded-xl font-bold text-xs border text-center transition-all cursor-pointer ${
                    intervalOption === opt.val
                      ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917] border-transparent shadow-soft-sm'
                      : 'bg-[#FAF7F2] dark:bg-[#24221F] text-[#6B6A72] dark:text-[#9BA3AF] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

          </div>

          {/* 3. Follow-up Date */}
          <div className="space-y-1.5 p-3.5 rounded-xl border border-sky-200 dark:border-sky-900/50 bg-sky-50/40 dark:bg-sky-950/20">
            <label className="font-bold text-sky-900 dark:text-sky-200 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4 text-sky-600" />
                <span>Calculated Follow-up Consultation Date *</span>
              </span>
              <span className="text-[10px] font-normal text-sky-700 dark:text-sky-300">
                (Receptionist can edit if needed)
              </span>
            </label>

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={calculatedDate}
                min={selectedAppointment?.date || undefined}
                onChange={(e) => {
                  setCalculatedDate(e.target.value);
                  setIntervalOption('customDate');
                }}
                className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-sky-300 dark:border-sky-800 bg-white dark:bg-[#1E1C1A] text-sky-950 dark:text-sky-100 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            {selectedAppointment?.date && calculatedDate && (
              <p className="text-[11px] text-sky-800 dark:text-sky-300">
                Original consultation <strong>{selectedAppointment.date}</strong> + {daysBetween(selectedAppointment.date, calculatedDate)} days = <strong>{calculatedDate}</strong>
                {intervalOption === 'customDate' ? ' (custom date)' : ''}
              </p>
            )}
          </div>

          {/* 4. Doctor Advice */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
              4. Doctor&apos;s Follow-up Advice / Clinical Reason *
            </label>
            <textarea
              rows={2}
              value={doctorAdvice}
              onChange={(e) => setDoctorAdvice(e.target.value)}
              placeholder="e.g., Suture removal, BP and blood sugar review, thyroid lab reports review, phototherapy bilirubin check..."
              className="w-full px-3 py-2.5 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
            />
          </div>

          {/* 5. Receptionist Internal Notes */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#6B6A72] dark:text-[#9BA3AF] block">
              5. Internal Reception Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={receptionistNotes}
              onChange={(e) => setReceptionistNotes(e.target.value)}
              placeholder="e.g., Patient requested morning 10 AM slot; remind them to bring empty stomach fasting blood report..."
              className="w-full px-3 py-2 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
            />
          </div>

          </div>

          {/* 3. Fixed Footer (shrink-0) */}
          <footer className="px-4 sm:px-5 py-3 border-t border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-end gap-2.5 bg-[#FAF7F2] dark:bg-[#24221F] shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="min-h-[44px] px-4 py-2 text-xs font-semibold rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] hover:bg-stone-200 text-[#6B6A72] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !selectedAppointment}
              className="min-h-[44px] btn-premium-accent px-5 py-2 text-xs font-semibold shadow-soft cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Saving Follow-up...' : 'Save Follow-up Recommendation'}
            </button>
          </footer>
        </form>

      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
};

export default AddFollowUpModal;
