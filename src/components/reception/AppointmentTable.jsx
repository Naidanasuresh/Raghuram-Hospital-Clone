/**
 * @file AppointmentTable.jsx
 * Desktop & tablet table view (>= 768px) for reception OPD queue management.
 */

import React, { useState } from 'react';
import {
  Phone,
  MessageCircle,
  Stethoscope,
  Clock,
  Ticket,
  FileText,
  User,
  Eye
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { APPOINTMENT_STATUSES } from '../../types/dataTypes';

export const AppointmentTable = ({ appointments, onStatusChange, isUpdatingId, onViewDetails, onOpenWhatsApp }) => {
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [noteContent, setNoteContent] = useState('');

  const handleSaveNote = (id, currentStatus, existingNotes) => {
    if (noteContent.trim()) {
      const merged = existingNotes ? `${existingNotes} | ${noteContent.trim()}` : noteContent.trim();
      onStatusChange(id, currentStatus, merged);
      setNoteContent('');
      setActiveNoteId(null);
    }
  };

  return (
    <div className="w-full bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl shadow-soft overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF7F2] dark:bg-[#24221F] border-b border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72] dark:text-[#9BA3AF] uppercase text-[10px] tracking-wider font-bold">
            <tr>
              <th className="py-3 px-4">Ref &amp; Source</th>
              <th className="py-3 px-4">Patient Details</th>
              <th className="py-3 px-4">Consultant Doctor</th>
              <th className="py-3 px-4">Schedule</th>
              <th className="py-3 px-4">Current Status</th>
              <th className="py-3 px-4">Quick Update</th>
              <th className="py-3 px-4 text-right">Direct Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E3DC]/70 dark:divide-[#2E2A27]">
            {appointments.map((apt) => {
              const cleanDigits = apt.phone.replace(/\D/g, '');
              const displayPhone = cleanDigits.length === 10 ? `+91 ${cleanDigits}` : apt.phone;

              const whatsappText = encodeURIComponent(
                `Hello ${apt.patientName},\n` +
                `Greetings from Sri Raghurama Multi Speciality Hospital, Prathipadu.\n\n` +
                `Regarding your OPD appointment (Ref: ${apt.ref}):\n` +
                `• Doctor: ${apt.doctorName}\n` +
                `• Date: ${apt.date}\n` +
                `• Slot: ${apt.slot}\n` +
                (apt.tokenNumber ? `• Assigned Token: #${apt.tokenNumber}\n` : '') +
                `• Status: ${apt.status}\n\n` +
                `Our reception desk is at your service. Call +91 94401 23456 for urgent assistance.`
              );

              const whatsappUrl = `https://wa.me/91${cleanDigits}?text=${whatsappText}`;

              return (
                <tr
                  key={apt.id}
                  className="hover:bg-[#FAF7F2]/60 dark:hover:bg-[#24221F]/60 transition-colors"
                >
                  {/* Ref & Source */}
                  <td className="py-3.5 px-4 whitespace-nowrap align-top">
                    <div className="font-mono font-bold text-[#B8643C]">
                      {apt.ref}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[10px] uppercase font-bold tracking-wider bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 px-1.5 py-0.5 rounded">
                        {apt.source}
                      </span>
                      {apt.isDemo && (
                        <span className="text-[9px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 px-1 rounded uppercase">
                          Demo
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Patient Details */}
                  <td className="py-3.5 px-4 align-top max-w-[200px]">
                    <div className="font-bold text-[#1C1917] dark:text-[#EDEBE6] text-xs">
                      {apt.patientName}
                    </div>
                    <div className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5 font-medium">
                      {displayPhone}
                    </div>
                    {apt.reason && (
                      <p className="text-[11px] text-[#525059] dark:text-[#B3B1B8] italic mt-1 line-clamp-2">
                        &quot;{apt.reason}&quot;
                      </p>
                    )}
                    {apt.notes && (
                      <div className="text-[10px] text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-900/40 mt-1.5">
                        <span className="font-semibold">Note:</span> {apt.notes}
                      </div>
                    )}
                  </td>

                  {/* Consultant Doctor */}
                  <td className="py-3.5 px-4 align-top max-w-[180px]">
                    <div className="font-semibold text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-1">
                      <Stethoscope className="w-3.5 h-3.5 text-[#B8643C] shrink-0" />
                      <span className="truncate">{apt.doctorName}</span>
                    </div>
                  </td>

                  {/* Schedule */}
                  <td className="py-3.5 px-4 whitespace-nowrap align-top">
                    <div className="font-medium text-[#1C1917] dark:text-[#EDEBE6]">
                      {apt.date}
                    </div>
                    <div className="text-[11px] text-[#B8643C] font-bold mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{apt.slot}</span>
                    </div>
                  </td>

                  {/* Current Status Badge */}
                  <td className="py-3.5 px-4 whitespace-nowrap align-top">
                    <StatusBadge status={apt.status} tokenNumber={apt.tokenNumber} />
                  </td>

                  {/* Quick Update Dropdown */}
                  <td className="py-3.5 px-4 align-top">
                    <select
                      value={apt.status}
                      disabled={isUpdatingId === apt.id}
                      onChange={(e) => onStatusChange(apt.id, e.target.value)}
                      className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C] cursor-pointer"
                    >
                      {APPOINTMENT_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st === 'Confirmed' && apt.tokenNumber == null
                            ? 'Confirmed (Assign Token)'
                            : st === 'Confirmed' && apt.tokenNumber != null
                            ? `Confirmed (Token #${apt.tokenNumber})`
                            : st}
                        </option>
                      ))}
                    </select>

                    <div className="mt-1">
                      {activeNoteId === apt.id ? (
                        <div className="space-y-1">
                          <input
                            type="text"
                            value={noteContent}
                            onChange={(e) => setNoteContent(e.target.value)}
                            placeholder="Add receptionist note..."
                            className="w-full text-[11px] px-2 py-1 rounded border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F]"
                          />
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => handleSaveNote(apt.id, apt.status, apt.notes)}
                              className="px-2 py-0.5 bg-[#1C1917] text-white rounded text-[10px] font-semibold"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveNoteId(null)}
                              className="px-1.5 py-0.5 text-[#6B6A72] text-[10px]"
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
                          className="text-[10px] text-[#B8643C] hover:underline inline-flex items-center gap-0.5 font-medium"
                        >
                          <FileText className="w-2.5 h-2.5" />
                          <span>+ Note</span>
                        </button>
                      )}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 whitespace-nowrap text-right align-top">
                    <div className="inline-flex items-center gap-1.5">
                      {onViewDetails && (
                        <button
                          type="button"
                          onClick={() => onViewDetails(apt)}
                          className="p-2 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] text-[#1C1917] dark:text-[#EDEBE6] hover:bg-[#E7E3DC] transition-colors"
                          title="View full patient details"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#B8643C]" />
                        </button>
                      )}

                      <a
                        href={`tel:${cleanDigits}`}
                        className="p-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white transition-colors"
                        title={`Call ${displayPhone}`}
                      >
                        <Phone className="w-3.5 h-3.5 text-amber-400" />
                      </a>

                      {onOpenWhatsApp ? (
                        <button
                          type="button"
                          onClick={() => onOpenWhatsApp(apt)}
                          className="p-2 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white transition-colors cursor-pointer"
                          title="Open WhatsApp message preview"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white transition-colors"
                          title="Send prefilled WhatsApp message"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                      )}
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
