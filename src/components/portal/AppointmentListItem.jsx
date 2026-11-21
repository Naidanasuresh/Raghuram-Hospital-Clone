// src/components/portal/AppointmentListItem.jsx

import React from 'react';
import { ChevronRight, Clock, MapPin, Shuffle } from 'lucide-react';
import { getDoctor } from '../../data/portal/doctors';
import { getSpeciality } from '../../data/portal/specialities';
import { parseDateKey, formatTime } from '../../services/portal/dates';
import { Link } from '../../context/RouterContext';
import { DoctorAvatar } from './DoctorAvatar';
import { AppointmentStatusBadge, PaymentBadge } from './StatusBadge';

export const AppointmentListItem = ({ appointment, to, showPatient }) => {
  const doctor = getDoctor(appointment.doctorId);
  const date = parseDateKey(appointment.date);
  return (
    <Link to={to} className="surface surface-hover flex items-center gap-4 p-4 group">
      <div className="hidden sm:flex flex-col items-center justify-center w-16 h-16 rounded-xl bg-[#FAF7F2] border border-[#E7E3DC] shrink-0">
        <span className="text-[10px] font-semibold uppercase text-[#B8643C]">{date.toLocaleDateString('en-IN', { month: 'short' })}</span>
        <span className="font-serif text-2xl font-bold text-[#1C1917] leading-none">{date.getDate()}</span>
        <span className="text-[10px] text-[#6B6A72]">{date.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
      </div>
      {doctor && <DoctorAvatar doctor={doctor} className="w-12 h-12 sm:hidden" rounded="rounded-full" />}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5 mb-1">
          <AppointmentStatusBadge appointment={appointment} />
          <PaymentBadge status={appointment.paymentStatus} />
          {appointment.referrals?.length > 0 && (
            <span className="chip bg-sky-100 text-sky-900 dark:bg-sky-500/15 dark:text-sky-200"><Shuffle className="w-3 h-3" />Referred</span>
          )}
        </div>
        <p className="font-semibold text-[#1C1917] truncate">{appointment.doctorName}</p>
        <p className="text-xs text-[#6B6A72] truncate">
          {getSpeciality(appointment.specialityId)?.name}
          {showPatient && ` · ${appointment.patientName}`} · ID {appointment.id}
        </p>
        <p className="text-xs text-[#2A2A2E] mt-1 flex flex-wrap gap-x-3">
          <span className="inline-flex items-center gap-1 sm:hidden">{date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
          <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3 text-[#B8643C]" />{formatTime(appointment.time)}</span>
          <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3 text-[#B8643C]" />{appointment.room}</span>
        </p>
      </div>
      <ChevronRight className="w-5 h-5 text-[#6B6A72] group-hover:text-[#B8643C] group-hover:translate-x-0.5 transition-all shrink-0" />
    </Link>
  );
};

export default AppointmentListItem;
