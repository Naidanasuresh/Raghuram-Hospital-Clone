// src/components/portal/Stepper.jsx

import React from 'react';
import { Check } from 'lucide-react';
import { cx } from './ui';

export const Stepper = ({ steps, current }) => (
  <ol className="flex items-center w-full overflow-x-auto pb-1" aria-label="Booking progress">
    {steps.map((label, i) => {
      const done = i < current;
      const active = i === current;
      return (
        <li key={label} className={cx('flex items-center', i < steps.length - 1 && 'flex-1')}>
          <div className="flex items-center gap-2 shrink-0" aria-current={active ? 'step' : undefined}>
            <span
              className={cx(
                'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300',
                done && 'bg-[#B8643C] border-[#B8643C] text-white',
                active && 'border-[#B8643C] text-[#B8643C] bg-white dark:bg-[#1E1C1A] ring-4 ring-[#B8643C]/15',
                !done && !active && 'border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72] bg-white dark:bg-[#1E1C1A]',
              )}
            >
              {done ? <Check className="w-3.5 h-3.5" /> : i + 1}
            </span>
            <span className={cx('text-xs font-semibold whitespace-nowrap', active ? 'text-[#1C1917]' : 'text-[#6B6A72]', !active && 'hidden sm:inline')}>
              {label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <span className={cx('flex-1 h-0.5 mx-2 sm:mx-3 min-w-[16px] rounded transition-colors duration-500', done ? 'bg-[#B8643C]' : 'bg-[#E7E3DC] dark:bg-[#2E2A27]')} />
          )}
        </li>
      );
    })}
  </ol>
);

export default Stepper;
