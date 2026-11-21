/**
 * @file PatientDetailsModal.jsx
 * Comprehensive Patient & Appointment Details Panel for Admin and Reception.
 * Provides instant contact actions (Call, WhatsApp), status transitions, clinical notes editing,
 * and detailed appointment metadata.
 */

import React, { useState } from 'react';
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
  ExternalLink
} from 'lucide-react';
import StatusBadge from '../reception/StatusBadge';
import { APPOINTMENT_STATUSES } from '../../types/dataTypes';

export const PatientDetailsModal = ({
  appointment,
  isOpen,
  onClose,
  onStatusChange,
  onDelete,
  userRole = 'receptionist',
  isUpdating = false,
  onOpenWhatsApp
}) => {
  if (!isOpen || !appointment) return null;

  const [noteText, setNoteText] = useState(appointment.notes || '');
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);

  const cleanPhone = (appointment.phone || '').replace(/\D/g, '');
  const formattedPhone = cleanPhone.length === 10 ? `+91 ${cleanPhone}` : appointment.phone;

  // WhatsApp prefilled greeting
  const whatsappMsg = encodeURIComponent(
    `Hello ${appointment.patientName},\n` +
    `Greetings from Sri Raghurama Multi Speciality Hospital, Prathipadu.\n\n` +
    `Regarding your appointment request (Ref: ${appointment.ref}):\n` +
    `• Doctor: ${appointment.doctorName}\n` +
    `• Date: ${appointment.date}\n` +
    `• Time Slot: ${appointment.slot}\n` +
    (appointment.tokenNumber ? `• OPD Token: #${appointment.tokenNumber}\n` : '') +
    `• Current Status: ${appointment.status}\n\n` +
    `Please feel free to reply to this message if you have any questions or require rescheduling.`
  );
  const whatsappUrl = `https://wa.me/91${cleanPhone}?text=${whatsappMsg}`;

  const handleStatusSelect = (e) => {
    const newStatus = e.target.value;
    if (newStatus !== appointment.status && onStatusChange) {
      onStatusChange(appointment.id, newStatus, noteText);
    }
  };

  const handleSaveNotes = async () => {
    setIsSavingNote(true);
    try {
      if (onStatusChange) {
        await onStatusChange(appointment.id, appointment.status, noteText);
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

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/70 backdrop-blur-xs flex items-center justify-center sm:justify-end p-0 sm:p-4 overflow-hidden animate-fade-in"
      onClick={onClose}
    >
      {/* Drawer / Modal Container */}
      <div
        className="relative w-full h-[100dvh] sm:h-auto sm:max-h-[92vh] sm:max-w-lg bg-white dark:bg-[#1E1C1A] sm:rounded-2xl shadow-2xl border-0 sm:border border-[#E7E3DC] dark:border-[#2E2A27] flex flex-col overflow-hidden animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#1C1917] text-white px-4 sm:px-6 py-4 flex items-center justify-between shrink-0 border-b border-[#2E2A27]">
          <div className="min-w-0 pr-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold text-[#D4805A]">
                {appointment.ref}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-stone-800 text-stone-300 px-2 py-0.5 rounded">
                via {appointment.source}
              </span>
              {appointment.isDemo && (
                <span className="text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.2 rounded uppercase">
                  Demo Data
                </span>
              )}
            </div>
            <h2 className="font-serif font-bold text-lg sm:text-xl text-white mt-1 truncate">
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
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 text-xs">
          
          {/* Quick Contact Action Bar */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`tel:+91${cleanPhone}`}
              className="min-h-[44px] flex items-center justify-center gap-2 bg-[#FAF7F2] dark:bg-[#24221F] hover:bg-[#E7E3DC] dark:hover:bg-[#2E2A27] text-[#1C1917] dark:text-[#EDEBE6] font-semibold rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] transition-all cursor-pointer"
            >
              <Phone className="w-4 h-4 text-[#B8643C]" />
              <span>Call ({cleanPhone.slice(-4)})</span>
            </a>

            {onOpenWhatsApp ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenWhatsApp(appointment);
                }}
                className="min-h-[44px] flex items-center justify-center gap-2 bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#1EBE5D] font-semibold rounded-xl border border-[#25D366]/30 transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>WhatsApp</span>
              </button>
            ) : (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] flex items-center justify-center gap-2 bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#1EBE5D] font-semibold rounded-xl border border-[#25D366]/30 transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>WhatsApp</span>
              </a>
            )}
          </div>

          {/* Section 1: Appointment Status & Token Management */}
          <div className="p-4 rounded-xl bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF]">
                OPD Status &amp; Token
              </span>
              <StatusBadge status={appointment.status} tokenNumber={appointment.tokenNumber} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-medium text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  Update Workflow Status:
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
                        ? 'Confirmed (Assign Token)'
                        : st === 'Confirmed' && appointment.tokenNumber != null
                        ? `Confirmed (Token #${appointment.tokenNumber})`
                        : st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  Sequential OPD Token:
                </label>
                <div className="min-h-[40px] px-3 py-2 rounded-lg bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between">
                  <span className="text-stone-500 font-medium">Daily Token:</span>
                  <span className="font-mono text-sm font-bold text-[#B8643C]">
                    {appointment.tokenNumber ? `#${appointment.tokenNumber}` : '— (Pending Confirm)'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Clinical Details */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] space-y-3 shadow-soft-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#B8643C] block">
              Consultation Information
            </span>

            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5">
                <Stethoscope className="w-4 h-4 text-[#B8643C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#1C1917] dark:text-[#EDEBE6] text-sm">
                    {appointment.doctorName}
                  </p>
                  <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                    Clinical Specialist • OPD Consultation
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-[#B8643C] shrink-0" />
                <span className="font-medium text-[#1C1917] dark:text-[#EDEBE6]">
                  {appointment.date}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#B8643C] shrink-0" />
                <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                  {appointment.slot}
                </span>
              </div>

              {appointment.reason && (
                <div className="pt-2 border-t border-[#E7E3DC]/70 dark:border-[#2E2A27]">
                  <p className="text-[11px] font-semibold text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                    Chief Complaint / Consultation Query:
                  </p>
                  <p className="p-2.5 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] text-stone-800 dark:text-stone-200 leading-relaxed">
                    {appointment.reason}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Section 3: Patient Profile & Metadata */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] space-y-3 shadow-soft-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] block">
              Patient Record &amp; System Metadata
            </span>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#6B6A72] dark:text-[#9BA3AF] block text-[10px] uppercase font-semibold">
                  Patient Full Name
                </span>
                <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">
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
                  Registration Source
                </span>
                <span className="capitalize font-medium text-[#1C1917] dark:text-[#EDEBE6]">
                  {appointment.source} Desk
                </span>
              </div>

              <div>
                <span className="text-[#6B6A72] dark:text-[#9BA3AF] block text-[10px] uppercase font-semibold">
                  Booked Timestamp
                </span>
                <span className="font-medium text-[#1C1917] dark:text-[#EDEBE6]">
                  {createdTimeStr}
                </span>
              </div>
            </div>
          </div>

          {/* Section 4: Receptionist / Internal Clinical Notes */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] space-y-2 shadow-soft-sm">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF]">
                Reception &amp; Operational Notes
              </span>
              {noteSavedFeedback && (
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Saved!
                </span>
              )}
            </div>

            <textarea
              rows={3}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add patient preferences, caller notes, or doctor instructions..."
              className="w-full p-2.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:border-[#B8643C]"
            />

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleSaveNotes}
                disabled={isSavingNote}
                className="btn-premium px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSavingNote ? 'Saving...' : 'Save Notes'}</span>
              </button>
            </div>
          </div>

        </div>

        {/* Footer Actions (Delete if Admin or needed) */}
        {onDelete && (
          <div className="p-4 bg-[#FAF7F2] dark:bg-[#24221F] border-t border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between">
            <span className="text-[11px] text-stone-500">
              Record ID: <code className="font-mono text-[10px]">{appointment.id}</code>
            </span>

            <button
              type="button"
              onClick={() => {
                onDelete(appointment);
                onClose();
              }}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-3 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Appointment</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default PatientDetailsModal;
