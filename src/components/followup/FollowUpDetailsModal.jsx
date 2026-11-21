/**
 * @file FollowUpDetailsModal.jsx
 * Detailed view of a doctor-recommended follow-up record.
 * Displays patient details, clinical advice, complete WhatsApp reminder attempt history,
 * linked OPD consultation appointment, and action triggers.
 */

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Calendar,
  Clock,
  User,
  Stethoscope,
  Phone,
  MessageCircle,
  FileText,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  Send,
  Ticket,
  ExternalLink,
  History,
  CalendarCheck,
  Edit2,
  XCircle
} from 'lucide-react';

export const FollowUpDetailsModal = ({
  isOpen,
  onClose,
  followUp,
  onOpenWhatsApp,
  onOpenFallback,
  onOpenBookAppointment,
  onOpenEdit,
  onOpenCancel,
  onMarkCompleted
}) => {
  // Background scroll lock & Escape key handler
  useEffect(() => {
    if (!isOpen) return;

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
  }, [isOpen, onClose]);

  if (!isOpen || !followUp) return null;
  if (typeof document === 'undefined') return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Due Today':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
            Due Today
          </span>
        );
      case 'Upcoming':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 border border-sky-300 dark:border-sky-800">
            Upcoming
          </span>
        );
      case 'Overdue':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
            Overdue
          </span>
        );
      case 'Appointment Confirmed':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
            Appointment Confirmed
          </span>
        );
      case 'Completed':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border border-purple-300 dark:border-purple-800">
            Completed
          </span>
        );
      case 'Cancelled':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300 border border-stone-300 dark:border-stone-700">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-stone-100 text-stone-700">
            {status}
          </span>
        );
    }
  };

  const cleanPhone = (followUp.phone || '').replace(/\D/g, '');
  const reminderHistory = followUp.reminderHistory || [];

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="followup-details-title"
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
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-2xl shadow-soft-xl flex flex-col box-border overflow-hidden"
        style={{
          width: 'min(680px, calc(100vw - 24px))',
          maxHeight: 'calc(100dvh - 32px)',
          minHeight: 0,
          height: 'auto',
          boxSizing: 'border-box'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. Header (shrink-0) */}
        <header className="px-5 py-4 border-b border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between bg-[#FAF7F2] dark:bg-[#24221F] shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#B8643C]/10 text-[#B8643C] shrink-0">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 id="followup-details-title" className="font-serif font-bold text-base sm:text-lg text-[#1C1917] dark:text-[#EDEBE6]">
                  {followUp.patientName}
                </h3>
                {getStatusBadge(followUp.status)}
              </div>
              <p className="text-[11px] font-mono text-[#6B6A72] dark:text-[#9BA3AF]">
                Follow-up Ref: {followUp.ref} • Linked Consultation: {followUp.originalAppointmentRef || 'Original'}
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

        {/* 2. Scrollable Body (flex-1 min-h-0 overflow-y-auto) */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs">
          
          {/* Key Clinical & Consultation Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8643C] block">
                Original Consultation
              </span>
              <p className="font-bold text-[#1C1917] dark:text-[#EDEBE6] text-sm">
                {followUp.doctorName}
              </p>
              <p className="text-[#6B6A72] dark:text-[#9BA3AF]">
                Date: <strong>{formatDate(followUp.consultationDate)}</strong>
              </p>
              <p className="text-[#6B6A72] dark:text-[#9BA3AF]">
                Contact: <strong className="font-mono">+91 {cleanPhone}</strong>
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-sky-200 dark:border-sky-900/50 bg-sky-50/40 dark:bg-sky-950/20 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300 block">
                Recommended Follow-up
              </span>
              <p className="font-bold text-sky-950 dark:text-sky-100 text-sm">
                {formatDate(followUp.followUpDate)}
              </p>
              <p className="text-sky-800 dark:text-sky-300">
                Interval: <strong>{followUp.interval || `${followUp.intervalDays || 5} days`}</strong>
              </p>
              <p className="text-sky-800 dark:text-sky-300">
                Status: <strong>{followUp.status}</strong>
              </p>
            </div>
          </div>

          {/* Clinical Advice */}
          <div className="space-y-1.5">
            <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block text-xs">
              Doctor&apos;s Advice &amp; Clinical Follow-up Reason:
            </span>
            <div className="p-3.5 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-[#1C1917] dark:text-[#EDEBE6] leading-relaxed">
              {followUp.doctorAdvice || 'No advice recorded.'}
            </div>
          </div>

          {/* Internal Reception Notes */}
          {followUp.receptionistNotes && (
            <div className="space-y-1.5">
              <span className="font-bold text-[#6B6A72] dark:text-[#9BA3AF] block text-xs">
                Internal Reception Notes:
              </span>
              <div className="p-3 rounded-xl border border-dashed border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#6B6A72] dark:text-[#9BA3AF]">
                {followUp.receptionistNotes}
              </div>
            </div>
          )}

          {/* Linked OPD Appointment Card if Confirmed */}
          {followUp.linkedAppointmentId && (
            <div className="p-3.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-bold text-emerald-900 dark:text-emerald-200">
                    Confirmed OPD Appointment Linked
                  </span>
                </div>
                <p className="text-[11px] text-emerald-800 dark:text-emerald-300 font-mono">
                  Ref: {followUp.linkedAppointmentRef || followUp.linkedAppointmentId}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-bold text-[11px]">
                Token Active
              </span>
            </div>
          )}

          {/* Cancellation Notice if Cancelled */}
          {followUp.status === 'Cancelled' && (
            <div className="p-3.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900/40 space-y-1">
              <span className="font-bold text-stone-800 dark:text-stone-200">
                Cancellation Recorded:
              </span>
              <p className="text-stone-600 dark:text-stone-400">
                Reason: <em>&quot;{followUp.cancellationReason || 'No reason provided'}&quot;</em>
              </p>
              {followUp.cancelledBy && (
                <p className="text-[10px] text-stone-500">
                  Cancelled by {followUp.cancelledBy} on{' '}
                  {new Date(followUp.cancelledAt || followUp.updatedAt).toLocaleString('en-IN')}
                </p>
              )}
            </div>
          )}

          {/* WhatsApp Reminder History Log */}
          <div className="space-y-2 pt-2 border-t border-[#E7E3DC] dark:border-[#2E2A27]">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-1.5">
                <History className="w-4 h-4 text-[#B8643C]" />
                <span>WhatsApp Reminder History ({reminderHistory.length} attempts)</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenWhatsApp(followUp);
                }}
                className="text-[11px] font-bold text-[#25D366] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send WhatsApp Reminder</span>
              </button>
            </div>

            {reminderHistory.length === 0 ? (
              <p className="p-3 rounded-xl border border-dashed border-[#E7E3DC] dark:border-[#2E2A27] text-stone-500 text-center text-[11px]">
                No WhatsApp reminders have been dispatched yet for this follow-up.
              </p>
            ) : (
              <div className="rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] divide-y divide-[#E7E3DC] dark:divide-[#2E2A27] overflow-hidden">
                {reminderHistory.map((rem, i) => (
                  <div key={rem.id || i} className="p-3 flex items-center justify-between gap-3 bg-white dark:bg-[#1E1C1A]">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                          Attempt #{rem.attemptNumber || i + 1}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          rem.status === 'Manually Marked Sent'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}>
                          {rem.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                        Initiated by <strong>{rem.initiatedBy || 'Staff'}</strong> on{' '}
                        {new Date(rem.sentAt).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono text-stone-500">
                      +91 {rem.patientPhone || cleanPhone}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Audit trail metadata */}
          <div className="p-2.5 rounded-lg bg-stone-50 dark:bg-stone-900/30 text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] flex items-center justify-between flex-wrap gap-2">
            <span>Created by: <strong>{followUp.createdBy || 'receptionist'}</strong> ({new Date(followUp.createdAt).toLocaleDateString('en-IN')})</span>
            <span>Last updated by: <strong>{followUp.updatedBy || 'receptionist'}</strong> ({new Date(followUp.updatedAt).toLocaleDateString('en-IN')})</span>
          </div>

        </div>

        {/* 3. Fixed Footer (shrink-0) */}
        <footer className="px-4 sm:px-5 py-3 border-t border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between gap-2.5 bg-[#FAF7F2] dark:bg-[#24221F] flex-wrap shrink-0">
          <div className="flex items-center gap-2">
            <a
              href={`tel:${cleanPhone}`}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span>Call Patient</span>
            </a>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenWhatsApp(followUp);
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Send WhatsApp</span>
            </button>

            {onOpenFallback && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFallback(followUp);
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-bold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Fallback Contact / Offline Reminder"
              >
                <span>Fallback Contact</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {followUp.status !== 'Completed' && followUp.status !== 'Cancelled' && (
              <>
                {followUp.status !== 'Appointment Confirmed' && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenBookAppointment(followUp);
                    }}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#B8643C] hover:bg-[#A35532] text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-soft transition-colors cursor-pointer"
                  >
                    <CalendarCheck className="w-3.5 h-3.5" />
                    <span>Book Confirmed Slot</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onMarkCompleted(followUp);
                  }}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl border border-purple-300 dark:border-purple-800 bg-purple-50 hover:bg-purple-100 text-purple-900 font-bold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />
                  <span>Mark Completed</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenEdit(followUp);
                  }}
                  className="min-h-[40px] p-2 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-stone-600 hover:text-[#1C1917] transition-colors cursor-pointer"
                  title="Edit Follow-up"
                >
                  <Edit2 className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCancel(followUp);
                  }}
                  className="min-h-[40px] p-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors cursor-pointer"
                  title="Cancel Follow-up"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-1.5 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] hover:bg-stone-100 text-stone-600 font-semibold text-xs cursor-pointer"
            >
              Close
            </button>
          </div>
        </footer>

      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
};

export default FollowUpDetailsModal;
