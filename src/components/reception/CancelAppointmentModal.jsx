/**
 * @file CancelAppointmentModal.jsx
 * Modal to collect cancellation reason and safely cancel an OPD appointment
 * with full audit logging and refund status updates (if payment was made).
 */

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertTriangle, XCircle, User, Calendar, Stethoscope, AlertCircle } from 'lucide-react';
import { updateAppointmentStatus } from '../../services';
import { useAuth } from '../../context/AuthContext';

export const CancelAppointmentModal = ({
  isOpen,
  onClose,
  appointment,
  onSuccess
}) => {
  const { user } = useAuth();
  const [reasonPreset, setReasonPreset] = useState('Patient requested cancellation');
  const [customNote, setCustomNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const PRESET_REASONS = [
    'Patient requested cancellation',
    'Doctor unavailable / clinical emergency',
    'Patient rescheduled to a different date',
    'Patient did not arrive (No-show / cancelled)',
    'Duplicate booking registered in error',
    'Other reason'
  ];

  useEffect(() => {
    if (!isOpen) return;

    setReasonPreset('Patient requested cancellation');
    setCustomNote('');
    setError('');
    setIsSubmitting(false);

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, appointment, onClose]);

  if (!isOpen || !appointment) return null;
  if (typeof document === 'undefined') return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalReason = customNote.trim()
      ? `${reasonPreset}: ${customNote.trim()}`
      : reasonPreset;

    if (!finalReason.trim()) {
      setError('Please provide or select a cancellation reason.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const updated = await updateAppointmentStatus(
        appointment.id,
        'Cancelled',
        user?.name || user?.username || 'receptionist',
        finalReason
      );

      if (onSuccess) {
        onSuccess(updated, `Cancelled appointment ${appointment.ref} for ${appointment.patientName}.`);
      }
      onClose();
    } catch (err) {
      console.error('Failed to cancel appointment:', err);
      setError(err.message || 'Could not cancel appointment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-appointment-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-2xl shadow-soft-xl flex flex-col box-border overflow-hidden"
        style={{
          width: 'min(480px, calc(100vw - 24px))',
          maxHeight: 'calc(100dvh - 32px)',
          minHeight: 0
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="px-4 sm:px-6 py-4 bg-rose-900 text-white flex items-center justify-between shrink-0 border-b border-rose-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <XCircle className="w-5 h-5 text-rose-200" />
            </div>
            <div>
              <h3 id="cancel-appointment-title" className="font-serif font-bold text-base sm:text-lg text-white leading-tight">
                Cancel Appointment
              </h3>
              <p className="text-[11px] text-rose-200">
                Ref: {appointment.ref} • {appointment.patientName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-rose-200 hover:text-white hover:bg-rose-800 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] text-stone-700 dark:text-stone-300 space-y-1">
            <div className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">
              {appointment.patientName} ({appointment.phone})
            </div>
            <div className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
              Doctor: Dr. {appointment.doctorName} • {appointment.date} at {appointment.slot}
            </div>
            {appointment.tokenNumber && (
              <div className="text-[11px] font-semibold text-[#B8643C]">
                Assigned OPD Token: #{appointment.tokenNumber} (will be vacated upon cancellation)
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#1C1917] dark:text-[#EDEBE6] block">
              Reason for Cancellation *
            </label>
            <select
              value={reasonPreset}
              onChange={(e) => setReasonPreset(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C] cursor-pointer"
            >
              {PRESET_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#1C1917] dark:text-[#EDEBE6] flex items-center justify-between">
              <span>Additional Reception Notes</span>
              <span className="text-[10px] text-[#6B6A72] font-normal">Optional</span>
            </label>
            <textarea
              rows={2}
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="e.g. Caller mentioned patient had fever and will re-book next week..."
              className="w-full text-xs p-2.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
            />
          </div>

          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-[10px] text-amber-900 dark:text-amber-200">
            <strong>Important:</strong> Cancelling an appointment frees the slot in the doctor&apos;s queue. If an online payment was previously completed, its payment status will automatically be updated to <em>Refund Initiated</em>.
          </div>

          <div className="pt-2 border-t border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-stone-600 dark:text-stone-300 hover:bg-stone-100 transition-colors cursor-pointer text-xs font-semibold"
            >
              Keep Appointment
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[40px] px-5 py-2 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-soft inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
            >
              <XCircle className="w-4 h-4" />
              <span>{isSubmitting ? 'Cancelling...' : 'Confirm Cancellation'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
};

export default CancelAppointmentModal;
