/**
 * @file UpcomingAppointmentsSection.jsx
 * Displays appointments scheduled for tomorrow and future dates in the Receptionist Dashboard.
 * Keeps upcoming appointments visible without mixing them into today's active queue.
 */

import React from 'react';
import {
  Calendar,
  Clock,
  User,
  Stethoscope,
  Phone,
  MessageCircle,
  Eye,
  CalendarDays,
  ArrowRight,
  Sparkles,
  Ticket
} from 'lucide-react';
import StatusBadge from './StatusBadge';

export const UpcomingAppointmentsSection = ({
  upcomingAppointments = [],
  todayStr,
  tomorrowStr,
  onSelectDate,
  onViewDetails,
  onOpenWhatsApp
}) => {
  // Format readable date
  const formatDateLabel = (dateStr) => {
    if (dateStr === tomorrowStr) return 'Tomorrow';
    try {
      return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 sm:p-5 shadow-soft space-y-4">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-[#E7E3DC] dark:border-[#2E2A27]">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300">
            <CalendarDays className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif text-base sm:text-lg font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                Upcoming Consultations (Future Dates)
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                {upcomingAppointments.length} Scheduled
              </span>
            </div>
            <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
              Advance online requests and future walk-in bookings. These are kept separate from today&apos;s queue.
            </p>
          </div>
        </div>

        {upcomingAppointments.length > 0 && onSelectDate && (
          <button
            type="button"
            onClick={() => onSelectDate(tomorrowStr)}
            className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            <span>View Tomorrow&apos;s Full Queue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Upcoming List */}
      {upcomingAppointments.length === 0 ? (
        <div className="p-6 text-center bg-[#FAF7F2] dark:bg-[#24221F] rounded-xl border border-dashed border-[#E7E3DC] dark:border-[#2E2A27] space-y-1.5">
          <Calendar className="w-6 h-6 text-[#6B6A72] mx-auto" />
          <p className="font-serif text-sm font-bold text-[#1C1917] dark:text-[#EDEBE6]">
            No Future Appointments Currently Booked
          </p>
          <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] max-w-sm mx-auto">
            Online appointments or walk-in registrations scheduled for tomorrow or upcoming days will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {upcomingAppointments.map((apt) => {
            const isTomorrow = apt.date === tomorrowStr;
            const cleanDigits = (apt.phone || '').replace(/\D/g, '');
            const displayPhone = cleanDigits.length === 10 ? `+91 ${cleanDigits}` : apt.phone;

            const whatsappMessage = encodeURIComponent(
              `Hello ${apt.patientName},\n` +
              `Greetings from Sri Raghurama Multi Speciality Hospital, Prathipadu.\n\n` +
              `Regarding your upcoming appointment (Ref: ${apt.ref}):\n` +
              `• Doctor: ${apt.doctorName}\n` +
              `• Scheduled Date: ${apt.date}\n` +
              `• Time Slot: ${apt.slot}\n` +
              (apt.tokenNumber ? `• Assigned Token: #${apt.tokenNumber}\n` : '') +
              `• Status: ${apt.status}\n\n` +
              `Our reception team is ready to assist you. Please let us know if you have any questions.`
            );
            const whatsappUrl = `https://wa.me/91${cleanDigits}?text=${whatsappMessage}`;

            return (
              <div
                key={apt.id}
                className="p-3.5 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2]/50 dark:bg-[#24221F]/50 hover:bg-white dark:hover:bg-[#1E1C1A] hover:border-[#B8643C]/50 transition-all flex flex-col justify-between space-y-2.5 shadow-soft-sm group"
              >
                {/* Header: Date Badge & Source */}
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md flex items-center gap-1 ${
                        isTomorrow
                          ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300 border border-sky-200 dark:border-sky-800'
                          : 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                      }`}
                    >
                      <Calendar className="w-3 h-3" />
                      <span>{formatDateLabel(apt.date)} ({apt.date})</span>
                    </span>
                    <span className="text-[9px] font-semibold uppercase bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 px-1.5 py-0.5 rounded">
                      {apt.source || 'online'}
                    </span>
                  </div>

                  <span className="font-mono text-[10px] font-bold text-[#B8643C]">
                    {apt.ref}
                  </span>
                </div>

                {/* Patient & Doctor details */}
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4
                      onClick={() => onViewDetails && onViewDetails(apt)}
                      className="font-serif text-sm font-bold text-[#1C1917] dark:text-[#EDEBE6] leading-tight truncate group-hover:text-[#B8643C] transition-colors cursor-pointer"
                      title={apt.patientName}
                    >
                      {apt.patientName}
                    </h4>
                    <StatusBadge status={apt.status} tokenNumber={apt.tokenNumber} />
                  </div>

                  <div className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] flex items-center gap-1">
                    <Phone className="w-3 h-3 text-[#B8643C]" />
                    <span>{displayPhone}</span>
                  </div>

                  <div className="text-[11px] font-medium text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-1 truncate pt-0.5">
                    <Stethoscope className="w-3 h-3 text-[#B8643C] shrink-0" />
                    <span className="truncate">{apt.doctorName}</span>
                  </div>

                  <div className="text-[11px] font-bold text-[#B8643C] flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{apt.slot}</span>
                  </div>
                </div>

                {/* Bottom Actions Bar */}
                <div className="pt-2 border-t border-[#E7E3DC]/70 dark:border-[#2E2A27] flex items-center justify-between gap-1.5">
                  {onSelectDate && (
                    <button
                      type="button"
                      onClick={() => onSelectDate(apt.date)}
                      className="text-[10px] font-bold text-sky-700 dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
                      title={`Switch date filter to ${apt.date}`}
                    >
                      <span>Jump to Date Queue</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}

                  <div className="flex items-center gap-1 ml-auto">
                    {onViewDetails && (
                      <button
                        type="button"
                        onClick={() => onViewDetails(apt)}
                        className="p-1.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-[#6B6A72] hover:text-[#B8643C] transition-colors cursor-pointer"
                        title="View Full File"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <a
                      href={`tel:${cleanDigits}`}
                      className="p-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white transition-colors"
                      title={`Call ${displayPhone}`}
                    >
                      <Phone className="w-3.5 h-3.5 text-amber-400" />
                    </a>

                    {onOpenWhatsApp ? (
                      <button
                        type="button"
                        onClick={() => onOpenWhatsApp(apt)}
                        className="p-1.5 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white transition-colors cursor-pointer"
                        title="Open WhatsApp message preview"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white transition-colors"
                        title="Send WhatsApp Message"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UpcomingAppointmentsSection;
