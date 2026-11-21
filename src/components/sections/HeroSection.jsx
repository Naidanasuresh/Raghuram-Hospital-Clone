import React from 'react';
import {
  Calendar,
  PhoneCall,
  ShieldCheck,
  Award,
  HeartHandshake,
  Clock,
  Sparkles,
  CheckCircle2,
  MessageCircle,
  MapPin
} from 'lucide-react';
import { SafeImage } from '../common/SafeImage';
import { useImageContext } from '../../context/ImageContext';
import { HOSPITAL_INFO } from '../../data/hospitalData';

export const HeroSection = ({ onOpenAppointment }) => {
  const { resolveImage } = useImageContext();
  const exteriorImg = resolveImage('hospital', 'exterior');

  return (
    <section id="home" className="relative bg-gradient-to-b from-[#0a2540] via-[#0c3660] to-[#0a2540] text-white overflow-hidden py-14 lg:py-20">
      {/* Background Lighting */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-sky-500 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-10 w-96 h-96 bg-blue-600 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Hospital Value Proposition & Branding */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Trust Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/20 text-sky-300 border border-sky-400/30">
                <ShieldCheck className="w-4 h-4 text-sky-400" />
                24/7 Advanced Medical Care
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-300 border border-blue-400/30">
                <Award className="w-3.5 h-3.5 text-blue-300" />
                Mother • Child • Family Care
              </span>
            </div>

            {/* Bilingual Main Heading */}
            <div className="space-y-2">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
                Sri Raghurama Multi Speciality Hospital
              </h1>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-sky-400">
                శ్రీ రఘురామా హాస్పిటల్స్
              </h2>
            </div>

            {/* Tagline & Subheading */}
            <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              Leading medical center specialized in <strong className="text-white font-semibold">Painless Normal Deliveries</strong>, <strong className="text-white font-semibold">High-Risk Obstetrics</strong>, <strong className="text-white font-semibold">Level-II NICU Neonatal Care</strong>, <strong className="text-white font-semibold">Keyhole Laparoscopic Surgeries</strong>, and <strong className="text-white font-semibold">24/7 Casualty & Critical Care</strong>.
            </p>

            {/* Key Clinical Doctors Callout */}
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-700/80 backdrop-blur-md text-xs sm:text-sm space-y-1.5">
              <div className="text-sky-300 font-bold uppercase tracking-wider text-[11px]">
                Senior Consultant Leadership:
              </div>
              <div className="text-slate-200">
                • <strong>Dr. B. Sarada Devi</strong> — MS (OBG), FMAS, DMAS (Obstetrician & Laparoscopic Surgeon)
              </div>
              <div className="text-slate-200">
                • <strong>Dr. I.A. Raghuram</strong> — MD (Paediatrics), Fellowship in Neonatology, Boston University USA
              </div>
            </div>

            {/* Single Clean Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onOpenAppointment}
                className="inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-bold px-6 py-3.5 rounded-xl shadow-lg shadow-sky-600/30 transition-all hover:scale-105 active:scale-95 text-sm sm:text-base"
              >
                <Calendar className="w-5 h-5 text-white" />
                Book Appointment
              </button>

              <a
                href={`https://wa.me/${HOSPITAL_INFO.whatsappNumber}?text=Hello%20Sri%20Raghurama%20Hospitals,%20I%20would%20like%20to%20inquire%20about%20hospital%20services.`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold px-5 py-3.5 rounded-xl shadow-md transition-all hover:scale-105 text-sm"
              >
                <MessageCircle className="w-5 h-5" />
                <span>WhatsApp Us</span>
              </a>

              <a
                href={`tel:${HOSPITAL_INFO.emergencyPhone}`}
                className="inline-flex items-center justify-center gap-2 bg-slate-900/80 hover:bg-slate-800 text-white font-semibold px-4 py-3.5 rounded-xl border border-slate-700 transition-colors text-xs sm:text-sm"
              >
                <PhoneCall className="w-4 h-4 text-sky-400" />
                <span>24/7: {HOSPITAL_INFO.emergencyPhone}</span>
              </a>
            </div>

            {/* Quick hospital features */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-sky-400" />
                24 Hours Labor & Emergency
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-sky-400" />
                In-house 4D Ultrasound & Lab
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-sky-400" />
                Qualified Specialist Doctors
              </span>
            </div>
          </div>

          {/* Right Column: Hero Hospital Building Image & Metric Badges */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Outer decorative glow frame */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-sky-500 via-blue-500 to-cyan-400 rounded-3xl blur-md opacity-35" />
              
              {/* Main Hospital Building Image */}
              <div className="relative rounded-3xl overflow-hidden border border-slate-700/80 shadow-2xl bg-slate-900">
                <SafeImage
                  src={exteriorImg}
                  fallbackSrc="/images/placeholders/generic-medical.svg"
                  alt="Sri Raghurama Multi Speciality Hospital Campus"
                  aspectRatio="aspect-[4/3]"
                  className="w-full"
                  priority={true}
                />

                {/* Bottom Overlay Label */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 via-slate-900/90 to-transparent p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-white text-base sm:text-lg">
                        Sri Raghurama Multi Speciality Hospital Campus
                      </h3>
                      <p className="text-xs text-sky-300 font-medium">
                        Mother • Child • Family Care • Andhra Pradesh
                      </p>
                    </div>
                    <span className="text-[11px] bg-sky-500/20 text-sky-300 border border-sky-400/40 px-2.5 py-1 rounded-full font-bold">
                      24/7 Casualty
                    </span>
                  </div>
                </div>
              </div>

              {/* Floating Stat Card 1: Deliveries */}
              <div className="absolute -bottom-6 -left-4 sm:-left-6 bg-slate-900/95 backdrop-blur-md border border-slate-700 p-3.5 rounded-2xl shadow-xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-lg font-extrabold text-white leading-none">15,000+</div>
                  <div className="text-[11px] text-slate-400 font-medium">Safe Deliveries Conducted</div>
                </div>
              </div>

              {/* Floating Stat Card 2: 24/7 Critical Care */}
              <div className="absolute -top-4 -right-4 sm:-right-6 bg-slate-900/95 backdrop-blur-md border border-sky-500/40 p-3 rounded-2xl shadow-xl flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white leading-tight">Emergency Ready</div>
                  <div className="text-[10px] text-sky-300 font-medium">ICU & Neonatal NICU</div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default HeroSection;
