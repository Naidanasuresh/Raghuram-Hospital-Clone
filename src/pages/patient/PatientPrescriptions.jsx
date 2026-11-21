// src/pages/patient/PatientPrescriptions.jsx

import React, { useState } from 'react';
import { Pill, ChevronDown } from 'lucide-react';
import { listAppointmentsForUhid } from '../../services/portal/appointments';
import { formatDateLong } from '../../services/portal/dates';
import { getDoctor } from '../../data/portal/doctors';
import { useStoreVersion } from '../../hooks/usePortal';
import { PrescriptionSheet } from '../../components/portal/Printable';
import { PageTitle, Card, EmptyState, cx } from '../../components/portal/ui';

export const PatientPrescriptions = ({ patient }) => {
  useStoreVersion();
  const withRx = listAppointmentsForUhid(patient.uhid).filter((a) => a.consultation?.prescription?.length);
  const [open, setOpen] = useState(withRx[0]?.id || null);

  return (
    <div>
      <PageTitle eyebrow="Patient portal" title="My Prescriptions" subtitle="Digital prescriptions written by your doctors. Uploaded prescription files are under Medical Records." />
      {withRx.length === 0 ? (
        <Card><EmptyState icon={Pill} title="No prescriptions yet">Prescriptions appear here after your doctor completes a consultation.</EmptyState></Card>
      ) : (
        <div className="space-y-3">
          {withRx.map((a) => (
            <div key={a.id} className="surface overflow-hidden">
              <button type="button" onClick={() => setOpen(open === a.id ? null : a.id)} aria-expanded={open === a.id}
                className="w-full flex items-center gap-4 p-4 sm:p-5 text-left cursor-pointer hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] transition-colors">
                <span className="w-10 h-10 rounded-lg bg-[#B8643C]/10 text-[#B8643C] flex items-center justify-center shrink-0"><Pill className="w-5 h-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-[#1C1917] truncate">{a.consultation.diagnosis || 'Consultation'}</span>
                  <span className="block text-xs text-[#6B6A72]">{a.doctorName} · {formatDateLong(a.date)} · {a.consultation.prescription.length} medicine{a.consultation.prescription.length > 1 ? 's' : ''}</span>
                </span>
                <ChevronDown className={cx('w-5 h-5 text-[#6B6A72] transition-transform', open === a.id && 'rotate-180')} />
              </button>
              {open === a.id && (
                <div className="p-4 sm:p-5 border-t border-[#E7E3DC] bg-[#FAF7F2]/60 dark:bg-transparent animate-fade-up">
                  <PrescriptionSheet appointment={a} patient={patient} doctor={getDoctor(a.doctorId)} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientPrescriptions;
