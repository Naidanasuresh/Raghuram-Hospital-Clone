// src/pages/patient/PatientDashboard.jsx

import React from 'react';
import { motion } from 'framer-motion';
import {
  CalendarPlus, CalendarDays, CheckCircle2, Pill, IndianRupee, ArrowRight, FolderOpen, Receipt, Activity, BellRing, CreditCard,
} from 'lucide-react';
import { listAppointmentsForUhid, effectiveStatus, isUpcoming, STATUS, latestReferral } from '../../services/portal/appointments';
import { listTransactionsForMobile } from '../../services/portal/payments';
import { formatDateLong, formatTime, todayKey, formatDateTime } from '../../services/portal/dates';
import { patientAge } from '../../services/portal/patients';
import { getDoctor } from '../../data/portal/doctors';
import { useRouter, Link } from '../../context/RouterContext';
import { useStoreVersion } from '../../hooks/usePortal';
import { DoctorAvatar } from '../../components/portal/DoctorAvatar';
import { VisitTracker } from '../../components/portal/VisitTracker';
import { AppointmentStatusBadge, PaymentBadge } from '../../components/portal/StatusBadge';
import { AppointmentListItem } from '../../components/portal/AppointmentListItem';
import { Card, CardHeader, Button, Alert, EmptyState, formatMoney } from '../../components/portal/ui';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

const Stat = ({ icon: Icon, label, value, to, delay }) => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.4 }}>
    <Link to={to} className="surface surface-hover block p-4 sm:p-5">
      <span className="w-9 h-9 rounded-lg bg-[#B8643C]/10 text-[#B8643C] flex items-center justify-center"><Icon className="w-4 h-4" /></span>
      <p className="font-serif text-3xl font-bold text-[#1C1917] mt-3 leading-none">{value}</p>
      <p className="text-xs text-[#6B6A72] mt-1">{label}</p>
    </Link>
  </motion.div>
);

export const PatientDashboard = ({ patient, session }) => {
  useStoreVersion();
  const { navigate } = useRouter();
  const appts = listAppointmentsForUhid(patient.uhid);
  const paidUpcoming = appts.filter((a) => a.paymentStatus === 'paid' && isUpcoming(a)).reverse();
  const next = paidUpcoming[0];
  const pending = appts.filter((a) => effectiveStatus(a) === STATUS.PENDING_PAYMENT);
  const completed = appts.filter((a) => a.status === STATUS.COMPLETED);
  const rxCount = completed.filter((a) => a.consultation?.prescription?.length).length;
  const txns = listTransactionsForMobile(session.mobile).filter((t) => t.uhid === patient.uhid);
  const totalPaid = txns.filter((t) => t.status === 'success').reduce((s, t) => s + t.amount, 0);
  const followUps = completed
    .filter((a) => a.consultation?.followUpDate && a.consultation.followUpDate >= todayKey())
    .filter((a) => !appts.some((b) => b.doctorId === a.doctorId && b.date >= todayKey() && b.paymentStatus === 'paid' && b.id !== a.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm text-[#6B6A72]">{greeting()},</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] tracking-tight">{patient.title} {patient.fullName}</h1>
          <p className="text-xs text-[#6B6A72] mt-1.5 flex flex-wrap gap-x-3">
            <span>UHID <strong className="text-[#1C1917] font-mono">{patient.uhid}</strong></span>
            <span>{patientAge(patient)} · {patient.gender}</span>
            <span>+91 {patient.mobile}</span>
          </p>
        </div>
        <Button icon={CalendarPlus} onClick={() => navigate('/specialities')}>Book appointment</Button>
      </div>

      {pending.map((a) => (
        <Alert key={a.id} tone="warning" title={`Payment pending for appointment ${a.id}`}>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {a.doctorName} · {formatDateLong(a.date)}, {formatTime(a.time)}.
            <Link to={`/pay/${a.id}`} className="font-semibold underline inline-flex items-center gap-1"><CreditCard className="w-3.5 h-3.5" />Complete payment</Link>
          </span>
        </Alert>
      ))}

      {paidUpcoming.filter((a) => latestReferral(a)).map((a) => (
        <Alert key={`ref-${a.id}`} tone="warning" title={`Appointment ${a.id} referred to ${a.doctorName}`}>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {latestReferral(a).fromDoctorName} is unavailable. New slot: {formatDateLong(a.date)}, {formatTime(a.time)}.
            <Link to={`/patient/appointments/${a.id}`} className="font-semibold underline">View details</Link>
          </span>
        </Alert>
      ))}

      {followUps.map((a) => (
        <Alert key={a.id} tone="info" title={`Follow-up recommended on ${formatDateLong(a.consultation.followUpDate)}`}>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            With {a.doctorName} for {a.consultation.diagnosis || 'your recent visit'}.
            <Link to={`/book/${a.doctorId}`} className="font-semibold underline inline-flex items-center gap-1"><BellRing className="w-3.5 h-3.5" />Book follow-up</Link>
          </span>
        </Alert>
      ))}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Stat icon={CalendarDays} label="Upcoming appointments" value={paidUpcoming.length} to="/patient/appointments" delay={0} />
        <Stat icon={CheckCircle2} label="Completed visits" value={completed.length} to="/patient/visits" delay={0.05} />
        <Stat icon={Pill} label="Prescriptions" value={rxCount} to="/patient/prescriptions" delay={0.1} />
        <Stat icon={IndianRupee} label="Total paid" value={formatMoney(totalPaid)} to="/patient/transactions" delay={0.15} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6">
        <Card>
          <CardHeader icon={Activity} title="Next appointment" subtitle="Live status updates from your doctor appear here" />
          {next ? (
            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex gap-4">
                <DoctorAvatar doctor={getDoctor(next.doctorId)} className="w-16 h-20" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-1.5 mb-1"><AppointmentStatusBadge appointment={next} /><PaymentBadge status={next.paymentStatus} /></div>
                  <p className="font-serif text-xl font-bold text-[#1C1917]">{next.doctorName}</p>
                  <p className="text-sm text-[#2A2A2E]">{formatDateLong(next.date)} · {formatTime(next.time)}</p>
                  <p className="text-xs text-[#6B6A72]">{next.room} · Appointment {next.id}</p>
                </div>
              </div>
              <VisitTracker appointment={next} />
              <Button variant="outline" iconRight={ArrowRight} onClick={() => navigate(`/patient/appointments/${next.id}`)}>View details & documents</Button>
            </div>
          ) : (
            <EmptyState icon={CalendarDays} title="No upcoming appointments" action={<Button icon={CalendarPlus} onClick={() => navigate('/specialities')}>Book now</Button>}>
              Choose from Cardiology, Neurology, Orthopaedics, Dermatology and General Medicine.
            </EmptyState>
          )}
        </Card>

        <Card>
          <CardHeader icon={Receipt} title="Recent payments" action={<Link to="/patient/transactions" className="text-xs font-semibold text-[#B8643C] hover:underline">View all</Link>} />
          {txns.length === 0 ? (
            <EmptyState icon={Receipt} title="No payments yet" />
          ) : (
            <ul className="divide-y divide-[#E7E3DC] dark:divide-[#2E2A27]">
              {txns.slice(0, 4).map((t) => (
                <li key={t.id}>
                  <Link to={`/patient/transactions/${t.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] transition-colors">
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-[#1C1917] font-mono truncate">{t.id}</span>
                      <span className="block text-xs text-[#6B6A72]">{formatDateTime(t.createdAt)} · {t.methodLabel}</span>
                    </span>
                    <span className="text-right shrink-0">
                      <span className="block text-sm font-bold text-[#1C1917]">{formatMoney(t.amount)}</span>
                      <PaymentBadge status={t.status} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/patient/records', icon: FolderOpen, label: 'Medical records' },
          { to: '/patient/prescriptions', icon: Pill, label: 'Prescriptions' },
          { to: '/patient/visit-status', icon: Activity, label: 'Visit status' },
          { to: '/patient/treatment-history', icon: CheckCircle2, label: 'Treatment history' },
        ].map((q) => (
          <Link key={q.to} to={q.to} className="surface surface-hover p-4 flex items-center gap-3 text-sm font-semibold text-[#1C1917]">
            <q.icon className="w-4 h-4 text-[#B8643C]" /> {q.label}
          </Link>
        ))}
      </div>

      {appts.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-2xl font-bold text-[#1C1917]">Recent appointments</h2>
            <Link to="/patient/appointments" className="text-xs font-semibold text-[#B8643C] hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {appts.slice(0, 3).map((a) => <AppointmentListItem key={a.id} appointment={a} to={`/patient/appointments/${a.id}`} />)}
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;
