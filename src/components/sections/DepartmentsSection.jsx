import React from 'react';
import {
  HeartPulse,
  Baby,
  Activity,
  Stethoscope,
  FlaskConical,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Heart
} from 'lucide-react';
import { SafeImage } from '../common/SafeImage';
import { useImageContext } from '../../context/ImageContext';
import { DEPARTMENTS } from '../../data/hospitalData';

export const DepartmentsSection = ({ onOpenAppointment }) => {
  const { resolveImage } = useImageContext();

  const getIcon = (iconName) => {
    switch (iconName) {
      case 'HeartPulse': return <HeartPulse className="w-5 h-5 text-sky-600" />;
      case 'Baby': return <Baby className="w-5 h-5 text-sky-600" />;
      case 'Heart': return <Heart className="w-5 h-5 text-sky-600" />;
      case 'Activity': return <Activity className="w-5 h-5 text-sky-600" />;
      case 'FlaskConical': return <FlaskConical className="w-5 h-5 text-sky-600" />;
      case 'ShieldCheck': return <ShieldCheck className="w-5 h-5 text-sky-600" />;
      default: return <HeartPulse className="w-5 h-5 text-sky-600" />;
    }
  };

  return (
    <section id="departments" className="py-20 bg-slate-50 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-300">
            <HeartPulse className="w-3.5 h-3.5 text-sky-700" />
            Clinical Specialities
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Comprehensive Medical Departments
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Multi-disciplinary medical wings outfitted with modern diagnostics, dedicated nursing personnel, and continuous specialist supervision.
          </p>
        </div>

        {/* Departments Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {DEPARTMENTS.map((dept) => {
            const imgPath = resolveImage('departments', dept.registryKey);

            return (
              <div
                key={dept.id}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col group"
              >
                {/* Department Image via Centralized Registry */}
                <div className="relative overflow-hidden">
                  <SafeImage
                    src={imgPath}
                    alt={dept.name}
                    aspectRatio="aspect-[16/10]"
                    className="w-full group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* Category Pill */}
                  <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-sky-300 border border-slate-700 flex items-center gap-1.5 shadow-sm">
                    {getIcon(dept.icon)}
                    <span>{dept.name.split('&')[0]}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-slate-900 group-hover:text-sky-600 transition-colors">
                      {dept.name}
                    </h3>
                    <p className="text-xs font-semibold text-sky-700">
                      {dept.nameTe}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed pt-1">
                      {dept.shortDesc}
                    </p>
                  </div>

                  {/* Bullet features */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    {dept.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>

                  {/* Clean Footer Strip */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() => onOpenAppointment(dept.id)}
                      className="text-xs font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1 group-hover:underline"
                    >
                      Inquire Timings
                      <ArrowRight className="w-3.5 h-3.5 ml-0.5 group-hover:translate-x-1 transition-transform" />
                    </button>
                    <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                      OPD Daily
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

export default DepartmentsSection;
