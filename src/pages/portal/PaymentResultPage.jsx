// src/pages/portal/PaymentResultPage.jsx
// Success / failure screen after a payment attempt. Route: /payment/:transactionId

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, Printer, RefreshCw, CalendarCheck, LayoutDashboard, Receipt } from 'lucide-react';
import { getTransaction } from '../../services/portal/payments';
import { getAppointment, effectiveStatus, STATUS } from '../../services/portal/appointments';
import { formatDateLong, formatTime } from '../../services/portal/dates';
import { useRouter } from '../../context/RouterContext';
import { usePatientSession, useStoreVersion } from '../../hooks/usePortal';
import { ReceiptSheet, usePrintable } from '../../components/portal/Printable';
import { Button, Card, EmptyState, Alert, formatMoney } from '../../components/portal/ui';
import { PatientGate } from './PatientGate';

export const PaymentResultPage = ({ transactionId }) => {
  useStoreVersion();
  const { navigate } = useRouter();
  const { session } = usePatientSession();
  const [printRef, print] = usePrintable();
  const txn = getTransaction(transactionId);
  const appointment = txn ? getAppointment(txn.appointmentId) : null;

  if (!txn) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <Card><EmptyState icon={Receipt} title="Transaction not found">Check the Transaction ID and try again.</EmptyState></Card>
      </div>
    );
  }

  const success = txn.status === 'success';
  const canRetry = !success && appointment && appointment.paymentStatus !== 'paid' && effectiveStatus(appointment) !== STATUS.CANCELLED;

  return (
    <div className="bg-[#FAF7F2] min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <PatientGate session={session} requiredMobile={txn.mobile}>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="text-center mb-8 no-print">
            <motion.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
              className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center ${success ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15' : 'bg-red-100 text-red-600 dark:bg-red-500/15'}`}
            >
              {success ? <CheckCircle2 className="w-10 h-10" /> : <XCircle className="w-10 h-10" />}
            </motion.span>
            <h1 className="font-serif text-4xl font-bold text-[#1C1917] mt-5">{success ? 'Appointment confirmed' : 'Payment failed'}</h1>
            <p className="text-sm text-[#6B6A72] mt-2">
              {success
                ? `${formatMoney(txn.amount)} paid. Appointment ${txn.appointmentId} is booked${appointment ? ` for ${formatDateLong(appointment.date)} at ${formatTime(appointment.time)}` : ''}.`
                : txn.failureReason}
            </p>
            {!success && appointment?.paymentStatus === 'paid' && (
              <Alert tone="success" className="mt-4 text-left">A later attempt for this appointment succeeded — no further payment is needed.</Alert>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {canRetry && <Button icon={RefreshCw} onClick={() => navigate(`/pay/${txn.appointmentId}`)}>Retry payment</Button>}
              {success && <Button icon={CalendarCheck} onClick={() => navigate(`/patient/appointments/${txn.appointmentId}`)}>View appointment</Button>}
              <Button variant="outline" icon={Printer} onClick={print}>{success ? 'Print receipt' : 'Print advice'}</Button>
              <Button variant="outline" icon={LayoutDashboard} onClick={() => navigate('/patient/dashboard')}>Go to dashboard</Button>
            </div>
          </motion.div>
          <ReceiptSheet txn={txn} appointment={appointment} printRef={printRef} />
        </PatientGate>
      </div>
    </div>
  );
};

export default PaymentResultPage;
