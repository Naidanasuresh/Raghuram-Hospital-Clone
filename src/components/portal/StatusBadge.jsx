// src/components/portal/StatusBadge.jsx

import React from 'react';
import { STATUS_LABELS, effectiveStatus } from '../../services/portal/appointments';
import { cx } from './ui';

const APPT_TONES = {
  pending_payment: 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200',
  scheduled: 'bg-sky-100 text-sky-900 dark:bg-sky-500/15 dark:text-sky-200',
  checked_in: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-500/15 dark:text-indigo-200',
  waiting: 'bg-orange-100 text-orange-900 dark:bg-orange-500/15 dark:text-orange-200',
  in_consultation: 'bg-violet-100 text-violet-900 dark:bg-violet-500/15 dark:text-violet-200',
  completed: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200',
  cancelled: 'bg-stone-200 text-stone-700 dark:bg-stone-500/20 dark:text-stone-300',
  expired: 'bg-stone-200 text-stone-700 dark:bg-stone-500/20 dark:text-stone-300',
  no_show: 'bg-rose-100 text-rose-900 dark:bg-rose-500/15 dark:text-rose-200',
};

const DOT = {
  in_consultation: 'animate-pulse',
  waiting: 'animate-pulse',
};

export const AppointmentStatusBadge = ({ appointment, className }) => {
  const status = effectiveStatus(appointment);
  return (
    <span className={cx('chip', APPT_TONES[status], className)}>
      <span className={cx('w-1.5 h-1.5 rounded-full bg-current', DOT[status])} />
      {STATUS_LABELS[status]}
    </span>
  );
};

const PAYMENT = {
  paid: ['Paid', 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200'],
  pending: ['Unpaid', 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200'],
  not_paid: ['Not paid', 'bg-stone-200 text-stone-700 dark:bg-stone-500/20 dark:text-stone-300'],
  pay_at_desk: ['Pay at reception', 'bg-stone-200 text-stone-700 dark:bg-stone-500/20 dark:text-stone-300'],
  refund_initiated: ['Refund initiated (demo)', 'bg-sky-100 text-sky-900 dark:bg-sky-500/15 dark:text-sky-200'],
  success: ['Success', 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200'],
  failed: ['Failed', 'bg-red-100 text-red-900 dark:bg-red-500/15 dark:text-red-200'],
};

export const PaymentBadge = ({ status, className }) => {
  const [label, tone] = PAYMENT[status] || [status, 'bg-stone-200 text-stone-700'];
  return <span className={cx('chip', tone, className)}>{label}</span>;
};
