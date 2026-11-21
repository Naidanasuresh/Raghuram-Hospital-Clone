import React, { useState } from 'react';
import {
  UserCheck,
  Calendar,
  Clock,
  GraduationCap,
  Briefcase,
  Sparkles,
  Phone,
  MessageCircle,
  FileCheck,
  BadgeCheck,
  Award,
  Layers
} from 'lucide-react';
import { DOCTORS_DATA } from '../../data/doctorsData';
import { HOSPITAL_INFO } from '../../data/hospitalData';

export const DoctorsSection = ({ onOpenAppointment }) => {
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'banners'

  return (
    <section id="doctors" className="py-20 bg-slate-50 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-300">
            <UserCheck className="w-3.5 h-3.5 text-sky-700" />
            Specialist Medical Faculty
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Consultant Doctors & Faculty
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Our permanent medical faculty brings international training, advanced surgical certifications, and decades of compassionate care for mothers, children, and families.
          </p>

          {/* Toggle View Mode: Cards vs Official Banners */}
          <div className="pt-2 flex items-center justify-center gap-2">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                viewMode === 'cards'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              Doctor Cards View
            </button>
            <button
              onClick={() => setViewMode('banners')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                viewMode === 'banners'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              Official Hospital Banners View
            </button>
          </div>
        </div>

        {/* VIEW 1: OFFICIAL HOSPITAL BANNERS */}
        {viewMode === 'banners' && (
          <div className="space-y-8 animate-in fade-in">
            {DOCTORS_DATA.map((doc) => (
              <div
                key={doc.id}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-xl"
              >
                <div className="relative">
                  <img
                    src={doc.bannerImage}
                    alt={`${doc.name} Official Banner`}
                    className="w-full h-auto object-cover"
                  />
                </div>
                <div className="p-4 sm:p-6 bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="font-extrabold text-lg text-white">{doc.name}</h3>
                    <p className="text-xs text-sky-400 font-semibold">{doc.specialization}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{doc.availability}</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => onOpenAppointment(doc.departmentId, doc.name)}
                      className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors flex items-center gap-1.5"
                    >
                      <Calendar className="w-4 h-4" />
                      Book Consultation
                    </button>
                    <a
                      href={`https://wa.me/${HOSPITAL_INFO.whatsappNumber}?text=Hello%20Sri%20Raghurama%20Hospitals,%20I%20would%20like%20to%20book%20an%20appointment%20with%20${doc.name}.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold p-2 rounded-xl text-xs transition-colors"
                      title="WhatsApp Booking"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* VIEW 2: DOCTOR CARDS (Detailed Profile Cards) */}
        {viewMode === 'cards' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in">
            {DOCTORS_DATA.map((doc) => (
              <div
                key={doc.id}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between group"
              >
                {/* Doctor Portrait Header */}
                <div>
                  <div className="relative bg-slate-100 overflow-hidden aspect-[4/4.5]">
                    <img
                      src={doc.imagePath}
                      alt={doc.name}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

                    {/* Doctor Role Badge */}
                    <div className="absolute top-3 left-3 bg-slate-900/85 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-sky-300 border border-slate-700 shadow-sm">
                      {doc.role}
                    </div>

                    {/* Registration No Badge */}
                    {doc.registrationNo && (
                      <div className="absolute top-3 right-3 bg-sky-800/90 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] text-white font-mono shadow-sm">
                        Reg: {doc.registrationNo}
                      </div>
                    )}

                    {/* Bottom Name Strip */}
                    <div className="absolute bottom-3 inset-x-4 text-white">
                      <h3 className="font-extrabold text-xl leading-tight">
                        {doc.name}
                      </h3>
                      <p className="text-xs text-sky-300 font-semibold mt-0.5">
                        {doc.nameTe}
                      </p>
                    </div>
                  </div>

                  {/* Doctor Details Body */}
                  <div className="p-6 space-y-4">
                    
                    {/* Specialization & Degrees */}
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold text-sky-900 bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-100">
                        {doc.specialization}
                      </p>
                      <p className="text-xs text-slate-700 font-medium pt-1">
                        <strong>Qualifications:</strong> {doc.degrees}
                      </p>
                    </div>

                    {/* Clinical Bio */}
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {doc.bio}
                    </p>

                    {/* Credentials List */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      {doc.qualificationsList?.map((q, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                          <BadgeCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                          <span>{q}</span>
                        </div>
                      ))}
                    </div>

                    {/* Timings & OPD Suite */}
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-xs space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-slate-800">
                        <Clock className="w-3.5 h-3.5 text-sky-600" />
                        <span>OPD Schedule:</span>
                      </div>
                      <div className="text-slate-600 text-[11px]">
                        {doc.availability}
                      </div>
                      <div className="text-[11px] text-sky-700 font-semibold pt-0.5">
                        {doc.opdRoom}
                      </div>
                    </div>

                  </div>
                </div>

                {/* Card Action: Clean single button + WhatsApp */}
                <div className="p-6 pt-0 space-y-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onOpenAppointment(doc.departmentId, doc.name)}
                      className="flex-1 inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-bold py-2.5 rounded-xl transition-colors text-xs shadow-sm"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Book Consultation</span>
                    </button>

                    <a
                      href={`https://wa.me/${HOSPITAL_INFO.whatsappNumber}?text=Hello%20Sri%20Raghurama%20Hospitals,%20I%20would%20like%20to%20inquire%20with%20${doc.name}.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold p-2.5 rounded-xl transition-colors text-xs shadow-sm"
                      title="Chat on WhatsApp"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

        {/* 24/7 Helpline Banner */}
        <div className="mt-12 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="space-y-1">
            <h4 className="font-extrabold text-slate-900 text-lg">
              Emergency Consultation or Obstetric Admission?
            </h4>
            <p className="text-xs sm:text-sm text-slate-600">
              Dr. B. Sarada Devi and Dr. I.A. Raghuram provide round-the-clock emergency cover for deliveries and critical pediatrics.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <a
              href={`tel:${HOSPITAL_INFO.emergencyPhone}`}
              className="inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-bold px-5 py-3 rounded-xl transition-colors text-xs sm:text-sm shadow-md"
            >
              <Phone className="w-4 h-4" />
              Casualty: {HOSPITAL_INFO.emergencyPhone}
            </a>

            <a
              href={`https://wa.me/${HOSPITAL_INFO.whatsappNumber}?text=Hello%20Sri%20Raghurama%20Hospitals,%20I%20need%20urgent%20medical%20assistance.`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold px-5 py-3 rounded-xl transition-colors text-xs sm:text-sm shadow-md"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Help
            </a>
          </div>
        </div>

      </div>
    </section>
  );
};

export default DoctorsSection;
