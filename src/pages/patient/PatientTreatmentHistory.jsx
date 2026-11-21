// src/pages/patient/PatientTreatmentHistory.jsx
// Chronological timeline of completed consultations.

import React from 'react';
import { History, Pill, CalendarClock, ArrowRight } from 'lucide-react';
import { listAppointmentsForUhid, STATUS } from '../../services/portal/appointments';
import { formatDateLong } from '../../services/portal/dates';
import { getSpeciality } from '../../data/portal/specialities';
import { Link } from '../../context/RouterContext';
import { useStoreVersion } from '../../hooks/usePortal';
import { PageTitle, Card, EmptyState } from '../../components/portal/ui';

export const PatientTreatmentHistory = ({ patient }) => {
  useStoreVersion();
  const entries = listAppointmentsForUhid(patient.uhid).filter((a) => a.status === STATUS.COMPLETED);

  return (
    <div>
      <PageTitle eyebrow="Patient portal" title="Treatment History" subtitle="Diagnoses, advice and medicines from each completed consultation." />
      {entries.length === 0 ? (
        <Card><EmptyState icon={History} title="No completed consultations yet" /></Card>
      ) : (
        <ol className="relative border-l-2 border-[#E7E3DC] dark:border-[#2E2A27] ml-3 space-y-6">
          {entries.map((a) => {
            const c = a.consultation;
            return (
              <li key={a.id} className="pl-6 relative">
                <span className="absolute -left-[9px] top-5 w-4 h-4 rounded-full bg-[#B8643C] ring-4 ring-[#FAF7F2] dark:ring-[#141312]" />
                <div className="surface p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#B8643C]">{formatDateLong(a.date)}</p>
                      <h3 className="font-serif text-xl font-bold text-[#1C1917] mt-0.5">{c?.diagnosis || 'Consultation completed'}</h3>
                      <p className="text-xs text-[#6B6A72]">{a.doctorName} · {getSpeciality(a.specialityId)?.name}</p>
                    </div>
                    <Link to={`/patient/appointments/${a.id}`} className="text-xs font-semibold text-[#B8643C] hover:underline inline-flex items-center gap-1 shrink-0">
                      Appointment {a.id} <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                  {c ? (
                    <div className="mt-4 grid sm:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-xs font-semibold text-[#6B6A72] uppercase tracking-wider">Advice</p>
                        <p className="text-[#2A2A2E] mt-1">{c.advice || '—'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#6B6A72] uppercase tracking-wider flex items-center gap-1"><Pill className="w-3 h-3" /> Medicines</p>
                        <p className="text-[#2A2A2E] mt-1">{c.prescription.length ? c.prescription.map((r) => r.medicine).join(', ') : 'None'}</p>
                      </div>
                      {c.followUpDate && (
                        <p className="sm:col-span-2 text-xs text-[#2A2A2E] inline-flex items-center gap-1.5">
                          <CalendarClock className="w-3.5 h-3.5 text-[#B8643C]" /> Follow-up advised on {formatDateLong(c.followUpDate)}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-[#6B6A72] mt-3">The doctor has not added consultation notes.</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
};

export default PatientTreatmentHistory;
