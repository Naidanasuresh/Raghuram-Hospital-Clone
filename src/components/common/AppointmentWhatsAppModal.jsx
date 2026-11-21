/**
 * @file AppointmentWhatsAppModal.jsx
 * Bilingual WhatsApp Message Modal for OPD Appointments.
 * Supports:
 *   1. Appointment Request Received
 *   2. Appointment Confirmation (with token)
 *   3. Appointment Cancellation
 *   4. Appointment Rescheduling
 * 
 * Features:
 *   - Language selector: తెలుగు (Telugu) [Default] & English
 *   - Message type selector (auto-detected from status with manual override)
 *   - Dynamic patient & doctor placeholder interpolation
 *   - Language preference persistence per patient
 *   - Unicode safe wa.me URL encoding
 *   - Strict 3-part layout via React Portal with background scroll lock
 */

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  MessageCircle,
  X,
  Send,
  Copy,
  Check,
  Globe,
  User,
  Calendar,
  Clock,
  Ticket,
  HelpCircle,
  CheckCircle2
} from 'lucide-react';
import {
  MESSAGE_TYPES,
  MESSAGE_TYPE_LABELS,
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,
  generateWhatsAppMessage,
  buildWhatsAppUrl,
  getPatientPreferredLanguage,
  savePatientPreferredLanguage
} from '../../services';

export const AppointmentWhatsAppModal = ({
  isOpen,
  onClose,
  appointment,
  onLanguagePreferenceChanged
}) => {
  const [selectedLang, setSelectedLang] = useState(DEFAULT_LANGUAGE);
  const [messageType, setMessageType] = useState(MESSAGE_TYPES.CONFIRMATION);
  const [savePreference, setSavePreference] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  // Lock background scroll and configure initial state
  useEffect(() => {
    if (!isOpen || !appointment) return;

    // Detect initial message type from appointment status
    if (appointment.status === 'New') {
      setMessageType(MESSAGE_TYPES.REQUEST_RECEIVED);
    } else if (appointment.status === 'Cancelled') {
      setMessageType(MESSAGE_TYPES.CANCELLATION);
    } else {
      setMessageType(MESSAGE_TYPES.CONFIRMATION);
    }

    // Load patient preferred language, default to Telugu ('te')
    const preferred = getPatientPreferredLanguage(appointment.phone);
    setSelectedLang(preferred || DEFAULT_LANGUAGE);
    setSavePreference(false);
    setCopied(false);
    setError('');

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, appointment, onClose]);

  if (!isOpen || !appointment) return null;
  if (typeof document === 'undefined') return null;

  const cleanPhone = (appointment.phone || '').replace(/\D/g, '');
  const isValidPhone = /^[6-9]\d{9}$/.test(cleanPhone);

  // Generate current message
  const messageText = generateWhatsAppMessage({
    type: messageType,
    lang: selectedLang,
    data: {
      patientName: appointment.patientName,
      doctorName: appointment.doctorName,
      date: appointment.date,
      slot: appointment.slot,
      ref: appointment.ref,
      tokenNumber: appointment.tokenNumber,
      reason: appointment.reason || appointment.notes || ''
    }
  });

  const handleLanguageChange = (langCode) => {
    setSelectedLang(langCode);
    if (savePreference) {
      savePatientPreferredLanguage(cleanPhone, langCode);
      if (onLanguagePreferenceChanged) {
        onLanguagePreferenceChanged(appointment.id, langCode);
      }
    }
  };

  const handleToggleSavePreference = (e) => {
    const isChecked = e.target.checked;
    setSavePreference(isChecked);
    if (isChecked) {
      savePatientPreferredLanguage(cleanPhone, selectedLang);
      if (onLanguagePreferenceChanged) {
        onLanguagePreferenceChanged(appointment.id, selectedLang);
      }
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy message:', err);
    }
  };

  const handleOpenWhatsApp = () => {
    if (!isValidPhone) {
      setError(`Invalid phone number "${appointment.phone}". Must be a 10-digit Indian mobile number.`);
      return;
    }

    if (savePreference) {
      savePatientPreferredLanguage(cleanPhone, selectedLang);
    }

    const waUrl = buildWhatsAppUrl(cleanPhone, messageText);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    onClose();
  };

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="appointment-whatsapp-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-2xl shadow-soft-xl flex flex-col box-border overflow-hidden"
        style={{
          width: 'min(660px, calc(100vw - 24px))',
          maxHeight: 'calc(100dvh - 32px)',
          minHeight: 0,
          height: 'auto',
          boxSizing: 'border-box'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ==================================================================== */}
        {/* 1. FIXED HEADER (shrink-0)                                           */}
        {/* ==================================================================== */}
        <header className="px-4 sm:px-5 py-3.5 border-b border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between bg-[#FAF7F2] dark:bg-[#24221F] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#25D366]/10 text-[#25D366] shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 id="appointment-whatsapp-title" className="font-serif font-bold text-sm sm:text-base text-[#1C1917] dark:text-[#EDEBE6] leading-tight">
                WhatsApp Patient Notification
              </h3>
              <p className="text-[10px] sm:text-[11px] font-mono text-[#6B6A72] dark:text-[#9BA3AF]">
                Ref: {appointment.ref} • {appointment.patientName} (+91 {cleanPhone})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-[#6B6A72] hover:text-[#1C1917] dark:hover:text-white hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* ==================================================================== */}
        {/* 2. SCROLLABLE BODY (flex: 1; min-height: 0; overflow-y: auto)        */}
        {/* ==================================================================== */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs">
          
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200">
              {error}
            </div>
          )}

          {/* Patient Consultation Overview Strip */}
          <div className="p-3 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] flex items-center justify-between flex-wrap gap-2 text-[11px]">
            <div>
              <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block text-xs">
                {appointment.patientName}
              </span>
              <span className="text-[#6B6A72] dark:text-[#9BA3AF]">
                Dr. {appointment.doctorName}
              </span>
            </div>
            <div className="text-right">
              <span className="font-semibold text-[#1C1917] dark:text-[#EDEBE6] block">
                {appointment.date} • {appointment.slot}
              </span>
              {appointment.tokenNumber ? (
                <span className="font-bold text-[#B8643C]">
                  OPD Token #{appointment.tokenNumber}
                </span>
              ) : (
                <span className="text-[#6B6A72] dark:text-[#9BA3AF]">
                  Status: {appointment.status}
                </span>
              )}
            </div>
          </div>

          {/* Section 1: Message Type Selector */}
          <div className="space-y-1.5">
            <label className="text-[11px] sm:text-xs font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
              1. Notification Purpose / సందేశ ఉద్దేశం:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {[
                { type: MESSAGE_TYPES.CONFIRMATION, label: 'Confirmation', teLabel: 'నిర్ధారణ' },
                { type: MESSAGE_TYPES.REQUEST_RECEIVED, label: 'Request Recv.', teLabel: 'అభ్యర్థన' },
                { type: MESSAGE_TYPES.RESCHEDULED, label: 'Rescheduled', teLabel: 'రీషెడ్యూల్' },
                { type: MESSAGE_TYPES.CANCELLATION, label: 'Cancelled', teLabel: 'రద్దు' }
              ].map((opt) => (
                <button
                  key={opt.type}
                  type="button"
                  onClick={() => setMessageType(opt.type)}
                  className={`py-2 px-2 rounded-xl border text-[11px] font-bold transition-all cursor-pointer text-center leading-tight ${
                    messageType === opt.type
                      ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-transparent shadow-soft-sm'
                      : 'bg-white dark:bg-[#24221F] text-[#6B6A72] dark:text-[#9BA3AF] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-stone-400'
                  }`}
                >
                  <span className="block">{selectedLang === 'te' ? opt.teLabel : opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Section 2: Language Selector */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] sm:text-xs font-bold text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#B8643C]" />
                <span>2. Select Language / సందేశ భాష:</span>
              </label>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-[#B8643C]/10 text-[#B8643C]">
                Default: తెలుగు
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleLanguageChange(lang.code)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    selectedLang === lang.code
                      ? 'bg-[#B8643C] text-white border-transparent shadow-soft'
                      : 'bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]'
                  }`}
                >
                  <span>{lang.label}</span>
                  {selectedLang === lang.code && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>

            {/* Language Preference Persistence */}
            <label className="flex items-center gap-2 pt-1 text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] cursor-pointer">
              <input
                type="checkbox"
                checked={savePreference}
                onChange={handleToggleSavePreference}
                className="rounded border-[#E7E3DC] text-[#B8643C] focus:ring-[#B8643C]"
              />
              <span>Remember <strong>{selectedLang === 'te' ? 'Telugu' : 'English'}</strong> as this patient&apos;s preferred language</span>
            </label>
          </div>

          {/* Section 3: Live Message Preview */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-1 text-[11px] sm:text-xs">
                <span>3. Predefined WhatsApp Message Preview</span>
              </label>
              <button
                type="button"
                onClick={handleCopy}
                className="text-[10px] font-semibold text-[#B8643C] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span className="text-emerald-700">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-3 sm:p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-950/20 font-mono text-[11px] sm:text-xs text-[#1C1917] dark:text-[#EDEBE6] whitespace-pre-wrap leading-relaxed shadow-soft-sm">
              {messageText}
            </div>
          </div>

          {/* Instructions */}
          <div className="p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800/50 text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] space-y-0.5">
            <p className="flex items-center gap-1 font-bold text-[#1C1917] dark:text-[#EDEBE6]">
              <HelpCircle className="w-3 h-3 text-[#B8643C] shrink-0" />
              <span>Reception Instructions:</span>
            </p>
            <p>• Clicking &quot;Open in WhatsApp&quot; opens chat with this exact Telugu/English message prefilled.</p>
            <p>• You can review the prefilled text in WhatsApp Web or mobile and press Send.</p>
          </div>

        </div>

        {/* ==================================================================== */}
        {/* 3. FIXED FOOTER (shrink-0)                                           */}
        {/* ==================================================================== */}
        <footer className="px-4 sm:px-5 py-3 border-t border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 text-xs font-semibold rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          
          <button
            type="button"
            onClick={handleOpenWhatsApp}
            disabled={!isValidPhone}
            className="min-h-[44px] px-5 py-2 text-xs font-bold rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-soft inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-colors"
          >
            <Send className="w-4 h-4 shrink-0" />
            <span>Open in WhatsApp ({selectedLang === 'te' ? 'తెలుగు' : 'English'})</span>
          </button>
        </footer>

      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
};

export default AppointmentWhatsAppModal;
