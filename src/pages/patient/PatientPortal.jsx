// src/pages/patient/PatientPortal.jsx
// Patient portal shell and routes (/patient/*). Data is scoped to the active UHID,
// which can be switched among the profiles registered on the verified mobile number.

import React from 'react';
import {
  LayoutDashboard, UserRound, CalendarDays, Hospital, Activity, Pill, FolderOpen, History, Receipt,
} from 'lucide-react';
import { matchPath, useRouter } from '../../context/RouterContext';
import { usePatientSession } from '../../hooks/usePortal';
import { endPatientSession, setActiveUhid } from '../../services/portal/auth';
import { listAppointmentsForUhid, effectiveStatus } from '../../services/portal/appointments';
import { PortalLayout } from '../../components/portal/PortalLayout';
import { Select } from '../../components/portal/ui';
import PatientLoginPage from '../portal/PatientLoginPage';
import PatientDashboard from './PatientDashboard';
import PatientProfile from './PatientProfile';
import PatientAppointments from './PatientAppointments';
import PatientAppointmentDetail from './PatientAppointmentDetail';
import PatientVisits from './PatientVisits';
import PatientVisitStatus from './PatientVisitStatus';
import PatientPrescriptions from './PatientPrescriptions';
import PatientRecords from './PatientRecords';
import PatientTreatmentHistory from './PatientTreatmentHistory';
import PatientTransactions from './PatientTransactions';
import PatientTransactionDetail from './PatientTransactionDetail';
import NotFoundPage from '../portal/NotFoundPage';

const LIVE = new Set(['checked_in', 'waiting', 'in_consultation']);

export const PatientPortal = () => {
  const { path, navigate } = useRouter();
  const { session, profiles, active } = usePatientSession();

  if (!session || !active) {
    return <PatientLoginPage />;
  }

  const liveCount = listAppointmentsForUhid(active.uhid).filter((a) => LIVE.has(effectiveStatus(a))).length;

  const items = [
    { to: '/patient/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/patient/profile', label: 'My Profile', icon: UserRound },
    { to: '/patient/appointments', label: 'My Appointments', icon: CalendarDays, match: (p) => p.startsWith('/patient/appointments') },
    { to: '/patient/visits', label: 'My Hospital Visits', icon: Hospital },
    { to: '/patient/visit-status', label: 'My Visit Status', icon: Activity, badge: liveCount || null },
    { to: '/patient/prescriptions', label: 'My Prescriptions', icon: Pill },
    { to: '/patient/records', label: 'My Medical Records', icon: FolderOpen },
    { to: '/patient/treatment-history', label: 'Treatment History', icon: History },
    { to: '/patient/transactions', label: 'Transaction History', icon: Receipt, match: (p) => p.startsWith('/patient/transactions') },
  ];

  const user = (
    <div className="px-3 pb-2">
      <label htmlFor="profile-switch" className="block text-[10px] uppercase tracking-wider text-[#6B6A72] font-semibold mb-1">
        Active profile · +91 {session.mobile}
      </label>
      <Select id="profile-switch" value={active.uhid} onChange={(e) => setActiveUhid(e.target.value)} className="!min-h-[38px] !py-1.5 text-xs">
        {profiles.map((p) => (
          <option key={p.uhid} value={p.uhid}>{p.title} {p.fullName} · {p.uhid}</option>
        ))}
      </Select>
    </div>
  );

  const appointmentParams = matchPath('/patient/appointments/:id', path);
  const txnParams = matchPath('/patient/transactions/:id', path);
  const props = { patient: active, profiles, session };

  let page;
  if (path === '/patient' || path === '/patient/dashboard') page = <PatientDashboard {...props} />;
  else if (path === '/patient/profile') page = <PatientProfile {...props} />;
  else if (path === '/patient/appointments') page = <PatientAppointments {...props} />;
  else if (appointmentParams) page = <PatientAppointmentDetail {...props} appointmentId={appointmentParams.id} />;
  else if (path === '/patient/visits') page = <PatientVisits {...props} />;
  else if (path === '/patient/visit-status') page = <PatientVisitStatus {...props} />;
  else if (path === '/patient/prescriptions') page = <PatientPrescriptions {...props} />;
  else if (path === '/patient/records') page = <PatientRecords {...props} />;
  else if (path === '/patient/treatment-history') page = <PatientTreatmentHistory {...props} />;
  else if (path === '/patient/transactions') page = <PatientTransactions {...props} />;
  else if (txnParams) page = <PatientTransactionDetail {...props} transactionId={txnParams.id} />;
  else page = <NotFoundPage />;

  return (
    <PortalLayout
      portalName="Patient Portal"
      items={items}
      user={user}
      onLogout={() => {
        endPatientSession();
        navigate('/');
      }}
    >
      {page}
    </PortalLayout>
  );
};

export default PatientPortal;
