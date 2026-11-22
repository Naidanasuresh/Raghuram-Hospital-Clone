/**
 * @file AppointmentTable.jsx
 * Desktop & tablet table view (>= 768px) for reception OPD queue management.
 * Displays all 11 required fields: Patient Name, Phone Number, Reference, Doctor,
 * Date, Slot, Booking Source, Payment Status, Appointment Status, OPD Token, and Actions.
 * Formatted for 14-inch and 15-inch screens without horizontal scroll.
 */

import React, { useState } from 'react';
import {
  Phone,
  PhoneCall,
  MessageCircle,
  Stethoscope,
  Clock,
  Ticket,
  FileText,
  User,
  Eye,
  CheckCircle2,
  Check,
  XCircle,
  Ban,
  AlertCircle,
  CreditCard,
  MoreVertical
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { APPOINTMENT_STATUSES } from '../../types/dataTypes';

export const AppointmentTable = ({
  appointments,
  onStatusChange,
  isUpdatingId,
  onViewDetails,
  onOpenWhatsApp,
  onCallPatient,
  onCancelAppointment
}) => {
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [noteContent, setNoteContent] = useState('');
  const [menuOpenId, setMenuOpenId] = useState(null);

  const handleSaveNote = (id, currentStatus, existingNotes) => {
    if (noteContent.trim()) {
      const merged = existingNotes ? `${existingNotes} | ${noteContent.trim()}` : noteContent.trim();
      onStatusChange(id, currentStatus, merged);
      setNoteContent('');
      setActiveNoteId(null);
    }
  };

  const formatPaymentBadge = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'paid':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 px-1.5 py-0.5 rounded">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Paid
          </span>
        );
      case 'pay_at_desk':
      case 'pay at desk':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 px-1.5 py-0.5 rounded">
            Pay at Desk
          </span>
        );
      case 'refund_initiated':
      case 'refunded':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 px-1.5 py-0.5 rounded">
            Refunded
          </span>
        );
      case 'failed':
      case 'not_paid':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 px-1.5 py-0.5 rounded">
            Unpaid
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300 px-1.5 py-0.5 rounded">
            Pending
          </span>
        );
    }
  };

  return (
    <div className="w-full bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl shadow-soft overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[960px]">
          <thead className="bg-[#FAF7F2] dark:bg-[#24221F] border-b border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72] dark:text-[#9BA3AF] uppercase text-[10px] tracking-wider font-bold">
            <tr>
              <th className="py-3 px-3.5">Ref &amp; Source</th>
              <th className="py-3 px-3.5">Patient Details</th>
              <th className="py-3 px-3.5">Consultant Doctor</th>
              <th className="py-3 px-3.5">Date &amp; Slot</th>
              <th className="py-3 px-3.5">Payment</th>
              <th className="py-3 px-3.5">OPD Token</th>
              <th className="py-3 px-3.5">Status</th>
              <th className="py-3 px-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E3DC]/70 dark:divide-[#2E2A27]">
            {appointments.map((apt) => {
              const cleanDigits = (apt.phone || '').replace(/\D/g, '');
              const displayPhone = cleanDigits.length === 10 ? `+91 ${cleanDigits}` : apt.phone;
              const isUpdating = isUpdatingId === apt.id;
              const isToday = apt.date === new Date().toISOString().slice(0, 10);

              return (
                <tr
                  key={apt.id}
                  className="hover:bg-[#FAF7F2]/60 dark:hover:bg-[#24221F]/60 transition-colors"
                >
                  {/* 1. Ref & Source */}
                  <td className="py-3.5 px-3.5 whitespace-nowrap align-top">
                    <div className="font-mono font-bold text-[#B8643C] text-[11px]">
                      {apt.ref}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="text-[10px] uppercase font-bold tracking-wider bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 px-1.5 py-0.5 rounded">
                        {apt.source || 'Walk-in'}
                      </span>
                    </div>
                  </td>

                  {/* 2. Patient Details */}
                  <td className="py-3.5 px-3.5 align-top max-w-[210px]">
                    <button
                      type="button"
                      onClick={() => onViewDetails && onViewDetails(apt)}
                      className="font-bold text-[#1C1917] dark:text-[#EDEBE6] text-xs hover:text-[#B8643C] text-left transition-colors cursor-pointer group flex items-center gap-1"
                    >
                      <span className="group-hover:underline">{apt.patientName}</span>
                    </button>
                    <div className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5 font-medium flex items-center gap-1">
                      <span>{displayPhone}</span>
                      {apt.uhid && (
                        <span className="text-[10px] text-stone-400 font-mono">({apt.uhid})</span>
                      )}
                    </div>
                    {apt.reason && (
                      <p className="text-[11px] text-[#525059] dark:text-[#B3B1B8] italic mt-1 line-clamp-1">
                        &quot;{apt.reason}&quot;
                      </p>
                    )}
                    {apt.notes && (
                      <div className="text-[10px] text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-900/40 mt-1 line-clamp-1">
                        <span className="font-semibold">Note:</span> {apt.notes}
                      </div>
                    )}
                  </td>

                  {/* 3. Consultant Doctor */}
                  <td className="py-3.5 px-3.5 align-top max-w-[170px]">
                    <div className="font-semibold text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-1">
                      <Stethoscope className="w-3.5 h-3.5 text-[#B8643C] shrink-0" />
                      <span className="truncate">{apt.doctorName}</span>
                    </div>
                    {apt.room && (
                      <div className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5">
                        {apt.room}
                      </div>
                    )}
                  </td>

                  {/* 4. Date & Time Slot */}
                  <td className="py-3.5 px-3.5 whitespace-nowrap align-top">
                    <div className="font-medium text-[#1C1917] dark:text-[#EDEBE6]">
                      {apt.date}
                    </div>
                    <div className="text-[11px] text-[#B8643C] font-bold mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{apt.slot}</span>
                    </div>
                  </td>

                  {/* 5. Payment Status */}
                  <td className="py-3.5 px-3.5 whitespace-nowrap align-top">
                    {formatPaymentBadge(apt.paymentStatus)}
                    {apt.fees?.consultation && (
                      <div className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5">
                        ₹{apt.fees.consultation + (apt.fees.opd || 0)}
                      </div>
                    )}
                  </td>

                  {/* 6. OPD Token */}
                  <td className="py-3.5 px-3.5 whitespace-nowrap align-top">
                    {apt.tokenNumber != null ? (
                      <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 font-mono font-bold text-xs">
                        <Ticket className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Token #{apt.tokenNumber}</span>
                      </div>
                    ) : (
                      <span className="text-[11px] text-stone-400 italic">
                        Pending Confirm
                      </span>
                    )}
                  </td>

                  {/* 7. Appointment Status */}
                  <td className="py-3.5 px-3.5 whitespace-nowrap align-top">
                    <div className="space-y-1">
                      <StatusBadge status={apt.status} tokenNumber={apt.tokenNumber} />

                      {/* Inline Note trigger */}
                      <div>
                        {activeNoteId === apt.id ? (
                          <div className="space-y-1 mt-1">
                            <input
                              type="text"
                              value={noteContent}
                              onChange={(e) => setNoteContent(e.target.value)}
                              placeholder="Add note..."
                              className="w-36 text-[10px] px-2 py-1 rounded border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F]"
                            />
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() => handleSaveNote(apt.id, apt.status, apt.notes)}
                                className="px-2 py-0.5 bg-[#1C1917] text-white rounded text-[9px] font-semibold"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveNoteId(null)}
                                className="px-1.5 py-0.5 text-[#6B6A72] text-[9px]"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveNoteId(apt.id);
                              setNoteContent('');
                            }}
                            className="text-[10px] text-[#B8643C] hover:underline inline-flex items-center gap-0.5 font-medium cursor-pointer"
                          >
                            <FileText className="w-2.5 h-2.5" />
                            <span>+ Note</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* 8. Actions (All required patient actions) */}
                  <td className="py-3.5 px-3.5 whitespace-nowrap text-right align-top">
                    <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
                      
                      {/* View Details */}
                      {onViewDetails && (
                        <button
                          type="button"
                          onClick={() => onViewDetails(apt)}
                          className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] text-[#1C1917] dark:text-[#EDEBE6] hover:bg-[#E7E3DC] transition-colors inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                          title="View patient & appointment details"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#B8643C]" />
                          <span className="hidden lg:inline">View</span>
                        </button>
                      )}

                      {/* Call Patient (opens CallPatientModal) */}
                      {onCallPatient ? (
                        <button
                          type="button"
                          onClick={() => onCallPatient(apt)}
                          className="min-h-[32px] px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 text-white transition-colors inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                          title={`Call ${displayPhone} & record outcome`}
                        >
                          <Phone className="w-3.5 h-3.5 text-amber-400" />
                          <span className="hidden lg:inline">Call</span>
                        </button>
                      ) : (
                        <a
                          href={`tel:${cleanDigits}`}
                          className="min-h-[32px] p-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white transition-colors inline-flex items-center"
                          title={`Call ${displayPhone}`}
                        >
                          <Phone className="w-3.5 h-3.5 text-amber-400" />
                        </a>
                      )}

                      {/* WhatsApp Patient */}
                      {onOpenWhatsApp && (
                        <button
                          type="button"
                          onClick={() => onOpenWhatsApp(apt)}
                          className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white transition-colors inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                          title="Open WhatsApp message preview"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span className="hidden lg:inline">WhatsApp</span>
                        </button>
                      )}

                      {/* Quick Status Workflow Action: Confirm or Visited */}
                      {(apt.status === 'New' || apt.status === 'Called') && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => onStatusChange(apt.id, 'Confirmed')}
                          className="min-h-[32px] px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1 shadow-soft-sm cursor-pointer disabled:opacity-50"
                          title="Confirm appointment and assign sequential OPD token"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Confirm</span>
                        </button>
                      )}

                      {apt.status === 'Confirmed' && isToday && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => onStatusChange(apt.id, 'Visited')}
                          className="min-h-[32px] px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold inline-flex items-center gap-1 shadow-soft-sm cursor-pointer disabled:opacity-50"
                          title="Mark patient as visited / attended doctor consultation"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Visited</span>
                        </button>
                      )}

                      {/* Quick Cancel button */}
                      {apt.status !== 'Cancelled' && apt.status !== 'Visited' && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => onCancelAppointment ? onCancelAppointment(apt) : onStatusChange(apt.id, 'Cancelled')}
                          className="min-h-[32px] p-2 rounded-lg bg-white dark:bg-[#24221F] border border-stone-200 dark:border-stone-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-stone-600 hover:text-rose-600 transition-colors inline-flex items-center cursor-pointer"
                          title="Cancel appointment with reason"
                        >
                          <XCircle className="w-3.5 h-3.5 text-rose-500" />
                        </button>
                      )}

                      {/* More Status Actions Dropdown */}
                      <select
                        value={apt.status}
                        disabled={isUpdating}
                        onChange={(e) => {
                          const next = e.target.value;
                          if (next === 'Cancelled') {
                            if (onCancelAppointment) onCancelAppointment(apt);
                            else onStatusChange(apt.id, 'Cancelled');
                          } else {
                            onStatusChange(apt.id, next);
                          }
                        }}
                        className="text-[10px] font-semibold py-1.5 px-1.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] cursor-pointer"
                        title="Change status"
                      >
                        {APPOINTMENT_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AppointmentTable;
