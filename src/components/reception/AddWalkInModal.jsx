/**
 * @file AddWalkInModal.jsx
 * Modal for registering a walk-in patient at the OPD reception desk.
 * Collects patient name, 10-digit Indian mobile number, age, gender, doctor,
 * date, real-time available time slots, reason for visit, and notes.
 * Validates doctor availability, prevents duplicate bookings, and assigns
 * sequential OPD token only upon confirmation.
 */

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  UserPlus,
  Phone,
  User,
  Stethoscope,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle2,
  FileText,
  Ticket
} from 'lucide-react';
import { getAvailableSlots, getDoctorAvailability } from '../../services';

export const AddWalkInModal = ({ isOpen, onClose, doctors = [], onAddWalkIn }) => {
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
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [doctorId, setDoctorId] = useState(doctors[0]?.id || 'doctor-1');
  const [date, setDate] = useState(todayStr);
  const [slot, setSlot] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotMessage, setSlotMessage] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [immediateConfirm, setImmediateConfirm] = useState(true);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Background scroll lock & Escape key
  useEffect(() => {
    if (!isOpen) return;

    setPatientName('');
    setPhone('');
    setAge('');
    setGender('Male');
    if (doctors.length > 0) setDoctorId(doctors[0].id);
    setDate(todayStr);
    setSlot('');
    setReason('');
    setNotes('');
    setImmediateConfirm(true);
    setErrors({});
    setIsSubmitting(false);

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, doctors, onClose]);

  // Dynamically load available slots whenever doctorId or date changes
  useEffect(() => {
    if (!isOpen || !doctorId || !date) return;

    let isMounted = true;
    const fetchSlots = async () => {
      setLoadingSlots(true);
      setSlotMessage('');
      try {
        const [availability, openSlots] = await Promise.all([
          getDoctorAvailability(doctorId, date),
          getAvailableSlots(doctorId, date)
        ]);

        if (isMounted) {
          if (!availability.isAvailable) {
            setAvailableSlots([]);
            setSlot('');
            setSlotMessage(
              `Dr. is marked unavailable on this date${
                availability.unavailableReason ? ` (${availability.unavailableReason})` : ''
              }.`
            );
          } else {
            setAvailableSlots(openSlots || []);
            // Pre-select first available slot
            if (openSlots && openSlots.length > 0) {
              setSlot(openSlots[0]);
            } else {
              setSlot('');
              setSlotMessage('No open slots remaining for this doctor on selected date.');
            }
          }
        }
      } catch (err) {
        console.error('Failed to load slots for walk-in:', err);
        if (isMounted) {
          setAvailableSlots([]);
          setSlot('');
          setSlotMessage(err.message || 'Could not load slots.');
        }
      } finally {
        if (isMounted) setLoadingSlots(false);
      }
    };

    fetchSlots();
    return () => {
      isMounted = false;
    };
  }, [isOpen, doctorId, date]);

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  // Validation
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

    if (age && (isNaN(Number(age)) || Number(age) < 0 || Number(age) > 125)) {
      errs.age = 'Enter a valid age (0–125).';
    }

    if (!doctorId) {
      errs.doctor = 'Please select a consultant doctor.';
    }

    if (!date) {
      errs.date = 'Please select appointment date.';
    }

    if (!slot) {
      errs.slot = 'Please select an available consultation time slot.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      const selectedDoc = doctors.find((d) => d.id === doctorId);
      const cleanDigits = phone.replace(/\D/g, '');

      await onAddWalkIn({
        patientName: patientName.trim(),
        phone: cleanDigits,
        age: age ? Number(age) : undefined,
        gender: gender || undefined,
        doctorId,
        doctorName: selectedDoc?.name || 'Specialist Consultant',
        date,
        slot,
        reason: reason.trim() || 'Walk-in OPD consultation',
        status: immediateConfirm ? 'Confirmed' : 'New',
        source: 'walkin',
        notes: notes.trim() || 'Registered at hospital OPD reception desk'
      });

      onClose();
    } catch (err) {
      console.error('Walk-in creation failed:', err);
      setErrors({ form: err.message || 'Failed to register walk-in patient.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="walkin-modal-title"
      className="fixed inset-0 z-[9999] bg-[#1C1917]/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        className="relative w-full max-h-[100dvh] sm:max-h-[92vh] sm:max-w-xl flex flex-col bg-white dark:bg-[#1E1C1A] sm:rounded-2xl shadow-soft-xl border-0 sm:border border-[#E7E3DC] dark:border-[#2E2A27] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="bg-[#1C1917] text-white px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between shrink-0 border-b border-[#2E2A27]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#B8643C]/20 border border-[#B8643C]/40 flex items-center justify-center text-[#B8643C] shrink-0">
              <UserPlus className="w-5 h-5 text-[#B8643C]" />
            </div>
            <div>
              <h3 id="walkin-modal-title" className="font-serif font-bold text-base sm:text-lg leading-tight text-white">
                Add Walk-in Patient
              </h3>
              <p className="text-[11px] text-stone-300">
                OPD Reception Desk • Patient Registration &amp; Slot Allocation
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-stone-800 hover:bg-[#B8643C] text-white flex items-center justify-center transition-colors cursor-pointer border border-stone-700"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          {errors.form && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errors.form}</span>
            </div>
          )}

          {/* Section: Patient Personal Info */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              {/* Full Name */}
              <div className="sm:col-span-7">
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

              {/* Mobile Number */}
              <div className="sm:col-span-5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  Mobile Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#6B6A72] absolute left-3 top-3.5" />
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="10 Digits (6-9)"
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
            </div>

            {/* Age & Gender Row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  Age (Years) <span className="text-[10px] font-normal text-stone-400">Optional</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="125"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 38"
                  className="w-full text-xs px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
                />
                {errors.age && (
                  <p className="text-[10px] text-red-600 font-medium mt-1">{errors.age}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  Gender <span className="text-[10px] font-normal text-stone-400">Optional</span>
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C] cursor-pointer"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section: Doctor & Appointment Schedule */}
          <div className="space-y-3 pt-2 border-t border-[#E7E3DC]/70 dark:border-[#2E2A27]">
            {/* Consultant Doctor */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Select Consultant Doctor *
              </label>
              <div className="relative">
                <Stethoscope className="w-4 h-4 text-[#B8643C] absolute left-3 top-3.5" />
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
                    min={todayStr}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full text-xs pl-9 pr-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  Available Time Slot * {loadingSlots && <span className="text-amber-600 font-normal">(Checking...)</span>}
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-[#6B6A72] absolute left-3 top-3.5" />
                  <select
                    value={slot}
                    onChange={(e) => setSlot(e.target.value)}
                    disabled={loadingSlots || availableSlots.length === 0}
                    className={`w-full text-xs pl-9 pr-3 py-2.5 min-h-[44px] rounded-lg border bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 ${
                      errors.slot
                        ? 'border-red-400 focus:ring-red-200 focus:border-red-500'
                        : 'border-[#E7E3DC] dark:border-[#2E2A27] focus:ring-[#B8643C]/20 focus:border-[#B8643C]'
                    } cursor-pointer disabled:opacity-60`}
                  >
                    {availableSlots.length === 0 ? (
                      <option value="">No available slots</option>
                    ) : (
                      availableSlots.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                {slotMessage && (
                  <p className="text-[10px] text-amber-700 dark:text-amber-400 mt-1 font-medium">
                    {slotMessage}
                  </p>
                )}
                {errors.slot && (
                  <p className="text-[10px] text-red-600 font-medium mt-1">{errors.slot}</p>
                )}
              </div>
            </div>
          </div>

          {/* Section: Reason & Notes */}
          <div className="space-y-3 pt-2 border-t border-[#E7E3DC]/70 dark:border-[#2E2A27]">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Reason for Visit <span className="text-[10px] font-normal text-stone-400">Optional</span>
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Chest pain, general checkup, fever since 2 days..."
                className="w-full text-xs px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Receptionist Notes <span className="text-[10px] font-normal text-stone-400">Optional</span>
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Patient is waiting in OPD lobby, accompanied by relative..."
                className="w-full text-xs px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
              />
            </div>
          </div>

          {/* Immediate OPD Confirmation Checkbox */}
          <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={immediateConfirm}
                onChange={(e) => setImmediateConfirm(e.target.checked)}
                className="mt-0.5 rounded border-[#E7E3DC] text-[#B8643C] focus:ring-[#B8643C]"
              />
              <div className="text-xs">
                <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
                  Confirm immediately &amp; allocate sequential OPD token
                </span>
                <span className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] block leading-snug">
                  Walk-in patients at the front desk typically receive their consultation token immediately. If unchecked, the patient is queued as <em>New</em> without a token until confirmed.
                </span>
              </div>
            </label>
          </div>

          {/* Modal Footer */}
          <div className="pt-3 border-t border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-stone-600 dark:text-stone-300 hover:bg-stone-100 transition-colors cursor-pointer font-semibold text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !slot}
              className="min-h-[44px] btn-premium-accent px-5 py-2 text-xs font-bold rounded-xl shadow-soft inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isSubmitting ? 'Registering...' : 'Register Walk-in Patient'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
};

export default AddWalkInModal;
