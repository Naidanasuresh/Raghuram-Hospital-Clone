import React, { useState } from 'react';
import { MessageCircle, X, Send, PhoneCall } from 'lucide-react';
import { HOSPITAL_INFO } from '../../data/hospitalData';

export const WhatsAppFloatingButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [customMsg, setCustomMsg] = useState('');

  const defaultMessage = `Hello Sri Raghurama Multi Speciality Hospital Prathipadu, I would like to inquire about doctor consultation / emergency services.`;

  const handleSendWhatsApp = (msgText = defaultMessage) => {
    const encoded = encodeURIComponent(msgText || defaultMessage);
    const url = `https://wa.me/${HOSPITAL_INFO.whatsappNumber}?text=${encoded}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 flex flex-col items-end pb-safe">
      
      {/* Quick Chat Popup / Bottom Sheet on Mobile */}
      {isOpen && (
        <>
          {/* Mobile backdrop so user can tap anywhere to dismiss bottom sheet */}
          <div
            className="fixed inset-0 bg-[#1C1917]/60 backdrop-blur-xs sm:hidden z-40 animate-in fade-in duration-200"
            onClick={() => setIsOpen(false)}
          />

          <div className="fixed inset-x-0 bottom-0 sm:bottom-16 sm:right-6 sm:inset-x-auto w-full sm:max-w-sm bg-white dark:bg-[#1E1C1A] rounded-t-2xl sm:rounded-lg shadow-soft-xl border border-[#E7E3DC] dark:border-[#2E2A27] overflow-hidden animate-in slide-in-from-bottom duration-200 max-h-[85vh] sm:max-h-[80vh] flex flex-col text-left z-50">
            {/* Header */}
            <div className="bg-[#1C1917] text-white p-3.5 sm:p-4 flex items-center justify-between border-b border-[#2E2A27]">
              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center p-0.5 bg-transparent shrink-0">
                  <img
                    src="/images/hospital/logo.png"
                    alt="Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <h4 className="font-serif font-bold text-sm sm:text-base text-white truncate">Sri Raghurama Multi Speciality Hospital</h4>
                  <p className="text-[10px] sm:text-[11px] text-[#D4805A] truncate">Prathipadu (near Kakinada) • 24/7 WhatsApp Desk</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 min-h-[36px] min-w-[36px] text-white/80 hover:text-white flex items-center justify-center rounded-md cursor-pointer shrink-0"
                aria-label="Close WhatsApp chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Body */}
            <div className="p-3.5 sm:p-4 bg-[#FAF7F2] dark:bg-[#141312] text-xs space-y-3 overflow-y-auto">
              <div className="bg-white dark:bg-[#1E1C1A] p-3 rounded-lg shadow-soft-sm border border-[#E7E3DC] dark:border-[#2E2A27] text-[#2A2A2E] dark:text-[#EDEBE6] leading-relaxed">
                Hello! 👋 Welcome to <strong>Sri Raghurama Multi Speciality Hospital, Prathipadu (near Kakinada)</strong>. How can our medical reception assist you today?
                <div className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] mt-1 text-right">Just now</div>
              </div>

              <div className="space-y-1.5 pt-1">
                <button
                  onClick={() => handleSendWhatsApp('Hello, I want to book an appointment with Dr. B. Sarada Devi (Obstetrics & Gynaecology).')}
                  className="w-full text-left bg-white dark:bg-[#1E1C1A] hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] text-[#2A2A2E] dark:text-[#EDEBE6] hover:text-[#B8643C] p-2.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] text-[11px] transition-colors cursor-pointer min-h-[44px] flex items-center"
                >
                  👶 Consult Dr. B. Sarada Devi (OB/GYN)
                </button>
                <button
                  onClick={() => handleSendWhatsApp('Hello, I want to book an appointment with Dr. I.A. Raghuram (Pediatrician & Neonatologist).')}
                  className="w-full text-left bg-white dark:bg-[#1E1C1A] hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] text-[#2A2A2E] dark:text-[#EDEBE6] hover:text-[#B8643C] p-2.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] text-[11px] transition-colors cursor-pointer min-h-[44px] flex items-center"
                >
                  🩺 Consult Dr. I.A. Raghuram (Pediatrician)
                </button>
                <button
                  onClick={() => handleSendWhatsApp('Hello, I have an inquiry about hospital OPD timings and directions in Prathipadu.')}
                  className="w-full text-left bg-white dark:bg-[#1E1C1A] hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] text-[#2A2A2E] dark:text-[#EDEBE6] hover:text-[#B8643C] p-2.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] text-[11px] transition-colors cursor-pointer min-h-[44px] flex items-center"
                >
                  🏥 OPD Timings & Prathipadu Location
                </button>
              </div>

              {/* Custom text input */}
              <div className="pt-2 flex items-center gap-1.5">
                <input
                  type="text"
                  value={customMsg}
                  onChange={(e) => setCustomMsg(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-lg px-3 py-2 text-base sm:text-xs text-[#2A2A2E] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C] min-h-[44px]"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendWhatsApp(customMsg);
                  }}
                />
                <button
                  onClick={() => handleSendWhatsApp(customMsg)}
                  className="bg-[#25D366] hover:bg-[#20ba5a] text-white p-2.5 rounded-lg shadow-sm cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
                  aria-label="Send WhatsApp message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Floating Action Button (WhatsApp Green Only Here) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white p-3 rounded-full sm:rounded-lg shadow-soft-lg transition-all duration-300 hover:-translate-y-1 active:scale-95 z-30 border border-emerald-400/30 cursor-pointer min-h-[48px] min-w-[48px]"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp (+91 94401 23456)"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
        </span>
        <MessageCircle className="w-5 h-5 fill-white" />
        <span className="text-xs font-semibold pr-1 hidden sm:inline-block">
          WhatsApp Us
        </span>
      </button>

    </div>
  );
};

export default WhatsAppFloatingButton;
