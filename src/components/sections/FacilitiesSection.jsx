import React from 'react';
import {
  Building,
  CheckCircle2,
  Sparkles,
  Shield,
  Activity,
  BedDouble
} from 'lucide-react';
import { SafeImage } from '../common/SafeImage';
import { useImageContext } from '../../context/ImageContext';
import { FACILITIES } from '../../data/hospitalData';

export const FacilitiesSection = () => {
  const { resolveImage } = useImageContext();

  return (
    <section id="facilities" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Building className="w-3.5 h-3.5 text-emerald-600" />
            Infrastructure & Technology
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Advanced Hospital Facilities
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Engineered to stringent clinical safety standards with aseptic surgical suites, sterile intensive care nurseries, and compassionate recovery rooms.
          </p>
        </div>

        {/* Facilities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FACILITIES.map((fac) => {
            const imgPath = resolveImage('facilities', fac.registryKey);

            return (
              <div
                key={fac.id}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col group"
              >
                {/* Facility Image via Centralized Registry */}
                <div className="relative overflow-hidden aspect-[16/9] bg-slate-100">
                  <SafeImage
                    src={fac.image || imgPath}
                    alt={fac.alt || fac.title}
                    aspectRatio="aspect-[16/9]"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="font-bold text-base leading-tight drop-shadow-sm">
                      {fac.title}
                    </h3>
                    <p className="text-xs text-emerald-300 font-medium">
                      {fac.titleTe}
                    </p>
                  </div>
                </div>

                {/* Facility Details */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {fac.desc}
                  </p>

                  {/* Highlights */}
                  <div className="space-y-1.5 pt-3 border-t border-slate-100">
                    <span className="text-[11px] font-bold text-slate-900 uppercase tracking-wider block mb-1">
                      Key Highlights:
                    </span>
                    {fac.highlights.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2">
                    <span className="inline-block text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100">
                      Standard Quality Monitored
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default FacilitiesSection;
