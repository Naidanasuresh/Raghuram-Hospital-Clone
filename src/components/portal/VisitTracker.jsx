// src/components/portal/VisitTracker.jsx
// Horizontal (desktop) / vertical (mobile) progress of the hospital visit journey.

import React from 'react';
import { Check } from 'lucide-react';
import { VISIT_FLOW, STATUS_LABELS, effectiveStatus } from '../../services/portal/appointments';
import { formatDateTime } from '../../services/portal/dates';
import { cx } from './ui';

export const VisitTracker = ({ appointment }) => {
  const status = effectiveStatus(appointment);
  const current = VISIT_FLOW.indexOf(status);
  if (current === -1) return null;
  const reachedAt = (s) => [...appointment.statusHistory].reverse().find((h) => h.status === s)?.at;

  return (
    <ol className="grid grid-cols-1 sm:grid-cols-5 gap-3 sm:gap-0">
      {VISIT_FLOW.map((step, i) => {
        const done = i < current || status === 'completed';
        const active = i === current && status !== 'completed';
        return (
          <li key={step} className="relative flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2">
            {i > 0 && (
              <span
                className={cx(
                  'hidden sm:block absolute top-4 right-1/2 w-full h-0.5 -z-0',
                  i <= current ? 'bg-[#B8643C]' : 'bg-[#E7E3DC] dark:bg-[#2E2A27]',
                )}
              />
            )}
            <span
              className={cx(
                'relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border-2 transition-colors',
                done && 'bg-[#B8643C] border-[#B8643C] text-white',
                active && 'bg-white dark:bg-[#1E1C1A] border-[#B8643C] text-[#B8643C] ring-4 ring-[#B8643C]/15',
                !done && !active && 'bg-white dark:bg-[#1E1C1A] border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72]',
              )}
            >
              {done ? <Check className="w-4 h-4" /> : i + 1}
            </span>
            <span className="min-w-0">
              <span className={cx('block text-xs font-semibold', done || active ? 'text-[#1C1917]' : 'text-[#6B6A72]')}>
                {STATUS_LABELS[step]}
              </span>
              {(done || active) && reachedAt(step) && (
                <span className="block text-[10px] text-[#6B6A72] mt-0.5">{formatDateTime(reachedAt(step))}</span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
};

export default VisitTracker;
