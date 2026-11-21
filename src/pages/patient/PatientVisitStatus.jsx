// src/pages/patient/PatientVisitStatus.jsx
// Live journey for confirmed upcoming / in-progress appointments. Updates instantly when
// the doctor changes the status (same tab or another tab in this browser).

import React from 'react';
import { Activity, CalendarPlus, ArrowRight, Radio } from 'lucide-react';
import { listAppointmentsForUhid, effectiveStatus, isUpcoming, STATUS_LABELS } from '../../services/portal/appointments';
import { formatDateLong, formatTime, formatDateTime } from '../../services/portal/dates';
import { useRouter } from '../../context/RouterContext';
import { useStoreVersion } from '../../hooks/usePortal';
import { VisitTracker } from '../../components/portal/VisitTracker';
import { AppointmentStatusBadge } from '../../components/portal/StatusBadge';
import { PageTitle, Card, CardHeader, EmptyState, Button } from '../../components/portal/ui';

export const PatientVisitStatus = ({ patient }) => {
  useStoreVersion();
  const { navigate } = useRouter();
  const active = listAppointmentsForUhid(patient.uhid)
    .filter((a) => a.paymentStatus === 'paid' && isUpcoming(a))
    .reverse();

  return (
    <div>
      <PageTitle
        eyebrow="Patient portal"
        title="My Visit Status"
        subtitle="Track each confirmed appointment from scheduled to completed."
        action={<span className="chip bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200"><Radio className="w-3 h-3 animate-pulse" /> Live</span>}
      />
      {active.length === 0 ? (
        <Card><EmptyState icon={Activity} title="No active visits" action={<Button icon={CalendarPlus} onClick={() => navigate('/specialities')}>Book an appointment</Button>}>Confirmed upcoming appointments are tracked here.</EmptyState></Card>
      ) : (
        <div className="space-y-5">
          {active.map((a) => {
            const last = a.statusHistory[a.statusHistory.length - 1];
            return (
              <Card key={a.id}>
                <CardHeader
                  icon={Activity}
                  title={`${a.doctorName} · ${formatTime(a.time)}`}
                  subtitle={`${formatDateLong(a.date)} · ${a.room} · Appointment ${a.id}`}
                  action={<AppointmentStatusBadge appointment={a} />}
                />
                <div className="p-5 sm:p-6 space-y-5">
                  <VisitTracker appointment={a} />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-[#6B6A72]">
                      Last update: <strong className="text-[#1C1917]">{STATUS_LABELS[effectiveStatus(a)]}</strong> by {last.by} · {formatDateTime(last.at)}
                    </p>
                    <Button size="sm" variant="outline" iconRight={ArrowRight} onClick={() => navigate(`/patient/appointments/${a.id}`)}>Details</Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PatientVisitStatus;
