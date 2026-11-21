/**
 * @file ConfirmModal.jsx
 * Reusable modal for confirming destructive or critical actions (e.g. deactivation, deletion).
 */

import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export const ConfirmModal = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isDanger = true,
  onConfirm,
  onClose
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-hidden animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-white dark:bg-[#1E1C1A] rounded-2xl shadow-soft-lg border border-[#E7E3DC] dark:border-[#2E2A27] p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
              isDanger
                ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400'
                : 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="font-serif font-bold text-lg text-[#1C1917] dark:text-[#EDEBE6] leading-tight">
              {title}
            </h3>
            <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] mt-1.5 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 text-xs font-semibold rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72] hover:text-[#1C1917] dark:hover:text-[#EDEBE6] cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`w-full sm:w-auto min-h-[44px] px-5 py-2.5 text-xs font-semibold rounded-lg text-white shadow-soft-sm cursor-pointer ${
              isDanger
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-[#B8643C] hover:bg-[#9A4F2C]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
