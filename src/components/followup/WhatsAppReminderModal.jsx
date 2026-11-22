/**
 * @file WhatsAppReminderModal.jsx
 * Individual WhatsApp Reminder Trigger Modal.
 * Renders via React Portal into document.body with strict 3-part layout (Header, Scrollable Body, Fixed Footer).
 * Prevents background scrolling and guarantees full viewport containment at all resolutions.
 */

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  MessageCircle,
  X,
  AlertTriangle,
  CheckCircle2,
  Phone,
  Calendar,
  User,
  Stethoscope,
  Send,
  HelpCircle,
  Clock,
  Globe,
  Check
} from 'lucide-react';
import {
  createReminderHistory,
  updateReminderStatus,
  MESSAGE_TYPES,
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,
  generateWhatsAppMessage,
  formatDateForLanguage,
  buildWhatsAppUrl,
  getPatientPreferredLanguage,
  savePatientPreferredLanguage
} from '../../services';
import { useAuth } from '../../context/AuthContext';

export const WhatsAppReminderModal = ({
  isOpen,
  onClose,
  followUp,
  onReminderLogged,
  onOpenFallback
}) => {
  const { user } = useAuth();

  // Steps: 'preview', 'confirm_duplicate', 'post_launch_confirm'
  const [step, setStep] = useState('preview');
  const [selectedLang, setSelectedLang] = useState(DEFAULT_LANGUAGE);
  const [savePreference, setSavePreference] = useState(false);
  const [createdReminder, setCreatedReminder] = useState(null);
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Background scroll lock & Escape key handler
  useEffect(() => {
    if (!isOpen || !followUp) return;

    setStep('preview');
    setError('');
    setIsProcessing(false);
    setCreatedReminder(null);
    setSavePreference(false);

    // Initial language: patient's preferred language, defaulting to Telugu ('te')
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

  const previousAttempts = followUp.reminderHistory || [];
  const hasPreviousAttempts = previousAttempts.length > 0;
  const lastAttempt = hasPreviousAttempts ? previousAttempts[0] : null;

  // Format readable follow-up date for patient in the active language
  const formatFollowUpDateDisplay = (dateString, lang = selectedLang) => {
    if (!dateString) return 'Not Specified';
    try {
      return formatDateForLanguage(dateString, lang);
    } catch {
      return dateString;
    }
  };

  const formattedDate = formatFollowUpDateDisplay(followUp.followUpDate);
  const doctorDisplayName = followUp.doctorName || (selectedLang === 'te' ? 'హాస్పిటల్ స్పెషలిస్ట్' : 'Sri Raghurama Hospitals Specialist');

  // Predefined Bilingual Message from centralized service
  const rawMessage = generateWhatsAppMessage({
    type: MESSAGE_TYPES.FOLLOWUP_REMINDER,
    lang: selectedLang,
    data: {
      patientName: followUp.patientName || 'Patient',
      doctorName: doctorDisplayName,
      followUpDate: followUp.followUpDate
    }
  });

  // Validation
  const cleanPhone = (followUp.phone || '').replace(/\D/g, '');
  const isValidPhone = /^[6-9]\d{9}$/.test(cleanPhone);

  const handleLanguageChange = (langCode) => {
    setSelectedLang(langCode);
    if (savePreference) {
      savePatientPreferredLanguage(cleanPhone, langCode);
    }
  };

  const handleToggleSavePreference = (e) => {
    const isChecked = e.target.checked;
    setSavePreference(isChecked);
    if (isChecked) {
      savePatientPreferredLanguage(cleanPhone, selectedLang);
    }
  };

  const handleLaunchWhatsApp = async () => {
    setError('');

    if (!followUp.patientName) {
      setError('Patient name is missing on this record.');
      return;
    }

    if (!isValidPhone) {
      setError(`Invalid phone number "${followUp.phone || ''}". A valid 10-digit Indian mobile number is required.`);
      return;
    }

    if (!followUp.followUpDate) {
      setError('Follow-up date is missing on this record.');
      return;
    }

    // If previous attempts exist and we are still in 'preview', require duplicate confirmation
    if (hasPreviousAttempts && step === 'preview') {
      setStep('confirm_duplicate');
      return;
    }

    if (savePreference) {
      savePatientPreferredLanguage(cleanPhone, selectedLang);
    }

    setIsProcessing(true);
    try {
      // 1. Record the attempt as 'WhatsApp Opened' with language logged
      const newReminder = await createReminderHistory({
        followUpId: followUp.id,
        initiatedBy: user?.name || user?.username || 'receptionist',
        receptionistId: user?.username || 'receptionist',
        language: selectedLang,
        status: 'WhatsApp Opened',
        note: `Predefined follow-up reminder (${selectedLang === 'te' ? 'Telugu' : 'English'}) launched via click-to-chat.`
      });

      setCreatedReminder(newReminder);

      // 2. Open WhatsApp Web or App via wa.me click-to-chat with safe Unicode encoding
      const waUrl = buildWhatsAppUrl(cleanPhone, rawMessage);

      window.open(waUrl, '_blank', 'noopener,noreferrer');

      // 3. Move to post-launch manual verification prompt
      setStep('post_launch_confirm');
      if (onReminderLogged) {
        onReminderLogged(newReminder);
      }
    } catch (err) {
      console.error('Failed to initiate WhatsApp reminder:', err);
      setError(err.message || 'Could not initiate WhatsApp reminder.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmSent = async (markAsSent) => {
    if (!createdReminder) {
      onClose();
      return;
    }

    setIsProcessing(true);
    try {
      const finalStatus = markAsSent ? 'Manually Marked Sent' : 'WhatsApp Opened';
      await updateReminderStatus(
        followUp.id,
        createdReminder.id,
        finalStatus,
        user?.name || user?.username || 'receptionist'
      );

      if (onReminderLogged) {
        onReminderLogged({ ...createdReminder, status: finalStatus });
      }
      onClose();
    } catch (err) {
      console.error('Failed to update reminder status:', err);
      onClose();
    } finally {
      setIsProcessing(false);
    }
  };

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="whatsapp-modal-title"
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
        if (e.target === e.currentTarget && !isProcessing) {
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
        <header className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between bg-[#FAF7F2] dark:bg-[#24221F] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#25D366]/10 text-[#25D366] shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 id="whatsapp-modal-title" className="font-serif font-bold text-sm sm:text-base text-[#1C1917] dark:text-[#EDEBE6] leading-tight">
                WhatsApp Follow-up Reminder
              </h3>
              <p className="text-[10px] sm:text-[11px] font-mono text-[#6B6A72] dark:text-[#9BA3AF]">
                Ref: {followUp.ref}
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
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3.5 sm:space-y-4 text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Duplicate Reminder Warning */}
          {step === 'confirm_duplicate' && (
            <div className="p-3.5 sm:p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 space-y-2">
              <div className="flex items-start gap-2 text-amber-900 dark:text-amber-200 font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Duplicate Reminder Warning</span>
              </div>
              <p className="text-[11px] text-amber-800 dark:text-amber-300">
                A reminder was already initiated for <strong>{followUp.patientName}</strong> on{' '}
                <strong>
                  {lastAttempt?.sentAt
                    ? new Date(lastAttempt.sentAt).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })
                    : 'previous attempt'}
                </strong>{' '}
                (Status: <em>{lastAttempt?.status || 'Initiated'}</em>, Attempt #{lastAttempt?.attemptNumber || 1}).
              </p>
              <p className="text-[11px] text-amber-900 dark:text-amber-200 font-semibold">
                Are you sure you want to send another reminder attempt to this patient?
              </p>
            </div>
          )}

          {/* Standard Preview & Content (for preview & confirm_duplicate) */}
          {step !== 'post_launch_confirm' && (
            <>
              {/* Patient Data Mapping Card */}
              <div className="p-3 sm:p-3.5 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <span className="font-bold text-sm text-[#1C1917] dark:text-[#EDEBE6]">
                    {followUp.patientName}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-stone-700 dark:text-stone-300">
                    +91 {cleanPhone}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] pt-1.5 border-t border-[#E7E3DC]/60 dark:border-[#2E2A27]">
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-[#B8643C]">Specialist:</span>
                    <span className="text-[#1C1917] dark:text-[#EDEBE6] font-semibold">{doctorDisplayName}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-sky-600">Follow-up Due:</span>
                    <span className="text-[#1C1917] dark:text-[#EDEBE6] font-semibold">{formattedDate}</span>
                  </div>
                </div>
              </div>

              {/* Language Selector (Section 1) */}
              <div className="space-y-1.5 p-3 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F]">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] sm:text-xs font-bold text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-[#B8643C]" />
                    <span>Select Message Language / సందేశ భాష:</span>
                  </label>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-[#B8643C]/10 text-[#B8643C]">
                    Default: తెలుగు
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleLanguageChange(lang.code)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                        selectedLang === lang.code
                          ? 'bg-[#B8643C] text-white border-transparent shadow-soft'
                          : 'bg-white dark:bg-[#1E1C1A] text-[#1C1917] dark:text-[#EDEBE6] border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]'
                      }`}
                    >
                      <span>{lang.label}</span>
                      {selectedLang === lang.code && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-2 pt-1 text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={savePreference}
                    onChange={handleToggleSavePreference}
                    className="rounded border-[#E7E3DC] text-[#B8643C] focus:ring-[#B8643C]"
                  />
                  <span>Remember <strong>{selectedLang === 'te' ? 'Telugu' : 'English'}</strong> for this patient&apos;s future reminders</span>
                </label>
              </div>

              {/* Predefined WhatsApp Message Preview */}
              <div className="space-y-1.5">
                <label className="font-bold text-[#1C1917] dark:text-[#EDEBE6] flex items-center justify-between text-[11px] sm:text-xs">
                  <span>Predefined WhatsApp Message Preview ({selectedLang === 'te' ? 'తెలుగు' : 'English'})</span>
                  <span className="text-[10px] font-semibold text-[#25D366] bg-[#25D366]/10 px-2 py-0.5 rounded">
                    Official Hospital Template
                  </span>
                </label>
                <div className="p-3 sm:p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-950/20 font-mono text-[11px] text-[#1C1917] dark:text-[#EDEBE6] whitespace-pre-wrap leading-relaxed shadow-soft-sm">
                  {rawMessage}
                </div>
              </div>

              {/* Instructions */}
              <div className="p-2.5 sm:p-3 rounded-xl bg-stone-100 dark:bg-stone-800/50 text-[10px] sm:text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] space-y-1">
                <p className="flex items-center gap-1.5 font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                  <HelpCircle className="w-3.5 h-3.5 text-[#B8643C] shrink-0" />
                  <span>How it works:</span>
                </p>
                <p>1. Clicking below opens WhatsApp with the exact message prefilled.</p>
                <p>2. You can manually inspect and press Send in WhatsApp.</p>
                <p>3. Return here to record whether the message was sent.</p>
              </div>
            </>
          )}

          {/* Post-Launch Sent Confirmation Step */}
          {step === 'post_launch_confirm' && (
            <div className="py-4 px-2 text-center space-y-4 animate-in fade-in">
              <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-serif font-bold text-base text-[#1C1917] dark:text-[#EDEBE6]">
                  WhatsApp Click-to-Chat Launched
                </h4>
                <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] max-w-sm mx-auto">
                  Did you send the follow-up reminder to <strong>{followUp.patientName}</strong> in WhatsApp?
                </p>
              </div>

              {onOpenFallback && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenFallback(followUp);
                    }}
                    className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>⚠️ Patient not on WhatsApp / Failed? Open Fallback Contact →</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ==================================================================== */}
        {/* 3. FIXED FOOTER (flex-shrink: 0)                                      */}
        {/* ==================================================================== */}
        <footer className="px-4 sm:px-5 py-3 border-t border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] shrink-0">
          {step === 'post_launch_confirm' ? (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => handleConfirmSent(false)}
                disabled={isProcessing}
                className="min-h-[44px] py-2.5 px-3 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] hover:bg-stone-100 text-[#6B6A72] font-semibold text-xs transition-colors cursor-pointer"
              >
                No, Keep Pending
              </button>
              <button
                type="button"
                onClick={() => handleConfirmSent(true)}
                disabled={isProcessing}
                className="min-h-[44px] py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs shadow-soft transition-colors cursor-pointer"
              >
                ✓ Yes, Mark as Sent
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-2.5">
              {onOpenFallback ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFallback(followUp);
                  }}
                  className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline text-left sm:text-left cursor-pointer py-1"
                >
                  WhatsApp Not Available?
                </button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isProcessing}
                  className="min-h-[44px] px-4 py-2 text-xs font-semibold rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] hover:bg-stone-100 text-[#6B6A72] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleLaunchWhatsApp}
                  disabled={isProcessing || !isValidPhone}
                  className="min-h-[44px] px-4 sm:px-5 py-2 text-xs font-bold rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-soft inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-colors"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>
                    {step === 'confirm_duplicate'
                      ? 'Confirm & Open Again'
                      : `Open in WhatsApp (${selectedLang === 'te' ? 'తెలుగు' : 'English'})`}
                  </span>
                </button>
              </div>
            </div>
          )}
        </footer>

      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
};

export default WhatsAppReminderModal;
