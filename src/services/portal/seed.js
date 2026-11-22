// src/services/portal/seed.js
// Seeds fictional demo data once per browser so dashboards are not empty on first visit.
// Demo patient mobile: 9876543210. Dates are relative to the day the seed runs.

import { read, write, list } from './storage';
import { newUhid, newAppointmentId, newTransactionId, newLocalId } from './ids';
import { todayKey, addDays, parseDateKey, toMinutes, fromMinutes } from './dates';
import { getDoctor } from '../../data/portal/doctors';
import { OPD_REGISTRATION_FEE } from '../../data/portal/billing';
import { putSeedDocument } from './documents';
import { getItem, setItem, STORAGE_KEYS } from '../mock/localStorageAdapter';
import { makeTextPdf } from './pdf';

const SEED_FLAG = 'seeded';
export const DEMO_PATIENT_MOBILE = '9876543210';

const worksOn = (doctor, dateKey) => doctor.schedule.days.includes(parseDateKey(dateKey).getDay());

const nearestWorkingDay = (doctor, fromKey, step) => {
  let key = fromKey;
  for (let i = 0; i < 14 && !worksOn(doctor, key); i += 1) key = addDays(key, step);
  return key;
};

const slotAt = (doctor, index) => {
  const session = doctor.schedule.sessions[doctor.schedule.sessions.length - 1];
  return fromMinutes(toMinutes(session.start) + index * doctor.slotMinutes);
};

const makePatient = (data) => {
  const uhid = newUhid();
  return { id: uhid, uhid, createdAt: new Date().toISOString(), ...data };
};

const isoOn = (dateKey, time) => {
  const d = parseDateKey(dateKey);
  const [h, m] = time.split(':').map(Number);
  d.setHours(h, m);
  return d.toISOString();
};

const RECEPTION_FOR = { completed: 'Visited', checked_in: 'Visited', scheduled: 'New' };

const buildBooking = ({ patient, doctorId, date, time, status, coupon, consultation, failedFirst, token = null, source = 'online' }) => {
  const doctor = getDoctor(doctorId);
  const id = newAppointmentId();
  const subtotal = doctor.fee + OPD_REGISTRATION_FEE;
  const discount = coupon ? coupon.discount : 0;
  const bill = {
    consultation: doctor.fee, opd: OPD_REGISTRATION_FEE, subtotal,
    couponCode: coupon ? coupon.code : '', discount, total: subtotal - discount,
  };
  const bookedAt = isoOn(addDays(date, -2), '10:15');
  const paidAt = isoOn(addDays(date, -2), '10:21');
  const base = {
    appointmentId: id, uhid: patient.uhid, mobile: patient.mobile,
    patientName: `${patient.title} ${patient.fullName}`, doctorId, doctorName: doctor.name, amount: bill.total, bill,
  };
  const transactions = [];
  if (failedFirst) {
    transactions.push({
      ...base, id: newTransactionId(), method: 'credit', methodLabel: 'Credit Card', instrument: 'Visa •••• 0002',
      status: 'failed', failureReason: 'Card declined by issuing bank (demo failure card).', createdAt: isoOn(addDays(date, -2), '10:18'),
    });
  }
  const success = {
    ...base, id: newTransactionId(), method: 'upi', methodLabel: 'UPI', instrument: 'success@demo',
    status: 'success', failureReason: '', createdAt: paidAt,
  };
  transactions.push(success);

  const flowUntil = ['scheduled', 'checked_in', 'waiting', 'in_consultation', 'completed'];
  const history = [{ status: 'pending_payment', at: bookedAt, by: 'Patient' }];
  flowUntil.slice(0, flowUntil.indexOf(status) + 1).forEach((s, i) => {
    history.push({ status: s, at: i === 0 ? paidAt : isoOn(date, time), by: i === 0 ? 'Payment gateway' : doctor.name });
  });

  const receptionStatus = RECEPTION_FOR[status] || 'New';
  const appointment = {
    id, ref: id, source, receptionStatus, tokenNumber: token, reason: '', receptionNotes: [], contactLog: [],
    receptionHistory: [
      { status: 'New', at: bookedAt, by: source === 'online' ? 'Online booking' : 'receptionist' },
      ...(receptionStatus === 'Visited' ? [
        { status: 'Confirmed', at: isoOn(date, '09:00'), by: 'receptionist' },
        { status: 'Visited', at: isoOn(date, time), by: 'receptionist' },
      ] : []),
    ],
    uhid: patient.uhid, mobile: patient.mobile, patientName: base.patientName,
    doctorId, doctorName: doctor.name, specialityId: doctor.specialityId, date, time, room: doctor.room,
    fees: { consultation: doctor.fee, opd: OPD_REGISTRATION_FEE },
    status, paymentStatus: source === 'online' ? 'paid' : 'pay_at_desk', holdStartedAt: bookedAt, createdAt: bookedAt, statusHistory: history,
    payment: source === 'online' ? { transactionId: success.id, amount: bill.total, method: 'UPI', instrument: 'success@demo', bill, paidAt } : null,
    consultation: consultation
      ? { ...consultation, doctorName: doctor.name, updatedAt: isoOn(date, time),
        prescription: consultation.prescription.map((rx) => ({ id: newLocalId('rx'), ...rx })) }
      : null,
  };
  return { appointment, transactions: source === 'online' ? transactions : [] };
};

const seedDocument = (appointment, { name, category, uploadedBy, uploaderName, lines }) => {
  const blob = makeTextPdf(lines);
  return putSeedDocument({
    id: newLocalId('doc'), appointmentId: appointment.id, uhid: appointment.uhid, name, category,
    mimeType: 'application/pdf', uploadedBy, uploaderName, uploadedAt: appointment.consultation?.updatedAt || appointment.createdAt,
    blob, size: blob.size,
  });
};

export const seedDemoData = async () => {
  if (read(SEED_FLAG, false)) return;
  write(SEED_FLAG, true);
  if (list('patients').length) return;

  const common = { mobile: DEMO_PATIENT_MOBILE, pincode: '533432', address: 'D.No 4-12, Main Road, Prathipadu, Kakinada District, Andhra Pradesh' };
  const ravi = makePatient({ ...common, title: 'Mr.', fullName: 'Ravi Teja Kondapalli', dateOfBirth: '1986-04-12', gender: 'Male', maritalStatus: 'Married' });
  const sunitha = makePatient({ ...common, title: 'Mrs.', fullName: 'Sunitha Kondapalli', dateOfBirth: '1990-09-03', gender: 'Female', maritalStatus: 'Married' });
  const prakash = makePatient({
    title: 'Mr.', fullName: 'Prakash Rao Vemula', dateOfBirth: '1972-01-20', gender: 'Male', maritalStatus: 'Married',
    mobile: '9123456780', pincode: '533433', address: '2-45, Temple Street, Yeleswaram, Kakinada District',
  });

  const gm = getDoctor('doctor-8');
  const gmAlt = getDoctor('doc-gm-03');
  const today = todayKey();
  const todayDoctor = worksOn(gm, today) ? gm : gmAlt;

  const bookings = [
    buildBooking({
      patient: ravi, doctorId: 'doctor-8', date: nearestWorkingDay(gm, addDays(today, -12), -1), time: '10:00',
      status: 'completed', failedFirst: true, coupon: { code: 'FIRST100', discount: 100 }, token: 1,
      consultation: {
        notes: 'Fever for 3 days with body ache. No breathlessness. Mild dehydration on examination.',
        diagnosis: 'Acute viral fever with mild dehydration',
        advice: 'Oral fluids 3 litres/day, rest for 3 days, light diet. Return if fever persists beyond 3 days.',
        followUpDate: '',
        prescription: [
          { medicine: 'Paracetamol 650 mg', dosage: '1 tablet', frequency: 'Three times a day', duration: '3 days', instructions: 'After food, only if fever' },
          { medicine: 'ORS sachet', dosage: '1 sachet in 1 L water', frequency: 'Twice a day', duration: '3 days', instructions: 'Sip through the day' },
          { medicine: 'Vitamin C 500 mg', dosage: '1 tablet', frequency: 'Once a day', duration: '7 days', instructions: 'After breakfast' },
        ],
      },
    }),
    buildBooking({
      patient: sunitha, doctorId: 'doc-derm-01', date: nearestWorkingDay(getDoctor('doc-derm-01'), addDays(today, -25), -1), time: '10:30',
      status: 'completed', token: 2,
      consultation: {
        notes: 'Itchy dry patches on both forearms for 6 weeks. Worse in cold weather.',
        diagnosis: 'Atopic dermatitis (mild)',
        advice: 'Use fragrance-free moisturiser twice daily. Avoid hot water baths and harsh soaps.',
        followUpDate: nearestWorkingDay(getDoctor('doc-derm-01'), addDays(today, 6), 1),
        prescription: [
          { medicine: 'Mometasone 0.1% cream', dosage: 'Thin layer', frequency: 'Once at night', duration: '10 days', instructions: 'Affected areas only' },
          { medicine: 'Cetirizine 10 mg', dosage: '1 tablet', frequency: 'Once at night', duration: '7 days', instructions: 'May cause drowsiness' },
        ],
      },
    }),
    buildBooking({ patient: ravi, doctorId: todayDoctor.id, date: today, time: slotAt(todayDoctor, 2), status: 'checked_in', token: 1 }),
    buildBooking({ patient: prakash, doctorId: todayDoctor.id, date: today, time: slotAt(todayDoctor, 4), status: 'scheduled' }),
    buildBooking({
      patient: sunitha, doctorId: 'doc-card-02', date: nearestWorkingDay(getDoctor('doc-card-02'), addDays(today, 2), 1),
      time: '10:10', status: 'scheduled', coupon: { code: 'HEALTH10', discount: 75 },
    }),
  ];

  // Walk-in at the reception desk today with Dr. B. Sarada Devi (or tomorrow on her day off).
  const sarada = getDoctor('doctor-1');
  const lakshmi = makePatient({
    title: '', fullName: 'Lakshmi Durga Pilla', dateOfBirth: '', ageYears: 27, gender: 'Female', maritalStatus: '',
    mobile: '9988776655', pincode: '', address: '', registrationType: 'walkin', profileIncomplete: true,
  });
  bookings.push(buildBooking({
    patient: lakshmi, doctorId: 'doctor-1', date: nearestWorkingDay(sarada, today, 1), time: slotAt(sarada, 3), status: 'scheduled', source: 'walkin',
  }));

  write('patients', [...list('patients'), ravi, sunitha, prakash, lakshmi]);
  write('appointments', [...list('appointments'), ...bookings.map((b) => b.appointment)]);
  write('transactions', [...list('transactions'), ...bookings.flatMap((b) => b.transactions)]);

  const [feverVisit, skinVisit] = bookings.map((b) => b.appointment);

  // Doctor-recommended follow-up recorded at reception (existing follow-up store).
  try {
    const followUps = getItem(STORAGE_KEYS.FOLLOW_UPS, []);
    const due = skinVisit.consultation.followUpDate;
    setItem(STORAGE_KEYS.FOLLOW_UPS, [{
      id: `fu-${Date.now()}`, ref: `FU-${skinVisit.date.replace(/-/g, '')}-1001`,
      originalAppointmentId: skinVisit.id, originalAppointmentRef: skinVisit.ref, patientId: skinVisit.uhid,
      patientName: skinVisit.patientName, phone: skinVisit.mobile, doctorId: skinVisit.doctorId, doctorName: skinVisit.doctorName,
      department: 'Dermatology', consultationDate: skinVisit.date, interval: 'Custom date', intervalDays: null,
      followUpDate: due, doctorAdvice: 'Review in about 4 weeks to assess response to topical treatment.',
      receptionistNotes: 'Patient prefers evening calls.', status: due === todayKey() ? 'Due Today' : due < todayKey() ? 'Overdue' : 'Upcoming',
      cancellationReason: null, linkedAppointmentId: null, linkedAppointmentRef: null,
      createdBy: 'receptionist', createdAt: skinVisit.consultation.updatedAt, updatedBy: 'receptionist', updatedAt: skinVisit.consultation.updatedAt,
      reminderHistory: [],
    }, ...followUps]);
  } catch (err) {
    console.error('Could not seed demo follow-up', err);
  }
  try {
    await seedDocument(feverVisit, {
      name: 'CBC-Report.pdf', category: 'Lab Report', uploadedBy: 'doctor', uploaderName: feverVisit.doctorName,
      lines: [
        { text: 'Sri Raghurama Multi Speciality Hospital - Laboratory', size: 15, bold: true },
        { text: 'SAMPLE REPORT - FICTIONAL DEMO DATA', size: 9 },
        { text: `Patient: ${feverVisit.patientName}    UHID: ${feverVisit.uhid}`, gap: 10 },
        { text: `Appointment ID: ${feverVisit.id}    Date: ${feverVisit.date}` },
        { text: 'Complete Blood Count', bold: true, gap: 10 },
        { text: 'Haemoglobin ........ 13.8 g/dL   (13.0 - 17.0)' },
        { text: 'WBC count .......... 4,200 /uL   (4,000 - 11,000)' },
        { text: 'Platelets .......... 1.9 lakh/uL (1.5 - 4.0)' },
        { text: 'Dengue NS1 ......... Negative' },
        { text: 'Impression: Findings consistent with viral fever.', gap: 10 },
      ],
    });
    await seedDocument(skinVisit, {
      name: 'Old-Prescription.pdf', category: 'Previous Prescription', uploadedBy: 'patient', uploaderName: skinVisit.patientName,
      lines: [
        { text: 'Previous prescription (scanned copy)', size: 15, bold: true },
        { text: 'SAMPLE DOCUMENT - FICTIONAL DEMO DATA', size: 9 },
        { text: 'Calamine lotion - apply twice daily', gap: 10 },
        { text: 'Advised: moisturiser after bath' },
      ],
    });
  } catch (err) {
    console.error('Could not seed demo documents', err);
  }
};

export const resetDemoData = async () => {
  Object.keys(window.localStorage)
    .filter((k) => k.startsWith('srh_portal_v1_'))
    .forEach((k) => window.localStorage.removeItem(k));
  await new Promise((resolve) => {
    const req = window.indexedDB.deleteDatabase('srh_portal_documents');
    req.onsuccess = req.onerror = req.onblocked = () => resolve();
  });
  window.location.reload();
};
