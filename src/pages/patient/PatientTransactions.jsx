// src/pages/patient/PatientTransactions.jsx

import React, { useState } from 'react';
import { Receipt, ChevronRight } from 'lucide-react';
import { listTransactionsForMobile } from '../../services/portal/payments';
import { formatDateTime } from '../../services/portal/dates';
import { Link } from '../../context/RouterContext';
import { useStoreVersion } from '../../hooks/usePortal';
import { PaymentBadge } from '../../components/portal/StatusBadge';
import { PageTitle, Card, EmptyState, Tabs, formatMoney } from '../../components/portal/ui';

export const PatientTransactions = ({ patient, session }) => {
  useStoreVersion();
  const [tab, setTab] = useState('all');
  const all = listTransactionsForMobile(session.mobile).filter((t) => t.uhid === patient.uhid);
  const shown = all.filter((t) => tab === 'all' || t.status === tab);

  return (
    <div>
      <PageTitle eyebrow="Patient portal" title="Transaction History" subtitle={`Every payment attempt for UHID ${patient.uhid}, including failed ones.`} />
      <Tabs
        className="mb-5"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'all', label: 'All', count: all.length },
          { value: 'success', label: 'Successful', count: all.filter((t) => t.status === 'success').length },
          { value: 'failed', label: 'Failed', count: all.filter((t) => t.status === 'failed').length },
        ]}
      />
      {shown.length === 0 ? (
        <Card><EmptyState icon={Receipt} title="No transactions" /></Card>
      ) : (
        <div className="surface overflow-hidden">
          <div className="hidden lg:grid grid-cols-[1.4fr_0.9fr_0.9fr_1fr_0.8fr_0.7fr_20px] gap-3 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#6B6A72] border-b border-[#E7E3DC]">
            <span>Transaction ID</span><span>Appointment</span><span>UHID</span><span>Method</span><span>Amount</span><span>Status</span><span />
          </div>
          <ul className="divide-y divide-[#E7E3DC] dark:divide-[#2E2A27]">
            {shown.map((t) => (
              <li key={t.id}>
                <Link to={`/patient/transactions/${t.id}`} className="grid grid-cols-2 lg:grid-cols-[1.4fr_0.9fr_0.9fr_1fr_0.8fr_0.7fr_20px] gap-x-3 gap-y-1 items-center px-5 py-4 hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] transition-colors group">
                  <span className="col-span-2 lg:col-span-1 min-w-0">
                    <span className="block font-mono text-sm font-semibold text-[#1C1917] truncate">{t.id}</span>
                    <span className="block text-xs text-[#6B6A72]">{formatDateTime(t.createdAt)}</span>
                  </span>
                  <span className="text-xs text-[#2A2A2E]"><span className="lg:hidden text-[#6B6A72]">Appt </span>{t.appointmentId}</span>
                  <span className="text-xs text-[#2A2A2E] font-mono"><span className="lg:hidden text-[#6B6A72] font-sans">UHID </span>{t.uhid}</span>
                  <span className="text-xs text-[#2A2A2E]">{t.methodLabel}</span>
                  <span className="text-sm font-bold text-[#1C1917]">{formatMoney(t.amount)}</span>
                  <span><PaymentBadge status={t.status} /></span>
                  <ChevronRight className="hidden lg:block w-4 h-4 text-[#6B6A72] group-hover:text-[#B8643C]" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default PatientTransactions;
