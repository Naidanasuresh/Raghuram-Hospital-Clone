/**
 * @file StatusBadge.jsx
 * Reusable badge for the 6 clinical appointment statuses with token indicator.
 */

import React from 'react';
import {
  Clock,
  PhoneCall,
  CheckCircle2,
  UserCheck,
  XCircle,
  AlertOctagon,
  Ticket
} from 'lucide-react';

export const STATUS_CONFIG = {
  New: {
    label: 'New Request',
    icon: Clock,
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800'
  },
  Called: {
    label: 'Patient Called',
    icon: PhoneCall,
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
  },
  Confirmed: {
    label: 'Confirmed',
    icon: CheckCircle2,
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
  },
  Visited: {
    label: 'Consulted / Visited',
    icon: UserCheck,
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800'
  },
  Cancelled: {
    label: 'Cancelled',
    icon: XCircle,
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800'
  },
  NoShow: {
    label: 'No Show',
    icon: AlertOctagon,
    badgeClass: 'bg-stone-100 text-stone-700 border-stone-300 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700'
  }
};

export const StatusBadge = ({ status, tokenNumber }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.New;
  const Icon = config.icon;

  return (
    <div className="inline-flex items-center gap-1.5 flex-wrap">
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.badgeClass}`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>{config.label}</span>
      </span>

      {tokenNumber != null && (
        <span
          title={`OPD Token Number: #${tokenNumber}`}
          className="inline-flex items-center gap-1 bg-[#1C1917] text-amber-300 dark:bg-[#FAF7F2] dark:text-stone-900 px-2 py-0.5 rounded-full text-xs font-bold shadow-soft-sm tracking-wide"
        >
          <Ticket className="w-3 h-3 text-[#B8643C]" />
          <span>Token #{tokenNumber}</span>
        </span>
      )}
    </div>
  );
};

export default StatusBadge;
