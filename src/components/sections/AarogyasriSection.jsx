import React from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  FileText,
  CreditCard,
  PhoneCall,
  HeartHandshake,
  AlertCircle
} from 'lucide-react';
import { SafeImage } from '../common/SafeImage';
import { useImageContext } from '../../context/ImageContext';
import { HOSPITAL_INFO } from '../../data/hospitalData';

export const AarogyasriSection = () => {
  const { resolveImage } = useImageContext();
  const aarogyasriImg = resolveImage('departments', 'aarogyasri');

  const coveredProcedures = [
    "Normal & Caesarean Deliveries (ప్రసవాలు)",
    "Laparoscopic Hysterectomy (గర్భసంచి ఆపరేషన్లు)",
    "Gallbladder Stone Surgery (పిత్తాశయ రాళ్ల తొలగింపు)",
    "Appendectomy (అపెండిక్స్ సర్జరీ)",
    "Hernia Repair (హెర్నియా శస్త్రచికిత్సలు)",
    "Pediatric Inpatient Treatments (శిశు సంరక్షణ చికిత్సలు)",
    "Emergency Trauma & Casualty Care",
    "Post-Operative Free Medications & Follow-ups"
  ];

  const documentsNeeded = [
    "Dr. YSR Aarogyasri Card or BPL Rice Card",
    "Aadhaar Card of the Patient (and Attendant)",
    "Prior Medical Records / Ultrasound Scans (if available)",
    "Active Registered Mobile Number for OTP Verification"
  ];

  return (
    <section id="aarogyasri" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-300">
            <ShieldCheck className="w-4 h-4 text-sky-700" />
            Government Empaneled Healthcare
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Dr. YSR Aarogyasri Cashless Services
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Sri Raghurama Hospital is fully empaneled under the Andhra Pradesh Dr. YSR Aarogyasri Health Care Trust. Eligible families receive 100% cashless high-quality clinical and surgical care.
          </p>
        </div>

        {/* Content Box */}
        <div className="bg-gradient-to-br from-[#0a2540] via-[#0c3660] to-[#071d33] rounded-3xl p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden">
          
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-sky-500 rounded-full blur-3xl opacity-15 pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
            
            {/* Left Column: Key Features */}
            <div className="lg:col-span-7 space-y-6">
              
              <div className="space-y-2">
                <span className="text-xs uppercase font-bold tracking-widest text-sky-300">
                  Aarogyasri Hospital Code: {HOSPITAL_INFO.aarogyasriCode}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  Zero Out-of-Pocket Expense for Covered Treatments
                </h3>
                <p className="text-sm text-sky-100 leading-relaxed">
                  Our hospital features a dedicated Aarogyasri Help Desk staffed by trained Aarogyasri Mitras who assist with admission approvals, digital biometrics, cashless billing, free food, and medicines.
                </p>
              </div>

              {/* Covered Procedures */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-sky-200">
                  Major Procedures Covered:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {coveredProcedures.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-slate-900/60 p-2.5 rounded-lg border border-slate-700/60">
                      <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                      <span className="text-slate-100 font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Required Documents */}
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-sky-200">
                  Documents Required at Admission Desk:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-sky-100">
                  {documentsNeeded.map((doc, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span>{doc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Helpline */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href={`tel:${HOSPITAL_INFO.receptionPhone}`}
                  className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-bold px-5 py-3 rounded-xl transition-colors text-xs sm:text-sm shadow-md"
                >
                  <PhoneCall className="w-4 h-4" />
                  Contact Aarogyasri Desk: {HOSPITAL_INFO.receptionPhone}
                </a>
              </div>

            </div>

            {/* Right Column: Visual Desk & Card Image */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl overflow-hidden border border-sky-500/30 shadow-xl bg-slate-950">
                <SafeImage
                  src={aarogyasriImg}
                  alt="Dr. YSR Aarogyasri Help Desk"
                  aspectRatio="aspect-[4/3]"
                  className="w-full"
                />
                <div className="p-4 bg-slate-950 text-xs text-slate-300 border-t border-slate-800">
                  <div className="font-bold text-white mb-0.5">Aarogyasri Mitras Reception Desk</div>
                  <div className="text-[11px] text-sky-400">Available 24 Hours for Patient Admission Verification</div>
                </div>
              </div>

              {/* Quick Info Box */}
              <div className="bg-slate-900/70 border border-slate-700/70 rounded-xl p-4 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-sky-300">
                  <CreditCard className="w-4 h-4" />
                  What is included in Aarogyasri Cashless Package?
                </div>
                <ul className="text-slate-300 space-y-1 list-disc list-inside text-[11px] leading-relaxed">
                  <li>Consultation and diagnostics related to the therapy</li>
                  <li>Hospitalization, OT charges, medicines, and consumables</li>
                  <li>Free diet/food for patient during in-hospital stay</li>
                  <li>Post-discharge follow-up medications for up to 10 days</li>
                </ul>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};

export default AarogyasriSection;
