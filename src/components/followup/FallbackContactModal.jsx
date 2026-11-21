/**
 * @file FallbackContactModal.jsx
 * Fallback contact workflow for patients who do not have WhatsApp or cannot be reached via WhatsApp.
 * Renders via React Portal with strict 3-part layout, scrollable body, fixed footer, and background scroll lock.
 */

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Phone,
  Copy,
  Check,
  MessageCircle,
  AlertTriangle,
  PhoneCall,
  CheckCircle2,
  XCircle,
  Send,
  HelpCircle,
  ShieldAlert,
  Info,
  Globe
} from 'lucide-react';
import {
  recordContactAttempt,
  generateWhatsAppMessage,
  MESSAGE_TYPES,
  buildWhatsAppUrl,
  getPatientPreferredLanguage,
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE
} from '../../services';
import { useAuth } from '../../context/AuthContext';

export const FallbackContactModal = ({ isOpen, onClose, followUp, onSuccess }) => {
  const { user } = useAuth();

  const [selectedLang, setSelectedLang] = useState(DEFAULT_LANGUAGE);
  const [copied, setCopied] = useState(false);
  const [altPhone, setAltPhone] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('Call Completed');
  const [contactNotes, setContactNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Background scroll lock & Escape key handler
  useEffect(() => {
    if (!isOpen || !followUp) return;

    setCopied(false);
    setAltPhone(followUp?.alternativePhone || '');
    setSelectedStatus('Call Completed');
    setContactNotes('');
    setError('');
    setIsSubmitting(false);

    // Initial language: preferred or Telugu ('te')
    const preferred = getPatientPreferredLanguage(followUp.phone);
    setSelectedLang(preferred || DEFAULT_LANGUAGE);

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
  }, [isOpen, followUp, onClose]);

  if (!isOpen || !followUp) return null;
  if (typeof document === 'undefined') return null;

  const currentPhone = followUp.alternativePhone || followUp.phone || '';
  const cleanPhone = currentPhone.replace(/\D/g, '');

  // Format readable follow-up date for patient
  const formatFollowUpDateDisplay = (dateString) => {
    if (!dateString) return '';
    try {
      return new Date(dateString + 'T00:00:00').toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const formattedDate = formatFollowUpDateDisplay(followUp.followUpDate);

  // Predefined Bilingual Message from centralized service
  const rawMessage = generateWhatsAppMessage({
    type: MESSAGE_TYPES.FOLLOWUP_REMINDER,
    lang: selectedLang,
    data: {
      patientName: followUp.patientName,
      doctorName: followUp.doctorName,
      followUpDate: followUp.followUpDate
    }
  });

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(rawMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      console.error('Failed to copy message:', err);
    }
  };

  const handleLaunchAltWhatsApp = () => {
    const cleanAlt = altPhone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanAlt)) {
      setError('Please enter a valid 10-digit Indian mobile number for alternative WhatsApp.');
      return;
    }

    const waUrl = buildWhatsAppUrl(cleanAlt, rawMessage);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleSubmitOutcome = async (e) => {
    e.preventDefault();
    setError('');

    let validatedAltPhone = null;
    if (altPhone.trim()) {
      const cleanAlt = altPhone.replace(/\D/g, '');
      if (!/^[6-9]\d{9}$/.test(cleanAlt)) {
        setError('Alternative WhatsApp number must be a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
        return;
      }
      validatedAltPhone = cleanAlt;
    }

    setIsSubmitting(true);
    try {
      let contactMethod = 'phone_call';
      if (selectedStatus === 'WhatsApp Unavailable (Manually Reported)') {
        contactMethod = 'fallback';
      } else if (selectedStatus.startsWith('Call')) {
        contactMethod = 'phone_call';
      } else if (selectedStatus === 'Contact Failed') {
        contactMethod = 'fallback';
      }

      const updated = await recordContactAttempt({
        followUpId: followUp.id,
        contactMethod,
        status: selectedStatus,
        notes: contactNotes.trim(),
        alternativePhone: validatedAltPhone,
        receptionistId: user?.name || user?.username || 'receptionist'
      });

      if (onSuccess) {
        onSuccess(updated);
      }
      onClose();
    } catch (err) {
      console.error('Failed to record fallback contact outcome:', err);
      setError(err.message || 'Could not record contact outcome.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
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
        if (e.target === e.currentTarget && !isSubmitting) {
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
        {/* 1. FIXED HEADER (flex-shrink: 0)                                      */}
        {/* ==================================================================== */}
        <header className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between bg-amber-50/70 dark:bg-amber-950/30 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-sm sm:text-base text-[#1C1917] dark:text-[#EDEBE6] leading-tight">
                Fallback Contact &amp; Offline Reminder
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                Patient: <strong>{followUp.patientName}</strong> ({followUp.ref})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-800 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* ==================================================================== */}
        {/* FORM WRAPPER DIVIDING SCROLLABLE BODY & FIXED FOOTER                 */}
        {/* ==================================================================== */}
        <form onSubmit={handleSubmitOutcome} className="flex flex-col flex-1 min-h-0 overflow-hidden">
          
          {/* 2. SCROLLABLE BODY (flex: 1; min-height: 0; overflow-y: auto) */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3.5 sm:space-y-4 text-xs">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Clinical Context Notice */}
            <div className="p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-[#FAF7F2] dark:bg-[#24221F] text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] space-y-1">
              <p className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                WhatsApp unavailable or patient unreachable?
              </p>
              <p>
                Direct click-to-chat links cannot automatically detect whether a number has WhatsApp.
                Use the fallback contact actions below to communicate with the patient and record the outcome.
              </p>
            </div>

            {/* Language Selector */}
            <div className="space-y-1.5 p-3 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F]">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#B8643C]" />
                  <span>Message Language / సందేశ భాష:</span>
                </label>
                <span className="text-[10px] uppercase font-bold text-[#B8643C]">
                  Default: తెలుగు
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-0.5">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setSelectedLang(lang.code)}
                    className={`py-1.5 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      selectedLang === lang.code
                        ? 'bg-[#B8643C] text-white border-transparent shadow-soft-sm'
                        : 'bg-white dark:bg-[#1E1C1A] text-[#1C1917] dark:text-[#EDEBE6] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]'
                    }`}
                  >
                    <span>{lang.label}</span>
                    {selectedLang === lang.code && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Action 1 & 2: Call Patient & Copy Message */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={`tel:${cleanPhone}`}
                className="min-h-[46px] p-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-soft"
              >
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Call +91 {cleanPhone}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyMessage}
                className="min-h-[46px] p-3 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] hover:bg-stone-200 text-[#1C1917] dark:text-[#EDEBE6] font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-emerald-700 dark:text-emerald-400">Message Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#B8643C] shrink-0" />
                    <span>Copy Reminder Text</span>
                  </>
                )}
              </button>
            </div>

            {/* Action 3: Alternative WhatsApp Number */}
            <div className="p-3 sm:p-3.5 rounded-xl border border-sky-200 dark:border-sky-900/50 bg-sky-50/40 dark:bg-sky-950/20 space-y-2">
              <label className="font-bold text-sky-950 dark:text-sky-200 flex items-center gap-1.5 text-xs">
                <MessageCircle className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span>Alternative WhatsApp Number (with permission)</span>
              </label>
              <p className="text-[10px] text-sky-800 dark:text-sky-300">
                Only record an alternative family/guardian number if the patient explicitly provides it.
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={altPhone}
                  onChange={(e) => setAltPhone(e.target.value)}
                  placeholder="10-digit mobile number (e.g., 9848012345)"
                  className="w-full px-3 py-2 min-h-[40px] rounded-lg border border-sky-300 dark:border-sky-800 bg-white dark:bg-[#1E1C1A] text-sky-950 dark:text-sky-100 text-xs font-semibold"
                />
                {altPhone.trim() && (
                  <button
                    type="button"
                    onClick={handleLaunchAltWhatsApp}
                    className="px-3 py-2 min-h-[40px] rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs shrink-0 cursor-pointer"
                    title="Test WhatsApp with alternative number"
                  >
                    Open WA
                  </button>
                )}
              </div>
            </div>

            {/* Action 4: Outcome Status Selection */}
            <div className="space-y-1.5">
              <label className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
                Record Contact Outcome Status *
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] font-semibold text-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
              >
                <option value="Call Completed">✓ Call Completed (Patient verbally contacted)</option>
                <option value="Call Required">📞 Call Required (Needs phone follow-up)</option>
                <option value="WhatsApp Unavailable (Manually Reported)">⚠️ WhatsApp Unavailable (Manually Reported)</option>
                <option value="Contact Failed">❌ Contact Failed (Unreachable / Switched off)</option>
                <option value="Manually Marked Sent">✓ Manually Marked Sent (Confirmed via other channel)</option>
              </select>
            </div>

            {/* Action 5: Contact Notes */}
            <div className="space-y-1.5">
              <label className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
                Contact Notes / Remarks
              </label>
              <textarea
                rows={2}
                value={contactNotes}
                onChange={(e) => setContactNotes(e.target.value)}
                placeholder="e.g., Called patient, spouse picked up and confirmed they will come on Saturday morning for sugar review..."
                className="w-full px-3 py-2 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
              />
            </div>

            {/* Rule 7 Notice: SMS Integration status */}
            <div className="p-2.5 sm:p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/40 flex items-start gap-2 text-[10px] text-stone-500">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#B8643C]" />
              <span>
                <strong>SMS Delivery Notice:</strong> Standard SMS delivery cannot be claimed without an active SMS Gateway provider confirmation (Twilio/DLT). Only confirmed manual phone calls and reported outcomes are recorded.
              </span>
            </div>
          </div>

          {/* 3. FIXED FOOTER (flex-shrink: 0) */}
          <footer className="px-4 sm:px-5 py-3 border-t border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-end gap-2.5 bg-[#FAF7F2] dark:bg-[#24221F] shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="min-h-[44px] px-4 py-2 text-xs font-semibold rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[44px] btn-premium-accent px-5 py-2 text-xs font-bold shadow-soft transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Saving Outcome...' : 'Save Contact Outcome'}
            </button>
          </footer>

        </form>

      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
};

export default FallbackContactModal;
