// src/pages/portal/SpecialitiesPage.jsx
// Speciality selection and doctor directory. Routes: /specialities and /specialities/:id

import React, { useMemo, useState } from 'react';
import { Search, Phone, ArrowRight } from 'lucide-react';
import { SPECIALITIES, getSpeciality } from '../../data/portal/specialities';
import { listDoctors } from '../../data/portal/doctors';
import { HOSPITAL_INFO } from '../../data/hospitalData';
import { useRouter } from '../../context/RouterContext';
import { DoctorCard } from '../../components/portal/DoctorCard';
import { SpecialityIcon } from '../../components/portal/SpecialityIcon';
import { Input, EmptyState, cx } from '../../components/portal/ui';
import { useStoreVersion } from '../../hooks/usePortal';

export const SpecialitiesPage = ({ specialityId }) => {
  useStoreVersion();
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const active = getSpeciality(specialityId);
  const DOCTORS = listDoctors({ onlineOnly: true });

  const doctors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DOCTORS.filter((d) => (!active || d.specialityId === active.id))
      .filter((d) => !q || `${d.name} ${d.designation} ${d.qualifications}`.toLowerCase().includes(q));
  }, [active, query, DOCTORS]);

  return (
    <div className="bg-[#FAF7F2] min-h-screen">
      <section className="border-b border-[#E7E3DC] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B8643C]">Book an OPD consultation</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#1C1917] tracking-tight mt-1">Choose a speciality</h1>
          <p className="text-sm sm:text-base text-[#6B6A72] mt-2 max-w-2xl">
            Pick the care you need, choose a specialist and reserve a time slot online. Booking takes about two minutes.
          </p>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <button
              type="button"
              onClick={() => navigate('/specialities')}
              className={cx(
                'surface surface-hover text-left p-4 cursor-pointer',
                !active && '!border-[#B8643C] ring-2 ring-[#B8643C]/15',
              )}
            >
              <p className="font-semibold text-sm text-[#1C1917]">All specialities</p>
              <p className="text-xs text-[#6B6A72] mt-0.5">{DOCTORS.length} doctors</p>
            </button>
            {SPECIALITIES.map((s) => {
              const selected = active?.id === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => navigate(`/specialities/${s.id}`)}
                  aria-pressed={selected}
                  className={cx(
                    'surface surface-hover text-left p-4 cursor-pointer group',
                    selected && '!border-[#B8643C] ring-2 ring-[#B8643C]/15',
                  )}
                >
                  <span className={cx(
                    'w-9 h-9 rounded-lg flex items-center justify-center mb-2 transition-colors',
                    selected ? 'bg-[#B8643C] text-white' : 'bg-[#B8643C]/10 text-[#B8643C] group-hover:bg-[#B8643C] group-hover:text-white',
                  )}>
                    <SpecialityIcon speciality={s} className="w-4 h-4" />
                  </span>
                  <p className="font-semibold text-sm text-[#1C1917]">{s.name}</p>
                  <p className="text-xs text-[#6B6A72] mt-0.5">{DOCTORS.filter((d) => d.specialityId === s.id).length} doctors</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-3xl font-bold text-[#1C1917]">{active ? active.name : 'All specialists'}</h2>
            <p className="text-sm text-[#6B6A72] mt-1 max-w-2xl">
              {active ? active.description : 'Senior consultants across cardiology, neurology, orthopaedics, dermatology and general medicine.'}
            </p>
            {active && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {active.conditions.map((c) => (
                  <span key={c} className="chip bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] text-[#2A2A2E]">{c}</span>
                ))}
              </div>
            )}
          </div>
          <div className="relative md:w-72 shrink-0">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B6A72]" />
            <Input type="text" placeholder="Search doctor by name" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" aria-label="Search doctors" />
          </div>
        </div>

        {doctors.length === 0 ? (
          <div className="surface"><EmptyState icon={Search} title="No doctors match your search">Try a different name or speciality.</EmptyState></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {doctors.map((d, i) => (
              <DoctorCard key={d.id} doctor={d} index={i} onBook={(doc) => navigate(`/book/${doc.id}`)} />
            ))}
          </div>
        )}

        <div className="mt-10 surface p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-[#1C1917]">Looking for Obstetrics, Paediatrics, Surgery, Urology or ENT?</p>
            <p className="text-sm text-[#6B6A72] mt-0.5">Online booking covers the five specialities above. For other departments, please call reception.</p>
          </div>
          <a href={`tel:${HOSPITAL_INFO.emergencyPhone}`} className="btn-premium-outline inline-flex items-center justify-center gap-2 px-5 min-h-[44px] text-sm font-semibold shrink-0">
            <Phone className="w-4 h-4 text-[#B8643C]" /> {HOSPITAL_INFO.emergencyPhone} <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>
    </div>
  );
};

export default SpecialitiesPage;
