// src/components/portal/DoctorCard.jsx

import React from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Briefcase, Languages, CalendarCheck, ArrowRight } from 'lucide-react';
import { getBookableDates } from '../../services/portal/appointments';
import { formatDate, todayKey, addDays } from '../../services/portal/dates';
import { getSpeciality } from '../../data/portal/specialities';
import { DoctorAvatar } from './DoctorAvatar';
import { Button, formatMoney } from './ui';

const nextAvailableLabel = (doctorId) => {
  const next = getBookableDates(doctorId).find((d) => d.free > 0);
  if (!next) return 'Fully booked for 2 weeks';
  if (next.date === todayKey()) return 'Available today';
  if (next.date === addDays(todayKey(), 1)) return 'Available tomorrow';
  return `Next: ${formatDate(next.date, { weekday: 'short', day: 'numeric', month: 'short' })}`;
};

export const DoctorCard = ({ doctor, onBook, index = 0 }) => (
  <motion.article
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-40px' }}
    transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3), ease: [0.16, 1, 0.3, 1] }}
    className="surface surface-hover flex flex-col overflow-hidden"
  >
    <div className="flex gap-4 p-5">
      <DoctorAvatar doctor={doctor} className="w-24 h-28 sm:w-28 sm:h-32" />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#B8643C]">
          {getSpeciality(doctor.specialityId)?.name}
        </p>
        <h3 className="font-serif text-xl font-bold text-[#1C1917] leading-tight mt-1">{doctor.name}</h3>
        <p className="text-xs text-[#6B6A72] mt-0.5">{doctor.designation}</p>
        <span className="chip mt-2.5 bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200">
          <CalendarCheck className="w-3 h-3" /> {nextAvailableLabel(doctor.id)}
        </span>
      </div>
    </div>
    <ul className="px-5 space-y-2 text-xs text-[#2A2A2E] flex-1">
      <li className="flex items-start gap-2"><GraduationCap className="w-3.5 h-3.5 text-[#B8643C] mt-px shrink-0" />{doctor.qualifications}</li>
      <li className="flex items-start gap-2"><Briefcase className="w-3.5 h-3.5 text-[#B8643C] mt-px shrink-0" />{doctor.experienceYears}+ years of experience</li>
      <li className="flex items-start gap-2"><Languages className="w-3.5 h-3.5 text-[#B8643C] mt-px shrink-0" />{doctor.languages.join(', ')}</li>
    </ul>
    <p className="px-5 pt-3 text-xs text-[#6B6A72] leading-relaxed">{doctor.about}</p>
    <div className="mt-4 px-5 py-4 border-t border-[#E7E3DC] flex items-center justify-between gap-3 bg-[#FAF7F2]/60 dark:bg-transparent">
      <div>
        <p className="text-[10px] uppercase tracking-wider text-[#6B6A72] font-semibold">Consultation fee</p>
        <p className="font-serif text-2xl font-bold text-[#1C1917] leading-none mt-1">{formatMoney(doctor.fee)}</p>
      </div>
      <Button onClick={() => onBook(doctor)} iconRight={ArrowRight}>Book Appointment</Button>
    </div>
  </motion.article>
);

export default DoctorCard;
