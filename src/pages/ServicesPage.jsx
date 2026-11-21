import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Stethoscope,
  HeartPulse,
  Clock,
  Phone,
  MapPin
} from 'lucide-react';
import { CLINICAL_SPECIALTIES } from '../data/hospitalData';
import { Reveal } from '../components/common/Reveal';

export const ServicesPage = ({ onSelectSpeciality, onOpenAppointment }) => {
  return (
    <div className="w-full bg-[#FAF7F2] text-[#2A2A2E] min-h-screen">
      
      {/* 1. Header Banner */}
      <section className="bg-[#1C1917] text-white py-12 sm:py-16 lg:py-20 border-b border-[#2E2A27]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="max-w-3xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-[#D4805A] bg-[#2E2A27]/60 px-3 py-1 rounded-md border border-[#2E2A27] inline-block mb-3.5">
              Medical Specialties & Consultants
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
              Clinical Departments & Specialist Care
            </h1>
            <p className="text-slate-300 text-base sm:text-lg mt-3 leading-relaxed font-light">
              Select any medical department to view the dedicated specialist profile, clinical procedures, outpatient consultation hours at Sri Raghurama Multi Speciality Hospital in Prathipadu (near Kakinada), and direct appointment booking.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 2. Specialties Grid (Staggered Delay 0.12s) */}
      <section className="py-10 sm:py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {CLINICAL_SPECIALTIES.map((spec, idx) => (
              <Reveal key={spec.id} delay={idx * 0.12}>
                <div
                  onClick={() => onSelectSpeciality(spec.slug)}
                  className="card-premium p-6 sm:p-7 flex flex-col justify-between cursor-pointer group hover:-translate-y-1.5 transition-all duration-300 h-full bg-white"
                >
                  <div>
                    
                    {/* Category Pill */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[11px] font-semibold text-[#B8643C] bg-[#FAF7F2] px-3 py-1 rounded-md border border-[#E7E3DC] uppercase tracking-wider">
                        {spec.category}
                      </span>
                      <span className="text-xs font-medium text-[#6B6A72] group-hover:text-[#B8643C] transition-colors flex items-center gap-1">
                        <span>Details</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>

                    {/* Doctor Portrait & Department Name */}
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-20 h-24 rounded-lg overflow-hidden border border-[#E7E3DC] shadow-soft-sm shrink-0 bg-stone-100">
                        <img
                          src={spec.portrait}
                          alt={spec.doctorName}
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div>
                        <h3 className="font-serif text-xl font-bold text-[#1C1917] group-hover:text-[#B8643C] transition-colors leading-snug">
                          {spec.title}
                        </h3>
                        <p className="text-xs font-semibold text-[#2A2A2E] mt-0.5">
                          {spec.doctorName}
                        </p>
                        <p className="text-[11px] text-[#6B6A72] font-medium">
                          {spec.degrees}
                        </p>
                      </div>
                    </div>

                    {/* Summary */}
                    <p className="text-xs text-[#6B6A72] leading-relaxed mb-4">
                      {spec.shortDesc}
                    </p>

                    {/* Key Services Preview */}
                    <div className="space-y-1.5 pt-4 border-t border-[#E7E3DC] text-xs text-[#6B6A72]">
                      {spec.keyServices.slice(0, 3).map((item, itemIdx) => (
                        <div key={itemIdx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#B8643C] shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{item}</span>
                        </div>
                      ))}
                    </div>

                  </div>

                  {/* Bottom Action Button */}
                  <div className="pt-6 mt-6 border-t border-[#E7E3DC] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1C1917] group-hover:text-[#B8643C] transition-colors">
                      View Doctor Profile & OPD
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenAppointment(spec.slug, spec.doctorName);
                      }}
                      className="btn-premium-accent text-[11px] font-semibold px-3.5 py-1.5 cursor-pointer"
                    >
                      Book OPD
                    </button>
                  </div>

                </div>
              </Reveal>
            ))}
          </div>

        </div>
      </section>

    </div>
  );
};

export default ServicesPage;
