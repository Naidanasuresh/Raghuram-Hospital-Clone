// src/pages/portal/PaymentPage.jsx
// DEMO payment gateway. Route: /pay/:appointmentId
// Accepts only predefined test instruments; never charges money or stores full card numbers.

import React, { useEffect, useState } from 'react';
import {
  CreditCard, Wallet, Landmark, Smartphone, Tag, Lock, Timer, ShieldCheck, Loader2, X, CheckCircle2, ArrowLeft, Info,
} from 'lucide-react';
import { getAppointment, effectiveStatus, holdSecondsLeft, STATUS } from '../../services/portal/appointments';
import { computeBill, validateCoupon, validatePaymentDetails, processPayment, getCoupons } from '../../services/portal/payments';
import { formatDateLong, formatTime } from '../../services/portal/dates';
import { getDoctor } from '../../data/portal/doctors';
import { getSpeciality } from '../../data/portal/specialities';
import { TEST_CARDS, TEST_CARD_OTP, TEST_UPI_IDS, NET_BANKS } from '../../data/portal/billing';
import { useRouter, Link } from '../../context/RouterContext';
import { usePatientSession, useStoreVersion, useNow } from '../../hooks/usePortal';
import { DoctorAvatar } from '../../components/portal/DoctorAvatar';
import { Stepper } from '../../components/portal/Stepper';
import { BillLines } from '../../components/portal/Printable';
import {
  Button, Card, Field, Input, Select, Alert, Modal, DemoTag, EmptyState, InfoRow, formatMoney, cx,
} from '../../components/portal/ui';
import { PatientGate } from './PatientGate';

const METHODS = [
  { id: 'credit', label: 'Credit Card', icon: CreditCard },
  { id: 'debit', label: 'Debit Card', icon: Wallet },
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'netbanking', label: 'Net Banking', icon: Landmark },
];

const formatCardNumber = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
const formatExpiry = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

const TestDataHint = ({ method, onFill }) => {
  if (method === 'credit' || method === 'debit') {
    return (
      <div className="surface-muted p-3.5 text-xs space-y-2">
        <p className="font-semibold text-[#1C1917] flex items-center gap-1.5"><Info className="w-3.5 h-3.5 text-[#B8643C]" /> Test cards (any future expiry, any 3-digit CVV, OTP {TEST_CARD_OTP})</p>
        <div className="flex flex-wrap gap-2">
          {TEST_CARDS.filter((c) => c.kind === method).map((c) => (
            <button key={c.number} type="button" onClick={() => onFill(c)} className={cx('chip cursor-pointer border', c.outcome === 'success' ? 'border-emerald-300 text-emerald-800 dark:text-emerald-200' : 'border-red-300 text-red-700 dark:text-red-300')}>
              {formatCardNumber(c.number)} · {c.outcome === 'success' ? 'Success' : 'Failure'}
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (method === 'upi') {
    return (
      <div className="surface-muted p-3.5 text-xs space-y-2">
        <p className="font-semibold text-[#1C1917] flex items-center gap-1.5"><Info className="w-3.5 h-3.5 text-[#B8643C]" /> Test UPI IDs</p>
        <div className="flex flex-wrap gap-2">
          {TEST_UPI_IDS.map((u) => (
            <button key={u.vpa} type="button" onClick={() => onFill(u)} className={cx('chip cursor-pointer border', u.outcome === 'success' ? 'border-emerald-300 text-emerald-800 dark:text-emerald-200' : 'border-red-300 text-red-700 dark:text-red-300')}>
              {u.vpa}
            </button>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="surface-muted p-3.5 text-xs text-[#2A2A2E] flex gap-1.5">
      <Info className="w-3.5 h-3.5 text-[#B8643C] mt-px shrink-0" />
      Any bank works. On the simulated bank page choose “Authorise” for success or “Cancel” for failure.
    </div>
  );
};

const PaymentScreen = ({ appointment, onCompleted }) => {
  useStoreVersion();
  useNow(1000);
  const { navigate } = useRouter();
  const doctor = getDoctor(appointment.doctorId);
  const [couponInput, setCouponInput] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponMsg, setCouponMsg] = useState(null);
  const [method, setMethod] = useState('upi');
  const [details, setDetails] = useState({ cardNumber: '', cardName: '', expiry: '', cvv: '', vpa: '', bank: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [stage, setStage] = useState('form'); // form | otp | bank | upi | processing
  const [otp, setOtp] = useState('');

  const bill = computeBill(appointment, couponCode);
  const secondsLeft = holdSecondsLeft(appointment);
  const set = (key, value) => setDetails((d) => ({ ...d, [key]: value }));

  const applyCoupon = (code = couponInput) => {
    const result = validateCoupon(code, appointment);
    if (result.ok) {
      setCouponCode(result.coupon.code);
      setCouponInput(result.coupon.code);
      setCouponMsg({ tone: 'success', text: `${result.coupon.code} applied. You save ${formatMoney(result.discount)}.` });
    } else {
      setCouponCode('');
      setCouponMsg({ tone: 'error', text: result.error });
    }
  };

  const finish = async (extra = {}) => {
    setStage('processing');
    await new Promise((r) => setTimeout(r, 1600));
    try {
      const txn = processPayment({ appointmentId: appointment.id, method, details: { ...details, ...extra }, couponCode });
      onCompleted();
      navigate(`/payment/${txn.id}`);
    } catch (err) {
      setStage('form');
      setErrors(err.fields || {});
      setFormError(err.message);
    }
  };

  const startPayment = () => {
    setFormError('');
    const found = validatePaymentDetails(method, details);
    setErrors(found);
    if (Object.keys(found).length) {
      setFormError('Please correct the highlighted payment details.');
      return;
    }
    if (method === 'credit' || method === 'debit') {
      setOtp('');
      setStage('otp');
    } else if (method === 'netbanking') setStage('bank');
    else {
      setStage('upi');
      setTimeout(() => finish(), 2200);
    }
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
      <Card className="order-2 lg:order-1 overflow-hidden">
        <div className="px-5 sm:px-7 py-5 border-b border-[#E7E3DC] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-[#1C1917] dark:bg-[#D9885F] text-white dark:text-[#141312] flex items-center justify-center"><Lock className="w-4 h-4" /></span>
            <div>
              <p className="font-semibold text-[#1C1917] text-sm">SRH Secure Pay</p>
              <p className="text-[11px] text-[#6B6A72]">Simulated payment gateway</p>
            </div>
          </div>
          <DemoTag>Test mode · no real money</DemoTag>
        </div>

        <div className="p-5 sm:p-7 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="tablist" aria-label="Payment method">
            {METHODS.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={method === m.id}
                onClick={() => { setMethod(m.id); setErrors({}); setFormError(''); }}
                className={cx(
                  'flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3.5 text-xs font-semibold transition-all cursor-pointer',
                  method === m.id ? 'border-[#B8643C] bg-[#B8643C]/5 text-[#B8643C] ring-2 ring-[#B8643C]/15' : 'border-[#E7E3DC] text-[#2A2A2E] hover:border-[#B8643C]/50 bg-white dark:bg-[#1E1C1A]',
                )}
              >
                <m.icon className="w-5 h-5" />
                {m.label}
              </button>
            ))}
          </div>

          <TestDataHint
            method={method}
            onFill={(item) => {
              if (item.number) setDetails((d) => ({ ...d, cardNumber: formatCardNumber(item.number), cardName: d.cardName || 'Demo User', expiry: d.expiry || '12/30', cvv: d.cvv || '123' }));
              if (item.vpa) set('vpa', item.vpa);
              setErrors({});
            }}
          />

          {(method === 'credit' || method === 'debit') && (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Card number" htmlFor="pay-card" error={errors.cardNumber} required className="col-span-2">
                <Input id="pay-card" type="text" inputMode="numeric" autoComplete="off" placeholder="1234 5678 9012 3456" value={details.cardNumber} error={errors.cardNumber}
                  onChange={(e) => set('cardNumber', formatCardNumber(e.target.value))} className="font-mono tracking-wider" />
              </Field>
              <Field label="Name on card" htmlFor="pay-name" error={errors.cardName} required className="col-span-2">
                <Input id="pay-name" type="text" autoComplete="off" placeholder="As printed on card" value={details.cardName} error={errors.cardName} onChange={(e) => set('cardName', e.target.value)} />
              </Field>
              <Field label="Expiry (MM/YY)" htmlFor="pay-exp" error={errors.expiry} required>
                <Input id="pay-exp" type="text" inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={details.expiry} error={errors.expiry} onChange={(e) => set('expiry', formatExpiry(e.target.value))} />
              </Field>
              <Field label="CVV" htmlFor="pay-cvv" error={errors.cvv} required>
                <Input id="pay-cvv" type="password" inputMode="numeric" autoComplete="off" placeholder="•••" maxLength={3} value={details.cvv} error={errors.cvv} onChange={(e) => set('cvv', e.target.value.replace(/\D/g, '').slice(0, 3))} />
              </Field>
            </div>
          )}

          {method === 'upi' && (
            <Field label="UPI ID" htmlFor="pay-vpa" error={errors.vpa} hint="A collect request is simulated; no app opens." required>
              <Input id="pay-vpa" type="text" autoComplete="off" placeholder="yourname@bank" value={details.vpa} error={errors.vpa} onChange={(e) => set('vpa', e.target.value.trim())} />
            </Field>
          )}

          {method === 'netbanking' && (
            <Field label="Select your bank" htmlFor="pay-bank" error={errors.bank} required>
              <Select id="pay-bank" value={details.bank} error={errors.bank} onChange={(e) => set('bank', e.target.value)}>
                <option value="">Choose a bank</option>
                {NET_BANKS.map((b) => <option key={b}>{b}</option>)}
              </Select>
            </Field>
          )}

          {formError && <Alert tone="error">{formError}</Alert>}

          <Button size="lg" className="w-full" icon={Lock} onClick={startPayment} disabled={appointment.paymentStatus === 'paid'}>
            Pay {formatMoney(bill.total)}
          </Button>
          <p className="text-[11px] text-center text-[#6B6A72] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Demo only — never enter real card or bank details. Only masked test details are stored.
          </p>
        </div>
      </Card>

      <div className="order-1 lg:order-2 space-y-4 lg:sticky lg:top-28">
        <Card className="overflow-hidden">
          <div className={cx('px-5 py-2.5 text-xs font-semibold flex items-center gap-2', secondsLeft > 0 ? 'bg-amber-50 text-amber-900' : 'bg-red-50 text-red-800 dark:text-red-200')}>
            <Timer className="w-3.5 h-3.5" />
            {secondsLeft > 0
              ? `Slot held for ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`
              : 'Slot hold expired — we will try to re-reserve it when you pay'}
          </div>
          <div className="p-5 flex gap-3.5 border-b border-[#E7E3DC]">
            <DoctorAvatar doctor={doctor} className="w-14 h-16" />
            <div className="min-w-0">
              <p className="font-serif text-lg font-bold text-[#1C1917] leading-tight">{doctor.name}</p>
              <p className="text-xs text-[#6B6A72]">{getSpeciality(doctor.specialityId)?.name}</p>
              <p className="text-xs text-[#2A2A2E] mt-1">{formatDateLong(appointment.date)} · {formatTime(appointment.time)}</p>
            </div>
          </div>
          <div className="px-5 py-3 border-b border-[#E7E3DC]">
            <InfoRow label="Appointment ID">{appointment.id}</InfoRow>
            <InfoRow label="Patient">{appointment.patientName}</InfoRow>
            <InfoRow label="UHID">{appointment.uhid}</InfoRow>
          </div>
          <div className="p-5 space-y-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B6A72]" />
                <Input type="text" placeholder="Coupon code" value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === 'Enter' && applyCoupon()} className="pl-9 uppercase" aria-label="Coupon code" />
              </div>
              {couponCode ? (
                <Button variant="outline" icon={X} onClick={() => { setCouponCode(''); setCouponInput(''); setCouponMsg(null); }}>Remove</Button>
              ) : (
                <Button variant="dark" onClick={() => applyCoupon()}>Apply</Button>
              )}
            </div>
            {couponMsg && <p className={cx('text-xs', couponMsg.tone === 'success' ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-600')}>{couponMsg.text}</p>}
            <div className="flex flex-wrap gap-1.5">
              {getCoupons().filter((c) => c.active).map((c) => (
                <button key={c.code} type="button" title={c.description} onClick={() => applyCoupon(c.code)}
                  className={cx('chip border border-dashed cursor-pointer transition-colors', couponCode === c.code ? 'border-[#B8643C] bg-[#B8643C] text-white' : 'border-[#B8643C]/50 text-[#B8643C] hover:bg-[#B8643C]/10')}>
                  {c.code}
                </button>
              ))}
            </div>
            <div className="pt-3 border-t border-[#E7E3DC]"><BillLines bill={bill} /></div>
          </div>
        </Card>
      </div>

      <Modal open={stage === 'otp'} onClose={() => setStage('form')} title="3-D Secure verification (simulated)">
        <div className="space-y-4">
          <p className="text-sm text-[#2A2A2E]">Your bank sent a one-time password to the registered mobile. For this demo, the OTP is <strong className="font-mono">{TEST_CARD_OTP}</strong>. Entering anything else simulates an authentication failure.</p>
          <InfoRow label="Merchant">Sri Raghurama Hospital</InfoRow>
          <InfoRow label="Amount">{formatMoney(bill.total)}</InfoRow>
          <InfoRow label="Card">•••• {details.cardNumber.slice(-4)}</InfoRow>
          <Input type="text" inputMode="numeric" maxLength={6} placeholder="Enter OTP" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} className="font-mono tracking-[0.4em] text-center" aria-label="Card OTP" autoFocus />
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setStage('form')}>Cancel</Button>
            <Button disabled={otp.length !== 6} onClick={() => finish({ otp })}>Submit</Button>
          </div>
        </div>
      </Modal>

      <Modal open={stage === 'bank'} onClose={() => setStage('form')} title={`${details.bank} — NetBanking (simulated)`}>
        <div className="space-y-4">
          <Alert tone="warning">This is a simulated bank page. Do not enter real banking credentials anywhere.</Alert>
          <InfoRow label="Pay to">Sri Raghurama Multi Speciality Hospital</InfoRow>
          <InfoRow label="Amount">{formatMoney(bill.total)}</InfoRow>
          <InfoRow label="Reference">{appointment.id}</InfoRow>
          <div className="flex gap-2 justify-end pt-2">
            <Button variant="outline" onClick={() => finish({ bankAction: 'cancel' })}>Cancel payment</Button>
            <Button icon={CheckCircle2} onClick={() => finish({ bankAction: 'approve' })}>Authorise payment</Button>
          </div>
        </div>
      </Modal>

      {(stage === 'upi' || stage === 'processing') && (
        <div className="fixed inset-0 z-[65] bg-[#1C1917]/70 backdrop-blur-sm flex items-center justify-center p-4" role="status" aria-live="assertive">
          <div className="surface p-8 max-w-sm w-full text-center animate-fade-up">
            <Loader2 className="w-10 h-10 mx-auto text-[#B8643C] animate-spin" />
            <p className="font-serif text-2xl font-bold text-[#1C1917] mt-4">
              {stage === 'upi' ? 'Approve the request' : 'Processing payment'}
            </p>
            <p className="text-sm text-[#6B6A72] mt-1">
              {stage === 'upi' ? `Simulating approval of the collect request on ${details.vpa}…` : 'Please do not refresh or close this page.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export const PaymentPage = ({ appointmentId }) => {
  useStoreVersion();
  const { navigate } = useRouter();
  const appointment = getAppointment(appointmentId);
  const { session } = usePatientSession();
  // Once a payment attempt finishes we are navigating away; don't re-render "already paid" meanwhile.
  const [completed, setCompleted] = useState(false);

  return (
    <div className="bg-[#FAF7F2] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-8"><Stepper steps={['Doctor', 'Date & time', 'Patient', 'Confirm', 'Payment']} current={4} /></div>
        {completed ? (
          <Card><div className="py-16 flex items-center justify-center gap-2 text-sm text-[#6B6A72]"><Loader2 className="w-4 h-4 animate-spin text-[#B8643C]" /> Loading payment result…</div></Card>
        ) : !appointment ? (
          <Card><EmptyState icon={CreditCard} title="Appointment not found" action={<Button onClick={() => navigate('/specialities')}>Book an appointment</Button>}>This payment link is invalid.</EmptyState></Card>
        ) : (
          <PatientGate requiredMobile={appointment.mobile} session={session}>
            {appointment.paymentStatus === 'paid' ? (
              <Card>
                <EmptyState icon={CheckCircle2} title="This appointment is already paid" action={<Button onClick={() => navigate(`/patient/appointments/${appointment.id}`)}>View appointment</Button>}>
                  Appointment {appointment.id} is confirmed.
                </EmptyState>
              </Card>
            ) : [STATUS.CANCELLED].includes(effectiveStatus(appointment)) ? (
              <Card>
                <EmptyState icon={X} title="This appointment was cancelled" action={<Button onClick={() => navigate(`/book/${appointment.doctorId}`)}>Book again</Button>}>
                  Cancelled appointments cannot be paid.
                </EmptyState>
              </Card>
            ) : (
              <>
                <Link to={`/patient/appointments/${appointment.id}`} className="inline-flex items-center gap-1.5 text-sm text-[#6B6A72] hover:text-[#B8643C] mb-5">
                  <ArrowLeft className="w-4 h-4" /> Appointment details
                </Link>
                <PaymentScreen appointment={appointment} onCompleted={() => setCompleted(true)} />
              </>
            )}
          </PatientGate>
        )}
      </div>
    </div>
  );
};

export default PaymentPage;
