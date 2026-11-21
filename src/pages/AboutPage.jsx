import React from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  HeartPulse,
  Award,
  Users,
  Clock,
  CheckCircle2,
  Calendar,
  Building,
  Activity,
  ArrowRight,
  MapPin
} from 'lucide-react';
import { HOSPITAL_INFO, FACILITIES } from '../data/hospitalData';
import { Reveal, RevealImage } from '../components/common/Reveal';

export const AboutPage = ({ onNavigate, onOpenAppointment }) => {
  return (
    <div className="w-full bg-[#FAF7F2] text-[#2A2A2E] min-h-screen">
      
      {/* 1. Header Banner */}
      <section className="bg-[#1C1917] text-white py-16 sm:py-20 lg:py-24 border-b border-[#2E2A27]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="max-w-3xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-[#D4805A] bg-[#2E2A27]/60 px-3 py-1 rounded-md border border-[#2E2A27] inline-block mb-3.5">
              About Sri Raghurama Multi Speciality Hospital
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
              Compassionate Healthcare, Trusted Medical Leadership
            </h1>
            <p className="text-slate-300 text-base sm:text-lg mt-4 leading-relaxed font-light">
              Located in Prathipadu (near Kakinada), Sri Raghurama Multi Speciality Hospital is a premier multi-speciality medical centre dedicated to providing ethical, modern, and comprehensive healthcare services for the entire family.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 2. Hospital Story & Building Overview */}
      <section className="py-10 sm:py-12 lg:py-16 bg-white border-b border-[#E7E3DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Building Image */}
            <div className="lg:col-span-5">
              <Reveal>
                <div className="rounded-lg overflow-hidden shadow-soft-lg border border-[#E7E3DC] bg-white group">
                  <RevealImage
                    src="/images/hospital/sri-raghurama-building-original.jpg"
                    alt="Sri Raghurama Multi Speciality Hospital Campus - Prathipadu (near Kakinada)"
                    className="w-full h-[420px] object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </Reveal>
            </div>

            {/* Narrative */}
            <div className="lg:col-span-7 space-y-5">
              <Reveal>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8643C]">
                  <MapPin className="w-4 h-4 text-[#B8643C]" />
                  <span>Prathipadu (near Kakinada), Kakinada District</span>
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] tracking-tight mt-1">
                  Dedicated to Patient Well-being Since 2014
                </h2>
              </Reveal>

              <Reveal delay={0.1}>
                <p className="text-[#6B6A72] text-sm sm:text-base leading-relaxed">
                  Sri Raghurama Multi Speciality Hospital was founded with a unified vision: to create a trusted medical sanctuary where clinical precision meets human warmth. Located centrally on Main Road in Prathipadu (near Kakinada), our hospital serves thousands of families each year with cutting-edge inpatient, surgical, and diagnostic care.
                </p>
              </Reveal>

              <Reveal delay={0.15}>
                <p className="text-[#6B6A72] text-sm sm:text-base leading-relaxed">
                  From high-risk pregnancies and neonatal intensive care (Level-II NICU) to minimally invasive laparoscopic surgery, joint replacements, neurology, urology, and 24/7 cardiac emergency triage, we maintain rigorous safety benchmarks and transparent treatment protocols.
                </p>
              </Reveal>

              <Reveal delay={0.2}>
                <div className="grid grid-cols-2 gap-5 pt-3">
                  <div className="bg-[#FAF7F2] p-5 rounded-lg border border-[#E7E3DC]">
                    <p className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917]">25,000+</p>
                    <p className="text-xs text-[#6B6A72] font-medium tracking-wide mt-1">Families Treated</p>
                  </div>
                  <div className="bg-[#FAF7F2] p-5 rounded-lg border border-[#E7E3DC]">
                    <p className="font-serif text-2xl sm:text-3xl font-bold text-[#B8643C]">24/7 Cover</p>
                    <p className="text-xs text-[#6B6A72] font-medium tracking-wide mt-1">Casualty & Emergencies</p>
                  </div>
                </div>
              </Reveal>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Leadership Spotlight (Dr. B. Sarada Devi & Dr. I.A. Raghuram) */}
      <section className="py-10 sm:py-12 lg:py-16 bg-[#FAF7F2] border-b border-[#E7E3DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#B8643C]">
                Medical Directors & Founders
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1C1917] tracking-tight mt-1">
                Experienced Clinical Leadership
              </h2>
              <p className="text-[#6B6A72] text-sm sm:text-base mt-2">
                Guided by experienced senior doctors with international credentials and decades of patient care expertise in Prathipadu (near Kakinada).
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            
            {/* Dr. B. Sarada Devi */}
            <Reveal delay={0.12}>
              <div className="card-premium p-6 sm:p-7 flex flex-col justify-between h-full bg-white">
                <div>
                  <div className="flex items-center gap-5 mb-5">
                    <div className="w-24 h-28 rounded-lg overflow-hidden border border-[#E7E3DC] shrink-0 shadow-soft-sm bg-stone-100">
                      <img
                        src="/images/doctors/dr-sarada-portrait.jpg"
                        alt="Dr. B. Sarada Devi"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-[#1C1917]">
                        Dr. B. Sarada Devi
                      </h3>
                      <p className="text-xs font-semibold text-[#B8643C] mt-0.5">
                        MS (OBG), FMAS, DMAS
                      </p>
                      <p className="text-xs text-[#6B6A72] font-medium mt-1">
                        Obstetrician, Gynaecologist, Laparoscopic Surgeon & Infertility Specialist
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Reg. No: APAMC/FMR/84332
                      </p>
                    </div>
                  </div>

                  <p className="text-[#6B6A72] text-xs sm:text-sm leading-relaxed mb-5">
                    With over 15 years of dedicated surgical and clinical practice, Dr. B. Sarada Devi has successfully delivered thousands of healthy babies, specializing in painless normal labor, high-risk pregnancies, and minimally invasive laparoscopic surgeries.
                  </p>

                  <div className="space-y-2 text-xs text-[#6B6A72]">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#B8643C] shrink-0" />
                      <span>Specialist in Painless Normal Delivery & Labor Care</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#B8643C] shrink-0" />
                      <span>Advanced Minimally Invasive Laparoscopic Surgeries</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#B8643C] shrink-0" />
                      <span>Infertility Counseling, PCOD & Hormonal Health</span>
                    </div>
                  </div>
                </div>

                <div className="pt-5 mt-5 border-t border-[#E7E3DC]">
                  <button
                    onClick={() => onOpenAppointment('obgyn', 'Dr. B. Sarada Devi')}
                    className="btn-premium-accent w-full py-3 text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    Book OPD with Dr. Sarada Devi
                  </button>
                </div>
              </div>
            </Reveal>

            {/* Dr. I.A. Raghuram */}
            <Reveal delay={0.24}>
              <div className="card-premium p-6 sm:p-7 flex flex-col justify-between h-full bg-white">
                <div>
                  <div className="flex items-center gap-5 mb-5">
                    <div className="w-24 h-28 rounded-lg overflow-hidden border border-[#E7E3DC] shrink-0 shadow-soft-sm bg-stone-100">
                      <img
                        src="/images/doctors/dr-raghuram-portrait.jpg"
                        alt="Dr. I.A. Raghuram"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-[#1C1917]">
                        Dr. I.A. Raghuram
                      </h3>
                      <p className="text-xs font-semibold text-[#B8643C] mt-0.5">
                        MD (Paediatrics), Fellowship in Neonatology, PGPM (Boston USA)
                      </p>
                      <p className="text-xs text-[#6B6A72] font-medium mt-1">
                        Chief Consultant Paediatrician & Neonatologist
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Reg. No: 65862
                      </p>
                    </div>
                  </div>

                  <p className="text-[#6B6A72] text-xs sm:text-sm leading-relaxed mb-5">
                    Trained internationally with postgraduate pediatric management at Boston University, USA, Dr. I.A. Raghuram provides exemplary neonatal intensive care for preterm newborns, childhood emergency management, and cold-chain vaccination protocols.
                  </p>

                  <div className="space-y-2 text-xs text-[#6B6A72]">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#B8643C] shrink-0" />
                      <span>Director, Level-II Neonatal Intensive Care Unit (NICU)</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#B8643C] shrink-0" />
                      <span>Management of Preterm & Low-Birth-Weight Infants</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#B8643C] shrink-0" />
                      <span>WHO-Standard Cold-Chain Childhood Immunizations</span>
                    </div>
                  </div>
                </div>

                <div className="pt-5 mt-5 border-t border-[#E7E3DC]">
                  <button
                    onClick={() => onOpenAppointment('pediatrics', 'Dr. I.A. Raghuram')}
                    className="btn-premium-accent w-full py-3 text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    Book OPD with Dr. Raghuram
                  </button>
                </div>
              </div>
            </Reveal>

          </div>

        </div>
      </section>

      {/* 4. Core Values (4 Cards with 0.12s Stagger) */}
      <section className="py-10 sm:py-12 lg:py-16 bg-white border-b border-[#E7E3DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#B8643C]">
                Our Philosophy
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1C1917] tracking-tight mt-1">
                Guiding Principles of Our Care
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            <Reveal delay={0}>
              <div className="card-premium p-7 space-y-3 h-full">
                <div className="w-12 h-12 rounded-lg bg-[#FAF7F2] border border-[#E7E3DC] flex items-center justify-center text-[#B8643C]">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#1C1917]">Compassionate Focus</h3>
                <p className="text-xs text-[#6B6A72] leading-relaxed">
                  Treating every patient and family with empathy, active listening, and gentle clinical attention.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <div className="card-premium p-7 space-y-3 h-full">
                <div className="w-12 h-12 rounded-lg bg-[#FAF7F2] border border-[#E7E3DC] flex items-center justify-center text-[#B8643C]">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#1C1917]">Clinical Integrity</h3>
                <p className="text-xs text-[#6B6A72] leading-relaxed">
                  Evidence-based medical decisions with complete diagnostic transparency and honest recommendations.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.24}>
              <div className="card-premium p-7 space-y-3 h-full">
                <div className="w-12 h-12 rounded-lg bg-[#FAF7F2] border border-[#E7E3DC] flex items-center justify-center text-[#B8643C]">
                  <Activity className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#1C1917]">Advanced Infrastructure</h3>
                <p className="text-xs text-[#6B6A72] leading-relaxed">
                  Modular laminar-flow operation theatres, high-definition 4D ultrasound, and computerized pathology.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.36}>
              <div className="card-premium p-7 space-y-3 h-full">
                <div className="w-12 h-12 rounded-lg bg-[#FAF7F2] border border-[#E7E3DC] flex items-center justify-center text-[#B8643C]">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#1C1917]">24/7 Availability</h3>
                <p className="text-xs text-[#6B6A72] leading-relaxed">
                  Round-the-clock emergency casualty in Prathipadu with resident medical officers and prompt response.
                </p>
              </div>
            </Reveal>
          </div>

        </div>
      </section>

      {/* 5. Bottom Call to Action */}
      <section className="bg-[#1C1917] text-white py-10 sm:py-12 lg:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3.5">
          <Reveal>
            <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold">
              Ready to Schedule a Consultation?
            </h3>
            <p className="text-sm text-slate-300 max-w-xl mx-auto font-light mt-2">
              Book an appointment online with our senior consultants or reach our 24/7 emergency casualty desk in Prathipadu (near Kakinada).
            </p>
            <div className="pt-3 flex flex-wrap justify-center gap-3.5">
              <button
                onClick={() => onOpenAppointment()}
                className="btn-premium-accent px-5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Book Appointment Now
              </button>
              <button
                onClick={() => onNavigate('contact')}
                className="btn-premium-outline px-5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer"
              >
                View Prathipadu Location
              </button>
            </div>
          </Reveal>
        </div>
      </section>

    </div>
  );
};

export default AboutPage;
