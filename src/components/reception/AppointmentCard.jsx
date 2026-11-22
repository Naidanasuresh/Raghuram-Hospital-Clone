/**
 * @file AppointmentCard.jsx
 * Mobile card view (< 768px) for reception OPD appointment requests.
 * Features 44px touch targets, call logger, bilingual WhatsApp triggers,
 * sequential token tracking, payment status display, and clear workflow actions.
 */

import React, { useState } from 'react';
import {
  Phone,
  PhoneCall,
  MessageCircle,
  Calendar,
  Clock,
  User,
  Stethoscope,
  MapPin,
  Check,
  CheckCircle2,
  FileText,
  AlertCircle,
  Eye,
  Ticket,
  XCircle,
  CreditCard
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { APPOINTMENT_STATUSES } from '../../types/dataTypes';

export const AppointmentCard = ({
  appointment,
  onStatusChange,
  isUpdating,
  onViewDetails,
  onOpenWhatsApp,
  onCallPatient,
  onCancelAppointment
}) => {
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteText, setNoteText] = useState('');

  const cleanDigits = (appointment.phone || '').replace(/\D/g, '');
  const cleanPhone = cleanDigits.length === 10 ? `+91 ${cleanDigits}` : appointment.phone;
  const isToday = appointment.date === new Date().toISOString().slice(0, 10);

  const handleStatusSelect = (e) => {
    const newStatus = e.target.value;
    if (newStatus !== appointment.status) {
      if (newStatus === 'Cancelled' && onCancelAppointment) {
        onCancelAppointment(appointment);
      } else {
        onStatusChange(appointment.id, newStatus);
      }
    }
  };

  const handleSaveNote = () => {
    if (noteText.trim()) {
      onStatusChange(appointment.id, appointment.status, noteText.trim());
      setNoteText('');
      setShowNoteInput(false);
    }
  };

  const formatPaymentBadge = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'paid':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 px-1.5 py-0.5 rounded">
            Paid
          </span>
        );
      case 'pay_at_desk':
      case 'pay at desk':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 px-1.5 py-0.5 rounded">
            Pay at Desk
          </span>
        );
      case 'refund_initiated':
      case 'refunded':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 px-1.5 py-0.5 rounded">
            Refunded
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-medium uppercase tracking-wider bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300 px-1.5 py-0.5 rounded">
            Payment Pending
          </span>
        );
    }
  };

  return (
    <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft space-y-3.5 transition-all w-full">
      {/* Top Header Row: Reference ID, Source, Payment Badge */}
      <div className="flex items-center justify-between gap-2 border-b border-[#E7E3DC]/60 dark:border-[#2E2A27] pb-2.5">
        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
          <span className="font-mono text-xs font-bold text-[#B8643C] tracking-wide">
            {appointment.ref}
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 px-1.5 py-0.5 rounded">
            {appointment.source || 'Walk-in'}
          </span>
          {appointment.uhid && (
            <span className="text-[10px] font-mono text-stone-400">
              {appointment.uhid}
            </span>
          )}
        </div>

        <div>
          {formatPaymentBadge(appointment.paymentStatus)}
        </div>
      </div>

      {/* Patient Profile & Status Badge */}
      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div
            className={`min-w-0 flex-1 ${onViewDetails ? 'cursor-pointer group' : ''}`}
            onClick={() => onViewDetails && onViewDetails(appointment)}
          >
            <h3 className="font-serif text-base sm:text-lg font-bold text-[#1C1917] dark:text-[#EDEBE6] leading-tight break-words group-hover:text-[#B8643C] transition-colors">
              {appointment.patientName}
            </h3>
            <p className="text-xs font-medium text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5 flex items-center gap-1.5">
              <span>{cleanPhone}</span>
              {onViewDetails && (
                <span className="text-[10px] text-[#B8643C] font-semibold underline ml-1">
                  View Full File
                </span>
              )}
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-1.5">
            <StatusBadge status={appointment.status} tokenNumber={appointment.tokenNumber} />
            {onViewDetails && (
              <button
                type="button"
                onClick={() => onViewDetails(appointment)}
                className="p-1.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#6B6A72] hover:text-[#B8643C] transition-colors cursor-pointer"
                title="View full patient details"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {appointment.reason && (
          <p className="text-xs text-[#525059] dark:text-[#B3B1B8] bg-[#FAF7F2] dark:bg-[#24221F] p-2 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] leading-relaxed break-words">
            <strong className="text-[#1C1917] dark:text-[#EDEBE6]">Query: </strong>
            {appointment.reason}
          </p>
        )}
      </div>

      {/* Doctor & Appointment Schedule Meta */}
      <div className="grid grid-cols-1 gap-1.5 text-xs text-[#6B6A72] dark:text-[#9BA3AF] bg-[#FAF7F2]/60 dark:bg-[#24221F]/60 p-2.5 rounded-lg border border-[#E7E3DC]/70 dark:border-[#2E2A27]">
        <div className="flex items-center justify-between text-[#1C1917] dark:text-[#EDEBE6] font-medium min-w-0">
          <div className="flex items-center gap-1.5 truncate">
            <Stethoscope className="w-3.5 h-3.5 text-[#B8643C] shrink-0" />
            <span className="truncate">Dr. {appointment.doctorName}</span>
          </div>
          {appointment.tokenNumber && (
            <span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded">
              Token #{appointment.tokenNumber}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#E7E3DC]/60 dark:border-[#2E2A27]">
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3 text-[#B8643C]" />
            <span>{appointment.date}</span>
          </span>
          <span className="flex items-center gap-1 font-semibold text-[#1C1917] dark:text-[#EDEBE6]">
            <Clock className="w-3 h-3 text-[#B8643C]" />
            <span>{appointment.slot}</span>
          </span>
        </div>
      </div>

      {/* Receptionist Notes (if existing) */}
      {appointment.notes && (
        <div className="text-[11px] text-stone-600 dark:text-stone-300 bg-amber-50/70 dark:bg-amber-950/30 p-2 rounded border border-amber-200 dark:border-amber-900/40 space-y-0.5">
          <span className="font-bold text-amber-900 dark:text-amber-200 uppercase text-[9px] block">
            Reception Notes:
          </span>
          <p className="leading-snug break-words">{appointment.notes}</p>
        </div>
      )}

      {/* Quick Status Workflow Buttons */}
      <div className="flex items-center gap-2 flex-wrap">
        {(appointment.status === 'New' || appointment.status === 'Called') && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onStatusChange(appointment.id, 'Confirmed')}
            className="flex-1 min-h-[40px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-soft-sm cursor-pointer disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            <span>Confirm &amp; Issue Token</span>
          </button>
        )}

        {appointment.status === 'Confirmed' && isToday && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onStatusChange(appointment.id, 'Visited')}
            className="flex-1 min-h-[40px] px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-soft-sm cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Mark as Visited</span>
          </button>
        )}

        {appointment.status !== 'Cancelled' && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onCancelAppointment ? onCancelAppointment(appointment) : onStatusChange(appointment.id, 'Cancelled')}
            className="min-h-[40px] px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <XCircle className="w-3.5 h-3.5 text-rose-500" />
            <span>Cancel</span>
          </button>
        )}
      </div>

      {/* Quick Status Dropdown Selector */}
      <div className="space-y-1">
        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF]">
          Change Status
        </label>
        <select
          value={appointment.status}
          onChange={handleStatusSelect}
          disabled={isUpdating}
          className="w-full text-xs font-semibold px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C] cursor-pointer"
        >
          {APPOINTMENT_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st === 'Confirmed' && appointment.tokenNumber == null
                ? 'Confirmed (Assign Token)'
                : st === 'Confirmed' && appointment.tokenNumber != null
                ? `Confirmed (Token #${appointment.tokenNumber})`
                : st}
            </option>
          ))}
        </select>
      </div>

      {/* Inline Add Note Toggle */}
      {showNoteInput ? (
        <div className="space-y-2 pt-1">
          <input
            type="text"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Add receptionist note (e.g. called back at 10am)..."
            className="w-full text-xs px-3 py-2 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSaveNote}
              className="flex-1 min-h-[36px] bg-[#1C1917] hover:bg-[#2E2A27] text-white text-xs font-semibold rounded-lg"
            >
              Save Note
            </button>
            <button
              type="button"
              onClick={() => setShowNoteInput(false)}
              className="px-3 min-h-[36px] text-xs font-medium text-[#6B6A72] hover:text-[#1C1917]"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowNoteInput(true)}
          className="text-[11px] text-[#B8643C] font-semibold hover:underline inline-flex items-center gap-1 pt-0.5 cursor-pointer"
        >
          <FileText className="w-3 h-3" />
          <span>+ Add Receptionist Note</span>
        </button>
      )}

      {/* 1-Tap Action Buttons (min-h-[44px] for mobile accessibility) */}
      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E7E3DC] dark:border-[#2E2A27]">
        {onCallPatient ? (
          <button
            type="button"
            onClick={() => onCallPatient(appointment)}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold transition-all shadow-soft-sm active:scale-95 cursor-pointer"
            title={`Call patient at ${cleanPhone}`}
          >
            <Phone className="w-3.5 h-3.5 text-amber-400" />
            <span>Call Patient</span>
          </button>
        ) : (
          <a
            href={`tel:${cleanDigits}`}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold transition-all shadow-soft-sm active:scale-95"
            title={`Call patient at ${cleanPhone}`}
          >
            <Phone className="w-3.5 h-3.5 text-amber-400" />
            <span>Call Patient</span>
          </a>
        )}

        {onOpenWhatsApp && (
          <button
            type="button"
            onClick={() => onOpenWhatsApp(appointment)}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-semibold transition-all shadow-soft-sm active:scale-95 cursor-pointer"
            title="Open WhatsApp message preview"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default AppointmentCard;
