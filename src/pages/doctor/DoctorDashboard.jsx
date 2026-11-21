// src/pages/doctor/DoctorDashboard.jsx

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, Users, Hourglass, CheckCircle2, Search, ChevronRight, ArrowRight, Shuffle } from 'lucide-react';
import {
  listAppointmentsForDoctor, updateVisitStatus, VISIT_FLOW, STATUS_LABELS, STATUS, listReferredOutForDoctor, latestReferral,
} from '../../services/portal/appointments';
import { getPatient, patientAge } from '../../services/portal/patients';
import { todayKey, formatTime, formatDate, formatDateLong } from '../../services/portal/dates';
import { useRouter, Link } from '../../context/RouterContext';
import { useStoreVersion, useNow } from '../../hooks/usePortal';
import { AppointmentStatusBadge } from '../../components/portal/StatusBadge';
import { PageTitle, Card, EmptyState, Input, Button, useToast } from '../../components/portal/ui';

const TITLES = {
  today: ["Today's OPD", 'Patients booked with you today, in slot order.'],
  upcoming: ['Upcoming appointments', 'Confirmed bookings after today.'],
  past: ['Past consultations', 'Earlier appointments, most recent first.'],
  referred: ['Referred out', 'Appointments you referred to colleagues. Read-only; status updates live.'],
};

const Stat = ({ icon: Icon, label, value, tone, delay }) => (
  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className="surface p-4 sm:p-5">
    <span className={`w-9 h-9 rounded-lg flex items-center justify-center ${tone}`}><Icon className="w-4 h-4" /></span>
    <p className="font-serif text-3xl font-bold text-[#1C1917] mt-3 leading-none">{value}</p>
    <p className="text-xs text-[#6B6A72] mt-1">{label}</p>
  </motion.div>
);

export const DoctorDashboard = ({ doctor, view }) => {
  useStoreVersion();
  useNow(60000);
  const { navigate } = useRouter();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const today = todayKey();
  const all = listAppointmentsForDoctor(doctor.id).filter((a) => a.status !== STATUS.CANCELLED);
  const todays = all.filter((a) => a.date === today);

  const groups = {
    today: todays,
    upcoming: all.filter((a) => a.date > today),
    past: all.filter((a) => a.date < today).reverse(),
    referred: listReferredOutForDoctor(doctor.id),
  };
  const q = query.trim().toLowerCase();
  const rows = groups[view].filter((a) => !q || `${a.patientName} ${a.uhid} ${a.id}`.toLowerCase().includes(q));

  const advance = (a) => {
    const next = VISIT_FLOW[VISIT_FLOW.indexOf(a.status) + 1];
    if (!next) return;
    try {
      updateVisitStatus(a.id, doctor.id, next);
      toast(`${a.patientName}: ${STATUS_LABELS[next]}`);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const [title, subtitle] = TITLES[view];
  const hour = new Date().getHours();

  return (
    <div className="space-y-6">
      {view === 'today' && (
        <div>
          <p className="text-sm text-[#6B6A72]">{hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'},</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] tracking-tight">{doctor.name}</h1>
          <p className="text-xs text-[#6B6A72] mt-1">{formatDateLong(today)} · {doctor.room}</p>
        </div>
      )}

      {view === 'today' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Stat icon={CalendarDays} label="Booked today" value={todays.length} tone="bg-[#B8643C]/10 text-[#B8643C]" delay={0} />
          <Stat icon={Users} label="Checked in / waiting" value={todays.filter((a) => ['checked_in', 'waiting'].includes(a.status)).length} tone="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200" delay={0.05} />
          <Stat icon={Hourglass} label="In consultation" value={todays.filter((a) => a.status === 'in_consultation').length} tone="bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-200" delay={0.1} />
          <Stat icon={CheckCircle2} label="Completed today" value={todays.filter((a) => a.status === 'completed').length} tone="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200" delay={0.15} />
        </div>
      )}

      <PageTitle
        title={view === 'today' ? 'Appointment queue' : title}
        subtitle={subtitle}
        action={(
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B6A72]" />
            <Input type="text" placeholder="Patient, UHID or Appt ID" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" aria-label="Search appointments" />
          </div>
        )}
      />

      {rows.length === 0 ? (
        <Card>
          <EmptyState icon={CalendarDays} title={q ? 'No matches' : 'No appointments'}>
            {view === 'today' && !q && 'No confirmed patients for today yet. Paid bookings appear here instantly.'}
          </EmptyState>
        </Card>
      ) : (
        <div className="surface overflow-hidden">
          <div className="hidden md:grid grid-cols-[90px_1.6fr_1fr_1.2fr_auto] gap-4 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#6B6A72] border-b border-[#E7E3DC]">
            <span>{view === 'today' ? 'Time' : 'Date'}</span><span>Patient</span><span>Appointment</span><span>Status</span><span className="w-40 text-right">Action</span>
          </div>
          <ul className="divide-y divide-[#E7E3DC] dark:divide-[#2E2A27]">
            {rows.map((a) => {
              const p = getPatient(a.uhid);
              const next = VISIT_FLOW[VISIT_FLOW.indexOf(a.status) + 1];
              return (
                <li key={a.id} className="grid grid-cols-[auto_1fr] md:grid-cols-[90px_1.6fr_1fr_1.2fr_auto] gap-x-4 gap-y-2 items-center px-5 py-4 hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] transition-colors">
                  <div className="row-span-2 md:row-span-1">
                    <p className="font-semibold text-sm text-[#1C1917]">{formatTime(a.time)}</p>
                    {view !== 'today' && <p className="text-xs text-[#6B6A72]">{formatDate(a.date, { day: 'numeric', month: 'short' })}</p>}
                  </div>
                  <Link to={`/doctor/appointments/${a.id}`} className="min-w-0 group">
                    <p className="font-semibold text-sm text-[#1C1917] group-hover:text-[#B8643C] truncate">{a.patientName}</p>
                    <p className="text-xs text-[#6B6A72]">UHID {a.uhid}{p ? ` · ${patientAge(p)} · ${p.gender}` : ''}</p>
                    {view === 'referred' ? (
                      <span className="chip mt-1 bg-sky-100 text-sky-900 dark:bg-sky-500/15 dark:text-sky-200"><Shuffle className="w-3 h-3" />Now with {a.doctorName}</span>
                    ) : latestReferral(a)?.toDoctorId === doctor.id && (
                      <span className="chip mt-1 bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200"><Shuffle className="w-3 h-3" />Referred by {latestReferral(a).fromDoctorName}</span>
                    )}
                  </Link>
                  <p className="hidden md:block text-xs text-[#2A2A2E] font-mono">{a.id}</p>
                  <div className="md:block"><AppointmentStatusBadge appointment={a} /></div>
                  <div className="col-span-2 md:col-span-1 flex gap-2 md:w-40 md:justify-end">
                    {view === 'today' && next && (
                      <Button size="sm" variant="outline" onClick={() => advance(a)} iconRight={ArrowRight} className="flex-1 md:flex-none">
                        {STATUS_LABELS[next].replace('Consultation in Progress', 'Start consult')}
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => navigate(`/doctor/appointments/${a.id}`)} aria-label={`Open ${a.patientName}`} iconRight={ChevronRight}>
                      Open
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
