/**
 * @file CallPatientModal.jsx
 * Dedicated modal for logging patient phone calls from the OPD Reception Desk.
 * Allows dialing via tel: link, copying the number, and recording call outcome
 * (Call attempted, Call connected, Patient unavailable, Call completed) with notes.
 */

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Phone,
  PhoneCall,
  X,
  Copy,
  Check,
  CheckCircle2,
  Clock,
  User,
  Stethoscope,
  Calendar,
  AlertCircle,
  FileText
} from 'lucide-react';
import { recordAppointmentContact, updateAppointmentStatus } from '../../services';
import { useAuth } from '../../context/AuthContext';

export const CallPatientModal = ({
  isOpen,
  onClose,
  appointment,
  onSuccess
}) => {
  const { user } = useAuth();

  const [outcome, setOutcome] = useState('Call completed');
  const [note, setNote] = useState('');
  const [updateStatusToCalled, setUpdateStatusToCalled] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const cleanPhone = (appointment?.phone || '').replace(/\D/g, '');
  const isValidPhone = cleanPhone.length === 10 || cleanPhone.length === 12;
  const formattedPhone = cleanPhone.length === 10 ? `+91 ${cleanPhone}` : appointment?.phone;
  const telUrl = `tel:+91${cleanPhone.slice(-10)}`;

  useEffect(() => {
    if (!isOpen) return;

    setOutcome('Call completed');
    setNote('');
    setUpdateStatusToCalled(appointment?.status === 'New');
    setCopied(false);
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

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(cleanPhone.slice(-10));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy phone:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const actor = user?.name || user?.username || 'receptionist';

      // 1. Record the contact in the appointment contact log
      const updatedApt = await recordAppointmentContact(
        appointment.id,
        {
          channel: 'call',
          outcome,
          note: note.trim()
        },
        actor
      );

      // 2. Optionally transition status from New to Called if requested and call was connected/completed
      let finalApt = updatedApt;
      if (
        updateStatusToCalled &&
        appointment.status === 'New' &&
        (outcome === 'Call connected' || outcome === 'Call completed')
      ) {
        finalApt = await updateAppointmentStatus(
          appointment.id,
          'Called',
          actor,
          `Call logged: ${outcome}${note.trim() ? ` - ${note.trim()}` : ''}`
        );
      }

      if (onSuccess) {
        onSuccess(finalApt, `Logged call for ${appointment.patientName} (${outcome}).`);
      }
      onClose();
    } catch (err) {
      console.error('Failed to record call:', err);
      setError(err.message || 'Could not record patient call.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const outcomeOptions = [
    { value: 'Call connected', label: 'Call Connected', desc: 'Spoke with the patient / attendee' },
    { value: 'Call completed', label: 'Call Completed', desc: 'Call finished & appointment confirmed/discussed' },
    { value: 'Patient unavailable', label: 'Patient Unavailable', desc: 'Ringing / busy / not reachable' },
    { value: 'Call attempted', label: 'Call Attempted', desc: 'Attempted call, will follow up later' }
  ];

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="call-patient-modal-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-2xl shadow-soft-xl flex flex-col box-border overflow-hidden"
        style={{
          width: 'min(540px, calc(100vw - 24px))',
          maxHeight: 'calc(100dvh - 32px)',
          minHeight: 0
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="px-4 sm:px-6 py-4 bg-[#1C1917] text-white flex items-center justify-between shrink-0 border-b border-[#2E2A27]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">
              <PhoneCall className="w-4 h-4" />
            </div>
            <div>
              <h3 id="call-patient-modal-title" className="font-serif font-bold text-base sm:text-lg text-white leading-tight">
                Call Patient
              </h3>
              <p className="text-[11px] text-stone-300">
                Front desk telephone call &amp; contact logging
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
            aria-label="Close call modal"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Patient Quick Card */}
          <div className="p-3.5 rounded-xl bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-sm text-[#1C1917] dark:text-[#EDEBE6] block">
                  {appointment.patientName}
                </span>
                <span className="text-[11px] font-mono text-[#B8643C] font-semibold">
                  Ref: {appointment.ref} {appointment.uhid ? `• UHID: ${appointment.uhid}` : ''}
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                {appointment.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E7E3DC]/70 dark:border-[#2E2A27] text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
              <div className="flex items-center gap-1.5 truncate">
                <Stethoscope className="w-3.5 h-3.5 text-[#B8643C] shrink-0" />
                <span className="truncate">Dr. {appointment.doctorName}</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <Calendar className="w-3.5 h-3.5 text-[#B8643C] shrink-0" />
                <span>{appointment.date} ({appointment.slot})</span>
              </div>
            </div>
          </div>

          {/* Primary Dial Action Box */}
          <div className="p-3.5 rounded-xl border border-amber-200 dark:border-amber-900/40 bg-amber-50/60 dark:bg-amber-950/20 space-y-2.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-amber-900 dark:text-amber-200 block">
              1. Direct Dial Action:
            </label>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                <span className="font-mono text-sm sm:text-base font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                  {formattedPhone || 'Phone number not available'}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1C1A] text-[#1C1917] dark:text-[#EDEBE6] hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors inline-flex items-center gap-1 font-semibold text-[11px] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-stone-600" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                {isValidPhone && (
                  <a
                    href={telUrl}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-bold inline-flex items-center gap-1.5 shadow-soft transition-colors cursor-pointer text-xs"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
                    <span>Dial Now</span>
                  </a>
                )}
              </div>
            </div>
            {!isValidPhone && (
              <p className="text-[10px] text-rose-600 dark:text-rose-400">
                Notice: Phone number appears invalid or missing. Check physical file or previous records.
              </p>
            )}
          </div>

          {/* Section 2: Call Outcome Selection */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#1C1917] dark:text-[#EDEBE6] block">
              2. Record Call Outcome *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {outcomeOptions.map((opt) => (
                <label
                  key={opt.value}
                  className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-start gap-2.5 ${
                    outcome === opt.value
                      ? 'bg-amber-50/80 dark:bg-amber-950/40 border-[#B8643C] ring-1 ring-[#B8643C]'
                      : 'bg-white dark:bg-[#24221F] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-stone-400'
                  }`}
                >
                  <input
                    type="radio"
                    name="call_outcome"
                    value={opt.value}
                    checked={outcome === opt.value}
                    onChange={(e) => setOutcome(e.target.value)}
                    className="mt-0.5 text-[#B8643C] focus:ring-[#B8643C]"
                  />
                  <div>
                    <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block text-xs">
                      {opt.label}
                    </span>
                    <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] block leading-tight">
                      {opt.desc}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Section 3: Receptionist Call Notes */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#1C1917] dark:text-[#EDEBE6] flex items-center justify-between">
              <span>3. Call Notes / Caller Feedback</span>
              <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] font-normal">Optional</span>
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Patient confirmed arrival by 10:15 AM; instructed to bring past reports..."
              className="w-full text-xs p-2.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
            />
          </div>

          {/* Optional: Update Status to Called */}
          {appointment.status === 'New' && (
            <label className="flex items-center gap-2 pt-1 text-[11px] text-[#1C1917] dark:text-[#EDEBE6] cursor-pointer">
              <input
                type="checkbox"
                checked={updateStatusToCalled}
                onChange={(e) => setUpdateStatusToCalled(e.target.checked)}
                className="rounded border-[#E7E3DC] text-[#B8643C] focus:ring-[#B8643C]"
              />
              <span>Also update appointment queue status from <strong>New</strong> to <strong>Called</strong></span>
            </label>
          )}

          <div className="p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800/50 text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
            Note: Opening the dialer does not automatically log the call as completed. Selecting an outcome and clicking &quot;Save Call Record&quot; permanently saves this call to the audit trail.
          </div>

          {/* Footer inside form */}
          <div className="pt-2 border-t border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-stone-600 dark:text-stone-300 hover:bg-stone-100 transition-colors cursor-pointer text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[40px] btn-premium px-5 py-2 text-xs font-bold rounded-xl shadow-soft inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving...' : 'Save Call Record'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
};

export default CallPatientModal;
