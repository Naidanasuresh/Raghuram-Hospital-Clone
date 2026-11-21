import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Phone,
  Clock,
  MapPin,
  CheckCircle2,
  Award,
  ShieldCheck,
  Stethoscope,
  HeartPulse,
  UserCheck
} from 'lucide-react';
import { getDoctorBySlug, DOCTORS_DATA } from '../data/doctorsData';
import { HOSPITAL_INFO } from '../data/hospitalData';
import { Reveal } from '../components/common/Reveal';

export const ServiceDetailPage = ({ slug, onBack, onOpenAppointment }) => {
  const doctor = getDoctorBySlug(slug) || DOCTORS_DATA[0];

  return (
    <div className="w-full bg-[#FAF7F2] text-[#2A2A2E] min-h-screen pb-24">
      
      {/* 1. Top Breadcrumb & Navigation */}
      <div className="bg-[#1C1917] text-white py-6 border-b border-[#2E2A27]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 text-slate-300 hover:text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform text-[#D4805A]" />
              <span>Back to All Services & Departments</span>
            </button>

            <div className="flex items-center gap-2 text-xs text-slate-300 font-light">
              <span className="text-slate-400">Services</span>
              <span>/</span>
              <span className="text-white font-medium">{doctor.departmentName}</span>
            </div>

          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        
        {/* 2. Luxury Doctor Editorial Profile Hero */}
        <Reveal>
          <div className="card-premium p-6 sm:p-10 rounded-xl bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] shadow-soft-sm">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-7 lg:gap-10">
              
              {/* Framed Doctor Portrait (Full Head Visible with object-top) */}
              <div className="w-36 h-44 sm:w-44 sm:h-52 rounded-xl overflow-hidden border-2 border-[#E7E3DC] dark:border-[#2E2A27] shadow-soft-md shrink-0 bg-stone-100 dark:bg-stone-800">
                <img
                  src={doctor.imagePath}
                  alt={doctor.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              {/* Profile Information & Actions */}
              <div className="flex-1 text-center md:text-left space-y-3.5">
                <div className="inline-flex items-center gap-2 bg-white dark:bg-[#262421] px-3 py-1 rounded-md border border-[#E7E3DC] dark:border-[#2E2A27] text-[11px] font-semibold text-[#B8643C] dark:text-[#D9885F] uppercase tracking-wider shadow-soft-sm">
                  <Award className="w-3.5 h-3.5 text-[#B8643C] dark:text-[#D9885F]" />
                  <span>Senior Consultant • {doctor.departmentName}</span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1C1917] dark:text-[#EDEBE6] tracking-tight leading-tight">
                  {doctor.name}
                </h1>

                <p className="text-sm font-semibold text-[#2A2A2E] dark:text-[#D6D3CD]">
                  {doctor.degrees}
                </p>

                <p className="text-xs sm:text-sm text-[#B8643C] dark:text-[#D9885F] font-medium leading-relaxed max-w-2xl">
                  {doctor.specialization || doctor.role}
                </p>

                {/* Badges Strip */}
                <div className="pt-2 flex flex-wrap justify-center md:justify-start gap-2 text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
                  {doctor.experience && (
                    <span className="inline-flex items-center gap-1.5 bg-white dark:bg-[#262421] border border-[#E7E3DC] dark:border-[#2E2A27] px-3 py-1 rounded-md text-[11px] font-medium text-[#1C1917] dark:text-[#EDEBE6]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#B8643C] dark:text-[#D9885F]" />
                      <span>{doctor.experience}</span>
                    </span>
                  )}
                  {doctor.registrationNo && (
                    <span className="inline-flex items-center gap-1.5 bg-white dark:bg-[#262421] border border-[#E7E3DC] dark:border-[#2E2A27] px-3 py-1 rounded-md text-[11px] font-medium text-[#1C1917] dark:text-[#EDEBE6]">
                      <UserCheck className="w-3.5 h-3.5 text-[#B8643C] dark:text-[#D9885F]" />
                      <span>Reg: {doctor.registrationNo}</span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 bg-white dark:bg-[#262421] border border-[#E7E3DC] dark:border-[#2E2A27] px-3 py-1 rounded-md text-[11px] font-medium text-[#1C1917] dark:text-[#EDEBE6]">
                    <Clock className="w-3.5 h-3.5 text-[#B8643C] dark:text-[#D9885F]" />
                    <span>{doctor.availability || 'Daily OPD Available'}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-white dark:bg-[#262421] border border-[#E7E3DC] dark:border-[#2E2A27] px-3 py-1 rounded-md text-[11px] font-medium text-[#1C1917] dark:text-[#EDEBE6]">
                    <MapPin className="w-3.5 h-3.5 text-[#B8643C] dark:text-[#D9885F]" />
                    <span>{doctor.opdRoom || 'Ground Floor'}</span>
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="pt-3 flex flex-wrap justify-center md:justify-start items-center gap-3.5">
                  <button
                    onClick={() => onOpenAppointment(doctor.slug, doctor.name)}
                    className="btn-premium-accent inline-flex items-center gap-2 px-6 py-3 text-xs sm:text-sm font-semibold tracking-wide cursor-pointer"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Book OPD Consultation</span>
                  </button>

                  <a
                    href={`https://wa.me/${HOSPITAL_INFO.whatsappNumber}?text=${encodeURIComponent(`Hello Sri Raghurama Multi Speciality Hospital, I would like to consult ${doctor.name} (${doctor.role}).`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-premium-outline inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold tracking-wide cursor-pointer"
                  >
                    <Phone className="w-4 h-4 text-[#B8643C]" />
                    <span>Consult via WhatsApp</span>
                  </a>
                </div>
              </div>

            </div>
          </div>
        </Reveal>

        {/* 3. Doctor Details & Clinical Overview Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: OPD Details & Credentials */}
          <div className="lg:col-span-5 space-y-6">
            <Reveal delay={0.1}>
              <div className="card-premium p-6 sm:p-7 space-y-4 bg-white">
                <h3 className="font-serif text-xl font-bold text-[#1C1917]">
                  OPD & Consultation Details
                </h3>
                
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between py-1.5 border-b border-[#E7E3DC]/60">
                    <span className="text-[#6B6A72]">Consultation Hours:</span>
                    <span className="font-semibold text-[#B8643C]">{doctor.opdTimings}</span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-[#E7E3DC]/60">
                    <span className="text-[#6B6A72]">Department:</span>
                    <span className="font-medium text-[#1C1917]">{doctor.departmentName}</span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-[#E7E3DC]/60">
                    <span className="text-[#6B6A72]">Campus:</span>
                    <span className="font-medium text-[#1C1917]">Main Road, Prathipadu</span>
                  </div>
                  {doctor.registrationNo && (
                    <div className="flex items-center justify-between py-1.5 border-b border-[#E7E3DC]/60">
                      <span className="text-[#6B6A72]">Reg. Number:</span>
                      <span className="font-medium text-[#1C1917]">{doctor.registrationNo}</span>
                    </div>
                  )}
                </div>

                {doctor.qualificationsList && (
                  <div className="pt-3 border-t border-[#E7E3DC] space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
                      Qualifications & Training:
                    </h4>
                    <div className="space-y-1.5">
                      {doctor.qualificationsList.map((q, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs text-[#6B6A72]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#B8643C] shrink-0" />
                          <span>{q}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Appointment Booking Button */}
                <div className="pt-3">
                  <button
                    onClick={() => onOpenAppointment(doctor.slug, doctor.name)}
                    className="btn-premium-accent w-full py-3.5 text-xs sm:text-sm font-semibold tracking-wide flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Request Appointment with {doctor.name}</span>
                  </button>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Bio, Key Services & Clinical Procedures */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Professional Biography */}
            <Reveal delay={0.15}>
              <div className="card-premium p-7 sm:p-8 space-y-4 bg-white">
                <h3 className="font-serif text-2xl font-bold text-[#1C1917]">
                  About {doctor.name}
                </h3>
                <p className="text-sm text-[#6B6A72] leading-relaxed">
                  {doctor.bio}
                </p>
              </div>
            </Reveal>

            {/* Department Procedures & Highlights */}
            {doctor.keyProcedures && doctor.keyProcedures.length > 0 && (
              <Reveal delay={0.2}>
                <div className="card-premium p-7 sm:p-8 space-y-4 bg-white">
                  <h3 className="font-serif text-2xl font-bold text-[#1C1917]">
                    Clinical Procedures & Treatment Scope
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {doctor.keyProcedures.map((proc, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 p-3 rounded-lg bg-[#FAF7F2] border border-[#E7E3DC] text-xs text-[#2A2A2E]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#B8643C] shrink-0 mt-0.5" />
                        <span className="leading-snug">{proc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            )}

            {/* Consultation Notice */}
            <Reveal delay={0.25}>
              <div className="p-6 rounded-lg bg-[#FAF7F2] border border-[#E7E3DC] flex items-start gap-4">
                <Clock className="w-5 h-5 text-[#B8643C] shrink-0 mt-0.5" />
                <div className="text-xs text-[#6B6A72] space-y-1">
                  <p className="font-semibold text-[#1C1917]">Outpatient Consultation Notice:</p>
                  <p>
                    Specialist OPD consultations are conducted Monday to Saturday in Prathipadu (near Kakinada). For emergency or trauma admission, our 24/7 casualty wing is always open.
                  </p>
                </div>
              </div>
            </Reveal>

          </div>

        </div>

      </div>

    </div>
  );
};

export default ServiceDetailPage;
