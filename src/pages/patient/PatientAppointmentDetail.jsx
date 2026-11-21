// src/pages/patient/PatientAppointmentDetail.jsx
// Full appointment record: doctor, slot, visit status, payment, consultation, prescription, documents.

import React, { useState } from 'react';
import {
  ArrowLeft, CalendarDays, CreditCard, Stethoscope, Activity, ClipboardList, XCircle, Receipt, Pill, CalendarPlus,
} from 'lucide-react';
import {
  getAppointment, effectiveStatus, cancelAppointment, holdSecondsLeft, STATUS, VISIT_FLOW, latestReferral,
} from '../../services/portal/appointments';
import { listTransactionsForAppointment } from '../../services/portal/payments';
import { getPatient, patientAge } from '../../services/portal/patients';
import { formatDateLong, formatTime, formatDateTime } from '../../services/portal/dates';
import { getDoctor } from '../../data/portal/doctors';
import { getSpeciality } from '../../data/portal/specialities';
import { useRouter, Link } from '../../context/RouterContext';
import { useStoreVersion, useNow } from '../../hooks/usePortal';
import { DoctorAvatar } from '../../components/portal/DoctorAvatar';
import { VisitTracker } from '../../components/portal/VisitTracker';
import { DocumentPanel } from '../../components/portal/DocumentPanel';
import { ReferralHistory } from '../../components/portal/Referral';
import { PrescriptionSheet, BillLines } from '../../components/portal/Printable';
import { AppointmentStatusBadge, PaymentBadge } from '../../components/portal/StatusBadge';
import {
  Card, CardHeader, Button, InfoRow, Alert, EmptyState, Modal, useToast, formatMoney,
} from '../../components/portal/ui';

export const PatientAppointmentDetail = ({ appointmentId, session }) => {
  useStoreVersion();
  useNow(15000);
  const { navigate } = useRouter();
  const toast = useToast();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const appt = getAppointment(appointmentId);

  if (!appt || appt.mobile !== session.mobile) {
    return (
      <Card>
        <EmptyState icon={CalendarDays} title="Appointment not found" action={<Button onClick={() => navigate('/patient/appointments')}>My appointments</Button>}>
          No appointment {appointmentId} exists for +91 {session.mobile}.
        </EmptyState>
      </Card>
    );
  }

  const doctor = getDoctor(appt.doctorId);
  const patient = getPatient(appt.uhid);
  const status = effectiveStatus(appt);
  const txns = listTransactionsForAppointment(appt.id);
  const canCancel = [STATUS.PENDING_PAYMENT, STATUS.SCHEDULED, STATUS.EXPIRED].includes(status);
  const c = appt.consultation;

  const doCancel = () => {
    try {
      cancelAppointment(appt.id, session.mobile);
      toast(appt.paymentStatus === 'paid' ? 'Appointment cancelled. A demo refund has been initiated.' : 'Appointment cancelled.');
    } catch (err) {
      toast(err.message, 'error');
    }
    setConfirmCancel(false);
  };

  return (
    <div className="space-y-6">
      <Link to="/patient/appointments" className="inline-flex items-center gap-1.5 text-sm text-[#6B6A72] hover:text-[#B8643C]">
        <ArrowLeft className="w-4 h-4" /> My appointments
      </Link>

      <Card className="overflow-hidden">
        <div className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5">
          <DoctorAvatar doctor={doctor} className="w-24 h-28" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-1.5"><AppointmentStatusBadge appointment={appt} /><PaymentBadge status={appt.paymentStatus} /></div>
            <h1 className="font-serif text-3xl font-bold text-[#1C1917] mt-2">{doctor.name}</h1>
            <p className="text-sm text-[#6B6A72]">{doctor.designation} · {getSpeciality(appt.specialityId)?.name}</p>
            <p className="text-xs text-[#6B6A72] mt-0.5">{doctor.qualifications}</p>
            <p className="text-sm font-semibold text-[#1C1917] mt-3">{formatDateLong(appt.date)} · {formatTime(appt.time)} · {appt.room}</p>
          </div>
          <div className="sm:text-right shrink-0">
            <p className="text-[10px] uppercase tracking-widest text-[#6B6A72] font-semibold">Appointment ID</p>
            <p className="font-mono text-2xl font-bold text-[#B8643C]">{appt.id}</p>
          </div>
        </div>
        {(status === STATUS.PENDING_PAYMENT || status === STATUS.EXPIRED || canCancel || status === STATUS.COMPLETED) && (
          <div className="px-5 sm:px-6 py-4 border-t border-[#E7E3DC] flex flex-wrap gap-2 bg-[#FAF7F2]/70 dark:bg-transparent">
            {(status === STATUS.PENDING_PAYMENT || status === STATUS.EXPIRED) && (
              <Button icon={CreditCard} onClick={() => navigate(`/pay/${appt.id}`)}>
                {status === STATUS.EXPIRED ? 'Retry payment' : `Pay now (${Math.ceil(holdSecondsLeft(appt) / 60)} min left)`}
              </Button>
            )}
            {status === STATUS.COMPLETED && <Button variant="outline" icon={CalendarPlus} onClick={() => navigate(`/book/${appt.doctorId}`)}>Book follow-up</Button>}
            {canCancel && <Button variant="outline" icon={XCircle} onClick={() => setConfirmCancel(true)}>Cancel appointment</Button>}
          </div>
        )}
      </Card>

      {latestReferral(appt) && status !== STATUS.COMPLETED && status !== STATUS.CANCELLED && (
        <Alert tone="warning" title={`Your appointment has been referred to ${appt.doctorName}`}>
          {latestReferral(appt).fromDoctorName} is unavailable ({latestReferral(appt).reason}). New slot: {formatDateLong(appt.date)} at {formatTime(appt.time)}, {appt.room}. No additional payment is needed.
        </Alert>
      )}
      {status === STATUS.EXPIRED && <Alert tone="warning" title="Payment window expired">The slot is no longer reserved. Retry payment to re-reserve it if it is still free.</Alert>}
      {status === STATUS.CANCELLED && <Alert tone="info" title="This appointment was cancelled">{appt.paymentStatus === 'refund_initiated' && 'A simulated refund was initiated to the original payment method.'}</Alert>}

      {VISIT_FLOW.includes(status) && (
        <Card>
          <CardHeader icon={Activity} title="Visit status" subtitle="Updated by your doctor in real time" />
          <div className="p-5 sm:p-6"><VisitTracker appointment={appt} /></div>
        </Card>
      )}

      <ReferralHistory appointment={appt} viewer="patient" />

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader icon={Stethoscope} title="Appointment & patient" />
          <div className="px-5 sm:px-6 py-3">
            <InfoRow label="Patient">{appt.patientName}</InfoRow>
            <InfoRow label="UHID"><span className="font-mono">{appt.uhid}</span></InfoRow>
            <InfoRow label="Age / Gender">{patient ? `${patientAge(patient)} · ${patient.gender}` : '—'}</InfoRow>
            <InfoRow label="Doctor">{appt.doctorName}</InfoRow>
            <InfoRow label="Date">{formatDateLong(appt.date)}</InfoRow>
            <InfoRow label="Time slot">{formatTime(appt.time)} ({doctor.slotMinutes} min)</InfoRow>
            <InfoRow label="Booked on">{formatDateTime(appt.createdAt)}</InfoRow>
          </div>
        </Card>
        <Card>
          <CardHeader icon={Receipt} title="Payment" subtitle={appt.payment ? `Paid via ${appt.payment.method}${appt.referrals?.length ? ` · originally booked with ${appt.referrals[0].fromDoctorName}` : ''}` : 'Not paid yet'} />
          <div className="p-5 sm:p-6 space-y-4">
            {appt.payment ? (
              <>
                <BillLines bill={appt.payment.bill} />
                <InfoRow label="Transaction ID"><Link to={`/patient/transactions/${appt.payment.transactionId}`} className="font-mono text-[#B8643C] hover:underline">{appt.payment.transactionId}</Link></InfoRow>
                <InfoRow label="Paid on">{formatDateTime(appt.payment.paidAt)}</InfoRow>
              </>
            ) : (
              <p className="text-sm text-[#6B6A72]">Consultation {formatMoney(appt.fees.consultation)} + OPD {formatMoney(appt.fees.opd)}</p>
            )}
            {txns.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B6A72] mb-1.5">Payment attempts</p>
                <ul className="space-y-1.5">
                  {txns.map((t) => (
                    <li key={t.id}>
                      <Link to={`/patient/transactions/${t.id}`} className="flex items-center justify-between gap-2 text-xs rounded-lg px-3 py-2 surface-muted hover:border-[#B8643C]/50">
                        <span className="font-mono text-[#1C1917]">{t.id}</span>
                        <span className="flex items-center gap-2"><span className="text-[#6B6A72] hidden sm:inline">{t.methodLabel}</span><PaymentBadge status={t.status} /></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Card>
      </div>

      {c && (
        <Card>
          <CardHeader icon={ClipboardList} title="Consultation summary" subtitle={`By ${c.doctorName} · updated ${formatDateTime(c.updatedAt)}`} />
          <div className="p-5 sm:p-6 grid sm:grid-cols-2 gap-5 text-sm">
            <div><p className="text-xs font-semibold uppercase tracking-wider text-[#6B6A72]">Diagnosis</p><p className="text-[#1C1917] font-semibold mt-1">{c.diagnosis || '—'}</p></div>
            <div><p className="text-xs font-semibold uppercase tracking-wider text-[#6B6A72]">Follow-up</p><p className="text-[#1C1917] mt-1">{c.followUpDate ? formatDateLong(c.followUpDate) : 'As needed'}</p></div>
            <div><p className="text-xs font-semibold uppercase tracking-wider text-[#6B6A72]">Consultation notes</p><p className="text-[#2A2A2E] mt-1 whitespace-pre-line">{c.notes || '—'}</p></div>
            <div><p className="text-xs font-semibold uppercase tracking-wider text-[#6B6A72]">Advice</p><p className="text-[#2A2A2E] mt-1 whitespace-pre-line">{c.advice || '—'}</p></div>
          </div>
        </Card>
      )}

      {c?.prescription?.length > 0 && (
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917] mb-3 flex items-center gap-2"><Pill className="w-5 h-5 text-[#B8643C]" /> Prescription</h2>
          <PrescriptionSheet appointment={appt} patient={patient} doctor={doctor} />
        </div>
      )}

      <DocumentPanel
        appointment={appt}
        role="patient"
        uploaderName={appt.patientName}
        canUpload={status !== STATUS.CANCELLED}
      />

      <Modal
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        title="Cancel this appointment?"
        footer={<><Button variant="outline" onClick={() => setConfirmCancel(false)}>Keep appointment</Button><Button variant="danger" onClick={doCancel}>Cancel appointment</Button></>}
      >
        <p className="text-sm text-[#2A2A2E]">
          {appt.doctorName} on {formatDateLong(appt.date)} at {formatTime(appt.time)} will be released for other patients.
          {appt.paymentStatus === 'paid' && ' A simulated refund will be marked as initiated.'}
        </p>
      </Modal>
    </div>
  );
};

export default PatientAppointmentDetail;
