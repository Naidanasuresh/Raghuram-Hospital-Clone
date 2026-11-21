/**
 * @file AddWalkInModal.jsx
 * Modal for registering a walk-in patient at the OPD reception desk.
 * Validates 10-digit Indian mobile number (starting with 6, 7, 8, or 9)
 * and assigns immediate sequential token.
 */

import React, { useState } from 'react';
import { X, UserPlus, Phone, User, Stethoscope, Calendar, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';

export const AddWalkInModal = ({ isOpen, onClose, doctors, onAddWalkIn }) => {
  const getLocalDateStr = (d = new Date()) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayStr = getLocalDateStr(new Date());
  const tomorrowObj = new Date();
  tomorrowObj.setDate(tomorrowObj.getDate() + 1);
  const tomorrowStr = getLocalDateStr(tomorrowObj);

  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [doctorId, setDoctorId] = useState(doctors[0]?.id || 'doctor-1');
  const [date, setDate] = useState(todayStr);
  const [slot, setSlot] = useState('10:00 AM');
  const [reason, setReason] = useState('');
  const [immediateConfirm, setImmediateConfirm] = useState(true);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  // Validation logic
  const validate = () => {
    const errs = {};
    const cleanName = patientName.trim();
    if (!cleanName || cleanName.length < 2) {
      errs.name = 'Patient name must be at least 2 characters.';
    }

    const cleanDigits = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanDigits)) {
      errs.phone = 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.';
    }

    if (!doctorId) {
      errs.doctor = 'Please select a consultant doctor.';
    }

    if (!date) {
      errs.date = 'Please select appointment date.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const selectedDoc = doctors.find((d) => d.id === doctorId);
      const cleanDigits = phone.replace(/\D/g, '');

      await onAddWalkIn({
        patientName: `[DEMO DATA] ${patientName.trim()} (Walk-in)`,
        phone: cleanDigits,
        doctorId,
        doctorName: selectedDoc?.name || 'Specialist Consultant',
        date,
        slot,
        reason: reason.trim() || 'Walk-in OPD consultation',
        status: immediateConfirm ? 'Confirmed' : 'New',
        source: 'walkin',
        isDemo: true,
        notes: 'Registered in-person at hospital OPD reception desk'
      });

      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const timeSlots = [
    '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '12:00 PM', '12:30 PM', '01:00 PM',
    '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM', '07:00 PM', '07:30 PM', '08:00 PM'
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-h-[100dvh] sm:max-h-[90vh] sm:max-w-lg flex flex-col bg-white dark:bg-[#1E1C1A] sm:rounded-2xl shadow-soft-lg border-0 sm:border border-[#E7E3DC] dark:border-[#2E2A27] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="bg-[#1C1917] text-white px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between shrink-0 border-b border-[#2E2A27]">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#B8643C]" />
            <div>
              <h3 className="font-serif font-bold text-base sm:text-lg leading-tight text-white">
                Register Walk-in Patient
              </h3>
              <p className="text-[11px] text-stone-300">
                Front desk OPD registration &amp; instant token allocation
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg bg-stone-800 hover:bg-[#B8643C] text-white flex items-center justify-center transition-colors cursor-pointer border border-stone-700"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1 custom-scrollbar">
          
          {/* Patient Full Name */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
              Patient Full Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#6B6A72] absolute left-3 top-3.5" />
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. Ramesh Varma"
                className={`w-full text-xs pl-9 pr-3 py-2.5 min-h-[44px] rounded-lg border bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 ${
                  errors.name
                    ? 'border-red-400 focus:ring-red-200 focus:border-red-500'
                    : 'border-[#E7E3DC] dark:border-[#2E2A27] focus:ring-[#B8643C]/20 focus:border-[#B8643C]'
                }`}
              />
            </div>
            {errors.name && (
              <p className="text-[10px] text-red-600 font-medium mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-red-500 shrink-0" />
                <span>{errors.name}</span>
              </p>
            )}
          </div>

          {/* 10-Digit Mobile Number (Starts 6-9) */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
              Phone Number * (10 Digits starting 6-9)
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#6B6A72] absolute left-3 top-3.5" />
              <input
                type="tel"
                required
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 9848012345"
                className={`w-full text-xs pl-9 pr-3 py-2.5 min-h-[44px] rounded-lg border bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 ${
                  errors.phone
                    ? 'border-red-400 focus:ring-red-200 focus:border-red-500'
                    : 'border-[#E7E3DC] dark:border-[#2E2A27] focus:ring-[#B8643C]/20 focus:border-[#B8643C]'
                }`}
              />
            </div>
            {errors.phone && (
              <p className="text-[10px] text-red-600 font-medium mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-red-500 shrink-0" />
                <span>{errors.phone}</span>
              </p>
            )}
          </div>

          {/* Consultant Doctor */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
              Select Consultant Doctor *
            </label>
            <div className="relative">
              <Stethoscope className="w-4 h-4 text-[#6B6A72] absolute left-3 top-3.5" />
              <select
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C] cursor-pointer"
              >
                {doctors.filter((d) => d.isActive !== false).map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name} – {doc.role} ({doc.opdRoom})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date & Time Slot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF]">
                  Consultation Date *
                </label>
                <div className="flex items-center gap-1 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setDate(todayStr)}
                    className={`px-1.5 py-0.5 rounded cursor-pointer ${
                      date === todayStr ? 'bg-[#B8643C] text-white font-bold' : 'text-[#6B6A72] hover:text-[#B8643C]'
                    }`}
                  >
                    Today
                  </button>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => setDate(tomorrowStr)}
                    className={`px-1.5 py-0.5 rounded cursor-pointer ${
                      date === tomorrowStr ? 'bg-sky-600 text-white font-bold' : 'text-[#6B6A72] hover:text-sky-600'
                    }`}
                  >
                    Tomorrow
                  </button>
                </div>
              </div>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#6B6A72] absolute left-3 top-3.5" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-xs pl-9 pr-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Time Slot
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-[#6B6A72] absolute left-3 top-3.5" />
                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="w-full text-xs pl-9 pr-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C] cursor-pointer"
                >
                  {timeSlots.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Reason / Chief Complaint */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
              Chief Complaint / Reason (Optional)
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Antenatal follow-up, fever checkup, suture removal"
              className="w-full text-xs px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
            />
          </div>

          {/* Immediate Token Allocation Checkbox */}
          <div className="p-3 rounded-lg bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-emerald-900 dark:text-emerald-200">
              <input
                type="checkbox"
                checked={immediateConfirm}
                onChange={(e) => setImmediateConfirm(e.target.checked)}
                className="rounded border-emerald-400 text-[#B8643C] focus:ring-[#B8643C] w-4 h-4"
              />
              <span>Immediately Confirm &amp; Assign Next Sequential Token</span>
            </label>
            <p className="text-[10px] text-emerald-700 dark:text-emerald-300 mt-1 pl-6">
              Automatically assigns the next sequential token (e.g. #3) for this doctor today.
            </p>
          </div>

          {/* Submit Actions */}
          <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 text-xs font-semibold text-[#6B6A72] hover:text-[#1C1917] dark:hover:text-[#EDEBE6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto min-h-[44px] btn-premium-accent px-6 py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-2 shadow-soft-sm cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Registering...' : 'Register Walk-in Patient'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default AddWalkInModal;
