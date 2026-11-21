// src/pages/portal/BookAppointmentPage.jsx
// Booking workflow: Doctor -> Slot -> Patient -> Confirmation -> (Payment page).
// Route: /book/:doctorId. The in-progress draft survives a page refresh (sessionStorage).

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, CalendarDays, Clock, UserRound, UserPlus, BadgeCheck, MapPin, ShieldCheck, CreditCard, Smartphone, Lock,
} from 'lucide-react';
import { getDoctor } from '../../data/portal/doctors';
import { getSpeciality } from '../../data/portal/specialities';
import { getBookableDates, getSlots, createAppointment } from '../../services/portal/appointments';
import { formatDate, formatDateLong, formatTime, parseDateKey, todayKey } from '../../services/portal/dates';
import { startPatientSession, setActiveUhid } from '../../services/portal/auth';
import { patientAge } from '../../services/portal/patients';
import { OPD_REGISTRATION_FEE } from '../../data/portal/billing';
import { useRouter, Link } from '../../context/RouterContext';
import { usePatientSession, useStoreVersion } from '../../hooks/usePortal';
import { DoctorAvatar } from '../../components/portal/DoctorAvatar';
import { Stepper } from '../../components/portal/Stepper';
import { OtpVerification } from '../../components/portal/OtpVerification';
import { PatientRegistrationForm } from '../../components/portal/PatientRegistrationForm';
import { Button, Card, Alert, EmptyState, InfoRow, formatMoney, cx, useToast } from '../../components/portal/ui';

const DRAFT_KEY = 'srh_booking_draft';
const STEPS = ['Doctor', 'Date & time', 'Patient', 'Confirm', 'Payment'];
const STEP_INDEX = { slot: 1, patient: 2, confirm: 3 };

const loadDraft = (doctorId) => {
  try {
    const draft = JSON.parse(window.sessionStorage.getItem(DRAFT_KEY) || 'null');
    if (draft && draft.doctorId === doctorId) return draft;
  } catch {
    // ignore corrupt draft
  }
  return { doctorId, step: 'slot', date: '', time: '', uhid: '' };
};

const SlotStep = ({ doctor, draft, update }) => {
  useStoreVersion();
  const dates = getBookableDates(doctor.id);
  const date = draft.date || dates.find((d) => d.free > 0)?.date || '';
  const slots = date ? getSlots(doctor.id, date) : [];
  const sessions = ['Morning', 'Afternoon', 'Evening'].filter((s) => slots.some((x) => x.session === s));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#1C1917]">Select a date</h2>
        <p className="text-sm text-[#6B6A72] mt-0.5">Showing the next 14 days. Grey dates are not OPD days for this doctor.</p>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 snap-x" data-lenis-prevent>
          {dates.map((d) => {
            const dt = parseDateKey(d.date);
            const selected = d.date === date;
            const disabled = d.free === 0;
            return (
              <button
                key={d.date}
                type="button"
                disabled={disabled}
                onClick={() => update({ date: d.date, time: '' })}
                className={cx(
                  'snap-start shrink-0 w-[74px] rounded-xl border px-2 py-3 text-center transition-all cursor-pointer disabled:cursor-not-allowed',
                  selected && 'bg-[#1C1917] border-[#1C1917] text-white dark:bg-[#D9885F] dark:border-[#D9885F] dark:text-[#141312] shadow-soft -translate-y-0.5',
                  !selected && !disabled && 'bg-white dark:bg-[#1E1C1A] border-[#E7E3DC] hover:border-[#B8643C] text-[#1C1917]',
                  disabled && 'bg-transparent border-dashed border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72] opacity-60',
                )}
              >
                <span className="block text-[10px] font-semibold uppercase tracking-wider opacity-80">
                  {d.date === todayKey() ? 'Today' : dt.toLocaleDateString('en-IN', { weekday: 'short' })}
                </span>
                <span className="block font-serif text-2xl font-bold leading-tight">{dt.getDate()}</span>
                <span className="block text-[10px] opacity-80">{dt.toLocaleDateString('en-IN', { month: 'short' })}</span>
                <span className={cx('block text-[10px] font-semibold mt-1', !selected && !disabled && 'text-emerald-700 dark:text-emerald-300')}>
                  {!d.works ? 'No OPD' : d.free === 0 ? 'Full' : `${d.free} slots`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="font-serif text-2xl font-bold text-[#1C1917]">Select a time</h2>
        {date && <p className="text-sm text-[#6B6A72] mt-0.5">{formatDateLong(date)} · {doctor.slotMinutes}-minute consultation slots</p>}
        {!date ? (
          <EmptyState icon={CalendarDays} title="No slots available">This doctor has no free slots in the next two weeks.</EmptyState>
        ) : (
          <div className="mt-4 space-y-5">
            {sessions.map((session) => (
              <div key={session}>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B6A72] mb-2">{session}</p>
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2">
                  {slots.filter((s) => s.session === session).map((s) => {
                    const selected = draft.date === date && draft.time === s.time;
                    return (
                      <button
                        key={s.time}
                        type="button"
                        disabled={!s.available}
                        onClick={() => update({ date, time: s.time })}
                        title={s.past ? 'Time has passed' : !s.available ? 'Already booked' : undefined}
                        className={cx(
                          'min-h-[44px] rounded-lg border text-sm font-semibold transition-all cursor-pointer disabled:cursor-not-allowed',
                          selected && 'bg-[#B8643C] border-[#B8643C] text-white shadow-soft',
                          !selected && s.available && 'bg-white dark:bg-[#1E1C1A] border-[#E7E3DC] text-[#1C1917] hover:border-[#B8643C] hover:text-[#B8643C]',
                          !s.available && 'bg-transparent border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72]/60 line-through',
                        )}
                      >
                        {formatTime(s.time)}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end pt-2">
        <Button size="lg" iconRight={ArrowRight} disabled={!draft.time || draft.date !== date} onClick={() => update({ step: 'patient' })}>
          Continue to patient details
        </Button>
      </div>
    </div>
  );
};

const PatientStep = ({ draft, update }) => {
  const { session, profiles } = usePatientSession();
  const [mode, setMode] = useState('select');
  const toast = useToast();

  if (!session) {
    return (
      <div className="space-y-5 max-w-md">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917]">Verify your mobile number</h2>
          <p className="text-sm text-[#6B6A72] mt-0.5">
            Existing patients will see their saved profiles (UHIDs). New patients can register right after verification.
          </p>
        </div>
        <OtpVerification onVerified={(mobile) => startPatientSession(mobile)} />
        <Button variant="ghost" icon={ArrowLeft} onClick={() => update({ step: 'slot' })}>Back to time selection</Button>
      </div>
    );
  }

  if (mode === 'register' || profiles.length === 0) {
    return (
      <div className="space-y-5">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917]">Register a new patient</h2>
          <p className="text-sm text-[#6B6A72] mt-0.5">A unique 9-digit UHID will be generated. Family members can share this mobile number.</p>
        </div>
        <PatientRegistrationForm
          verifiedMobile={session.mobile}
          submitLabel="Register & select patient"
          onRegistered={(p) => {
            setActiveUhid(p.uhid);
            update({ uhid: p.uhid, step: 'confirm' });
            toast(`Registered ${p.title} ${p.fullName}. UHID ${p.uhid} generated.`);
          }}
          onUseExisting={(uhid) => {
            update({ uhid });
            setMode('select');
          }}
        />
        {profiles.length > 0 && (
          <Button variant="ghost" icon={ArrowLeft} onClick={() => setMode('select')}>Back to saved profiles</Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#1C1917]">Who is this appointment for?</h2>
        <p className="text-sm text-[#6B6A72] mt-0.5">Profiles registered on +91 {session.mobile}</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Select patient">
        {profiles.map((p) => {
          const selected = draft.uhid === p.uhid;
          return (
            <button
              key={p.uhid}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => update({ uhid: p.uhid })}
              className={cx(
                'surface surface-hover text-left p-4 flex items-start gap-3 cursor-pointer',
                selected && '!border-[#B8643C] ring-2 ring-[#B8643C]/20',
              )}
            >
              <span className={cx('w-10 h-10 rounded-full flex items-center justify-center shrink-0', selected ? 'bg-[#B8643C] text-white' : 'bg-[#B8643C]/10 text-[#B8643C]')}>
                {selected ? <BadgeCheck className="w-5 h-5" /> : <UserRound className="w-5 h-5" />}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-[#1C1917] truncate">{p.title} {p.fullName}</span>
                <span className="block text-xs text-[#6B6A72] mt-0.5">UHID {p.uhid}</span>
                <span className="block text-xs text-[#6B6A72]">{patientAge(p)} · {p.gender}</span>
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMode('register')}
          className="rounded-[1rem] border-2 border-dashed border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C] text-[#6B6A72] hover:text-[#B8643C] p-4 flex items-center justify-center gap-2 text-sm font-semibold transition-colors cursor-pointer min-h-[88px]"
        >
          <UserPlus className="w-4 h-4" /> Register a new patient
        </button>
      </div>
      <div className="flex flex-col-reverse sm:flex-row justify-between gap-3 pt-2">
        <Button variant="ghost" icon={ArrowLeft} onClick={() => update({ step: 'slot' })}>Back</Button>
        <Button size="lg" iconRight={ArrowRight} disabled={!profiles.some((p) => p.uhid === draft.uhid)} onClick={() => update({ step: 'confirm' })}>
          Review appointment
        </Button>
      </div>
    </div>
  );
};

const ConfirmStep = ({ doctor, draft, update, onConfirmed }) => {
  const { profiles } = usePatientSession();
  const patient = profiles.find((p) => p.uhid === draft.uhid);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const speciality = getSpeciality(doctor.specialityId);

  if (!patient) {
    return <Alert tone="error" title="Patient not selected">Go back and choose a patient profile.</Alert>;
  }

  const confirm = async () => {
    setError('');
    setBusy(true);
    await new Promise((r) => setTimeout(r, 500));
    try {
      const appt = createAppointment({ doctorId: doctor.id, date: draft.date, time: draft.time, uhid: patient.uhid });
      onConfirmed(appt);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#1C1917]">Review & confirm</h2>
        <p className="text-sm text-[#6B6A72] mt-0.5">Please check every detail before proceeding to payment.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="surface-muted p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B8643C] mb-1">Appointment</p>
          <InfoRow label="Doctor">{doctor.name}</InfoRow>
          <InfoRow label="Speciality">{speciality?.name}</InfoRow>
          <InfoRow label="Date">{formatDateLong(draft.date)}</InfoRow>
          <InfoRow label="Time">{formatTime(draft.time)}</InfoRow>
          <InfoRow label="Room">{doctor.room}</InfoRow>
        </div>
        <div className="surface-muted p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B8643C] mb-1">Patient</p>
          <InfoRow label="Name">{patient.title} {patient.fullName}</InfoRow>
          <InfoRow label="UHID">{patient.uhid}</InfoRow>
          <InfoRow label="Age / Gender">{patientAge(patient)} · {patient.gender}</InfoRow>
          <InfoRow label="Mobile">+91 {patient.mobile}</InfoRow>
          <InfoRow label="Pincode">{patient.pincode}</InfoRow>
        </div>
      </div>
      <div className="surface-muted p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B8643C] mb-1">Charges</p>
        <InfoRow label="Doctor consultation fee">{formatMoney(doctor.fee)}</InfoRow>
        <InfoRow label="OPD registration charge">{formatMoney(OPD_REGISTRATION_FEE)}</InfoRow>
        <InfoRow label={<span className="font-semibold text-[#1C1917]">Amount before discounts</span>} className="border-t border-[#E7E3DC] mt-1 pt-3">
          <span className="font-bold">{formatMoney(doctor.fee + OPD_REGISTRATION_FEE)}</span>
        </InfoRow>
        <p className="text-xs text-[#6B6A72] mt-1">Have a coupon? You can apply it on the payment screen.</p>
      </div>
      <label className="flex items-start gap-3 text-sm text-[#2A2A2E] cursor-pointer">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#B8643C]" />
        <span>I confirm the details are correct and will arrive 15 minutes early with a photo ID. The slot is held for 15 minutes while I complete payment.</span>
      </label>
      {error && <Alert tone="error" title="Could not confirm the booking">{error}</Alert>}
      <div className="flex flex-col-reverse sm:flex-row justify-between gap-3">
        <Button variant="ghost" icon={ArrowLeft} onClick={() => update({ step: 'patient' })}>Back</Button>
        <Button size="lg" icon={Lock} disabled={!agreed} loading={busy} onClick={confirm}>Confirm & proceed to payment</Button>
      </div>
    </div>
  );
};

const SummaryPanel = ({ doctor, draft }) => {
  const { profiles } = usePatientSession();
  const patient = profiles.find((p) => p.uhid === draft.uhid);
  const speciality = getSpeciality(doctor.specialityId);
  return (
    <Card className="overflow-hidden">
      <div className="p-5 flex gap-4 border-b border-[#E7E3DC]">
        <DoctorAvatar doctor={doctor} className="w-16 h-20" />
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#B8643C]">{speciality?.name}</p>
          <p className="font-serif text-lg font-bold text-[#1C1917] leading-tight">{doctor.name}</p>
          <p className="text-xs text-[#6B6A72]">{doctor.qualifications}</p>
          <Link to={`/specialities/${doctor.specialityId}`} className="text-xs font-semibold text-[#B8643C] hover:underline">Change doctor</Link>
        </div>
      </div>
      <div className="p-5 space-y-3 text-sm">
        <p className="flex items-center gap-2.5 text-[#2A2A2E]"><CalendarDays className="w-4 h-4 text-[#B8643C]" />{draft.date ? formatDate(draft.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : <span className="text-[#6B6A72]">Date not selected</span>}</p>
        <p className="flex items-center gap-2.5 text-[#2A2A2E]"><Clock className="w-4 h-4 text-[#B8643C]" />{draft.time ? formatTime(draft.time) : <span className="text-[#6B6A72]">Time not selected</span>}</p>
        <p className="flex items-center gap-2.5 text-[#2A2A2E]"><MapPin className="w-4 h-4 text-[#B8643C]" />{doctor.room}</p>
        <p className="flex items-center gap-2.5 text-[#2A2A2E]"><UserRound className="w-4 h-4 text-[#B8643C]" />{patient ? `${patient.title} ${patient.fullName} · ${patient.uhid}` : <span className="text-[#6B6A72]">Patient not selected</span>}</p>
      </div>
      <div className="px-5 py-4 bg-[#FAF7F2] dark:bg-[#191817] border-t border-[#E7E3DC] flex items-center justify-between">
        <span className="text-xs text-[#6B6A72]">Fee + OPD charge</span>
        <span className="font-serif text-xl font-bold text-[#1C1917]">{formatMoney(doctor.fee + OPD_REGISTRATION_FEE)}</span>
      </div>
      <div className="px-5 py-3 border-t border-[#E7E3DC] flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#6B6A72]">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Demo booking
        <CreditCard className="w-3.5 h-3.5" /> Simulated payment
        <Smartphone className="w-3.5 h-3.5" /> Simulated OTP
      </div>
    </Card>
  );
};

export const BookAppointmentPage = ({ doctorId }) => {
  const doctor = getDoctor(doctorId);
  const { navigate } = useRouter();
  const [draft, setDraft] = useState(() => loadDraft(doctorId));

  useEffect(() => {
    setDraft(loadDraft(doctorId));
  }, [doctorId]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // draft persistence is best-effort
    }
  }, [draft]);

  const update = (patch) => {
    setDraft((d) => ({ ...d, ...patch }));
    if (patch.step) window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // If the selected slot was taken meanwhile (e.g. in another tab), clear it.
  const version = useStoreVersion();
  const slotStillFree = useMemo(() => {
    if (!draft.date || !draft.time) return true;
    return getSlots(doctorId, draft.date).some((s) => s.time === draft.time && s.available);
  }, [doctorId, draft.date, draft.time, version]);

  useEffect(() => {
    if (!slotStillFree) setDraft((d) => ({ ...d, time: '', step: 'slot', slotLost: true }));
  }, [slotStillFree]);

  if (!doctor) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <Card><EmptyState icon={UserRound} title="Doctor not found" action={<Button onClick={() => navigate('/specialities')}>Browse specialities</Button>}>The doctor you selected is not available for online booking.</EmptyState></Card>
      </div>
    );
  }

  const onConfirmed = (appt) => {
    window.sessionStorage.removeItem(DRAFT_KEY);
    navigate(`/pay/${appt.id}`);
  };

  return (
    <div className="bg-[#FAF7F2] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Link to={`/specialities/${doctor.specialityId}`} className="inline-flex items-center gap-1.5 text-sm text-[#6B6A72] hover:text-[#B8643C] mb-5">
          <ArrowLeft className="w-4 h-4" /> Back to {getSpeciality(doctor.specialityId)?.name} doctors
        </Link>
        <div className="mb-8">
          <Stepper steps={STEPS} current={STEP_INDEX[draft.step]} />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <Card className="p-5 sm:p-7 order-2 lg:order-1">
            {draft.slotLost && draft.step === 'slot' && (
              <Alert tone="warning" title="That slot was just booked by someone else" className="mb-5">Please choose another time.</Alert>
            )}
            <AnimatePresence mode="wait">
              <motion.div
                key={draft.step}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.25 }}
              >
                {draft.step === 'slot' && <SlotStep doctor={doctor} draft={draft} update={(p) => update({ ...p, slotLost: false })} />}
                {draft.step === 'patient' && <PatientStep draft={draft} update={update} />}
                {draft.step === 'confirm' && <ConfirmStep doctor={doctor} draft={draft} update={update} onConfirmed={onConfirmed} />}
              </motion.div>
            </AnimatePresence>
          </Card>
          <div className="order-1 lg:order-2 lg:sticky lg:top-28">
            <SummaryPanel doctor={doctor} draft={draft} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookAppointmentPage;
