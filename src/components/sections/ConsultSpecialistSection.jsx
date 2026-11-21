// src/components/sections/ConsultSpecialistSection.jsx
// Home page entry point into online booking: the five bookable specialities.

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CalendarCheck, Smartphone, CreditCard } from 'lucide-react';
import { SPECIALITIES } from '../../data/portal/specialities';
import { getDoctorsBySpeciality } from '../../data/portal/doctors';
import { Link } from '../../context/RouterContext';
import { SpecialityIcon } from '../portal/SpecialityIcon';
import { formatMoney } from '../portal/ui';

export const ConsultSpecialistSection = () => (
  <section className="py-12 sm:py-16 bg-white border-b border-[#E7E3DC]" aria-labelledby="consult-heading">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8 sm:mb-10">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#B8643C]">Book online in 2 minutes</span>
          <h2 id="consult-heading" className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1C1917] tracking-tight mt-1">
            Consult a specialist
          </h2>
          <p className="text-[#6B6A72] text-sm sm:text-base mt-2 max-w-xl">
            Choose a speciality, pick your doctor and time slot, and pay securely. Your UHID, appointment and reports stay in one place.
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#2A2A2E]">
          <li className="flex items-center gap-1.5"><CalendarCheck className="w-4 h-4 text-[#B8643C]" /> Live slot availability</li>
          <li className="flex items-center gap-1.5"><Smartphone className="w-4 h-4 text-[#B8643C]" /> Mobile OTP sign-in</li>
          <li className="flex items-center gap-1.5"><CreditCard className="w-4 h-4 text-[#B8643C]" /> Card, UPI & net banking</li>
        </ul>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {SPECIALITIES.map((s, i) => {
          const doctors = getDoctorsBySpeciality(s.id);
          const minFee = Math.min(...doctors.map((d) => d.fee));
          return (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link
                to={`/specialities/${s.id}`}
                className="group surface surface-hover h-full flex flex-col p-5 sm:p-6 relative overflow-hidden"
              >
                <span className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-[#B8643C]/[0.06] group-hover:scale-125 transition-transform duration-500" />
                <span className="relative w-12 h-12 rounded-xl bg-[#B8643C]/10 text-[#B8643C] group-hover:bg-[#B8643C] group-hover:text-white flex items-center justify-center transition-colors duration-300">
                  <SpecialityIcon speciality={s} className="w-6 h-6" />
                </span>
                <h3 className="relative font-serif text-2xl font-bold text-[#1C1917] mt-5">{s.name}</h3>
                <p className="relative text-xs text-[#6B6A72] mt-1">{s.tagline}</p>
                <p className="relative text-xs text-[#2A2A2E] mt-4 flex-1">
                  {doctors.length} specialists · from {formatMoney(minFee)}
                </p>
                <span className="relative mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#B8643C]">
                  View doctors <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  </section>
);

export default ConsultSpecialistSection;
