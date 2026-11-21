import React from 'react';
import {
  MessageCircle,
  Phone,
  CheckCircle2,
  ShieldCheck,
  Award,
  HeartPulse,
  Baby,
  Activity,
  Clock,
  Sparkles
} from 'lucide-react';
import { DOCTORS_DATA } from '../../data/doctorsData';
import { HOSPITAL_INFO } from '../../data/hospitalData';

export const WhyChooseHospitalSection = () => {
  return (
    <section className="relative bg-[#0a2540] text-white py-16 lg:py-24 overflow-hidden border-t border-slate-800">
      {/* Background Ambience */}
      <div className="absolute inset-0 opacity-15 pointer-events-none">
        <div className="absolute -top-24 left-1/3 w-96 h-96 bg-sky-500 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 right-10 w-96 h-96 bg-blue-600 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Column: Hospital Building in Rounded Styled Card (Matching Reference Screenshot) */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none group">
              
              {/* Vibrant Border Glow Effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-sky-500 via-blue-600 to-cyan-400 rounded-3xl blur-sm opacity-60 group-hover:opacity-100 transition duration-500" />
              
              {/* Building Card Frame */}
              <div className="relative rounded-3xl overflow-hidden bg-slate-900 border-2 border-slate-700/80 shadow-2xl">
                <div className="relative aspect-[3/4] sm:aspect-[4/5] overflow-hidden bg-slate-950">
                  <img
                    src="/images/hospital/exterior.jpg"
                    alt="Sri Raghurama Multi Speciality Hospital Building"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  
                  {/* Subtle Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />

                  {/* Vertical Building Pillar Branding */}
                  <div className="hidden sm:block absolute top-6 left-6 bg-slate-900/85 backdrop-blur-md px-3 py-4 rounded-xl border border-slate-700/80 text-center shadow-lg">
                    <div className="text-[10px] tracking-widest font-black text-sky-400 uppercase vertical-text space-y-1">
                      <div>S</div>
                      <div>R</div>
                      <div>I</div>
                      <div className="py-1 text-slate-500">•</div>
                      <div>R</div>
                      <div>A</div>
                      <div>G</div>
                      <div>H</div>
                      <div>U</div>
                    </div>
                  </div>

                  {/* Bottom Telugu & English Badge */}
                  <div className="absolute bottom-5 inset-x-5 bg-slate-900/90 backdrop-blur-md p-4 rounded-2xl border border-slate-700/80">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-extrabold text-white text-base leading-tight">
                          Sri Raghurama Multi Speciality Hospital
                        </h4>
                        <p className="text-xs font-semibold text-sky-400 mt-0.5">
                          శ్రీ రఘురామా హాస్పిటల్స్
                        </p>
                        <p className="text-[10px] text-slate-300 mt-1">
                          Mother • Child • Family Care • 24/7 Casualty
                        </p>
                      </div>
                      <span className="w-3 h-3 rounded-full bg-sky-400 animate-pulse" title="24/7 Open" />
                    </div>
                  </div>

                </div>
              </div>

            </div>
          </div>

          {/* Right Column: Why Choose Heading, Description & Main Doctors Cards */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Header Badge & Titles */}
            <div className="space-y-1">
              <span className="font-serif italic text-xl sm:text-2xl text-sky-400 block tracking-wide">
                Why Choose
              </span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight uppercase leading-tight">
                Sri Raghurama Multi Speciality Hospital
              </h2>
            </div>

            {/* Narrative text matching user reference layout */}
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
              Welcome to <strong className="text-white font-semibold">Sri Raghurama Multi Speciality Hospital</strong>, committed to delivering quality healthcare with experienced specialists, advanced medical technology, and personalized treatment. As a trusted hospital, we provide expert care in <strong className="text-sky-300 font-semibold">Obstetrics, Gynaecology, Pediatrics, Neonatology (Level-II NICU), Laparoscopic Surgery, Cardiology</strong>, and 24/7 Emergency Medical Services.
            </p>

            {/* Main Doctors Cards Grid (Side-by-Side as in Reference Screenshot, without redundant appointment buttons) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 pt-2">
              
              {/* Doctor 1: Dr. I.A. Raghuram */}
              <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-slate-700/90 hover:border-sky-500/60 transition-all flex flex-col items-center text-center space-y-3 shadow-lg group">
                {/* Doctor Photo in Rounded Square Frame */}
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden bg-slate-800 border-2 border-white/80 shadow-md relative group-hover:scale-105 transition-transform duration-300">
                  <img
                    src="/images/doctors/dr-raghuram-portrait.jpg"
                    alt="Dr. I.A. Raghuram"
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                <div className="space-y-1 w-full">
                  <h3 className="font-extrabold text-white text-base sm:text-lg tracking-tight group-hover:text-sky-400 transition-colors">
                    Dr. I.A. Raghuram
                  </h3>
                  <div className="text-xs font-bold text-sky-400 uppercase tracking-wide">
                    Paediatrician
                  </div>
                  <p className="text-[11px] text-slate-300 font-medium leading-snug">
                    MD (Paediatrics)
                  </p>
                  <p className="text-[10px] text-slate-400 leading-tight">
                    Fellowship in Neonatology<br />
                    PGPM – Boston University, USA
                  </p>
                  <div className="pt-1">
                    <span className="text-[9px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                      Reg. No.: 65862
                    </span>
                  </div>
                </div>

                {/* Subtle Schedule & WhatsApp Quick Reach */}
                <div className="w-full pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1 text-slate-300">
                    <Clock className="w-3.5 h-3.5 text-sky-400" />
                    Mon - Sat OPD
                  </span>
                  <a
                    href={`https://wa.me/${HOSPITAL_INFO.whatsappNumber}?text=Hello%20Dr.%20I.A.%20Raghuram,%20I%20have%20an%20inquiry%20regarding%20pediatric%20care.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#25D366] hover:underline font-semibold flex items-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-[#25D366]" />
                    WhatsApp
                  </a>
                </div>
              </div>

              {/* Doctor 2: Dr. B. Sarada Devi */}
              <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-slate-700/90 hover:border-sky-500/60 transition-all flex flex-col items-center text-center space-y-3 shadow-lg group">
                {/* Doctor Photo in Rounded Square Frame */}
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden bg-slate-800 border-2 border-white/80 shadow-md relative group-hover:scale-105 transition-transform duration-300">
                  <img
                    src="/images/doctors/dr-sarada-portrait.jpg"
                    alt="Dr. B. Sarada Devi"
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                <div className="space-y-1 w-full">
                  <h3 className="font-extrabold text-white text-base sm:text-lg tracking-tight group-hover:text-sky-400 transition-colors">
                    Dr. B. Sarada Devi
                  </h3>
                  <div className="text-xs font-bold text-sky-400 uppercase tracking-wide">
                    Obstetrician & Gynaecologist
                  </div>
                  <p className="text-[11px] text-slate-300 font-medium leading-snug">
                    MBBS, MS (OBG), FMAS, DMAS
                  </p>
                  <p className="text-[10px] text-slate-400 leading-tight">
                    Infertility Specialist • Laparoscopic Surgeon
                  </p>
                  <div className="pt-1">
                    <span className="text-[9px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                      Reg. No.: APAMC/FMR/84332
                    </span>
                  </div>
                </div>

                {/* Subtle Schedule & WhatsApp Quick Reach */}
                <div className="w-full pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1 text-slate-300">
                    <Clock className="w-3.5 h-3.5 text-sky-400" />
                    Mon - Sat OPD
                  </span>
                  <a
                    href={`https://wa.me/${HOSPITAL_INFO.whatsappNumber}?text=Hello%20Dr.%20B.%20Sarada%20Devi,%20I%20have%20an%20inquiry%20regarding%20maternity%20care.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#25D366] hover:underline font-semibold flex items-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-[#25D366]" />
                    WhatsApp
                  </a>
                </div>
              </div>

            </div>

            {/* Doctor 3 / Cardiologist Mini Strip */}
            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-700/80 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-800 border border-slate-600 shrink-0">
                  <img
                    src="/images/doctors/dr-cardiologist-portrait.jpg"
                    alt="Cardiologist"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div>
                  <div className="font-bold text-white text-xs">Cardiologist & Cardiac Care</div>
                  <div className="text-[11px] text-slate-300">MBBS, MD (General Medicine), DM (Cardiology) • 2D Echo & ECG</div>
                </div>
              </div>
              <span className="text-[11px] text-sky-300 bg-sky-950/60 px-2.5 py-1 rounded-lg border border-sky-600/30">
                24/7 Cardiac Cover
              </span>
            </div>

            {/* Streamlined Action Bar: Simple Helpline & WhatsApp, no duplicate appointment buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs">
              <a
                href={`https://wa.me/${HOSPITAL_INFO.whatsappNumber}?text=Hello%20Sri%20Raghurama%20Hospitals,%20I%20would%20like%20to%20inquire%20about%20hospital%20services.`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold px-5 py-3 rounded-xl transition-all shadow-md text-xs sm:text-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>

              <a
                href={`tel:${HOSPITAL_INFO.emergencyPhone}`}
                className="inline-flex items-center gap-2 bg-slate-900/90 hover:bg-slate-800 text-white font-semibold px-4 py-3 rounded-xl border border-slate-700 transition-colors text-xs"
              >
                <Phone className="w-4 h-4 text-sky-400" />
                <span>24/7 Helpline: {HOSPITAL_INFO.emergencyPhone}</span>
              </a>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};

export default WhyChooseHospitalSection;
