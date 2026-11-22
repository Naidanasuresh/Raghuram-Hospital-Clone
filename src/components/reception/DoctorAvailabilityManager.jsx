/**
 * @file DoctorAvailabilityManager.jsx
 * Comprehensive Doctor Availability & Slot Management component for Receptionists and Admins.
 * Allows managing daily OPD sessions, slot durations (15/20/30/60m), individual slot statuses,
 * extra slot creation, doctor day-off toggles, and provides confirmed appointment protection.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  AlertCircle,
  CheckCircle2,
  Plus,
  Trash2,
  ShieldAlert,
  Sparkles,
  RefreshCw,
  X,
  Coffee,
  Check,
  Ban,
  Stethoscope,
  Info
} from 'lucide-react';
import {
  getOpdDoctors,
  getDoctorAvailability,
  saveDoctorAvailability,
  updateSlotAvailability,
  setDoctorUnavailable,
  addCustomSlot,
  getAppointments
} from '../../services';
import { SLOT_DURATIONS } from '../../types/dataTypes';
import { DoctorAvatar } from '../portal/DoctorAvatar';
import { useAuth } from '../../context/AuthContext';
import { Modal, Button } from '../portal/ui';

export const DoctorAvailabilityManager = ({ showToast, onSelectAppointment }) => {
  const { user } = useAuth();
  const localKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const shiftDate = (key, days) => {
    const [y, m, d] = key.split('-').map(Number);
    return localKey(new Date(y, m - 1, d + days));
  };
  const todayStr = localKey(new Date());
  const tomorrowStr = shiftDate(todayStr, 1);

  // Doctors & Selection
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedDate, setSelectedDate] = useState(todayStr);

  // Availability State
  const [availability, setAvailability] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Config editor state
  const [slotDuration, setSlotDuration] = useState(30);
  const [isDoctorAvailable, setIsDoctorAvailable] = useState(true);
  const [unavailableReason, setUnavailableReason] = useState('');
  const [sessions, setSessions] = useState([]);
  const [slots, setSlots] = useState([]);

  // Safety Warning Modal State
  const [safetyModal, setSafetyModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    appointments: [],
    onConfirm: null,
    appointmentId: null
  });
  const closeSafetyModal = () =>
    setSafetyModal({ isOpen: false, title: '', message: '', appointments: [], onConfirm: null, appointmentId: null });

  // Custom Slot State
  const [customSlotTime, setCustomSlotTime] = useState('');
  const [isAddingCustomSlot, setIsAddingCustomSlot] = useState(false);

  // Check if selected date is in the past
  const isPastDate = selectedDate < todayStr;

  // Load Doctors
  useEffect(() => {
    const loadDoctorsList = async () => {
      try {
        const docs = await getOpdDoctors({ includeInactive: false });
        setDoctors(docs);
        if (docs.length > 0 && !selectedDoctorId) {
          setSelectedDoctorId(docs[0].id);
        }
      } catch (err) {
        console.error('Failed to load doctors:', err);
      }
    };
    loadDoctorsList();
  }, []);

  // Fetch Availability for Selected Doctor and Date
  const fetchAvailability = useCallback(async () => {
    if (!selectedDoctorId || !selectedDate) return;
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await getDoctorAvailability(selectedDoctorId, selectedDate);
      setAvailability(data);
      setSlotDuration(data.slotDuration || 30);
      setIsDoctorAvailable(data.isAvailable !== false);
      setUnavailableReason(data.unavailableReason || '');
      setSessions(
        data.sessions && data.sessions.length > 0
          ? data.sessions
          : [
              {
                id: 'session-1',
                name: 'Morning OPD',
                startTime: '09:30 AM',
                endTime: '01:00 PM',
                isBreak: false
              },
              {
                id: 'session-lunch',
                name: 'Lunch Break',
                startTime: '01:00 PM',
                endTime: '05:00 PM',
                isBreak: true
              },
              {
                id: 'session-2',
                name: 'Evening OPD',
                startTime: '05:00 PM',
                endTime: '08:30 PM',
                isBreak: false
              }
            ]
      );
      setSlots(data.slots || []);
    } catch (err) {
      console.error('Failed to load doctor availability:', err);
      setErrorMessage('Could not load availability schedule.');
    } finally {
      setLoading(false);
    }
  }, [selectedDoctorId, selectedDate]);

  useEffect(() => {
    fetchAvailability();

    const handleStorage = () => {
      fetchAvailability();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('srh_storage_update', handleStorage);
      window.addEventListener('storage', handleStorage);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('srh_storage_update', handleStorage);
        window.removeEventListener('storage', handleStorage);
      }
    };
  }, [fetchAvailability]);

  const activeDoctor = doctors.find((d) => d.id === selectedDoctorId) || doctors[0];

  // Helper to convert time strings
  const timeToMinutes = (timeStr) => {
    if (!timeStr) return 0;
    const parts = timeStr.trim().split(' ');
    if (parts.length < 2) return 0;
    const [h, m] = parts[0].split(':').map(Number);
    let total = (h % 12) * 60 + (m || 0);
    if (parts[1].toUpperCase() === 'PM') total += 12 * 60;
    return total;
  };

  const minutesToTime = (totalMinutes) => {
    let hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const meridiem = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    if (hours === 0) hours = 12;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${meridiem}`;
  };

  // Generate Slots from configured sessions and duration
  const handleGenerateSlots = () => {
    if (isPastDate) {
      showToast && showToast('⚠️ Historical schedules cannot be modified.');
      return;
    }

    // Preserve any existing booked slots!
    const existingBooked = slots.filter((s) => s.status === 'booked');
    const newSlots = [];

    sessions.forEach((sess) => {
      if (sess.isBreak) return; // Do not generate standard booking slots during breaks
      const startMin = timeToMinutes(sess.startTime);
      const endMin = timeToMinutes(sess.endTime);

      if (startMin < endMin) {
        for (let m = startMin; m < endMin; m += Number(slotDuration)) {
          const tStr = minutesToTime(m);
          // Check if this time was already booked
          const bookedMatch = existingBooked.find((b) => b.time === tStr);
          if (bookedMatch) {
            newSlots.push(bookedMatch);
          } else {
            newSlots.push({
              id: `slot-${tStr.replace(/[\s:]/g, '-').toLowerCase()}`,
              time: tStr,
              status: 'available',
              sessionName: sess.name,
              isCustom: false
            });
          }
        }
      }
    });

    // Also include any booked slots that fell outside the session hours so they aren't lost
    existingBooked.forEach((b) => {
      if (!newSlots.some((s) => s.time === b.time)) {
        newSlots.push(b);
      }
    });

    // Sort chronologically
    newSlots.sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));

    setSlots(newSlots);
    showToast && showToast(`✓ Generated ${newSlots.length} slots (${slotDuration} mins duration). Click "Save Schedule" to apply.`);
  };

  // Toggle doctor overall day-off
  const handleToggleDoctorAvailable = async () => {
    if (isPastDate) {
      showToast && showToast('⚠️ Historical schedules cannot be modified.');
      return;
    }

    const nextState = !isDoctorAvailable;

    if (!nextState) {
      // Trying to mark doctor UNAVAILABLE: Check if confirmed appointments exist
      const dayAppointments = await getAppointments({ doctorId: selectedDoctorId, date: selectedDate });
      const confirmedApts = (dayAppointments || []).filter(
        (a) => a.status === 'Confirmed' || a.status === 'Visited'
      );

      if (confirmedApts.length > 0) {
        setSafetyModal({
          isOpen: true,
          title: 'Cannot Mark Doctor Unavailable',
          message: `Dr. ${activeDoctor?.name} has ${confirmedApts.length} confirmed or completed appointment(s) on ${selectedDate}. You cannot mark the doctor off until these appointments are resolved or rescheduled.`,
          appointments: confirmedApts
        });
        return;
      }
    }

    if (nextState && sessions.length === 0 && activeDoctor?.schedule) {
      const toTime12 = (t) => minutesToTime(Number(t.split(':')[0]) * 60 + Number(t.split(':')[1]));
      setSessions(
        activeDoctor.schedule.sessions.map((sess, i) => ({
          id: `session-${i}`,
          name: Number(sess.start.split(':')[0]) < 12 ? 'Morning OPD' : 'Evening OPD',
          startTime: toTime12(sess.start),
          endTime: toTime12(sess.end),
          isBreak: false
        }))
      );
      setSlotDuration(activeDoctor.slotMinutes || 15);
      showToast && showToast('Normal OPD sessions loaded. Click "Regenerate Slots", then "Save Schedule".');
    }
    setIsDoctorAvailable(nextState);
  };

  // Session editing (start/end, breaks, lunch, multiple sessions)
  const to24 = (t12) => {
    const m = timeToMinutes(t12);
    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  };
  const updateSession = (idx, patch) =>
    setSessions((list) => list.map((sess, i) => (i === idx ? { ...sess, ...patch } : sess)));
  const addSession = (isBreak) => {
    const last = sessions[sessions.length - 1];
    const start = last ? last.endTime : '09:30 AM';
    const end = minutesToTime(Math.min(timeToMinutes(start) + (isBreak ? 60 : 180), 23 * 60 + 30));
    setSessions((list) => [
      ...list,
      { id: `session-${Date.now()}`, name: isBreak ? 'Lunch Break' : 'Additional OPD', startTime: start, endTime: end, isBreak }
    ]);
  };
  const removeSession = (idx) => setSessions((list) => list.filter((_, i) => i !== idx));

  // Toggle individual slot status
  const handleToggleSlotStatus = async (slot) => {
    if (isPastDate) {
      showToast && showToast('⚠️ Historical schedules cannot be modified.');
      return;
    }

    // Protection check: Cannot invalidate booked slot
    if (slot.status === 'booked') {
      setSafetyModal({
        isOpen: true,
        appointmentId: slot.appointmentId,
        title: 'Slot Reserved by Patient',
        message: `This slot (${slot.time}) is reserved for "${slot.patientName || 'a patient'}" (${slot.appointmentStatus || 'booked'}). It cannot be blocked or removed here. To free it, cancel or reschedule the appointment in the OPD queue.`,
        appointments: [
          {
            ref: slot.appointmentRef || 'N/A',
            patientName: slot.patientName || 'Patient',
            status: slot.appointmentStatus || 'Confirmed',
            tokenNumber: slot.tokenNumber,
            slot: slot.time
          }
        ]
      });
      return;
    }

    // Available -> Unavailable -> Break -> Available
    const nextStatus = { available: 'unavailable', unavailable: 'break', break: 'available' }[slot.status] || 'available';

    const updatedSlots = slots.map((s) =>
      s.time === slot.time ? { ...s, status: nextStatus, derivedUnavailable: false } : s
    );
    setSlots(updatedSlots);
  };

  // Add Custom Extra Slot
  const handleAddExtraSlot = async (e) => {
    e.preventDefault();
    if (isPastDate) {
      showToast && showToast('⚠️ Historical schedules cannot be modified.');
      return;
    }

    if (!customSlotTime.trim()) return;

    // Check if slot already exists
    const exists = slots.some((s) => s.time.toLowerCase() === customSlotTime.trim().toLowerCase());
    if (exists) {
      showToast && showToast(`⚠️ Slot "${customSlotTime}" already exists in the schedule.`);
      return;
    }

    const newSlotObj = {
      id: `slot-${customSlotTime.replace(/[\s:]/g, '-').toLowerCase()}-${Date.now()}`,
      time: customSlotTime.trim(),
      status: 'available',
      sessionName: 'Extra OPD Slot',
      isCustom: true
    };

    const merged = [...slots, newSlotObj].sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));
    setSlots(merged);
    setCustomSlotTime('');
    setIsAddingCustomSlot(false);
    showToast && showToast(`✓ Added custom slot "${newSlotObj.time}". Remember to save.`);
  };

  // Save the complete schedule
  const handleSaveSchedule = async (acknowledgePending = false) => {
    if (isPastDate) {
      showToast && showToast('⚠️ Historical schedules cannot be modified.');
      return;
    }
    if (!isDoctorAvailable && !unavailableReason.trim()) {
      setErrorMessage('Enter the reason the doctor is unavailable (e.g. leave, day off, surgery).');
      return;
    }

    setIsSaving(true);
    setErrorMessage('');
    try {
      const schedulePayload = {
        isAvailable: isDoctorAvailable,
        unavailableReason: isDoctorAvailable ? '' : unavailableReason.trim(),
        slotDuration: Number(slotDuration),
        sessions,
        slots
      };

      await saveDoctorAvailability(selectedDoctorId, selectedDate, schedulePayload, user?.username || 'receptionist', {
        acknowledgePending
      });
      closeSafetyModal();
      showToast && showToast(`✓ OPD schedule saved for ${activeDoctor?.name} on ${selectedDate}. Online booking now shows these slots.`);
      await fetchAvailability();
    } catch (err) {
      console.error('Save schedule failed:', err);
      if (err.code === 'PENDING_CONFLICT') {
        setSafetyModal({
          isOpen: true,
          title: 'Pending appointment requests in these slots',
          message: `${err.appointments.length} patient request(s) are booked in slots this change would close. They will NOT be cancelled or moved — they stay in the queue, marked "outside schedule", so you can contact and reschedule them.`,
          appointments: err.appointments,
          onConfirm: () => handleSaveSchedule(true)
        });
      } else {
        setErrorMessage(err.message || 'Failed to save schedule.');
        showToast && showToast(`⚠️ ${err.message || 'Failed to save schedule.'}`);
      }
    } finally {
      setIsSaving(false);
    }
  };

  // Counters for slot states
  const totalSlots = slots.length;
  const availableSlotsCount = slots.filter((s) => s.status === 'available').length;
  const bookedSlotsCount = slots.filter((s) => s.status === 'booked').length;
  const unavailableSlotsCount = slots.filter((s) => s.status === 'unavailable').length;
  const breakSlotsCount = slots.filter((s) => s.status === 'break').length;

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      
      {/* 1. Header & Selector Controls */}
      <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 sm:p-5 shadow-soft space-y-4">
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E7E3DC] dark:border-[#2E2A27]">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                Doctor Availability &amp; OPD Slots
              </h2>
            </div>
            <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5">
              Configure consultant OPD hours, slot intervals, mark leave or breaks, and manage daily booking quotas.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchAvailability}
              disabled={loading}
              title="Refresh availability"
              className="p-2.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] hover:bg-[#E7E3DC] text-[#6B6A72] hover:text-[#1C1917] dark:hover:text-white transition-all cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#B8643C]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => handleSaveSchedule(false)}
              disabled={isSaving || isPastDate}
              className={`min-h-[44px] btn-premium-accent px-5 py-2 text-xs font-semibold inline-flex items-center gap-2 shadow-soft cursor-pointer ${
                isPastDate ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <Check className="w-4 h-4" />
              <span>{isSaving ? 'Saving Schedule...' : 'Save Schedule'}</span>
            </button>
          </div>
        </div>

        {/* Doctor & Date Selection Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-end">
          
          {/* Doctor Dropdown */}
          <div className="lg:col-span-4 min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
              Select Consultant Doctor
            </label>
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C] cursor-pointer"
            >
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} – {doc.role} ({doc.opdRoom || 'OPD'})
                </option>
              ))}
            </select>
          </div>

          {/* Date Picker & Quick Buttons */}
          <div className="lg:col-span-5 min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
              Schedule Date
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedDate(shiftDate(selectedDate, -1))}
                aria-label="Previous day"
                title="Previous day"
                className="min-h-[44px] min-w-[40px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] font-bold cursor-pointer hover:border-[#B8643C]"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => setSelectedDate(shiftDate(selectedDate, 1))}
                aria-label="Next day"
                title="Next day"
                className="min-h-[44px] min-w-[40px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] font-bold cursor-pointer hover:border-[#B8643C]"
              >
                ›
              </button>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full text-xs font-medium px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
              />
              {[{ label: 'Today', value: todayStr }, { label: 'Tomorrow', value: tomorrowStr }].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSelectedDate(opt.value)}
                  className={`min-h-[44px] px-3 text-[11px] font-bold rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] transition-all cursor-pointer ${
                    selectedDate === opt.value
                      ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917]'
                      : 'bg-[#FAF7F2] dark:bg-[#24221F] text-[#6B6A72] hover:text-[#1C1917]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Doctor Day-off Toggle */}
          <div className="lg:col-span-3 flex flex-col justify-end">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
              Duty Status
            </label>
            <button
              type="button"
              onClick={handleToggleDoctorAvailable}
              disabled={isPastDate}
              className={`min-h-[44px] w-full px-3 py-2 rounded-lg border text-xs font-bold flex items-center justify-between cursor-pointer transition-colors ${
                isDoctorAvailable
                  ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                  : 'bg-red-50 dark:bg-red-950/20 border-red-300 dark:border-red-800 text-red-800 dark:text-red-300'
              } ${isPastDate ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              <span>{isDoctorAvailable ? '● Doctor On Duty' : '✕ Doctor Off / Leave'}</span>
              <span className="text-[10px] uppercase underline">Change</span>
            </button>
          </div>

        </div>

        {/* Doctor Profile Banner */}
        {activeDoctor && (
          <div className="p-3 bg-[#FAF7F2] dark:bg-[#24221F] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center gap-3">
            <DoctorAvatar doctor={activeDoctor} className="w-11 h-11 border border-[#E7E3DC] dark:border-[#2E2A27]" rounded="rounded-lg" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                  {activeDoctor.name}
                </span>
                <span className="text-[10px] font-semibold text-[#B8643C]">
                  {activeDoctor.qualifications}
                </span>
              </div>
              <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] truncate">
                {activeDoctor.role} • {activeDoctor.departmentName} • {activeDoctor.opdRoom}
                {availability?.isDayOff ? ' • Weekly day off' : ''}
                {availability && !availability.configured ? ' • Using standard weekly schedule' : ''}
              </p>
            </div>
          </div>
        )}

        {/* Warning if past date */}
        {isPastDate && (
          <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span><strong>Notice:</strong> You are viewing a past date ({selectedDate}). Historical schedules cannot be modified.</span>
          </div>
        )}

        {/* Doctor Off Duty Reason Box */}
        {!isDoctorAvailable && (
          <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-lg text-xs space-y-2">
            <div className="flex items-center gap-2 text-red-800 dark:text-red-300 font-bold">
              <Ban className="w-4 h-4 shrink-0" />
              <span>Doctor is marked UNAVAILABLE for {selectedDate}</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={unavailableReason}
                onChange={(e) => setUnavailableReason(e.target.value)}
                placeholder="Reason (e.g. Attending Surgical Camp, Personal Leave, Emergency Call)"
                disabled={isPastDate}
                className="flex-1 text-xs px-3 py-2 rounded-lg border border-red-300 dark:border-red-800 bg-white dark:bg-[#1E1C1A] text-[#1C1917] dark:text-[#EDEBE6]"
              />
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 bg-red-100 border border-red-300 text-red-900 rounded-lg text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

      </div>

      {/* 2. Schedule Configuration Strip (Only visible when doctor is available) */}
      {isDoctorAvailable && (
        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 sm:p-5 shadow-soft space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E7E3DC] dark:border-[#2E2A27]">
            <div>
              <h3 className="font-serif text-base font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                OPD Schedule &amp; Slot Generator
              </h3>
              <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                Adjust consultation duration and sessions, then generate fresh slots without losing existing bookings.
              </p>
            </div>

            {/* Slot Duration Selector */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#6B6A72] dark:text-[#9BA3AF] uppercase">
                Slot Duration:
              </span>
              <div className="flex items-center gap-1 bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] p-1 rounded-lg">
                {SLOT_DURATIONS.map((dur) => (
                  <button
                    key={dur}
                    type="button"
                    disabled={isPastDate}
                    onClick={() => setSlotDuration(dur)}
                    className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                      slotDuration === dur
                        ? 'bg-[#B8643C] text-white shadow-soft-sm'
                        : 'text-[#6B6A72] hover:text-[#1C1917]'
                    }`}
                  >
                    {dur}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sessions editor: OPD start/end, multiple sessions, breaks & lunch */}
          <div className="space-y-2">
            {sessions.length === 0 && (
              <p className="text-xs text-[#6B6A72]">No sessions configured. Add an OPD session below.</p>
            )}
            {sessions.map((sess, idx) => (
              <div
                key={sess.id || idx}
                className={`p-3 rounded-xl border text-xs grid grid-cols-2 md:grid-cols-12 gap-2 items-center ${
                  sess.isBreak
                    ? 'bg-amber-50/50 dark:bg-amber-950/10 border-amber-200 dark:border-amber-900/30'
                    : 'bg-[#FAF7F2] dark:bg-[#24221F] border-[#E7E3DC] dark:border-[#2E2A27]'
                }`}
              >
                <label className="col-span-2 md:col-span-4 flex items-center gap-2 min-w-0">
                  {sess.isBreak ? <Coffee className="w-4 h-4 text-amber-600 shrink-0" /> : <Clock className="w-4 h-4 text-[#B8643C] shrink-0" />}
                  <input
                    type="text"
                    value={sess.name}
                    disabled={isPastDate}
                    aria-label="Session name"
                    onChange={(e) => updateSession(idx, { name: e.target.value })}
                    className="field-input !min-h-[38px] !py-1.5 text-xs font-semibold"
                  />
                </label>
                <label className="md:col-span-2 flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-[#6B6A72]">Start</span>
                  <input
                    type="time"
                    value={to24(sess.startTime)}
                    disabled={isPastDate}
                    onChange={(e) => e.target.value && updateSession(idx, { startTime: minutesToTime(Number(e.target.value.split(':')[0]) * 60 + Number(e.target.value.split(':')[1])) })}
                    className="field-input !min-h-[38px] !py-1.5 text-xs"
                  />
                </label>
                <label className="md:col-span-2 flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-[#6B6A72]">End</span>
                  <input
                    type="time"
                    value={to24(sess.endTime)}
                    disabled={isPastDate}
                    onChange={(e) => e.target.value && updateSession(idx, { endTime: minutesToTime(Number(e.target.value.split(':')[0]) * 60 + Number(e.target.value.split(':')[1])) })}
                    className="field-input !min-h-[38px] !py-1.5 text-xs"
                  />
                </label>
                <label className="md:col-span-2 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(sess.isBreak)}
                    disabled={isPastDate}
                    onChange={(e) => updateSession(idx, { isBreak: e.target.checked })}
                    className="w-4 h-4 accent-[#B8643C]"
                  />
                  <span className="font-semibold">Break / lunch</span>
                </label>
                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="button"
                    disabled={isPastDate}
                    onClick={() => removeSession(idx)}
                    className="min-h-[36px] px-3 rounded-lg text-[11px] font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/10 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={isPastDate} onClick={() => addSession(false)} className="min-h-[36px] px-3 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] text-[11px] font-semibold text-[#1C1917] dark:text-[#EDEBE6] hover:border-[#B8643C] inline-flex items-center gap-1 cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> Add OPD session
              </button>
              <button type="button" disabled={isPastDate} onClick={() => addSession(true)} className="min-h-[36px] px-3 rounded-lg border border-amber-300 dark:border-amber-800 text-[11px] font-semibold text-amber-800 dark:text-amber-200 hover:border-amber-500 inline-flex items-center gap-1 cursor-pointer">
                <Coffee className="w-3.5 h-3.5" /> Add break / lunch
              </button>
              <p className="text-[11px] text-[#6B6A72] self-center">After editing sessions, regenerate slots and save.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={isPastDate}
              onClick={handleGenerateSlots}
              className="min-h-[40px] px-4 py-2 bg-[#FAF7F2] dark:bg-[#24221F] hover:bg-[#E7E3DC] text-xs font-bold rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] text-[#1C1917] dark:text-[#EDEBE6] inline-flex items-center gap-2 cursor-pointer transition-colors shadow-soft-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#B8643C]" />
              <span>Regenerate Slots for {slotDuration} Min Intervals</span>
            </button>

            <button
              type="button"
              disabled={isPastDate}
              onClick={() => setIsAddingCustomSlot(true)}
              className="min-h-[40px] px-3.5 py-2 bg-white dark:bg-[#1E1C1A] hover:bg-[#FAF7F2] text-xs font-semibold rounded-lg border border-[#B8643C] text-[#B8643C] inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-soft-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Extra Custom Slot</span>
            </button>
          </div>

          {/* Add Custom Slot Input Dialog */}
          {isAddingCustomSlot && (
            <form
              onSubmit={handleAddExtraSlot}
              className="p-3 bg-[#FAF7F2] dark:bg-[#24221F] border border-[#B8643C]/40 rounded-xl flex flex-wrap items-center gap-2 animate-in fade-in"
            >
              <span className="text-xs font-bold text-[#1C1917] dark:text-[#EDEBE6]">New Slot Time:</span>
              <input
                type="text"
                value={customSlotTime}
                onChange={(e) => setCustomSlotTime(e.target.value)}
                placeholder="e.g. 02:30 PM or 08:45 PM"
                className="text-xs px-3 py-1.5 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-[#1C1917] dark:text-[#EDEBE6] min-w-[180px]"
                autoFocus
              />
              <button
                type="submit"
                className="btn-premium-accent px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                Add Slot
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAddingCustomSlot(false);
                  setCustomSlotTime('');
                }}
                className="px-3 py-1.5 text-xs font-medium text-[#6B6A72] hover:text-[#1C1917] cursor-pointer"
              >
                Cancel
              </button>
            </form>
          )}

        </div>
      )}

      {/* 3. Slot Summary Badges & Interactive Slot Grid */}
      <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 sm:p-5 shadow-soft space-y-4">
        
        {/* Metric summary banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E7E3DC] dark:border-[#2E2A27]">
          <div>
            <h3 className="font-serif text-base font-bold text-[#1C1917] dark:text-[#EDEBE6]">
              Consultation Slots ({totalSlots})
            </h3>
            <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
              Click a slot to cycle Available → Unavailable → Break. Booked slots are protected and cannot be changed here.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              {availableSlotsCount} Available
            </span>
            <span className="px-2.5 py-1 rounded-md bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-300 font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-500"></span>
              {bookedSlotsCount} Booked
            </span>
            <span className="px-2.5 py-1 rounded-md bg-stone-100 dark:bg-[#24221F] border border-stone-200 dark:border-[#2E2A27] text-stone-600 dark:text-stone-400 font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-stone-400"></span>
              {unavailableSlotsCount} Unavailable
            </span>
            <span className="px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              {breakSlotsCount} Break
            </span>
          </div>
        </div>

        {/* Slot Grid */}
        {slots.length === 0 ? (
          <div className="p-8 text-center bg-[#FAF7F2] dark:bg-[#24221F] rounded-xl border border-dashed border-[#E7E3DC] dark:border-[#2E2A27] space-y-2">
            <Clock className="w-8 h-8 text-[#6B6A72] mx-auto" />
            <p className="font-serif text-sm font-bold text-[#1C1917] dark:text-[#EDEBE6]">
              No Slots Configured For This Date
            </p>
            <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] max-w-sm mx-auto">
              Click &quot;Regenerate Slots&quot; above to initialize the standard morning and evening OPD consultation slots.
            </p>
            <button
              type="button"
              disabled={isPastDate}
              onClick={handleGenerateSlots}
              className="btn-premium-accent px-4 py-2 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 mt-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate Slots Now</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {slots.map((slot) => {
              const isBooked = slot.status === 'booked';
              const isAvailable = slot.status === 'available';
              const isUnavailable = slot.status === 'unavailable';
              const isBreak = slot.status === 'break';

              return (
                <button
                  type="button"
                  key={slot.id || slot.time}
                  onClick={() => handleToggleSlotStatus(slot)}
                  className={`p-2.5 rounded-xl border transition-all text-xs text-left flex flex-col justify-between min-h-[72px] cursor-pointer select-none ${
                    isBooked
                      ? 'bg-sky-50 dark:bg-sky-950/20 border-sky-300 dark:border-sky-800 text-sky-900 dark:text-sky-200 hover:ring-2 hover:ring-sky-400'
                      : isAvailable
                      ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100 hover:border-emerald-400'
                      : isBreak
                      ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 hover:bg-amber-100'
                      : 'bg-stone-100 dark:bg-[#24221F] border-stone-200 dark:border-[#2E2A27] text-stone-500 dark:text-stone-400 hover:bg-stone-200'
                  }`}
                  title={
                    isBooked
                      ? `Booked for ${slot.patientName} (${slot.appointmentStatus}). Click for details.`
                      : isAvailable
                      ? `Available slot. Click to mark Unavailable.`
                      : isBreak
                      ? `Break. Click to make Available.`
                      : `Unavailable slot. Click to mark as Break.`
                  }
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-bold ${isUnavailable ? 'line-through text-stone-400' : ''}`}>
                      {slot.time}
                    </span>
                    {slot.isCustom && (
                      <span className="text-[8px] uppercase font-bold bg-[#B8643C] text-white px-1 py-0.5 rounded">
                        Extra
                      </span>
                    )}
                  </div>

                  <div className="mt-1">
                    {isBooked ? (
                      <div className="space-y-0.5">
                        <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-sky-200 text-sky-900 dark:bg-sky-900/60 dark:text-sky-200 uppercase truncate max-w-full">
                          {slot.tokenNumber ? `Token #${slot.tokenNumber}` : 'Booked'}
                        </span>
                        <p className="text-[10px] font-semibold text-sky-950 dark:text-sky-100 truncate">
                          {slot.patientName}
                        </p>
                      </div>
                    ) : isAvailable ? (
                      <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-200 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-200 uppercase">
                        Available
                      </span>
                    ) : isBreak ? (
                      <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-200 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200 uppercase">
                        Break
                      </span>
                    ) : (
                      <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300 uppercase">
                        Off / Blocked
                      </span>
                    )}
                  </div>
                  {slot.outsideSchedule && (
                    <span className="mt-1 text-[9px] font-bold uppercase text-amber-700 dark:text-amber-300">Outside schedule</span>
                  )}
                </button>
              );
            })}
          </div>
        )}

      </div>

      {/* 4. Safety Warning Modal (portal, stays inside the viewport) */}
      <Modal
        open={safetyModal.isOpen}
        onClose={closeSafetyModal}
        title={safetyModal.title}
        footer={(
          <>
            {safetyModal.appointmentId && onSelectAppointment && (
              <Button variant="outline" onClick={() => { const id = safetyModal.appointmentId; closeSafetyModal(); onSelectAppointment(id); }}>
                View appointment
              </Button>
            )}
            <Button variant={safetyModal.onConfirm ? 'outline' : 'dark'} onClick={closeSafetyModal}>
              {safetyModal.onConfirm ? 'Go back' : 'Understood'}
            </Button>
            {safetyModal.onConfirm && (
              <Button loading={isSaving} onClick={safetyModal.onConfirm}>Keep these patients & save</Button>
            )}
          </>
        )}
      >
        <div className="space-y-3">
          <p className="text-sm text-[#2A2A2E] leading-relaxed">{safetyModal.message}</p>
          {safetyModal.appointments.length > 0 && (
            <ul className="space-y-2">
              {safetyModal.appointments.map((apt, idx) => (
                <li key={apt.id || idx} className="p-2.5 surface-muted text-xs flex items-center justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block font-bold text-[#1C1917] truncate">{apt.patientName}</span>
                    <span className="block text-[11px] text-[#6B6A72]">Ref {apt.ref} • {apt.slot}</span>
                  </span>
                  <span className="chip bg-[#B8643C]/10 text-[#B8643C] shrink-0">{apt.tokenNumber ? `Token #${apt.tokenNumber}` : apt.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Modal>

    </div>
  );
};

export default DoctorAvailabilityManager;
