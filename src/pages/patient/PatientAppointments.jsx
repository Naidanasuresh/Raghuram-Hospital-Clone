// src/pages/patient/PatientAppointments.jsx

import React, { useState } from 'react';
import { CalendarDays, CalendarPlus } from 'lucide-react';
import { listAppointmentsForUhid, effectiveStatus, isUpcoming, STATUS } from '../../services/portal/appointments';
import { useRouter } from '../../context/RouterContext';
import { useStoreVersion } from '../../hooks/usePortal';
import { AppointmentListItem } from '../../components/portal/AppointmentListItem';
import { PageTitle, Tabs, Card, EmptyState, Button } from '../../components/portal/ui';

const CLOSED = new Set([STATUS.CANCELLED, STATUS.EXPIRED, STATUS.NO_SHOW]);

export const PatientAppointments = ({ patient }) => {
  useStoreVersion();
  const { navigate } = useRouter();
  const [tab, setTab] = useState('upcoming');
  const all = listAppointmentsForUhid(patient.uhid);

  const groups = {
    upcoming: all.filter((a) => !CLOSED.has(effectiveStatus(a)) && isUpcoming(a)).reverse(),
    past: all.filter((a) => !CLOSED.has(effectiveStatus(a)) && !isUpcoming(a)),
    closed: all.filter((a) => CLOSED.has(effectiveStatus(a))),
  };
  const shown = groups[tab];

  return (
    <div>
      <PageTitle
        eyebrow="Patient portal"
        title="My Appointments"
        subtitle={`Appointments for ${patient.title} ${patient.fullName} (UHID ${patient.uhid}).`}
        action={<Button icon={CalendarPlus} onClick={() => navigate('/specialities')}>Book new</Button>}
      />
      <Tabs
        className="mb-5"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'upcoming', label: 'Upcoming', count: groups.upcoming.length },
          { value: 'past', label: 'Past', count: groups.past.length },
          { value: 'closed', label: 'Cancelled / Unpaid / No-show', count: groups.closed.length },
        ]}
      />
      {shown.length === 0 ? (
        <Card>
          <EmptyState icon={CalendarDays} title={tab === 'upcoming' ? 'No upcoming appointments' : 'Nothing here yet'} action={tab === 'upcoming' && <Button icon={CalendarPlus} onClick={() => navigate('/specialities')}>Book an appointment</Button>} />
        </Card>
      ) : (
        <div className="space-y-3">
          {shown.map((a) => <AppointmentListItem key={a.id} appointment={a} to={`/patient/appointments/${a.id}`} />)}
        </div>
      )}
    </div>
  );
};

export default PatientAppointments;
