// src/components/portal/ui.jsx
// Shared building blocks for the booking flow, patient portal and doctor portal.

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Loader2, CheckCircle2, AlertCircle, Info, FlaskConical } from 'lucide-react';

export const cx = (...parts) => parts.filter(Boolean).join(' ');

export const formatMoney = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const BUTTON_VARIANTS = {
  primary: 'btn-premium-accent text-white',
  dark: 'btn-premium text-white',
  outline: 'btn-premium-outline',
  ghost: 'text-[#2A2A2E] hover:bg-[#B8643C]/10 hover:text-[#B8643C] rounded-[0.625rem] transition-colors dark:text-[#EDEBE6]',
  danger: 'bg-red-600 hover:bg-red-700 text-white rounded-[0.625rem] transition-colors shadow-soft-sm',
};

const BUTTON_SIZES = {
  sm: 'min-h-[36px] px-3 py-1.5 text-xs',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[50px] px-6 py-3 text-[15px]',
};

export const Button = ({ variant = 'primary', size = 'md', loading, icon: Icon, iconRight: IconRight, className, children, disabled, type = 'button', ...rest }) => (
  <button
    type={type}
    disabled={disabled || loading}
    className={cx(
      'inline-flex items-center justify-center gap-2 font-semibold tracking-wide cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed disabled:transform-none',
      BUTTON_VARIANTS[variant],
      BUTTON_SIZES[size],
      className,
    )}
    {...rest}
  >
    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : Icon && <Icon className="w-4 h-4 shrink-0" />}
    {children}
    {IconRight && !loading && <IconRight className="w-4 h-4 shrink-0" />}
  </button>
);

export const Field = ({ label, htmlFor, error, hint, required, children, className }) => (
  <div className={cx('space-y-1.5', className)}>
    {label && (
      <label htmlFor={htmlFor} className="block text-xs font-semibold text-[#2A2A2E] tracking-wide">
        {label}
        {required && <span className="text-[#B8643C] ml-0.5">*</span>}
      </label>
    )}
    {children}
    {error ? (
      <p className="text-xs text-red-600 dark:text-red-400 flex items-start gap-1" role="alert">
        <AlertCircle className="w-3.5 h-3.5 mt-px shrink-0" />
        {error}
      </p>
    ) : (
      hint && <p className="text-xs text-[#6B6A72]">{hint}</p>
    )}
  </div>
);

export const Input = React.forwardRef(({ error, className, ...rest }, ref) => (
  <input ref={ref} aria-invalid={error ? 'true' : undefined} className={cx('field-input', className)} {...rest} />
));

export const Select = ({ error, className, children, ...rest }) => (
  <select aria-invalid={error ? 'true' : undefined} className={cx('field-input cursor-pointer', className)} {...rest}>
    {children}
  </select>
);

export const Textarea = ({ error, className, ...rest }) => (
  <textarea aria-invalid={error ? 'true' : undefined} className={cx('field-input min-h-[96px] resize-y', className)} {...rest} />
);

export const Card = ({ className, children, ...rest }) => (
  <div className={cx('surface', className)} {...rest}>
    {children}
  </div>
);

export const CardHeader = ({ title, subtitle, icon: Icon, action }) => (
  <div className="flex items-start justify-between gap-3 px-5 sm:px-6 pt-5 pb-4 border-b border-[#E7E3DC]">
    <div className="flex items-start gap-3 min-w-0">
      {Icon && (
        <span className="w-9 h-9 rounded-lg bg-[#B8643C]/10 text-[#B8643C] flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4" />
        </span>
      )}
      <div className="min-w-0">
        <h3 className="font-sans text-[15px] font-semibold text-[#1C1917] tracking-normal">{title}</h3>
        {subtitle && <p className="text-xs text-[#6B6A72] mt-0.5">{subtitle}</p>}
      </div>
    </div>
    {action}
  </div>
);

const ALERT_TONES = {
  info: { cls: 'bg-sky-50 border-sky-200 text-sky-900 dark:bg-sky-500/10 dark:border-sky-500/30 dark:text-sky-200', Icon: Info },
  success: { cls: 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-200', Icon: CheckCircle2 },
  error: { cls: 'bg-red-50 border-red-200 text-red-900 dark:bg-red-500/10 dark:border-red-500/30 dark:text-red-200', Icon: AlertCircle },
  warning: { cls: 'bg-amber-50 border-amber-200 text-amber-900', Icon: AlertCircle },
};

export const Alert = ({ tone = 'info', title, children, className }) => {
  const { cls, Icon } = ALERT_TONES[tone];
  return (
    <div className={cx('flex items-start gap-3 rounded-xl border px-4 py-3 text-sm', cls, className)} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon className="w-4 h-4 mt-0.5 shrink-0" />
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cx(title && 'mt-0.5', 'opacity-90')}>{children}</div>}
      </div>
    </div>
  );
};

// Marks simulated functionality, as required for this static demo.
export const DemoTag = ({ children = 'Demo', className }) => (
  <span className={cx('chip bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200', className)}>
    <FlaskConical className="w-3 h-3" />
    {children}
  </span>
);

export const EmptyState = ({ icon: Icon, title, children, action }) => (
  <div className="text-center px-6 py-12">
    {Icon && (
      <span className="mx-auto w-14 h-14 rounded-2xl bg-[#B8643C]/10 text-[#B8643C] flex items-center justify-center mb-4">
        <Icon className="w-6 h-6" />
      </span>
    )}
    <p className="font-serif text-xl font-semibold text-[#1C1917]">{title}</p>
    {children && <p className="text-sm text-[#6B6A72] mt-1.5 max-w-md mx-auto">{children}</p>}
    {action && <div className="mt-5 flex justify-center">{action}</div>}
  </div>
);

export const Spinner = ({ label = 'Loading…' }) => (
  <div className="flex items-center justify-center gap-2 py-10 text-sm text-[#6B6A72]">
    <Loader2 className="w-4 h-4 animate-spin text-[#B8643C]" />
    {label}
  </div>
);

export const InfoRow = ({ label, children, className }) => (
  <div className={cx('flex items-start justify-between gap-4 py-2 text-sm', className)}>
    <span className="text-[#6B6A72] shrink-0">{label}</span>
    <span className="text-[#1C1917] font-medium text-right min-w-0 break-words">{children}</span>
  </div>
);

export const PageTitle = ({ eyebrow, title, subtitle, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
    <div className="min-w-0">
      {eyebrow && <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B8643C]">{eyebrow}</p>}
      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] tracking-tight mt-1">{title}</h1>
      {subtitle && <p className="text-sm text-[#6B6A72] mt-1.5 max-w-2xl">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0 flex flex-wrap gap-2">{action}</div>}
  </div>
);

export const Modal = ({ open, onClose, title, children, wide, footer }) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-[#1C1917]/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            data-lenis-prevent
            className={cx(
              'relative surface w-full max-h-[92vh] flex flex-col rounded-b-none sm:rounded-2xl',
              wide ? 'sm:max-w-4xl' : 'sm:max-w-lg',
            )}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E7E3DC]">
              <h2 className="font-sans text-base font-semibold text-[#1C1917] tracking-normal truncate">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-lg flex items-center justify-center text-[#6B6A72] hover:bg-[#B8643C]/10 hover:text-[#B8643C] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto custom-scrollbar p-5 flex-1">{children}</div>
            {footer && <div className="px-5 py-4 border-t border-[#E7E3DC] flex flex-wrap justify-end gap-2">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const ToastContext = createContext(() => {});

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, tone = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="fixed z-[70] top-4 left-4 right-4 sm:left-auto sm:right-6 sm:top-24 flex flex-col gap-2 sm:w-96 pointer-events-none" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => {
            const { cls, Icon } = ALERT_TONES[t.tone];
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8 }}
                className={cx('pointer-events-auto flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-soft-lg', cls)}
              >
                <Icon className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{t.message}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);

export const Tabs = ({ tabs, value, onChange, className }) => (
  <div className={cx('flex gap-1 p-1 rounded-xl surface-muted overflow-x-auto', className)} role="tablist">
    {tabs.map((tab) => (
      <button
        key={tab.value}
        type="button"
        role="tab"
        aria-selected={value === tab.value}
        onClick={() => onChange(tab.value)}
        className={cx(
          'flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer',
          value === tab.value ? 'nav-pill-active shadow-soft-sm' : 'text-[#6B6A72] hover:text-[#1C1917]',
        )}
      >
        {tab.icon && <tab.icon className="w-4 h-4" />}
        {tab.label}
        {tab.count !== undefined && (
          <span className={cx('ml-0.5 text-[10px] rounded-full px-1.5 py-px', value === tab.value ? 'bg-white/20' : 'bg-[#B8643C]/10 text-[#B8643C]')}>
            {tab.count}
          </span>
        )}
      </button>
    ))}
  </div>
);
