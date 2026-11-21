import React from 'react';
import {
  Heart,
  Baby,
  Activity,
  CheckCircle,
  Building2,
  Users2,
  ShieldCheck,
  Award
} from 'lucide-react';
import { SafeImage } from '../common/SafeImage';
import { useImageContext } from '../../context/ImageContext';
import { HOSPITAL_INFO } from '../../data/hospitalData';

export const AboutSection = () => {
  const { resolveImage } = useImageContext();
  const receptionImg = resolveImage('hospital', 'reception');
  const waitingAreaImg = resolveImage('hospital', 'waitingArea');
  const interiorImg = resolveImage('hospital', 'interior');

  return (
    <section id="about" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
            <Building2 className="w-3.5 h-3.5" />
            About Sri Raghurama Multi Speciality Hospital
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Compassionate Healing, Modern Healthcare Excellence
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Established with a vision to provide world-class maternal, pediatric, and surgical care, Sri Raghurama Multi Speciality Hospital stands as a trusted healthcare partner for thousands of families across Andhra Pradesh.
          </p>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Visual Collage of Hospital Interiors */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden shadow-md border border-slate-100">
                  <SafeImage
                    src={receptionImg}
                    alt="Sri Raghurama Multi Speciality Hospital Reception"
                    aspectRatio="aspect-[4/3]"
                    className="w-full card-hover-shadow"
                  />
                  <div className="p-2.5 bg-slate-50 text-[11px] font-medium text-slate-600 text-center border-t border-slate-100">
                    24/7 Patient Reception Desk
                  </div>
                </div>

                <div className="bg-sky-50 rounded-2xl p-5 border border-sky-100 text-sky-950">
                  <div className="flex items-center gap-2 mb-2 text-sky-700 font-bold text-sm">
                    <Award className="w-5 h-5 text-sky-600" />
                    Patient-First Mission
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Prioritizing painless deliveries, minimum hospital stay, and transparent, ethical clinical practices for every patient.
                  </p>
                </div>
              </div>

              <div className="space-y-4 pt-6">
                <div className="rounded-2xl overflow-hidden shadow-md border border-slate-100">
                  <SafeImage
                    src={waitingAreaImg}
                    alt="Sri Raghurama Multi Speciality Hospital Waiting Area"
                    aspectRatio="aspect-[4/3]"
                    className="w-full card-hover-shadow"
                  />
                  <div className="p-2.5 bg-slate-50 text-[11px] font-medium text-slate-600 text-center border-t border-slate-100">
                    Hygienic Attendant Waiting Lounge
                  </div>
                </div>

                <div className="rounded-2xl overflow-hidden shadow-md border border-slate-100">
                  <SafeImage
                    src={interiorImg}
                    alt="Sri Raghurama Multi Speciality Hospital Inpatient Corridors"
                    aspectRatio="aspect-[4/3]"
                    className="w-full card-hover-shadow"
                  />
                  <div className="p-2.5 bg-slate-50 text-[11px] font-medium text-slate-600 text-center border-t border-slate-100">
                    Sanitized Inpatient Wings
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Hospital Pillars & Distinctive Strengths */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold text-sky-600 uppercase tracking-widest">
                Our Clinical Commitment
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
                Dedicated to Mothers, Children, and Complete Family Wellness
              </h3>
            </div>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              At Sri Raghurama Multi Speciality Hospital, we believe childbirth is a sacred journey. Our specialized obstetricians, neonatologists, and nursing staff provide continuous bedside support, evidence-based normal delivery encouragement, and rapid surgical readiness for emergencies.
            </p>

            {/* 4 Core Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-sky-300 transition-colors">
                <div className="w-9 h-9 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center mb-3">
                  <Baby className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 text-sm mb-1">Maternity & Newborn Care</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Equipped LDR rooms, high-risk fetal monitoring, and immediate pediatric pediatrician attendance for every delivery.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-sky-300 transition-colors">
                <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center mb-3">
                  <Activity className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 text-sm mb-1">Advanced Laparoscopy</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Keyhole surgical facilities for gallstones, hernia, appendicitis, and gynaecologic procedures with minimal pain.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-sky-300 transition-colors">
                <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center mb-3">
                  <Heart className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 text-sm mb-1">24/7 Casualty & ICU</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Rapid emergency response team, dedicated ambulance, acute medical resuscitation, and round-the-clock doctors.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-sky-300 transition-colors">
                <div className="w-9 h-9 rounded-lg bg-cyan-100 text-cyan-700 flex items-center justify-center mb-3">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 text-sm mb-1">Aarogyasri Empaneled</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Empowering low-income families with 100% cashless treatment, complimentary meals, medications, and transport allowances.
                </p>
              </div>
            </div>

            {/* Quote Banner */}
            <div className="p-4 rounded-xl border-l-4 border-sky-500 bg-sky-50/60 text-slate-700 text-xs sm:text-sm italic">
              "Our hospital is built on trust, clinical hygiene, and an unwavering commitment to safe motherhood and healthy newborns."
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};

export default AboutSection;
