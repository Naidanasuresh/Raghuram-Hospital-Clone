/**
 * @file BookFollowUpAppointmentModal.jsx
 * Allows receptionist to convert a follow-up reminder into a real confirmed OPD Appointment.
 * Uses the existing appointment booking & sequential token assignment service,
 * and links the new appointment back to the follow-up record.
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
  Ticket,
  CheckCircle2,
  AlertCircle,
  CalendarCheck
} from 'lucide-react';
import {
  createAppointment,
  updateAppointmentStatus,
  linkFollowUpAppointment,
  getDoctorAvailability,
  getAvailableSlots
} from '../../services';
import { useAuth } from '../../context/AuthContext';

export const BookFollowUpAppointmentModal = ({
  isOpen,
  onClose,
  followUp,
  onSuccess
}) => {
  const { user } = useAuth();

  const [date, setDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [slotMessage, setSlotMessage] = useState('');
  const [confirmNow, setConfirmNow] = useState(true);

  // Background scroll lock & Escape key handler
  useEffect(() => {
    if (!isOpen) return;

    if (followUp) {
      setDate(followUp.followUpDate || '');
      setSelectedSlot('');
      setNotes(`Follow-up consultation booked from reminder (${followUp.ref})`);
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

  // Load available doctor slots when doctor or date changes
  useEffect(() => {
    if (!followUp?.doctorId || !date) return;

    let isMounted = true;
    const fetchSlots = async () => {
      setLoadingSlots(true);
      try {
        // Same availability rules as the public booking page and reception schedule.
        const [availability, openSlots] = await Promise.all([
          getDoctorAvailability(followUp.doctorId, date),
          getAvailableSlots(followUp.doctorId, date)
        ]);
        if (isMounted) {
          setAvailableSlots(openSlots);
          setSelectedSlot((cur) => (openSlots.includes(cur) ? cur : ''));
          setSlotMessage(
            !availability.isAvailable
              ? `Doctor unavailable on this date${availability.unavailableReason ? ` (${availability.unavailableReason})` : ''}.`
              : openSlots.length === 0
                ? 'No free slots on this date. Choose another date.'
                : ''
          );
        }
      } catch (err) {
        console.error('Failed to load slots:', err);
        if (isMounted) {
          setAvailableSlots([]);
          setSlotMessage(err.message || 'Could not load the doctor schedule.');
        }
      } finally {
        if (isMounted) setLoadingSlots(false);
      }
    };

    fetchSlots();
    return () => {
      isMounted = false;
    };
  }, [followUp?.doctorId, date]);

  if (!isOpen || !followUp) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!date) {
      setError('Appointment date is required.');
      return;
    }

    if (!selectedSlot) {
      setError('Please select an available consultation time slot.');
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Create appointment record
      const createdApt = await createAppointment({
        doctorId: followUp.doctorId,
        doctorName: followUp.doctorName,
        date,
        slot: selectedSlot,
        patientName: followUp.patientName,
        phone: followUp.phone,
        reason: `Follow-up: ${followUp.doctorAdvice || 'Doctor-recommended follow-up'}`,
        source: 'followup',
        uhid: followUp.patientId || undefined,
        followUpId: followUp.id,
        updatedBy: user?.username || 'receptionist',
        notes: notes.trim()
      });

      // 2. Optionally confirm now (explicit receptionist action) -> sequential OPD token
      const confirmedApt = confirmNow
        ? await updateAppointmentStatus(
            createdApt.id,
            'Confirmed',
            user?.username || 'receptionist',
            `Confirmed follow-up consultation for ${followUp.patientName}`
          )
        : createdApt;

      // 3. Link the new appointment to the follow-up record
      const updatedFollowUp = await linkFollowUpAppointment(
        followUp.id,
        confirmedApt.id,
        user?.username || 'receptionist'
      );

      if (onSuccess) {
        onSuccess(confirmedApt, updatedFollowUp);
      }
      onClose();
    } catch (err) {
      console.error('Failed to book follow-up appointment:', err);
      setError(err.message || 'Could not book follow-up appointment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !followUp) return null;
  if (typeof document === 'undefined') return null;

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-followup-title"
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
          width: 'min(600px, calc(100vw - 24px))',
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
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 id="book-followup-title" className="font-serif font-bold text-base text-[#1C1917] dark:text-[#EDEBE6]">
                Book Follow-up OPD Appointment
              </h3>
              <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                Assigns sequential OPD token and links to follow-up #{followUp.ref}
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
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

          {/* Patient & Doctor Prefilled Summary */}
          <div className="p-3.5 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#1C1917] dark:text-[#EDEBE6]">
                {followUp.patientName}
              </span>
              <span className="text-[11px] font-mono text-stone-600 dark:text-stone-300">
                +91 {followUp.phone}
              </span>
            </div>
            <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
              Doctor: <strong className="text-[#1C1917] dark:text-[#EDEBE6]">{followUp.doctorName}</strong>
            </p>
            <p className="text-[11px] text-[#B8643C]">
              Advice: {followUp.doctorAdvice}
            </p>
          </div>

          {/* Appointment Date */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
              Consultation Date *
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] font-bold focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
            />
          </div>

          {/* Available Slots */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#1C1917] dark:text-[#EDEBE6] flex items-center justify-between">
              <span>Select Time Slot *</span>
              {loadingSlots && <span className="text-[10px] text-[#B8643C]">Loading slots...</span>}
            </label>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-40 overflow-y-auto p-1">
              {availableSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`py-2 px-1 text-center font-bold text-[11px] rounded-lg border transition-all cursor-pointer ${
                    selectedSlot === slot
                      ? 'bg-[#B8643C] text-white border-transparent shadow-soft-sm'
                      : 'bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
            {slotMessage && !loadingSlots && (
              <p className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold pt-1">{slotMessage}</p>
            )}
            {selectedSlot && (
              <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold pt-1">
                ✓ Selected Slot: {selectedSlot} on {date}
              </p>
            )}
          </div>

          <label className="flex items-start gap-2 text-[11px] text-[#2A2A2E] dark:text-[#EDEBE6] cursor-pointer">
            <input type="checkbox" checked={confirmNow} onChange={(e) => setConfirmNow(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#B8643C]" />
            <span>Patient has agreed — confirm this appointment now and assign the next sequential OPD token.</span>
          </label>

          {/* Receptionist Notes */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#6B6A72] dark:text-[#9BA3AF] block">
              Booking Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Patient called after WhatsApp reminder..."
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
              disabled={isSubmitting || !date || !selectedSlot}
              className="min-h-[44px] btn-premium-accent px-5 py-2 text-xs font-bold inline-flex items-center gap-2 shadow-soft cursor-pointer disabled:opacity-50"
            >
              <Ticket className="w-4 h-4" />
              <span>{isSubmitting ? 'Issuing Token...' : 'Confirm & Issue OPD Token'}</span>
            </button>
          </footer>
        </form>

      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
};

export default BookFollowUpAppointmentModal;
