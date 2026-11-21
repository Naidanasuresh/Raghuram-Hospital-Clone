import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
  Phone,
  CheckCircle2,
  Send,
  ShieldCheck,
  Stethoscope,
  AlertCircle
} from 'lucide-react';
import { DOCTORS_DATA } from '../../data/doctorsData';
import { HOSPITAL_INFO } from '../../data/hospitalData';
import { createAppointment, getAppointments, getDoctorAvailability } from '../../services';
import { useHospitalData } from '../../context/HospitalDataContext';

export const AppointmentCalendar = ({ initialDoctorId = '', onBookingComplete }) => {
  const hospitalData = useHospitalData();
  const availableDoctors =
    hospitalData?.doctors && hospitalData.doctors.length > 0
      ? hospitalData.doctors.filter((d) => d.isActive !== false)
      : DOCTORS_DATA;

  const [selectedDoctorId, setSelectedDoctorId] = useState(
    initialDoctorId || (availableDoctors[0]?.id || 'doctor-1')
  );
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientConcern, setPatientConcern] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [doctorAvailability, setDoctorAvailability] = useState(null);
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);
  const [formErrors, setFormErrors] = useState({
    name: '',
    phone: '',
    concern: ''
  });
  const [submitError, setSubmitError] = useState('');
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [submittedAppointment, setSubmittedAppointment] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedDoctor =
    availableDoctors.find((d) => d.id === selectedDoctorId) || availableDoctors[0];

  // Calendar calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const isToday = (day) => {
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  const isPast = (day) => {
    const checkDate = new Date(year, month, day);
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return checkDate < startOfToday;
  };

  const isSelected = (day) => {
    return (
      day === selectedDate.getDate() &&
      month === selectedDate.getMonth() &&
      year === selectedDate.getFullYear()
    );
  };

  const morningSlots = ['09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '01:00 PM'];
  const eveningSlots = ['05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM', '07:00 PM', '07:30 PM', '08:00 PM'];

  // Helper to parse 12-hr time string on a given date into a Date object
  const parseSlotTime = (slotStr, baseDate) => {
    const [timePart, meridiem] = slotStr.split(' ');
    let [hours, minutes] = timePart.split(':').map(Number);
    if (meridiem === 'PM' && hours < 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
    const d = new Date(baseDate);
    d.setHours(hours, minutes, 0, 0);
    return d;
  };

  // Check if a time slot has already passed for the selected date
  const isSlotPassed = (slotStr, date) => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const targetDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    if (targetDay < startOfToday) return true;
    if (targetDay > startOfToday) return false;

    // Date is today: check against current time
    const slotDateTime = parseSlotTime(slotStr, date);
    return slotDateTime <= now;
  };

  // Local date formatted as YYYY-MM-DD
  const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;

  // Query doctor availability and booked slots for the selected doctor and date
  useEffect(() => {
    const fetchAvailabilityData = async () => {
      if (!selectedDoctor?.id) return;
      setIsLoadingAvailability(true);
      try {
        const [availRes, aptsRes] = await Promise.all([
          getDoctorAvailability(selectedDoctor.id, dateStr),
          getAppointments({ doctorId: selectedDoctor.id, date: dateStr })
        ]);

        setDoctorAvailability(availRes);

        const takenFromApts = (aptsRes || [])
          .filter((a) => a.status !== 'Cancelled')
          .map((a) => a.slot);

        const takenFromAvail = (availRes?.slots || [])
          .filter((s) => s.status === 'booked')
          .map((s) => s.time);

        const mergedTaken = Array.from(new Set([...takenFromApts, ...takenFromAvail]));
        setBookedSlots(mergedTaken);
      } catch (err) {
        console.error('Failed to load availability:', err);
        setDoctorAvailability(null);
        setBookedSlots([]);
      } finally {
        setIsLoadingAvailability(false);
      }
    };

    fetchAvailabilityData();

    const handleStorageUpdate = () => {
      fetchAvailabilityData();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('srh_storage_update', handleStorageUpdate);
      window.addEventListener('storage', handleStorageUpdate);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('srh_storage_update', handleStorageUpdate);
        window.removeEventListener('storage', handleStorageUpdate);
      }
    };
  }, [selectedDoctor?.id, dateStr]);

  const isDoctorAvailableToday = doctorAvailability ? doctorAvailability.isAvailable !== false : true;

  // Active slots from doctor availability or default
  const activeSlots = (doctorAvailability?.slots && doctorAvailability.slots.length > 0)
    ? doctorAvailability.slots
    : [
        ...morningSlots.map((s) => ({ time: s, status: 'available', isCustom: false })),
        ...eveningSlots.map((s) => ({ time: s, status: 'available', isCustom: false }))
      ];

  const morningSlotsList = activeSlots.filter((s) => {
    const [timePart, meridiem] = s.time.split(' ');
    const [h] = timePart.split(':').map(Number);
    return meridiem === 'AM' || (meridiem === 'PM' && h === 12);
  });

  const eveningSlotsList = activeSlots.filter((s) => {
    const [timePart, meridiem] = s.time.split(' ');
    const [h] = timePart.split(':').map(Number);
    return !(meridiem === 'AM' || (meridiem === 'PM' && h === 12));
  });

  const allMorningPassed = morningSlotsList.every((s) => isSlotPassed(s.time, selectedDate));
  const allEveningPassed = eveningSlotsList.every((s) => isSlotPassed(s.time, selectedDate));
  const allTodaySlotsPassed = allMorningPassed && allEveningPassed;

  // Auto-pick first available upcoming and unreserved slot whenever selectedDate, availability, or bookedSlots change
  useEffect(() => {
    if (!isDoctorAvailableToday) {
      setSelectedSlot('');
      return;
    }

    const firstAvailable = activeSlots.find(
      (s) =>
        s.status === 'available' &&
        !isSlotPassed(s.time, selectedDate) &&
        !bookedSlots.includes(s.time)
    );
    if (firstAvailable) {
      setSelectedSlot(firstAvailable.time);
    } else {
      setSelectedSlot('');
    }
  }, [selectedDate, bookedSlots, doctorAvailability, isDoctorAvailableToday]);

  const handleSelectDay = (day) => {
    if (isPast(day)) return;
    const newSelectedDate = new Date(year, month, day);
    setSelectedDate(newSelectedDate);
    setSubmitError('');
  };

  const formatDateStr = (date) => {
    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Validation functions
  const validateName = (name) => {
    if (!name.trim()) return 'Patient full name is required.';
    if (!/^[a-zA-Z\s.]+$/.test(name)) return 'Name must contain letters only (no numbers or special characters).';
    if (name.trim().length < 2) return 'Name must be at least 2 characters long.';
    return '';
  };

  const validatePhone = (phone) => {
    if (!phone) return 'Phone number is required.';
    if (phone.length !== 10) return 'Phone number must be exactly 10 digits.';
    if (!/^[6-9]\d{9}$/.test(phone)) return 'Must be a valid 10-digit mobile number starting with 6, 7, 8, or 9.';
    return '';
  };

  const validateConcern = (concern) => {
    if (!concern) return '';
    if (!/^[a-zA-Z\s.,'-]+$/.test(concern)) return 'Query must contain characters only (no numbers).';
    return '';
  };

  const handleNameChange = (e) => {
    const val = e.target.value;
    setPatientName(val);
    if (formErrors.name) {
      setFormErrors((prev) => ({ ...prev, name: validateName(val) }));
    }
  };

  const handlePhoneChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPatientPhone(digitsOnly);
    if (formErrors.phone) {
      setFormErrors((prev) => ({ ...prev, phone: validatePhone(digitsOnly) }));
    }
  };

  const handleConcernChange = (e) => {
    const val = e.target.value;
    setPatientConcern(val);
    if (formErrors.concern) {
      setFormErrors((prev) => ({ ...prev, concern: validateConcern(val) }));
    }
  };

  const handleRequestAppointment = async (e) => {
    if (e) e.preventDefault();
    setSubmitError('');

    const nameErr = validateName(patientName);
    const phoneErr = validatePhone(patientPhone);
    const concernErr = validateConcern(patientConcern);

    if (nameErr || phoneErr || concernErr) {
      setFormErrors({
        name: nameErr,
        phone: phoneErr,
        concern: concernErr
      });
      return;
    }

    if (!isDoctorAvailableToday) {
      setSubmitError(`Dr. ${selectedDoctor.name} is not available for consultations on this date. Please choose another date or another specialist.`);
      return;
    }

    if (!selectedSlot) {
      setSubmitError('Please choose an available appointment time slot.');
      return;
    }

    if (isSlotPassed(selectedSlot, selectedDate)) {
      setSubmitError('The selected time slot has already passed for today. Please select an upcoming slot or another date.');
      return;
    }

    if (bookedSlots.includes(selectedSlot)) {
      setSubmitError(`The slot ${selectedSlot} is already booked for this doctor. Please choose another time slot.`);
      return;
    }

    setIsSubmitting(true);

    try {
      const createdApt = await createAppointment({
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        date: dateStr,
        slot: selectedSlot,
        patientName: patientName.trim(),
        phone: patientPhone.trim(),
        reason: patientConcern.trim() || 'General OPD Consultation',
        status: 'New',
        tokenNumber: null,
        source: 'online',
        isDemo: true,
        updatedBy: 'online_patient'
      });

      setSubmittedAppointment(createdApt);
      setIsConfirmed(true);

      if (onBookingComplete) {
        onBookingComplete(createdApt);
      }
    } catch (err) {
      console.error('Error submitting appointment request:', err);
      setSubmitError(err.message || 'Failed to submit appointment request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setIsConfirmed(false);
    setSubmittedAppointment(null);
    setPatientName('');
    setPatientPhone('');
    setPatientConcern('');
    setSubmitError('');
    setFormErrors({ name: '', phone: '', concern: '' });
  };

  // Confirmation view upon successful online appointment submission
  if (isConfirmed && submittedAppointment) {
    return (
      <div className="card-premium p-4 sm:p-8 rounded-xl bg-white dark:bg-[#1E1C1A] text-center space-y-4 sm:space-y-5 animate-in fade-in duration-300 w-full">
        {/* Success Icon */}
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-500 text-emerald-600 flex items-center justify-center mx-auto shadow-soft-sm">
          <CheckCircle2 className="w-7 h-7 sm:w-8 sm:h-8" />
        </div>

        <div>
          <span className="text-xs font-semibold text-[#B8643C] uppercase tracking-wider">
            Online OPD Request Submitted
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-1">
            Appointment Request Submitted
          </h3>
        </div>

        {/* Required Confirmation Message */}
        <div className="max-w-md mx-auto p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200 text-xs sm:text-sm leading-relaxed text-left space-y-1 shadow-soft-sm">
          <p className="font-bold">
            Your appointment request has been submitted successfully. Our reception team will contact you to confirm your appointment. Please wait for confirmation.
          </p>
        </div>

        {/* Prominent Appointment Reference Number */}
        <div className="max-w-md mx-auto p-3.5 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between text-xs">
          <span className="text-[#6B6A72] dark:text-[#9BA3AF] font-medium">Appointment Reference:</span>
          <span className="font-mono text-sm sm:text-base font-bold text-[#B8643C] tracking-wide">
            {submittedAppointment.ref}
          </span>
        </div>

        {/* Clear Notice: Request, not a confirmed appointment */}
        <div className="max-w-md mx-auto p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs text-left flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed">
            <strong>Important Notice:</strong> This is an initial appointment request, not a confirmed appointment. OPD consultation tokens are assigned sequentially by our hospital reception team upon phone confirmation.
          </p>
        </div>

        {/* Appointment Request Details */}
        <div className="max-w-md mx-auto text-left text-xs bg-[#FAF7F2] dark:bg-[#24221F] rounded-lg p-3.5 sm:p-4 border border-[#E7E3DC] dark:border-[#2E2A27] space-y-2.5">
          <div className="flex justify-between py-1 border-b border-[#E7E3DC]/60 dark:border-[#2E2A27]">
            <span className="text-[#6B6A72] dark:text-[#9BA3AF]">Consultant Specialist:</span>
            <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6] text-right ml-2">{selectedDoctor.name}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[#E7E3DC]/60 dark:border-[#2E2A27]">
            <span className="text-[#6B6A72] dark:text-[#9BA3AF]">Department:</span>
            <span className="font-medium text-[#1C1917] dark:text-[#EDEBE6] text-right ml-2">{selectedDoctor.departmentName}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[#E7E3DC]/60 dark:border-[#2E2A27]">
            <span className="text-[#6B6A72] dark:text-[#9BA3AF]">Appointment Date:</span>
            <span className="font-medium text-[#1C1917] dark:text-[#EDEBE6] text-right ml-2">{formatDateStr(selectedDate)}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[#E7E3DC]/60 dark:border-[#2E2A27]">
            <span className="text-[#6B6A72] dark:text-[#9BA3AF]">Requested Time Slot:</span>
            <span className="font-bold text-[#B8643C] text-right ml-2">{selectedSlot}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[#E7E3DC]/60 dark:border-[#2E2A27]">
            <span className="text-[#6B6A72] dark:text-[#9BA3AF]">Patient:</span>
            <span className="font-medium text-[#1C1917] dark:text-[#EDEBE6] text-right ml-2">{patientName} ({patientPhone})</span>
          </div>
          <div className="flex justify-between py-1 border-b border-[#E7E3DC]/60 dark:border-[#2E2A27]">
            <span className="text-[#6B6A72] dark:text-[#9BA3AF]">Status:</span>
            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
              New (Pending Review)
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-[#6B6A72] dark:text-[#9BA3AF]">OPD Consultation Token:</span>
            <span className="text-stone-500 italic">Unassigned (Assigned on confirmation)</span>
          </div>
        </div>

        <div className="pt-2 flex justify-center">
          <button
            type="button"
            onClick={resetForm}
            className="w-full sm:w-auto min-h-[44px] btn-premium-accent px-6 py-2.5 text-xs font-semibold cursor-pointer shadow-soft-sm"
          >
            Book Another Consultation
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-1 sm:p-7 rounded-xl bg-white dark:bg-[#1E1C1A] border-0 sm:border border-[#E7E3DC] dark:border-[#2E2A27] sm:shadow-soft space-y-4 sm:space-y-6 w-full max-w-full overflow-hidden">
      
      {/* 24/7 Emergency Notice Strip */}
      <div className="flex items-center gap-2.5 p-3 sm:px-4 sm:py-3 rounded-lg bg-red-50 border border-red-200 text-red-950 text-xs sm:text-[13px] shadow-soft-sm">
        <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
        <p className="font-semibold leading-relaxed">
          In an emergency, don’t book. Come straight in or call{' '}
          <a
            href="tel:+919440123456"
            className="font-bold underline text-red-700 hover:text-red-900 inline-block"
          >
            +91 94401 23456
          </a>
          , day or night.
        </p>
      </div>

      {/* 1. Doctor Selection Strip: Vertically Stacked on Mobile, 2-col on Tablet/Desktop */}
      <div className="space-y-2.5 sm:space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-md bg-[#B8643C] text-white text-[10px] flex items-center justify-center font-bold">1</span>
            <span>Choose Consultant Doctor</span>
          </span>
          <span className="text-[11px] font-semibold text-[#B8643C]">
            {availableDoctors.length} Specialists Available
          </span>
        </div>

        <div className="flex flex-col sm:grid sm:grid-cols-12 gap-2.5 sm:gap-3 items-stretch sm:items-center">
          <div className="w-full sm:col-span-6">
            <select
              value={selectedDoctorId}
              onChange={(e) => {
                setSelectedDoctorId(e.target.value);
                setSubmitError('');
              }}
              className="w-full text-xs font-medium px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] cursor-pointer"
            >
              {availableDoctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} – {doc.role}
                </option>
              ))}
            </select>
          </div>

          {/* Active Doctor Info Pill */}
          <div className="w-full sm:col-span-6 flex items-center gap-2.5 p-2.5 bg-[#FAF7F2] dark:bg-[#24221F] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] min-w-0">
            <div className="w-12 h-14 rounded-md overflow-hidden shrink-0 border border-[#E7E3DC] dark:border-[#2E2A27] bg-slate-100">
              <img
                src={selectedDoctor.imagePath}
                alt={selectedDoctor.name}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-bold text-[#1C1917] dark:text-[#EDEBE6] leading-tight break-words">
                {selectedDoctor.name}
              </p>
              <p className="text-[11px] text-[#B8643C] font-medium leading-tight mt-0.5 break-words">
                {selectedDoctor.role}
              </p>
              <p className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] mt-1 font-medium break-words">
                {selectedDoctor.opdRoom}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Calendar & Time Slots */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start pt-2 border-t border-[#E7E3DC] dark:border-[#2E2A27]">
        
        {/* Date Picker (Calendar) */}
        <div className="lg:col-span-7 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-md bg-[#B8643C] text-white text-[10px] flex items-center justify-center font-bold">2</span>
              <span>Select Date</span>
            </span>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={prevMonth}
                className="w-8 h-8 rounded-md border border-[#E7E3DC] dark:border-[#2E2A27] hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] flex items-center justify-center cursor-pointer"
                aria-label="Previous Month"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-bold text-[#1C1917] dark:text-[#EDEBE6] px-1 text-center truncate">
                {monthNames[month]} {year}
              </span>
              <button
                type="button"
                onClick={nextMonth}
                className="w-8 h-8 rounded-md border border-[#E7E3DC] dark:border-[#2E2A27] hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] flex items-center justify-center cursor-pointer"
                aria-label="Next Month"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Calendar Grid: 7 equal columns */}
          <div className="bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-lg p-2 sm:p-3 w-full">
            <div
              className="w-full text-center text-[10px] sm:text-xs font-bold text-[#6B6A72] dark:text-[#9BA3AF] mb-1.5"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '3px' }}
            >
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            <div
              className="w-full"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '3px' }}
            >
              {Array.from({ length: firstDayIndex }).map((_, idx) => (
                <div key={`empty-${idx}`} className="h-8 sm:h-9" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const past = isPast(day);
                const selected = isSelected(day);
                const current = isToday(day);

                return (
                  <button
                    key={day}
                    type="button"
                    disabled={past}
                    onClick={() => handleSelectDay(day)}
                    className={`h-8 sm:h-9 w-full rounded-md text-xs font-semibold flex items-center justify-center transition-all cursor-pointer p-0 min-w-0 ${
                      past
                        ? 'text-stone-300 dark:text-stone-600 cursor-not-allowed'
                        : selected
                        ? 'bg-[#B8643C] text-white font-bold shadow-soft-sm'
                        : current
                        ? 'bg-[#FAF7F2] dark:bg-[#2E2A27] text-[#B8643C] font-bold border border-[#B8643C]'
                        : 'text-[#1C1917] dark:text-[#EDEBE6] hover:bg-white dark:hover:bg-[#2E2A27] hover:shadow-soft-sm'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <div className="mt-2 pt-2 border-t border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
              <span>Date: <strong className="text-[#1C1917] dark:text-[#EDEBE6]">{formatDateStr(selectedDate)}</strong></span>
              <span className={allTodaySlotsPassed ? 'text-amber-700 dark:text-amber-400 font-semibold' : 'text-[#B8643C] font-semibold'}>
                {allTodaySlotsPassed ? 'Today Slots Completed' : 'OPD Available'}
              </span>
            </div>
          </div>
        </div>

        {/* Time Slot Picker */}
        <div className="lg:col-span-5 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-md bg-[#B8643C] text-white text-[10px] flex items-center justify-center font-bold">3</span>
            <span>Choose Slot</span>
          </span>

          {/* Doctor Day-Off Alert */}
          {!isDoctorAvailableToday ? (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-red-900 dark:text-red-200 space-y-1.5 animate-in fade-in">
              <div className="flex items-center gap-2 font-bold text-xs sm:text-sm">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>Dr. {selectedDoctor.name} is Not Available</span>
              </div>
              <p className="text-xs text-red-800 dark:text-red-300 leading-relaxed">
                {doctorAvailability?.unavailableReason || 'The doctor has no OPD consultations scheduled on this date (leave or hospital duty).'}
              </p>
              <p className="text-[11px] text-red-700 dark:text-red-400 font-semibold pt-1">
                👉 Please choose another date on the calendar or select another specialist doctor.
              </p>
            </div>
          ) : (
            <>
              {/* Today All Slots Completed Warning */}
              {allTodaySlotsPassed && (
                <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold leading-tight">Today&apos;s OPD Consultation Hours Have Ended</p>
                    <p className="text-[11px] text-amber-800 mt-0.5 leading-snug">
                      All OPD consultation slots for today have completed. Please click tomorrow or a future date on the calendar.
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {/* Morning Slots */}
                {morningSlotsList.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#B8643C]" />
                      Morning Session
                      {allMorningPassed && <span className="text-[9px] text-stone-400 font-medium ml-1">(Completed)</span>}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {morningSlotsList.map((slotObj) => {
                        const slot = slotObj.time;
                        const passed = isSlotPassed(slot, selectedDate);
                        const isBooked = slotObj.status === 'booked' || bookedSlots.includes(slot);
                        const isUnavailable = slotObj.status === 'unavailable';
                        const isBreak = slotObj.status === 'break';
                        const isSelectedSlot = selectedSlot === slot && !passed && !isBooked && !isUnavailable && !isBreak;

                        if (isUnavailable) {
                          return (
                            <div
                              key={slot}
                              title="This slot is marked unavailable by hospital reception"
                              className="py-2 px-2 rounded-md text-xs font-medium border bg-stone-100 dark:bg-[#24221F] border-stone-200 dark:border-[#2E2A27] text-stone-400 cursor-not-allowed opacity-60 flex items-center justify-between select-none min-h-[40px]"
                            >
                              <span className="line-through">{slot}</span>
                              <span className="text-[8px] uppercase font-bold text-stone-400 bg-stone-200 dark:bg-stone-800 px-1 py-0.5 rounded">Off</span>
                            </div>
                          );
                        }

                        if (isBreak) {
                          return (
                            <div
                              key={slot}
                              title="Doctor break hour"
                              className="py-2 px-2 rounded-md text-xs font-medium border bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40 text-amber-700 dark:text-amber-400 cursor-not-allowed opacity-70 flex items-center justify-between select-none min-h-[40px]"
                            >
                              <span>{slot}</span>
                              <span className="text-[8px] uppercase font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded">Break</span>
                            </div>
                          );
                        }

                        if (passed) {
                          return (
                            <div
                              key={slot}
                              title="This slot has already passed for today"
                              className="py-2 px-2 rounded-md text-xs font-medium border bg-stone-100 dark:bg-[#24221F] border-stone-200 dark:border-[#2E2A27] text-stone-400 cursor-not-allowed opacity-60 flex items-center justify-between select-none min-h-[40px]"
                            >
                              <span className="line-through">{slot}</span>
                              <span className="text-[8px] uppercase font-bold text-stone-400 bg-stone-200 dark:bg-stone-800 px-1 py-0.5 rounded">Passed</span>
                            </div>
                          );
                        }

                        if (isBooked) {
                          return (
                            <div
                              key={slot}
                              title="This time slot is already reserved for this doctor"
                              className="py-2 px-2 rounded-md text-xs font-medium border bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40 text-amber-800 dark:text-amber-400 cursor-not-allowed opacity-80 flex items-center justify-between select-none min-h-[40px]"
                            >
                              <span className="line-through">{slot}</span>
                              <span className="text-[8px] uppercase font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded">Booked</span>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => {
                              setSelectedSlot(slot);
                              setSubmitError('');
                            }}
                            className={`py-2 px-2 rounded-md text-xs font-medium border transition-all cursor-pointer min-h-[40px] flex items-center justify-between ${
                              isSelectedSlot
                                ? 'bg-[#1C1917] text-white border-[#1C1917] shadow-soft-sm font-bold ring-1 ring-[#B8643C]'
                                : 'bg-white dark:bg-[#24221F] border-[#E7E3DC] dark:border-[#2E2A27] text-[#2A2A2E] dark:text-[#EDEBE6] hover:bg-[#FAF7F2]'
                            }`}
                          >
                            <span>{slot}</span>
                            {slotObj.isCustom && (
                              <span className="text-[8px] uppercase font-bold bg-[#B8643C] text-white px-1 py-0.5 rounded">Extra</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Evening Slots */}
                {eveningSlotsList.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#B8643C]" />
                      Evening Session
                      {allEveningPassed && <span className="text-[9px] text-stone-400 font-medium ml-1">(Completed)</span>}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {eveningSlotsList.map((slotObj) => {
                        const slot = slotObj.time;
                        const passed = isSlotPassed(slot, selectedDate);
                        const isBooked = slotObj.status === 'booked' || bookedSlots.includes(slot);
                        const isUnavailable = slotObj.status === 'unavailable';
                        const isBreak = slotObj.status === 'break';
                        const isSelectedSlot = selectedSlot === slot && !passed && !isBooked && !isUnavailable && !isBreak;

                        if (isUnavailable) {
                          return (
                            <div
                              key={slot}
                              title="This slot is marked unavailable by hospital reception"
                              className="py-2 px-2 rounded-md text-xs font-medium border bg-stone-100 dark:bg-[#24221F] border-stone-200 dark:border-[#2E2A27] text-stone-400 cursor-not-allowed opacity-60 flex items-center justify-between select-none min-h-[40px]"
                            >
                              <span className="line-through">{slot}</span>
                              <span className="text-[8px] uppercase font-bold text-stone-400 bg-stone-200 dark:bg-stone-800 px-1 py-0.5 rounded">Off</span>
                            </div>
                          );
                        }

                        if (isBreak) {
                          return (
                            <div
                              key={slot}
                              title="Doctor break hour"
                              className="py-2 px-2 rounded-md text-xs font-medium border bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40 text-amber-700 dark:text-amber-400 cursor-not-allowed opacity-70 flex items-center justify-between select-none min-h-[40px]"
                            >
                              <span>{slot}</span>
                              <span className="text-[8px] uppercase font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded">Break</span>
                            </div>
                          );
                        }

                        if (passed) {
                          return (
                            <div
                              key={slot}
                              title="This slot has already passed for today"
                              className="py-2 px-2 rounded-md text-xs font-medium border bg-stone-100 dark:bg-[#24221F] border-stone-200 dark:border-[#2E2A27] text-stone-400 cursor-not-allowed opacity-60 flex items-center justify-between select-none min-h-[40px]"
                            >
                              <span className="line-through">{slot}</span>
                              <span className="text-[8px] uppercase font-bold text-stone-400 bg-stone-200 dark:bg-stone-800 px-1 py-0.5 rounded">Passed</span>
                            </div>
                          );
                        }

                        if (isBooked) {
                          return (
                            <div
                              key={slot}
                              title="This time slot is already reserved for this doctor"
                              className="py-2 px-2 rounded-md text-xs font-medium border bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40 text-amber-800 dark:text-amber-400 cursor-not-allowed opacity-80 flex items-center justify-between select-none min-h-[40px]"
                            >
                              <span className="line-through">{slot}</span>
                              <span className="text-[8px] uppercase font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded">Booked</span>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => {
                              setSelectedSlot(slot);
                              setSubmitError('');
                            }}
                            className={`py-2 px-2 rounded-md text-xs font-medium border transition-all cursor-pointer min-h-[40px] flex items-center justify-between ${
                              isSelectedSlot
                                ? 'bg-[#1C1917] text-white border-[#1C1917] shadow-soft-sm font-bold ring-1 ring-[#B8643C]'
                                : 'bg-white dark:bg-[#24221F] border-[#E7E3DC] dark:border-[#2E2A27] text-[#2A2A2E] dark:text-[#EDEBE6] hover:bg-[#FAF7F2]'
                            }`}
                          >
                            <span>{slot}</span>
                            {slotObj.isCustom && (
                              <span className="text-[8px] uppercase font-bold bg-[#B8643C] text-white px-1 py-0.5 rounded">Extra</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

      </div>

      {/* 3. Patient Info & Direct Submission */}
      <form onSubmit={handleRequestAppointment} className="pt-3 border-t border-[#E7E3DC] dark:border-[#2E2A27] space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-md bg-[#B8643C] text-white text-[10px] flex items-center justify-center font-bold">4</span>
          <span>Patient Contact Details</span>
        </span>

        {/* Submission Error Banner */}
        {submitError && (
          <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{submitError}</p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Patient Full Name */}
          <div>
            <label className="block text-[11px] font-semibold text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
              Patient Full Name *
            </label>
            <div className="relative">
              <User className="w-3.5 h-3.5 text-[#6B6A72] absolute left-3 top-3.5" />
              <input
                type="text"
                required
                value={patientName}
                onChange={handleNameChange}
                onBlur={() => setFormErrors((prev) => ({ ...prev, name: validateName(patientName) }))}
                placeholder="Letters only (e.g. Ramesh Kumar)"
                className={`w-full text-base sm:text-xs pl-8 pr-3 py-2.5 min-h-[44px] rounded-md border bg-white dark:bg-[#24221F] transition-colors focus:outline-none focus:ring-2 ${
                  formErrors.name
                    ? 'border-red-400 focus:ring-red-200 focus:border-red-500'
                    : 'border-[#E7E3DC] dark:border-[#2E2A27] focus:ring-[#B8643C]/20 focus:border-[#B8643C]'
                }`}
              />
            </div>
            {formErrors.name && (
              <p className="text-[10px] text-red-600 font-medium mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-red-500 shrink-0" />
                <span>{formErrors.name}</span>
              </p>
            )}
          </div>

          {/* 10-Digit Mobile Number */}
          <div>
            <label className="block text-[11px] font-semibold text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
              Phone Number * (10 Digits)
            </label>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 text-[#6B6A72] absolute left-3 top-3.5" />
              <input
                type="tel"
                required
                maxLength={10}
                value={patientPhone}
                onChange={handlePhoneChange}
                onBlur={() => setFormErrors((prev) => ({ ...prev, phone: validatePhone(patientPhone) }))}
                placeholder="10-digit mobile number"
                className={`w-full text-base sm:text-xs pl-8 pr-3 py-2.5 min-h-[44px] rounded-md border bg-white dark:bg-[#24221F] transition-colors focus:outline-none focus:ring-2 ${
                  formErrors.phone
                    ? 'border-red-400 focus:ring-red-200 focus:border-red-500'
                    : 'border-[#E7E3DC] dark:border-[#2E2A27] focus:ring-[#B8643C]/20 focus:border-[#B8643C]'
                }`}
              />
            </div>
            {formErrors.phone && (
              <p className="text-[10px] text-red-600 font-medium mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-red-500 shrink-0" />
                <span>{formErrors.phone}</span>
              </p>
            )}
          </div>
        </div>

        {/* Reason for Visit / Medical Query (Characters only) */}
        <div>
          <label className="block text-[11px] font-semibold text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
            Reason for Visit / Query (Optional - Characters Only)
          </label>
          <input
            type="text"
            value={patientConcern}
            onChange={handleConcernChange}
            onBlur={() => setFormErrors((prev) => ({ ...prev, concern: validateConcern(patientConcern) }))}
            placeholder="Characters only (e.g. Normal delivery consultation, Pediatric checkup)"
            className={`w-full text-base sm:text-xs px-3 py-2.5 min-h-[44px] rounded-md border bg-white dark:bg-[#24221F] transition-colors focus:outline-none focus:ring-2 ${
              formErrors.concern
                ? 'border-red-400 focus:ring-red-200 focus:border-red-500'
                : 'border-[#E7E3DC] dark:border-[#2E2A27] focus:ring-[#B8643C]/20 focus:border-[#B8643C]'
            }`}
          />
          {formErrors.concern && (
            <p className="text-[10px] text-red-600 font-medium mt-1 flex items-center gap-1">
              <AlertCircle className="w-3 h-3 text-red-500 shrink-0" />
              <span>{formErrors.concern}</span>
            </p>
          )}
        </div>

        {/* Sticky Action Button on Mobile */}
        <div className="pt-2 sticky bottom-0 bg-white dark:bg-[#1E1C1A] py-3 -mx-3.5 px-3.5 sm:mx-0 sm:px-0 border-t border-[#E7E3DC] dark:border-[#2E2A27] sm:border-t-0 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] sm:shadow-none z-20 space-y-2">
          
          {/* Active Slot Selection Summary Indicator */}
          {selectedSlot ? (
            <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs flex items-center justify-between animate-in fade-in">
              <span className="flex items-center gap-1.5 font-medium truncate">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="truncate">Selected Slot: <strong className="font-bold">{selectedSlot}</strong> on {formatDateStr(selectedDate)}</span>
              </span>
              <span className="text-[10px] font-bold uppercase bg-emerald-200 text-emerald-900 px-1.5 py-0.5 rounded shrink-0">
                Ready
              </span>
            </div>
          ) : (
            <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                {allTodaySlotsPassed
                  ? "Today's hours have completed. Please click tomorrow or a future date on the calendar."
                  : "Please choose an available consultation time slot in Step 3 above."}
              </span>
            </div>
          )}

          {/* Prominently Highlighted Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 py-3.5 px-6 text-sm font-bold rounded-xl shadow-soft-lg transition-all duration-200 cursor-pointer text-white ${
              isSubmitting
                ? 'bg-[#B8643C]/70 cursor-wait'
                : 'bg-[#B8643C] hover:bg-[#9A4F2C] hover:shadow-soft-xl active:scale-[0.99] ring-2 ring-[#B8643C]/30'
            }`}
          >
            {isSubmitting ? (
              <>
                <Clock className="w-4 h-4 animate-spin text-white" />
                <span>Submitting Appointment Request...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 text-white" />
                <span>Submit Appointment Request</span>
              </>
            )}
          </button>

          <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] text-center leading-snug">
            Your appointment request will be sent directly to our OPD reception queue. Our team will contact you to confirm and assign your consultation token.
          </p>
        </div>
      </form>

    </div>
  );
};

export default AppointmentCalendar;
