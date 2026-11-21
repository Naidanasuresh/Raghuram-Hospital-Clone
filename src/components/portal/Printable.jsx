// src/components/portal/Printable.jsx
// Printable documents: prescription sheet and payment receipt. Printing clones the target
// element into a top-level #print-root and prints only that (see @media print in index.css).

import React, { useRef } from 'react';
import { Printer, Pill, FlaskConical } from 'lucide-react';
import { HOSPITAL_INFO } from '../../data/hospitalData';
import { getSpeciality } from '../../data/portal/specialities';
import { formatDate, formatDateLong, formatTime, formatDateTime } from '../../services/portal/dates';
import { patientAge } from '../../services/portal/patients';
import { Button, formatMoney } from './ui';

export const usePrintable = () => {
  const ref = useRef(null);
  const print = () => {
    if (!ref.current) return;
    const holder = document.createElement('div');
    holder.id = 'print-root';
    holder.appendChild(ref.current.cloneNode(true));
    document.body.appendChild(holder);
    // Always print on a light page, even when the site is in dark mode.
    const root = document.documentElement;
    const wasDark = root.classList.contains('dark');
    root.classList.remove('dark');
    document.body.classList.add('printing');
    let done = false;
    const cleanup = () => {
      if (done) return;
      done = true;
      holder.remove();
      document.body.classList.remove('printing');
      if (wasDark) root.classList.add('dark');
      window.removeEventListener('afterprint', cleanup);
      window.removeEventListener('pointerdown', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    // Fallback for browsers that never fire afterprint.
    window.addEventListener('pointerdown', cleanup);
  };
  return [ref, print];
};

const Letterhead = ({ title }) => (
  <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-[#B8643C]">
    <div className="flex items-center gap-3">
      <img src="/images/hospital/logo.png" alt="" className="w-11 h-11 object-contain" />
      <div>
        <p className="font-serif text-lg font-bold text-[#1C1917] leading-tight">{HOSPITAL_INFO.name}</p>
        <p className="text-[11px] text-[#6B6A72]">{HOSPITAL_INFO.address}, {HOSPITAL_INFO.cityState}</p>
        <p className="text-[11px] text-[#6B6A72]">Phone {HOSPITAL_INFO.receptionPhone} · {HOSPITAL_INFO.email}</p>
      </div>
    </div>
    <div className="text-right shrink-0">
      <p className="text-xs font-bold uppercase tracking-widest text-[#B8643C]">{title}</p>
      <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 dark:text-amber-200">
        <FlaskConical className="w-3 h-3" /> Demo document
      </p>
    </div>
  </div>
);

const Meta = ({ label, value }) => (
  <div>
    <p className="text-[10px] uppercase tracking-wider text-[#6B6A72] font-semibold">{label}</p>
    <p className="text-sm text-[#1C1917] font-medium">{value || '—'}</p>
  </div>
);

export const PrescriptionSheet = ({ appointment, patient, doctor, showPrint = true }) => {
  const [ref, print] = usePrintable();
  const c = appointment.consultation;
  if (!c) return null;
  return (
    <div>
      {showPrint && (
        <div className="flex justify-end mb-3 no-print">
          <Button size="sm" variant="outline" icon={Printer} onClick={print}>Print prescription</Button>
        </div>
      )}
      <div ref={ref} className="surface p-5 sm:p-8 space-y-5">
        <Letterhead title="Prescription" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Meta label="Patient" value={appointment.patientName} />
          <Meta label="UHID" value={appointment.uhid} />
          <Meta label="Age / Gender" value={patient ? `${patientAge(patient)} / ${patient.gender}` : ''} />
          <Meta label="Appointment ID" value={appointment.id} />
          <Meta label="Doctor" value={doctor?.name || appointment.doctorName} />
          <Meta label="Speciality" value={getSpeciality(appointment.specialityId)?.name} />
          <Meta label="Visit date" value={`${formatDate(appointment.date)}, ${formatTime(appointment.time)}`} />
          <Meta label="Follow-up" value={c.followUpDate ? formatDateLong(c.followUpDate) : 'As needed'} />
        </div>
        {c.diagnosis && (
          <div>
            <p className="text-[10px] uppercase tracking-wider text-[#6B6A72] font-semibold">Diagnosis</p>
            <p className="text-sm text-[#1C1917] font-semibold mt-0.5">{c.diagnosis}</p>
          </div>
        )}
        <div>
          <p className="flex items-center gap-1.5 font-serif text-2xl font-bold text-[#B8643C]"><Pill className="w-5 h-5" /> Rx</p>
          {c.prescription.length === 0 ? (
            <p className="text-sm text-[#6B6A72] mt-2">No medicines prescribed.</p>
          ) : (
            <div className="overflow-x-auto mt-2">
              <table className="w-full text-sm min-w-[520px]">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wider text-[#6B6A72] border-b border-[#E7E3DC]">
                    <th className="py-2 pr-3">#</th><th className="py-2 pr-3">Medicine</th><th className="py-2 pr-3">Dosage</th>
                    <th className="py-2 pr-3">Frequency</th><th className="py-2 pr-3">Duration</th><th className="py-2">Instructions</th>
                  </tr>
                </thead>
                <tbody>
                  {c.prescription.map((rx, i) => (
                    <tr key={rx.id} className="border-b border-[#E7E3DC] last:border-0 align-top">
                      <td className="py-2 pr-3 text-[#6B6A72]">{i + 1}</td>
                      <td className="py-2 pr-3 font-semibold text-[#1C1917]">{rx.medicine}</td>
                      <td className="py-2 pr-3">{rx.dosage}</td>
                      <td className="py-2 pr-3">{rx.frequency}</td>
                      <td className="py-2 pr-3">{rx.duration}</td>
                      <td className="py-2 text-[#6B6A72]">{rx.instructions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {c.advice && (
          <div className="surface-muted p-4">
            <p className="text-[10px] uppercase tracking-wider text-[#6B6A72] font-semibold">Advice</p>
            <p className="text-sm text-[#1C1917] mt-1 whitespace-pre-line">{c.advice}</p>
          </div>
        )}
        <div className="flex items-end justify-between gap-4 pt-6">
          <p className="text-[10px] text-[#6B6A72]">Updated {formatDateTime(c.updatedAt)} · Fictional sample data for demonstration.</p>
          <div className="text-right">
            <p className="font-serif text-lg italic text-[#1C1917]">{c.doctorName}</p>
            <p className="text-[11px] text-[#6B6A72]">{doctor?.qualifications}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const BillLines = ({ bill }) => (
  <dl className="text-sm space-y-2">
    <div className="flex justify-between"><dt className="text-[#6B6A72]">Doctor consultation fee</dt><dd className="text-[#1C1917] font-medium">{formatMoney(bill.consultation)}</dd></div>
    <div className="flex justify-between"><dt className="text-[#6B6A72]">OPD registration charge</dt><dd className="text-[#1C1917] font-medium">{formatMoney(bill.opd)}</dd></div>
    {bill.discount > 0 && (
      <div className="flex justify-between text-emerald-700 dark:text-emerald-300">
        <dt>Coupon {bill.couponCode}</dt><dd className="font-medium">− {formatMoney(bill.discount)}</dd>
      </div>
    )}
    <div className="flex justify-between pt-3 border-t border-[#E7E3DC] text-base">
      <dt className="font-semibold text-[#1C1917]">Total payable</dt>
      <dd className="font-bold text-[#1C1917]">{formatMoney(bill.total)}</dd>
    </div>
  </dl>
);

export const ReceiptSheet = ({ txn, appointment, printRef }) => (
  <div ref={printRef} className="surface p-5 sm:p-8 space-y-5">
    <Letterhead title={txn.status === 'success' ? 'Payment receipt' : 'Failed payment advice'} />
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      <Meta label="Transaction ID" value={txn.id} />
      <Meta label="Status" value={txn.status === 'success' ? 'Successful' : 'Failed'} />
      <Meta label="Date & time" value={formatDateTime(txn.createdAt)} />
      <Meta label="Patient" value={txn.patientName} />
      <Meta label="UHID" value={txn.uhid} />
      <Meta label="Appointment ID" value={txn.appointmentId} />
      <Meta label="Doctor" value={txn.doctorName} />
      <Meta label="Appointment" value={appointment ? `${formatDate(appointment.date)}, ${formatTime(appointment.time)}` : ''} />
      <Meta label="Payment method" value={`${txn.methodLabel}${txn.instrument ? ` · ${txn.instrument}` : ''}`} />
    </div>
    {txn.failureReason && <p className="text-sm text-red-700 dark:text-red-300">Reason: {txn.failureReason}</p>}
    <div className="surface-muted p-4 sm:p-5">
      <BillLines bill={txn.bill} />
    </div>
    <p className="text-[11px] text-[#6B6A72]">
      This is a simulated receipt from a demo payment gateway. No money was charged. Computer-generated; no signature required.
    </p>
  </div>
);
