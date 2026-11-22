/**
 * @file PatientDetailsModal.jsx
 * Comprehensive Patient & Appointment Details Panel for Receptionists and Admins.
 * Displays:
 *  - Patient Information (Name, Phone, Age, Gender, Patient ID / UHID, Ref)
 *  - Appointment Information (Doctor, Specialization, Date, Slot, Source, Status, OPD Token)
 *  - Payment Information (Consultation fee, Method, Status, Txn Ref, Date, History)
 *  - Additional Information (Receptionist notes, Status history, Contact & Call logs, Follow-up history)
 *  - Actions (Call Patient, WhatsApp Patient, Update Status, Add Notes, Create Follow-up Reminder)
 * Renders via React Portal with background scroll lock and viewport overflow protection.
 */

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  User,
  Phone,
  MessageCircle,
  Calendar,
  Clock,
  Stethoscope,
  FileText,
  Tag,
  Shield,
  Save,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Hash,
  ExternalLink,
  Ticket,
  CreditCard,
  History,
  CalendarClock,
  PhoneCall
} from 'lucide-react';
import StatusBadge from '../reception/StatusBadge';
import { APPOINTMENT_STATUSES } from '../../types/dataTypes';
import { getAppointmentPayments } from '../../services';

export const PatientDetailsModal = ({
  appointment,
  isOpen,
  onClose,
  onStatusChange,
  onDelete,
  userRole = 'receptionist',
  isUpdating = false,
  onOpenWhatsApp,
  onCallPatient,
  onCreateFollowUp
}) => {
  const [noteText, setNoteText] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);
  const [paymentData, setPaymentData] = useState(null);
  const [loadingPayment, setLoadingPayment] = useState(false);

  useEffect(() => {
    if (!isOpen || !appointment) return;

    setNoteText('');
    setNoteSavedFeedback(false);

    // Load payment and transaction records
    const loadPayments = async () => {
      setLoadingPayment(true);
      try {
        const data = await getAppointmentPayments(appointment.id);
        setPaymentData(data);
      } catch (err) {
        // Payment record might not exist or fail gracefully
        setPaymentData(null);
      } finally {
        setLoadingPayment(false);
      }
    };
    loadPayments();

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

  const cleanPhone = (appointment.phone || '').replace(/\D/g, '');
  const formattedPhone = cleanPhone.length === 10 ? `+91 ${cleanPhone}` : appointment.phone;

  const handleStatusSelect = (e) => {
    const newStatus = e.target.value;
    if (newStatus !== appointment.status && onStatusChange) {
      onStatusChange(appointment.id, newStatus, noteText);
    }
  };

  const handleSaveNotes = async () => {
    if (!noteText.trim()) return;
    setIsSavingNote(true);
    try {
      if (onStatusChange) {
        const merged = appointment.notes
          ? `${appointment.notes} | ${noteText.trim()}`
          : noteText.trim();
        await onStatusChange(appointment.id, appointment.status, merged);
        setNoteText('');
        setNoteSavedFeedback(true);
        setTimeout(() => setNoteSavedFeedback(false), 3000);
      }
    } finally {
      setIsSavingNote(false);
    }
  };

  const createdTimeStr = appointment.createdAt
    ? new Date(appointment.createdAt).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })
    : '—';

  const formatPaymentBadge = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'paid':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 px-2 py-0.5 rounded">
            Paid
          </span>
        );
      case 'pay_at_desk':
      case 'pay at desk':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 px-2 py-0.5 rounded">
            Pay at Desk
          </span>
        );
      case 'refund_initiated':
      case 'refunded':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 px-2 py-0.5 rounded">
            Refund Initiated
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-medium uppercase tracking-wider bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300 px-2 py-0.5 rounded">
            {status || 'Pending'}
          </span>
        );
    }
  };

  const totalFee = (appointment.fees?.consultation || 400) + (appointment.fees?.opd || 100);

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="patient-details-title"
      className="fixed inset-0 z-[9999] bg-[#1C1917]/75 backdrop-blur-xs flex items-center justify-center sm:justify-end p-0 sm:p-4 overflow-hidden animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Drawer / Modal Container */}
      <div
        className="relative w-full h-[100dvh] sm:h-auto sm:max-h-[94vh] sm:max-w-xl bg-white dark:bg-[#1E1C1A] sm:rounded-2xl shadow-soft-2xl border-0 sm:border border-[#E7E3DC] dark:border-[#2E2A27] flex flex-col overflow-hidden animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="bg-[#1C1917] text-white px-4 sm:px-6 py-4 flex items-center justify-between shrink-0 border-b border-[#2E2A27]">
          <div className="min-w-0 pr-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold text-[#D4805A]">
                {appointment.ref}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-stone-800 text-stone-300 px-2 py-0.5 rounded">
                via {appointment.source || 'Walk-in'}
              </span>
              {appointment.tokenNumber && (
                <span className="text-[10px] font-mono font-bold bg-emerald-900/80 text-emerald-200 border border-emerald-700 px-2 py-0.5 rounded">
                  OPD Token #{appointment.tokenNumber}
                </span>
              )}
            </div>
            <h2 id="patient-details-title" className="font-serif font-bold text-lg sm:text-xl text-white mt-1 truncate">
              {appointment.patientName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 min-h-[36px] min-w-[36px] rounded-lg bg-stone-800 hover:bg-[#B8643C] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close details panel"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs">
          
          {/* Quick Contact & Follow-up Actions Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {/* Call Patient */}
            {onCallPatient ? (
              <button
                type="button"
                onClick={() => {
                  onCallPatient(appointment);
                }}
                className="min-h-[44px] flex items-center justify-center gap-2 bg-[#FAF7F2] dark:bg-[#24221F] hover:bg-[#E7E3DC] dark:hover:bg-[#2E2A27] text-[#1C1917] dark:text-[#EDEBE6] font-semibold rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] transition-all cursor-pointer"
              >
                <Phone className="w-4 h-4 text-[#B8643C]" />
                <span>Call ({cleanPhone.slice(-4)})</span>
              </button>
            ) : (
              <a
                href={`tel:+91${cleanPhone}`}
                className="min-h-[44px] flex items-center justify-center gap-2 bg-[#FAF7F2] dark:bg-[#24221F] hover:bg-[#E7E3DC] dark:hover:bg-[#2E2A27] text-[#1C1917] dark:text-[#EDEBE6] font-semibold rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] transition-all"
              >
                <Phone className="w-4 h-4 text-[#B8643C]" />
                <span>Call ({cleanPhone.slice(-4)})</span>
              </a>
            )}

            {/* WhatsApp Patient */}
            {onOpenWhatsApp && (
              <button
                type="button"
                onClick={() => {
                  onOpenWhatsApp(appointment);
                }}
                className="min-h-[44px] flex items-center justify-center gap-2 bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#1EBE5D] font-semibold rounded-xl border border-[#25D366]/30 transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>WhatsApp</span>
              </button>
            )}

            {/* Create Follow-up Reminder */}
            {onCreateFollowUp && (
              <button
                type="button"
                onClick={() => {
                  onCreateFollowUp(appointment);
                }}
                className="min-h-[44px] flex items-center justify-center gap-2 bg-[#B8643C]/10 hover:bg-[#B8643C]/20 text-[#B8643C] font-semibold rounded-xl border border-[#B8643C]/30 transition-all cursor-pointer"
                title="Record doctor follow-up recommendation"
              >
                <CalendarClock className="w-4 h-4 text-[#B8643C]" />
                <span>+ Follow-up</span>
              </button>
            )}
          </div>

          {/* Section 1: Patient Information */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] space-y-2.5 shadow-soft-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#B8643C] block">
              1. Patient Demographics &amp; Identifiers
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <span className="text-[#6B6A72] dark:text-[#9BA3AF] block text-[10px] uppercase font-semibold">
                  Patient Full Name
                </span>
                <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6] text-xs">
                  {appointment.patientName}
                </span>
              </div>

              <div>
                <span className="text-[#6B6A72] dark:text-[#9BA3AF] block text-[10px] uppercase font-semibold">
                  Mobile Number
                </span>
                <span className="font-mono font-medium text-[#1C1917] dark:text-[#EDEBE6]">
                  {formattedPhone}
                </span>
              </div>

              <div>
                <span className="text-[#6B6A72] dark:text-[#9BA3AF] block text-[10px] uppercase font-semibold">
                  Patient ID (UHID)
                </span>
                <span className="font-mono font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                  {appointment.uhid || '— (Walk-in Desk)'}
                </span>
              </div>

              <div>
                <span className="text-[#6B6A72] dark:text-[#9BA3AF] block text-[10px] uppercase font-semibold">
                  Age &amp; Gender
                </span>
                <span className="font-medium text-[#1C1917] dark:text-[#EDEBE6]">
                  {appointment.age ? `${appointment.age} yrs` : 'Not specified'}
                  {appointment.gender ? ` • ${appointment.gender}` : ''}
                </span>
              </div>

              <div>
                <span className="text-[#6B6A72] dark:text-[#9BA3AF] block text-[10px] uppercase font-semibold">
                  Appointment Reference
                </span>
                <span className="font-mono font-bold text-[#B8643C]">
                  {appointment.ref}
                </span>
              </div>

              <div>
                <span className="text-[#6B6A72] dark:text-[#9BA3AF] block text-[10px] uppercase font-semibold">
                  Booking Source
                </span>
                <span className="capitalize font-medium text-[#1C1917] dark:text-[#EDEBE6]">
                  {appointment.source || 'Walk-in'}
                </span>
              </div>
            </div>
          </div>

          {/* Section 2: Consultation & OPD Token Information */}
          <div className="p-4 rounded-xl bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF]">
                2. Consultation Details &amp; OPD Token
              </span>
              <StatusBadge status={appointment.status} tokenNumber={appointment.tokenNumber} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-semibold text-[#6B6A72] dark:text-[#9BA3AF]">
                  Consultant Doctor
                </span>
                <div className="flex items-center gap-1.5 font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                  <Stethoscope className="w-4 h-4 text-[#B8643C] shrink-0" />
                  <span>Dr. {appointment.doctorName}</span>
                </div>
                {appointment.room && (
                  <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                    Room: {appointment.room}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-semibold text-[#6B6A72] dark:text-[#9BA3AF]">
                  Date &amp; Time Slot
                </span>
                <div className="flex items-center gap-1.5 font-semibold text-[#1C1917] dark:text-[#EDEBE6]">
                  <Calendar className="w-4 h-4 text-[#B8643C] shrink-0" />
                  <span>{appointment.date}</span>
                  <span className="text-stone-300">•</span>
                  <Clock className="w-3.5 h-3.5 text-[#B8643C] shrink-0" />
                  <span>{appointment.slot}</span>
                </div>
              </div>
            </div>

            {/* Token Status Callout */}
            <div className="p-2.5 rounded-lg bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#6B6A72] dark:text-[#9BA3AF] block">
                  Sequential OPD Token
                </span>
                <span className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                  {appointment.tokenNumber
                    ? `Issued by reception upon appointment confirmation`
                    : 'Tokens are issued only after receptionist confirmation'}
                </span>
              </div>
              <span className="font-mono text-base font-bold text-[#B8643C]">
                {appointment.tokenNumber ? `#${appointment.tokenNumber}` : '— (Pending)'}
              </span>
            </div>

            {/* Status Selector */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Update Appointment Status:
              </label>
              <select
                value={appointment.status}
                onChange={handleStatusSelect}
                disabled={isUpdating}
                className="w-full min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:border-[#B8643C] cursor-pointer"
              >
                {APPOINTMENT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st === 'Confirmed' && appointment.tokenNumber == null
                      ? 'Confirmed (Assign Sequential Token)'
                      : st === 'Confirmed' && appointment.tokenNumber != null
                      ? `Confirmed (Token #${appointment.tokenNumber})`
                      : st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Section 3: Payment Information */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] space-y-3 shadow-soft-sm">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#B8643C] flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-[#B8643C]" />
                <span>3. Billing &amp; Payment Details</span>
              </span>
              {formatPaymentBadge(appointment.paymentStatus)}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <div>
                <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] uppercase block font-semibold">
                  Consultation Fee
                </span>
                <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6] text-xs">
                  ₹{appointment.fees?.consultation || 400}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] uppercase block font-semibold">
                  OPD Registration
                </span>
                <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6] text-xs">
                  ₹{appointment.fees?.opd || 100}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] uppercase block font-semibold">
                  Total Bill
                </span>
                <span className="font-bold text-[#B8643C] text-xs">
                  ₹{totalFee}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] uppercase block font-semibold">
                  Payment Method
                </span>
                <span className="font-medium text-[#1C1917] dark:text-[#EDEBE6] text-xs capitalize">
                  {appointment.payment?.method || (appointment.source === 'walkin' ? 'Desk / Cash' : 'Online / UPI')}
                </span>
              </div>
            </div>

            {/* Payment Transaction Records */}
            {paymentData?.transactions && paymentData.transactions.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-[#E7E3DC]/70 dark:border-[#2E2A27]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] block">
                  Transaction History ({paymentData.transactions.length})
                </span>
                <div className="space-y-1">
                  {paymentData.transactions.map((txn) => (
                    <div
                      key={txn.id}
                      className="p-2 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between text-[11px]"
                    >
                      <div>
                        <span className="font-mono font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
                          Txn: {txn.id}
                        </span>
                        <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
                          {txn.methodLabel} • {new Date(txn.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
                          ₹{txn.amount}
                        </span>
                        <span className={`text-[10px] font-bold uppercase ${
                          txn.status === 'success' ? 'text-emerald-600' : 'text-rose-600'
                        }`}>
                          {txn.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Section 4: Operational Notes & Clinical Complaints */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] space-y-3 shadow-soft-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#B8643C] block">
              4. Reception Notes &amp; Clinical Inquiries
            </span>

            {appointment.reason && (
              <div className="p-2.5 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27]">
                <span className="text-[10px] font-bold uppercase text-[#6B6A72] dark:text-[#9BA3AF] block">
                  Patient Complaint / Consultation Inquiry:
                </span>
                <p className="mt-0.5 text-stone-800 dark:text-stone-200">
                  {appointment.reason}
                </p>
              </div>
            )}

            {appointment.notes && (
              <div className="p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40">
                <span className="text-[10px] font-bold uppercase text-amber-900 dark:text-amber-200 block">
                  Existing Receptionist Notes:
                </span>
                <p className="mt-0.5 text-stone-800 dark:text-stone-200">
                  {appointment.notes}
                </p>
              </div>
            )}

            {/* Add note input */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-[#1C1917] dark:text-[#EDEBE6]">
                  Add Receptionist Note:
                </label>
                {noteSavedFeedback && (
                  <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Saved!
                  </span>
                )}
              </div>
              <textarea
                rows={2}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Type additional notes (e.g. caller requested morning slot, brought CT scan)..."
                className="w-full p-2.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:border-[#B8643C]"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  disabled={isSavingNote || !noteText.trim()}
                  className="btn-premium px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSavingNote ? 'Saving...' : 'Add Note'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Section 5: Status History & Call Logs */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] space-y-3 shadow-soft-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#B8643C] flex items-center gap-1.5">
              <History className="w-4 h-4 text-[#B8643C]" />
              <span>5. Audit History &amp; Contact Logs</span>
            </span>

            {/* Status History */}
            {appointment.receptionHistory && appointment.receptionHistory.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] block">
                  Workflow Status Transitions
                </span>
                <div className="space-y-1 border-l-2 border-[#B8643C] pl-2.5 ml-1">
                  {appointment.receptionHistory.map((h, i) => (
                    <div key={i} className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                      <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                        {h.status}
                      </span>{' '}
                      by <em>{h.by}</em> •{' '}
                      <span>{new Date(h.at).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</span>
                      {h.note && <span className="block text-stone-500 italic">&quot;{h.note}&quot;</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Call / Contact Logs */}
            {appointment.contactLog && appointment.contactLog.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-[#E7E3DC]/70 dark:border-[#2E2A27]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] block">
                  Telephone &amp; WhatsApp Interactions
                </span>
                <div className="space-y-1">
                  {appointment.contactLog.map((c, i) => (
                    <div
                      key={i}
                      className="p-2 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] text-[11px] flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        {c.channel === 'call' ? (
                          <Phone className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        ) : (
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        )}
                        <div>
                          <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                            {c.outcome}
                          </span>
                          {c.note && (
                            <span className="text-stone-500 block text-[10px]">{c.note}</span>
                          )}
                        </div>
                      </div>
                      <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
                        {new Date(c.at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Footer Actions */}
        <footer className="p-4 bg-[#FAF7F2] dark:bg-[#24221F] border-t border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between shrink-0">
          <span className="text-[11px] text-stone-500">
            Booked: <code className="font-mono text-[10px]">{createdTimeStr}</code>
          </span>

          <div className="flex items-center gap-2">
            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(appointment);
                  onClose();
                }}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-3 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="min-h-[36px] px-4 py-1.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-stone-700 dark:text-stone-300 hover:bg-stone-100 text-xs font-semibold cursor-pointer"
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

export default PatientDetailsModal;
