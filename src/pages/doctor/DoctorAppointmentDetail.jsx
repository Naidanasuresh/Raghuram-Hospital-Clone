// src/pages/doctor/DoctorAppointmentDetail.jsx
// Doctor workspace for one appointment: patient details, visit status, consultation notes,
// diagnosis, prescription, advice, follow-up, and the shared document collection.

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft, UserRound, Activity, ClipboardList, Pill, Plus, Trash2, Save, CheckCircle2, History, Receipt, Shuffle,
} from 'lucide-react';
import {
  getAppointment, updateVisitStatus, saveConsultation, listAppointmentsForDoctor, VISIT_FLOW, STATUS_LABELS, STATUS,
  canRefer, wasReferredBy, latestReferral,
} from '../../services/portal/appointments';
import { getPatient, patientAge } from '../../services/portal/patients';
import { formatDate, formatDateLong, formatTime, formatDateTime } from '../../services/portal/dates';
import { useRouter, Link } from '../../context/RouterContext';
import { useStoreVersion } from '../../hooks/usePortal';
import { VisitTracker } from '../../components/portal/VisitTracker';
import { DocumentPanel } from '../../components/portal/DocumentPanel';
import { ReferralModal, ReferralHistory } from '../../components/portal/Referral';
import { PrescriptionSheet } from '../../components/portal/Printable';
import { AppointmentStatusBadge, PaymentBadge } from '../../components/portal/StatusBadge';
import {
  Card, CardHeader, Button, Field, Input, Textarea, InfoRow, Alert, EmptyState, useToast, formatMoney, cx,
} from '../../components/portal/ui';

const FREQUENCIES = ['Once a day', 'Twice a day', 'Three times a day', 'Four times a day', 'At bedtime', 'When required'];
const blankRow = () => ({ id: '', medicine: '', dosage: '', frequency: 'Twice a day', duration: '', instructions: '' });

const toForm = (c) => ({
  notes: c?.notes || '',
  diagnosis: c?.diagnosis || '',
  advice: c?.advice || '',
  followUpDate: c?.followUpDate || '',
  prescription: c?.prescription?.length ? c.prescription.map((r) => ({ ...r })) : [],
});

const ConsultationForm = ({ appt, doctor }) => {
  const toast = useToast();
  const [form, setForm] = useState(() => toForm(appt.consultation));
  const [errors, setErrors] = useState({});
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) setForm(toForm(appt.consultation));
  }, [appt.consultation, dirty]);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setDirty(true);
  };
  const setRow = (i, k, v) => {
    setForm((f) => ({ ...f, prescription: f.prescription.map((r, idx) => (idx === i ? { ...r, [k]: v } : r)) }));
    setDirty(true);
  };

  const save = (complete) => {
    try {
      saveConsultation(appt.id, doctor.id, form);
      if (complete && appt.status !== STATUS.COMPLETED) updateVisitStatus(appt.id, doctor.id, STATUS.COMPLETED);
      setErrors({});
      setDirty(false);
      toast(complete ? 'Consultation saved and marked completed. The patient can now see it.' : 'Consultation saved. The patient can now see it.');
    } catch (err) {
      setErrors(err.fields || {});
      toast(err.message, 'error');
    }
  };

  return (
    <Card>
      <CardHeader icon={ClipboardList} title="Consultation" subtitle={appt.consultation ? `Last saved ${formatDateTime(appt.consultation.updatedAt)}` : 'Not saved yet'} action={dirty && <span className="chip bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200">Unsaved</span>} />
      <div className="p-5 sm:p-6 space-y-5">
        <Field label="Diagnosis" htmlFor="c-diag">
          <Input id="c-diag" type="text" placeholder="e.g. Essential hypertension, stage 1" value={form.diagnosis} onChange={set('diagnosis')} maxLength={160} />
        </Field>
        <Field label="Consultation notes" htmlFor="c-notes" hint="History, examination findings and vitals.">
          <Textarea id="c-notes" rows={4} value={form.notes} onChange={set('notes')} maxLength={2000} />
        </Field>

        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-[#2A2A2E] tracking-wide flex items-center gap-1.5"><Pill className="w-3.5 h-3.5 text-[#B8643C]" /> Prescription</p>
            <Button size="sm" variant="outline" icon={Plus} onClick={() => { setForm((f) => ({ ...f, prescription: [...f.prescription, blankRow()] })); setDirty(true); }}>Add medicine</Button>
          </div>
          {form.prescription.length === 0 ? (
            <p className="text-sm text-[#6B6A72] surface-muted px-4 py-3">No medicines added.</p>
          ) : (
            <div className="space-y-3">
              {form.prescription.map((row, i) => (
                <div key={i} className="surface-muted p-3 grid grid-cols-2 sm:grid-cols-12 gap-2 items-start">
                  <div className="col-span-2 sm:col-span-4">
                    <Input type="text" placeholder="Medicine & strength" value={row.medicine} onChange={(e) => setRow(i, 'medicine', e.target.value)} error={errors[`rx-${i}`]} aria-label={`Medicine ${i + 1}`} />
                    {errors[`rx-${i}`] && <p className="text-xs text-red-600 mt-1">{errors[`rx-${i}`]}</p>}
                  </div>
                  <Input type="text" placeholder="Dosage" value={row.dosage} onChange={(e) => setRow(i, 'dosage', e.target.value)} className="sm:col-span-2" aria-label="Dosage" />
                  <select value={row.frequency} onChange={(e) => setRow(i, 'frequency', e.target.value)} className="field-input sm:col-span-2 cursor-pointer" aria-label="Frequency">
                    {FREQUENCIES.map((f) => <option key={f}>{f}</option>)}
                  </select>
                  <Input type="text" placeholder="Duration" value={row.duration} onChange={(e) => setRow(i, 'duration', e.target.value)} className="sm:col-span-2" aria-label="Duration" />
                  <div className="col-span-2 sm:col-span-2 flex gap-2">
                    <Input type="text" placeholder="Notes" value={row.instructions} onChange={(e) => setRow(i, 'instructions', e.target.value)} aria-label="Instructions" />
                    <button type="button" aria-label="Remove medicine" onClick={() => { setForm((f) => ({ ...f, prescription: f.prescription.filter((_, idx) => idx !== i) })); setDirty(true); }}
                      className="w-11 h-11 shrink-0 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center justify-center cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-[1fr_220px] gap-4">
          <Field label="Treatment advice" htmlFor="c-advice" hint="Diet, activity, warning signs.">
            <Textarea id="c-advice" rows={3} value={form.advice} onChange={set('advice')} maxLength={1500} />
          </Field>
          <Field label="Follow-up date" htmlFor="c-follow" error={errors.followUpDate} hint="Leave empty if not required.">
            <Input id="c-follow" type="date" min={appt.date} value={form.followUpDate} onChange={set('followUpDate')} error={errors.followUpDate} />
          </Field>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <Button icon={Save} onClick={() => save(false)}>Save consultation</Button>
          {appt.status !== STATUS.COMPLETED && <Button variant="dark" icon={CheckCircle2} onClick={() => save(true)}>Save & mark completed</Button>}
        </div>
      </div>
    </Card>
  );
};

export const DoctorAppointmentDetail = ({ doctor, appointmentId }) => {
  useStoreVersion();
  const { navigate } = useRouter();
  const toast = useToast();
  const [referOpen, setReferOpen] = useState(false);
  const appt = getAppointment(appointmentId);
  const assigned = appt && appt.doctorId === doctor.id;
  // A doctor who referred this appointment away keeps a read-only view of it.
  const readOnly = appt && !assigned && wasReferredBy(appt, doctor.id);

  if (!appt || (!assigned && !readOnly) || appt.paymentStatus !== 'paid') {
    return (
      <Card>
        <EmptyState icon={UserRound} title="Appointment not available" action={<Button onClick={() => navigate('/doctor/dashboard')}>Back to dashboard</Button>}>
          Appointment {appointmentId} is not assigned to you or is not confirmed.
        </EmptyState>
      </Card>
    );
  }

  const patient = getPatient(appt.uhid);
  const previous = listAppointmentsForDoctor(doctor.id).filter((a) => a.uhid === appt.uhid && a.id !== appt.id).reverse();
  const cancelled = appt.status === STATUS.CANCELLED;
  const lastRef = latestReferral(appt);
  const myReferral = readOnly ? [...appt.referrals].reverse().find((r) => r.fromDoctorId === doctor.id) : null;

  const setStatus = (s) => {
    try {
      updateVisitStatus(appt.id, doctor.id, s);
      toast(`Status updated to ${STATUS_LABELS[s]}.`);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <Link to="/doctor/dashboard" className="inline-flex items-center gap-1.5 text-sm text-[#6B6A72] hover:text-[#B8643C]">
        <ArrowLeft className="w-4 h-4" /> Today's OPD
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap gap-1.5 mb-2"><AppointmentStatusBadge appointment={appt} /><PaymentBadge status={appt.paymentStatus} /></div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917]">{appt.patientName}</h1>
          <p className="text-sm text-[#6B6A72] mt-1">
            UHID <span className="font-mono text-[#1C1917]">{appt.uhid}</span>{patient && ` · ${patientAge(patient)} · ${patient.gender}`} · {formatDateLong(appt.date)}, {formatTime(appt.time)}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-[10px] uppercase tracking-widest text-[#6B6A72] font-semibold">Appointment ID</p>
          <p className="font-mono text-2xl font-bold text-[#B8643C]">{appt.id}</p>
        </div>
      </div>

      {readOnly && myReferral && (
        <Alert tone="info" title={`You referred this appointment to ${appt.doctorName}`}>
          {formatDateTime(myReferral.at)} · Reason: {myReferral.reason}. This view is read-only; status updates by {appt.doctorName} appear here live.
        </Alert>
      )}
      {assigned && lastRef && lastRef.toDoctorId === doctor.id && (
        <Alert tone="warning" title={`Referred to you by ${lastRef.fromDoctorName}`}>
          Reason: {lastRef.reason}. Originally booked for {formatDate(lastRef.previousDate)}, {formatTime(lastRef.previousTime)}.
        </Alert>
      )}

      {cancelled ? (
        <Alert tone="info" title="The patient cancelled this appointment." />
      ) : (
        <Card>
          <CardHeader
            icon={Activity}
            title="Visit status"
            subtitle={readOnly ? `Managed by ${appt.doctorName}` : 'Updates are visible to the patient immediately'}
            action={canRefer(appt, doctor.id) && (
              <Button size="sm" variant="outline" icon={Shuffle} onClick={() => setReferOpen(true)}>Refer to another doctor</Button>
            )}
          />
          <div className="p-5 sm:p-6 space-y-5">
            <VisitTracker appointment={appt} />
            {!readOnly && <div className="flex flex-wrap gap-2">
              {VISIT_FLOW.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  aria-pressed={appt.status === s}
                  className={cx(
                    'px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer',
                    appt.status === s ? 'bg-[#B8643C] border-[#B8643C] text-white' : 'border-[#E7E3DC] text-[#2A2A2E] hover:border-[#B8643C] hover:text-[#B8643C] bg-white dark:bg-[#1E1C1A]',
                  )}
                >
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </div>}
          </div>
        </Card>
      )}

      <ReferralHistory appointment={appt} viewer="doctor" />

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader icon={UserRound} title="Patient details" />
          <div className="px-5 sm:px-6 py-3">
            {patient ? (
              <>
                <InfoRow label="Name">{patient.title} {patient.fullName}</InfoRow>
                <InfoRow label="Date of birth">{patient.dateOfBirth ? `${formatDate(patient.dateOfBirth)} (${patientAge(patient)})` : `Not recorded (age ${patientAge(patient)})`}</InfoRow>
                <InfoRow label="Gender">{patient.gender}</InfoRow>
                <InfoRow label="Marital status">{patient.maritalStatus || "Not recorded"}</InfoRow>
                <InfoRow label="Mobile">+91 {patient.mobile}</InfoRow>
                <InfoRow label="Address">{patient.address} – {patient.pincode}</InfoRow>
              </>
            ) : <p className="text-sm text-[#6B6A72] py-2">Patient record unavailable.</p>}
          </div>
        </Card>
        <Card>
          <CardHeader icon={Receipt} title="Appointment details" />
          <div className="px-5 sm:px-6 py-3">
            <InfoRow label="Date & time">{formatDateLong(appt.date)}, {formatTime(appt.time)}</InfoRow>
            <InfoRow label="Room">{appt.room}</InfoRow>
            <InfoRow label="Booked on">{formatDateTime(appt.createdAt)}</InfoRow>
            <InfoRow label="Payment">{appt.payment ? `${formatMoney(appt.payment.amount)} · ${appt.payment.method}` : '—'}</InfoRow>
            <InfoRow label="Transaction ID"><span className="font-mono">{appt.payment?.transactionId || '—'}</span></InfoRow>
          </div>
        </Card>
      </div>

      {!cancelled && !readOnly && <ConsultationForm appt={appt} doctor={doctor} />}

      {appt.consultation?.prescription?.length > 0 && (
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917] mb-3">Prescription preview (as the patient sees it)</h2>
          <PrescriptionSheet appointment={appt} patient={patient} doctor={doctor} />
        </div>
      )}

      <DocumentPanel appointment={appt} role="doctor" uploaderName={doctor.name} canUpload={!cancelled && !readOnly} canDelete={!readOnly} />

      <ReferralModal
        open={referOpen}
        onClose={() => setReferOpen(false)}
        appointment={appt}
        doctor={doctor}
        onReferred={(updated) => {
          setReferOpen(false);
          toast(`Referred to ${updated.doctorName}. The patient and ${updated.doctorName} have been updated.`);
        }}
      />

      <Card>
        <CardHeader icon={History} title="Previous visits with you" subtitle="Only your own appointments with this patient are shown." />
        {previous.length === 0 ? (
          <p className="px-6 py-5 text-sm text-[#6B6A72]">No earlier visits.</p>
        ) : (
          <ul className="divide-y divide-[#E7E3DC] dark:divide-[#2E2A27]">
            {previous.map((a) => (
              <li key={a.id}>
                <Link to={`/doctor/appointments/${a.id}`} className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3 hover:bg-[#FAF7F2] dark:hover:bg-[#24221F]">
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[#1C1917]">{formatDateLong(a.date)}</span>
                    <span className="block text-xs text-[#6B6A72] truncate">{a.consultation?.diagnosis || 'No diagnosis recorded'} · {a.id}</span>
                  </span>
                  <AppointmentStatusBadge appointment={a} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
};

export default DoctorAppointmentDetail;
