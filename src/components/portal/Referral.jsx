// src/components/portal/Referral.jsx
// Doctor-to-doctor referral (same speciality) and the referral history shown to everyone involved.

import React, { useMemo, useState } from 'react';
import { Shuffle, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { getReferralTargets, referAppointment, getBookableDates, getSlots } from '../../services/portal/appointments';
import { formatDate, formatDateLong, formatTime, formatDateTime } from '../../services/portal/dates';
import { DoctorAvatar } from './DoctorAvatar';
import { Modal, Button, Field, Select, Textarea, Alert, Card, CardHeader, cx } from './ui';

const QUICK_REASONS = [
  'Doctor on leave',
  'Doctor attending an emergency surgery',
  'Doctor unavailable due to an urgent commitment',
  'Second specialist opinion recommended',
];

export const ReferralModal = ({ open, onClose, appointment, doctor, onReferred }) => {
  const targets = useMemo(() => (open ? getReferralTargets(appointment) : []), [open, appointment]);
  const [toId, setToId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const pick = (t) => {
    setToId(t.doctor.id);
    setError('');
    if (t.freeAtSameTime) {
      setDate(appointment.date);
      setTime(appointment.time);
    } else {
      const firstDay = getBookableDates(t.doctor.id).find((d) => d.free > 0);
      setDate(firstDay?.date || '');
      setTime('');
    }
  };

  const dates = toId ? getBookableDates(toId).filter((d) => d.free > 0) : [];
  const slots = toId && date ? getSlots(toId, date).filter((s) => s.available) : [];

  const submit = async () => {
    setError('');
    setBusy(true);
    await new Promise((r) => setTimeout(r, 400));
    try {
      const updated = referAppointment(appointment.id, doctor.id, { toDoctorId: toId, date, time, reason });
      onReferred(updated);
      setToId('');
      setReason('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={`Refer appointment ${appointment.id} to another doctor`}
      footer={(
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button icon={Shuffle} loading={busy} disabled={!toId || !date || !time || reason.trim().length < 5} onClick={submit}>Confirm referral</Button>
        </>
      )}
    >
      <div className="space-y-5">
        <p className="text-sm text-[#2A2A2E]">
          {appointment.patientName} (UHID {appointment.uhid}) is booked for {formatDateLong(appointment.date)} at {formatTime(appointment.time)}.
          Choose a doctor from the same speciality. The patient and the new doctor are updated immediately; no extra payment is collected.
        </p>

        <div>
          <p className="text-xs font-semibold text-[#2A2A2E] mb-2">1. Select doctor</p>
          {targets.length === 0 ? (
            <Alert tone="warning">No other doctors are available in this speciality.</Alert>
          ) : (
            <div className="grid sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label="Doctor to refer to">
              {targets.map((t) => (
                <button
                  key={t.doctor.id}
                  type="button"
                  role="radio"
                  aria-checked={toId === t.doctor.id}
                  onClick={() => pick(t)}
                  className={cx(
                    'surface text-left p-3 flex gap-3 items-center cursor-pointer transition-all',
                    toId === t.doctor.id ? '!border-[#B8643C] ring-2 ring-[#B8643C]/20' : 'hover:border-[#B8643C]/50',
                  )}
                >
                  <DoctorAvatar doctor={t.doctor} className="w-12 h-14" />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[#1C1917] truncate">{t.doctor.name}</span>
                    <span className="block text-[11px] text-[#6B6A72] truncate">{t.doctor.designation} · {t.doctor.room}</span>
                    <span className={cx('chip mt-1 !py-px', t.freeAtSameTime ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200' : 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200')}>
                      {t.freeAtSameTime ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      {t.freeAtSameTime ? 'Free at the same time' : 'Busy at this time — pick a slot'}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {toId && (
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="2. Date" htmlFor="ref-date">
              <Select id="ref-date" value={date} onChange={(e) => { setDate(e.target.value); setTime(''); }}>
                <option value="">Select date</option>
                {dates.map((d) => (
                  <option key={d.date} value={d.date}>{formatDate(d.date, { weekday: 'short', day: 'numeric', month: 'short' })} · {d.free} free</option>
                ))}
              </Select>
            </Field>
            <Field label="Time" htmlFor="ref-time">
              <Select id="ref-time" value={time} onChange={(e) => setTime(e.target.value)} disabled={!date}>
                <option value="">Select time</option>
                {slots.map((s) => <option key={s.time} value={s.time}>{formatTime(s.time)}{date === appointment.date && s.time === appointment.time ? ' (same time)' : ''}</option>)}
              </Select>
            </Field>
          </div>
        )}

        <Field label="3. Reason for referral" htmlFor="ref-reason" hint="Shown to the patient and the new doctor.">
          <div className="flex flex-wrap gap-1.5 mb-2">
            {QUICK_REASONS.map((r) => (
              <button key={r} type="button" onClick={() => setReason(r)} className={cx('chip border cursor-pointer', reason === r ? 'border-[#B8643C] bg-[#B8643C] text-white' : 'border-[#E7E3DC] text-[#2A2A2E] hover:border-[#B8643C]')}>
                {r}
              </button>
            ))}
          </div>
          <Textarea id="ref-reason" rows={2} className="min-h-[60px]" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} />
        </Field>

        {error && <Alert tone="error">{error}</Alert>}
      </div>
    </Modal>
  );
};

export const ReferralHistory = ({ appointment, viewer = 'patient' }) => {
  const refs = appointment.referrals || [];
  if (!refs.length) return null;
  return (
    <Card>
      <CardHeader icon={Shuffle} title="Referral history" subtitle={viewer === 'patient' ? 'Your appointment was moved to another specialist of the same department.' : 'Doctor-to-doctor referrals for this appointment.'} />
      <ol className="divide-y divide-[#E7E3DC] dark:divide-[#2E2A27]">
        {[...refs].reverse().map((r) => (
          <li key={r.id} className="px-5 sm:px-6 py-4 text-sm">
            <p className="flex flex-wrap items-center gap-2 font-semibold text-[#1C1917]">
              {r.fromDoctorName} <ArrowRight className="w-4 h-4 text-[#B8643C]" /> {r.toDoctorName}
            </p>
            <p className="text-xs text-[#6B6A72] mt-1">
              {formatDate(r.previousDate)}, {formatTime(r.previousTime)} → {formatDate(r.newDate)}, {formatTime(r.newTime)} · referred {formatDateTime(r.at)}
            </p>
            <p className="text-[#2A2A2E] mt-1.5">Reason: {r.reason}</p>
          </li>
        ))}
      </ol>
    </Card>
  );
};

