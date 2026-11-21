import React from 'react';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Calendar
} from 'lucide-react';
import { SafeImage } from '../common/SafeImage';
import { useImageContext } from '../../context/ImageContext';
import { SERVICES } from '../../data/hospitalData';

export const ServicesSection = ({ onOpenAppointment }) => {
  const { resolveImage } = useImageContext();

  return (
    <section id="services" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
            <Sparkles className="w-3.5 h-3.5 text-sky-600" />
            Specialized Care & Treatments
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Our Healthcare Services
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Delivering advanced clinical protocols across pregnancy, maternal wellness, child healthcare, and minimally invasive general surgeries.
          </p>
        </div>

        {/* Services Grid (All 11 Healthcare Services) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {SERVICES.map((srv) => {
            const imgPath = resolveImage('services', srv.registryKey);

            return (
              <div
                key={srv.id}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col group"
              >
                {/* Service Image via Centralized Registry */}
                <div className="relative overflow-hidden aspect-[4/3] bg-slate-100">
                  <SafeImage
                    src={imgPath}
                    alt={srv.title}
                    aspectRatio="aspect-[4/3]"
                    className="w-full group-hover:scale-105 transition-transform duration-500"
                  />
                  {srv.badge && (
                    <div className="absolute top-2.5 right-2.5 bg-slate-900/80 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[10px] font-semibold text-sky-300 border border-slate-700">
                      {srv.badge}
                    </div>
                  )}
                </div>

                {/* Service Details */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-slate-900 text-base group-hover:text-sky-600 transition-colors">
                      {srv.title}
                    </h3>
                    <p className="text-xs font-semibold text-sky-700">
                      {srv.titleTe}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 pt-1">
                      {srv.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() => onOpenAppointment(srv.id)}
                      className="text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1 group-hover:underline"
                    >
                      Inquire Details
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                    </button>
                    <span className="text-[10px] text-slate-400 font-medium bg-slate-50 px-2 py-0.5 rounded">
                      Available
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Aarogyasri Prompt Banner */}
        <div className="mt-12 bg-gradient-to-r from-[#0a2540] to-[#0c3660] rounded-2xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/20 text-sky-300 border border-sky-400/30">
              <ShieldCheck className="w-4 h-4 text-sky-400" />
              100% Cashless Government Scheme
            </div>
            <h3 className="text-xl sm:text-2xl font-bold">
              Are you eligible for Dr. YSR Aarogyasri Cashless Treatment?
            </h3>
            <p className="text-sm text-sky-100 max-w-2xl">
              Sri Raghurama Hospital offers full cashless treatment for qualifying white ration card and Aarogyasri health card holders.
            </p>
          </div>

          <a
            href="#aarogyasri"
            className="shrink-0 bg-white hover:bg-sky-50 text-slate-900 font-bold px-6 py-3 rounded-xl text-sm shadow-md transition-colors"
          >
            Check Aarogyasri Details
          </a>
        </div>

      </div>
    </section>
  );
};

export default ServicesSection;
