/**
 * @file EditFollowUpModal.jsx
 * Modal allowing authorized staff to update follow-up date, interval, clinical advice,
 * and internal receptionist notes.
 */

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Calendar, Edit2, AlertCircle } from 'lucide-react';
import { updateFollowUp } from '../../services';
import { useAuth } from '../../context/AuthContext';

export const EditFollowUpModal = ({ isOpen, onClose, followUp, onSuccess }) => {
  const { user } = useAuth();

  const [followUpDate, setFollowUpDate] = useState('');
  const [interval, setInterval] = useState('');
  const [doctorAdvice, setDoctorAdvice] = useState('');
  const [receptionistNotes, setReceptionistNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Background scroll lock & Escape key handler
  useEffect(() => {
    if (!isOpen) return;

    if (followUp) {
      setFollowUpDate(followUp.followUpDate || '');
      setInterval(followUp.interval || '');
      setDoctorAdvice(followUp.doctorAdvice || '');
      setReceptionistNotes(followUp.receptionistNotes || '');
      setError('');
      setIsSubmitting(false);
    }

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
  }, [isOpen, followUp, onClose]);

  if (!isOpen || !followUp) return null;
  if (typeof document === 'undefined') return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!followUpDate) {
      setError('Follow-up date is required.');
      return;
    }
    if (!doctorAdvice.trim()) {
      setError('Doctor advice is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await updateFollowUp(
        followUp.id,
        {
          followUpDate,
          interval,
          doctorAdvice: doctorAdvice.trim(),
          receptionistNotes: receptionistNotes.trim()
        },
        user?.name || user?.username || 'receptionist'
      );

      if (onSuccess) onSuccess(updated);
      onClose();
    } catch (err) {
      console.error('Failed to update follow-up:', err);
      setError(err.message || 'Could not update follow-up.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-followup-title"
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
          width: 'min(520px, calc(100vw - 24px))',
          maxHeight: 'calc(100dvh - 32px)',
          minHeight: 0,
          height: 'auto',
          boxSizing: 'border-box'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. Header (shrink-0) */}
        <header className="px-5 py-4 border-b border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between bg-[#FAF7F2] dark:bg-[#24221F] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#B8643C]/10 text-[#B8643C] shrink-0">
              <Edit2 className="w-5 h-5" />
            </div>
            <div>
              <h3 id="edit-followup-title" className="font-serif font-bold text-base text-[#1C1917] dark:text-[#EDEBE6]">
                Edit Follow-up Recommendation
              </h3>
              <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                {followUp.patientName} • Ref: {followUp.ref}
              </p>
            </div>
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
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
                Follow-up Consultation Date *
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] font-bold focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
                Interval Label
              </label>
              <input
                type="text"
                value={interval}
                onChange={(e) => setInterval(e.target.value)}
                placeholder="e.g., After 5 days, After 15 days"
                className="w-full px-3 py-2 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
                Doctor&apos;s Advice &amp; Clinical Follow-up Reason *
              </label>
              <textarea
                rows={3}
                value={doctorAdvice}
                onChange={(e) => setDoctorAdvice(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-[#6B6A72] dark:text-[#9BA3AF] block">
                Internal Receptionist Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={receptionistNotes}
                onChange={(e) => setReceptionistNotes(e.target.value)}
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
              className="min-h-[44px] px-4 py-2 text-xs font-semibold rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !followUpDate || !doctorAdvice.trim()}
              className="min-h-[44px] btn-premium-accent px-5 py-2 text-xs font-bold shadow-soft transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </footer>
        </form>

      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
};

export default EditFollowUpModal;
