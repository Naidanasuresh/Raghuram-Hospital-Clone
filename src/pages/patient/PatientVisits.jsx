// src/pages/patient/PatientVisits.jsx
// "My Hospital Visits": appointments where the patient actually reported to the hospital.

import React from 'react';
import { Hospital, LogIn, ChevronRight } from 'lucide-react';
import { listAppointmentsForUhid, STATUS } from '../../services/portal/appointments';
import { formatDateLong, formatTime, formatDateTime } from '../../services/portal/dates';
import { getSpeciality } from '../../data/portal/specialities';
import { Link } from '../../context/RouterContext';
import { useStoreVersion } from '../../hooks/usePortal';
import { AppointmentStatusBadge } from '../../components/portal/StatusBadge';
import { PageTitle, Card, EmptyState } from '../../components/portal/ui';

const VISITED = new Set([STATUS.CHECKED_IN, STATUS.WAITING, STATUS.IN_CONSULTATION, STATUS.COMPLETED]);

export const PatientVisits = ({ patient }) => {
  useStoreVersion();
  const visits = listAppointmentsForUhid(patient.uhid).filter((a) => VISITED.has(a.status));
  const checkInAt = (a) => a.statusHistory.find((h) => h.status === STATUS.CHECKED_IN)?.at;

  return (
    <div>
      <PageTitle eyebrow="Patient portal" title="My Hospital Visits" subtitle="Every OPD visit where you checked in at the hospital." />
      {visits.length === 0 ? (
        <Card><EmptyState icon={Hospital} title="No hospital visits yet">Visits appear here once you check in at the reception for an appointment.</EmptyState></Card>
      ) : (
        <div className="surface overflow-hidden">
          <div className="hidden md:grid grid-cols-[1.2fr_1.3fr_1fr_1fr_24px] gap-4 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#6B6A72] border-b border-[#E7E3DC]">
            <span>Visit date</span><span>Doctor</span><span>Checked in</span><span>Status</span><span />
          </div>
          <ul className="divide-y divide-[#E7E3DC] dark:divide-[#2E2A27]">
            {visits.map((a) => (
              <li key={a.id}>
                <Link to={`/patient/appointments/${a.id}`} className="grid md:grid-cols-[1.2fr_1.3fr_1fr_1fr_24px] gap-1 md:gap-4 items-center px-5 py-4 hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] transition-colors group">
                  <span>
                    <span className="block text-sm font-semibold text-[#1C1917]">{formatDateLong(a.date)}</span>
                    <span className="block text-xs text-[#6B6A72]">{formatTime(a.time)} · ID {a.id}</span>
                  </span>
                  <span>
                    <span className="block text-sm text-[#1C1917]">{a.doctorName}</span>
                    <span className="block text-xs text-[#6B6A72]">{getSpeciality(a.specialityId)?.name}{a.consultation?.diagnosis ? ` · ${a.consultation.diagnosis}` : ''}</span>
                  </span>
                  <span className="text-xs text-[#2A2A2E] inline-flex items-center gap-1.5"><LogIn className="w-3.5 h-3.5 text-[#B8643C]" />{checkInAt(a) ? formatDateTime(checkInAt(a)) : '—'}</span>
                  <span><AppointmentStatusBadge appointment={a} /></span>
                  <ChevronRight className="hidden md:block w-4 h-4 text-[#6B6A72] group-hover:text-[#B8643C]" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default PatientVisits;
