// src/pages/patient/PatientTransactionDetail.jsx

import React from 'react';
import { ArrowLeft, Printer, RefreshCw, CalendarDays, Receipt } from 'lucide-react';
import { getTransaction } from '../../services/portal/payments';
import { getAppointment, effectiveStatus, STATUS } from '../../services/portal/appointments';
import { useRouter, Link } from '../../context/RouterContext';
import { useStoreVersion } from '../../hooks/usePortal';
import { ReceiptSheet, usePrintable } from '../../components/portal/Printable';
import { PageTitle, Button, Card, EmptyState } from '../../components/portal/ui';

export const PatientTransactionDetail = ({ transactionId, session }) => {
  useStoreVersion();
  const { navigate } = useRouter();
  const [printRef, print] = usePrintable();
  const txn = getTransaction(transactionId);

  if (!txn || txn.mobile !== session.mobile) {
    return <Card><EmptyState icon={Receipt} title="Transaction not found" action={<Button onClick={() => navigate('/patient/transactions')}>All transactions</Button>} /></Card>;
  }
  const appt = getAppointment(txn.appointmentId);
  const canRetry = txn.status === 'failed' && appt && appt.paymentStatus !== 'paid' && effectiveStatus(appt) !== STATUS.CANCELLED;

  return (
    <div>
      <Link to="/patient/transactions" className="inline-flex items-center gap-1.5 text-sm text-[#6B6A72] hover:text-[#B8643C] mb-4 no-print">
        <ArrowLeft className="w-4 h-4" /> Transaction history
      </Link>
      <PageTitle
        eyebrow="Transaction details"
        title={txn.id}
        action={(
          <>
            {canRetry && <Button icon={RefreshCw} onClick={() => navigate(`/pay/${txn.appointmentId}`)}>Retry payment</Button>}
            <Button variant="outline" icon={CalendarDays} onClick={() => navigate(`/patient/appointments/${txn.appointmentId}`)}>Appointment</Button>
            <Button variant="outline" icon={Printer} onClick={print}>Print</Button>
          </>
        )}
      />
      <ReceiptSheet txn={txn} appointment={appt} printRef={printRef} />
    </div>
  );
};

export default PatientTransactionDetail;
