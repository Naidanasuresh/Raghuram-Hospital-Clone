import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import AppointmentCalendar from './AppointmentCalendar';

export const AppointmentModal = ({ isOpen, onClose, initialDept = '', initialDoctor = '' }) => {
  // Prevent background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Map initialDoctor string or dept to doctor ID if passed
  let docId = '';
  if (initialDoctor?.includes('Sarada') || initialDept === 'obgyn') docId = 'doctor-1';
  else if (initialDoctor?.includes('Raghuram') || initialDept === 'pediatrics') docId = 'doctor-2';
  else if (initialDoctor?.includes('Krishna') || initialDept === 'neurology') docId = 'doctor-3';
  else if (initialDoctor?.includes('Manikumar') || initialDept === 'orthopaedics') docId = 'doctor-4';
  else if (initialDoctor?.includes('Manikantan') || initialDept === 'urology') docId = 'doctor-5';
  else if (initialDoctor?.includes('Dora') || initialDept === 'surgery') docId = 'doctor-6';
  else if (initialDoctor?.includes('Cardio') || initialDept === 'cardiology') docId = 'doctor-7';
  else if (initialDoctor?.includes('Sreeram') || initialDept === 'general-medicine') docId = 'doctor-8';
  else if (initialDoctor?.includes('Diabet') || initialDept === 'diabetology') docId = 'doctor-9';
  else if (initialDoctor?.includes('ENT') || initialDept === 'ent') docId = 'doctor-10';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden animate-in fade-in duration-200"
      onClick={onClose}
      data-lenis-prevent
    >
      <div
        className="relative w-full h-[100dvh] sm:h-auto sm:max-h-[90vh] sm:max-w-2xl flex flex-col bg-white dark:bg-[#1E1C1A] sm:rounded-xl shadow-soft-lg overflow-hidden border-0 sm:border border-[#E7E3DC] dark:border-[#2E2A27] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
      >
        {/* Fixed Header Bar with Hospital Logo & Close Button */}
        <div className="bg-[#1C1917] text-white px-3.5 py-2.5 sm:px-6 sm:py-3.5 flex items-center justify-between shrink-0 border-b border-[#2E2A27] gap-2">
          <div className="flex items-center gap-2.5 min-w-0 pr-1">
            <img
              src="/images/hospital/logo.png"
              alt="Sri Raghurama Multi Speciality Hospital"
              className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0"
            />
            <div className="min-w-0">
              <h3 className="font-serif font-bold text-sm sm:text-lg leading-tight text-white line-clamp-1">
                Book Doctor Consultation
              </h3>
              <p className="text-[10px] sm:text-[11px] text-stone-300 line-clamp-1">
                Sri Raghurama Multi Speciality Hospital • Prathipadu
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 min-h-[36px] min-w-[36px] rounded-lg bg-stone-800 hover:bg-[#B8643C] text-white flex items-center justify-center transition-colors cursor-pointer border border-stone-700 shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Modal Body (with data-lenis-prevent so wheel/touch scroll works) */}
        <div
          data-lenis-prevent
          className="flex-1 overflow-y-auto overflow-x-hidden p-2.5 sm:p-6 custom-scrollbar"
          style={{ overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch' }}
        >
          <AppointmentCalendar
            initialDoctorId={docId}
            onBookingComplete={() => {
              // Keeps open so patient can view token and send via WhatsApp
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default AppointmentModal;
