/**
 * @file DoctorQueueSummary.jsx
 * Daily doctor availability strip with patient counts and sequential token queue status.
 */

import React from 'react';
import { Stethoscope, User, Ticket, Clock, CheckCircle2 } from 'lucide-react';

export const DoctorQueueSummary = ({
  doctors,
  appointments,
  selectedDoctorId,
  onSelectDoctor,
  dateLabel = 'Today'
}) => {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-1.5">
          <Stethoscope className="w-4 h-4 text-[#B8643C]" />
          <span>Doctor Consultation Queues ({dateLabel})</span>
        </span>
        <span className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
          Tap doctor to filter queue
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {doctors.filter((d) => d.isActive !== false).map((doc) => {
          const docApts = appointments.filter((a) => a.doctorId === doc.id);
          const totalCount = docApts.length;
          const confirmedCount = docApts.filter((a) => a.status === 'Confirmed' || a.status === 'Visited').length;
          const visitedCount = docApts.filter((a) => a.status === 'Visited').length;
          const isSelected = selectedDoctorId === doc.id;

          // Assigned tokens list
          const tokens = docApts
            .map((a) => a.tokenNumber)
            .filter((t) => t != null)
            .sort((a, b) => a - b);

          const latestToken = tokens.length > 0 ? Math.max(...tokens) : null;

          return (
            <button
              key={doc.id}
              type="button"
              onClick={() => onSelectDoctor(isSelected ? '' : doc.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                isSelected
                  ? 'bg-amber-50/90 dark:bg-amber-950/40 border-[#B8643C] ring-2 ring-[#B8643C]/20 shadow-soft-sm'
                  : 'bg-white dark:bg-[#1E1C1A] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]/60 shadow-soft'
              }`}
            >
              {/* Doctor Avatar Thumbnail */}
              <div className="w-12 h-14 rounded-lg overflow-hidden shrink-0 border border-[#E7E3DC] dark:border-[#2E2A27] bg-slate-100 dark:bg-stone-800">
                <img
                  src={doc.imagePath}
                  alt={doc.name}
                  className="w-full h-full object-cover object-top"
                  onError={(e) => {
                    e.currentTarget.src = '/images/hospital/logo.png';
                  }}
                />
              </div>

              {/* Doctor Queue Details */}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="font-serif font-bold text-xs sm:text-sm text-[#1C1917] dark:text-[#EDEBE6] leading-tight truncate">
                    {doc.name}
                  </h4>
                  {isSelected && (
                    <span className="text-[9px] font-bold uppercase bg-[#B8643C] text-white px-1.5 py-0.5 rounded shrink-0">
                      Active Filter
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-[#B8643C] font-medium truncate">
                  {doc.role}
                </p>

                <p className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] truncate">
                  {doc.opdRoom}
                </p>

                {/* Queue & Token Metrics */}
                <div className="flex items-center gap-2 pt-1 text-[11px] font-semibold border-t border-[#E7E3DC]/60 dark:border-[#2E2A27]">
                  <span className="text-[#1C1917] dark:text-[#EDEBE6]">
                    Patients: <strong>{totalCount}</strong>
                  </span>
                  <span className="text-stone-300 dark:text-stone-700">|</span>
                  <span className="text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                    <Ticket className="w-3 h-3 text-[#B8643C]" />
                    <span>{latestToken ? `Tokens: 1–${latestToken}` : 'No tokens yet'}</span>
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DoctorQueueSummary;
