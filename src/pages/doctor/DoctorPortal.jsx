// src/pages/doctor/DoctorPortal.jsx
// Doctor portal shell and routes (/doctor/*). A doctor only ever sees their own appointments.

import React from 'react';
import { LayoutDashboard, CalendarDays, History, Shuffle } from 'lucide-react';
import { matchPath, useRouter } from '../../context/RouterContext';
import { useDoctorSession } from '../../hooks/usePortal';
import { logoutDoctor } from '../../services/portal/auth';
import { getSpeciality } from '../../data/portal/specialities';
import { PortalLayout } from '../../components/portal/PortalLayout';
import { DoctorAvatar } from '../../components/portal/DoctorAvatar';
import DoctorLoginPage from '../portal/DoctorLoginPage';
import DoctorDashboard from './DoctorDashboard';
import DoctorAppointmentDetail from './DoctorAppointmentDetail';
import NotFoundPage from '../portal/NotFoundPage';

export const DoctorPortal = () => {
  const { path, navigate } = useRouter();
  const { doctor } = useDoctorSession();
  if (!doctor) return <DoctorLoginPage />;

  const items = [
    { to: '/doctor/dashboard', label: "Today's OPD", icon: LayoutDashboard },
    { to: '/doctor/upcoming', label: 'Upcoming', icon: CalendarDays },
    { to: '/doctor/past', label: 'Past consultations', icon: History },
    { to: '/doctor/referred', label: 'Referred out', icon: Shuffle },
  ];

  const user = (
    <div className="flex items-center gap-3 px-3 pb-3 mb-1 border-b border-[#E7E3DC]">
      <DoctorAvatar doctor={doctor} className="w-10 h-10" rounded="rounded-full" />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[#1C1917] truncate">{doctor.name}</p>
        <p className="text-[11px] text-[#6B6A72] truncate">{getSpeciality(doctor.specialityId)?.name} · {doctor.room}</p>
      </div>
    </div>
  );

  const detail = matchPath('/doctor/appointments/:id', path);
  let page;
  if (path === '/doctor' || path === '/doctor/dashboard') page = <DoctorDashboard doctor={doctor} view="today" />;
  else if (path === '/doctor/upcoming') page = <DoctorDashboard doctor={doctor} view="upcoming" />;
  else if (path === '/doctor/past') page = <DoctorDashboard doctor={doctor} view="past" />;
  else if (path === '/doctor/referred') page = <DoctorDashboard doctor={doctor} view="referred" />;
  else if (detail) page = <DoctorAppointmentDetail doctor={doctor} appointmentId={detail.id} />;
  else page = <NotFoundPage />;

  return (
    <PortalLayout
      portalName="Doctor Portal"
      items={items}
      user={user}
      onLogout={() => {
        logoutDoctor();
        navigate('/doctor/login');
      }}
    >
      {page}
    </PortalLayout>
  );
};

export default DoctorPortal;
