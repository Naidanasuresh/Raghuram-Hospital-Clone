// src/services/portal/payments.js
// DEMO payment gateway. Only predefined test instruments are accepted, nothing is charged,
// and only masked instrument details are stored.

import { list, insert, write } from './storage';
import { newTransactionId } from './ids';
import { getAppointment, refreshHold, markPaid, STATUS } from './appointments';
import { COUPONS as DEFAULT_COUPONS, TEST_CARDS, TEST_CARD_OTP, TEST_UPI_IDS, NET_BANKS } from '../../data/portal/billing';

const KEY = 'transactions';
const COUPON_KEY = 'coupons';

export const METHOD_LABELS = {
  credit: 'Credit Card',
  debit: 'Debit Card',
  upi: 'UPI',
  netbanking: 'Net Banking',
};

export const getCoupons = () => {
  const stored = list(COUPON_KEY);
  if (stored && stored.length > 0) return stored;
  write(COUPON_KEY, DEFAULT_COUPONS);
  return DEFAULT_COUPONS;
};

export const saveCoupon = (couponData) => {
  const coupons = [...getCoupons()];
  const code = (couponData.code || '').trim().toUpperCase();
  if (!code || !/^[A-Z0-9_-]{2,20}$/.test(code)) {
    throw new Error('Coupon code must be 2-20 uppercase letters, numbers, or dashes.');
  }
  if (!['percent', 'flat'].includes(couponData.type)) {
    throw new Error('Coupon type must be "flat" or "percent".');
  }
  const value = Number(couponData.value);
  if (isNaN(value) || value <= 0) {
    throw new Error('Discount value must be greater than 0.');
  }
  if (couponData.type === 'percent' && value > 100) {
    throw new Error('Percentage discount cannot exceed 100%.');
  }

  const existingIdx = coupons.findIndex((c) => c.code === code);
  const now = new Date().toISOString();
  const couponRecord = {
    code,
    type: couponData.type,
    value,
    appliesTo: couponData.appliesTo || 'total',
    minAmount: couponData.minAmount ? Number(couponData.minAmount) : 0,
    maxDiscount: couponData.maxDiscount ? Number(couponData.maxDiscount) : null,
    firstVisitOnly: Boolean(couponData.firstVisitOnly),
    description: couponData.description?.trim() || `${couponData.type === 'percent' ? `${value}%` : `₹${value}`} discount coupon`,
    active: couponData.active !== undefined ? Boolean(couponData.active) : true,
    updatedAt: now,
  };

  if (existingIdx >= 0) {
    coupons[existingIdx] = { ...coupons[existingIdx], ...couponRecord };
  } else {
    couponRecord.createdAt = now;
    coupons.push(couponRecord);
  }

  write(COUPON_KEY, coupons);
  return couponRecord;
};

export const deleteCoupon = (code) => {
  const normCode = (code || '').trim().toUpperCase();
  const coupons = getCoupons();
  const filtered = coupons.filter((c) => c.code !== normCode);
  if (filtered.length === coupons.length) {
    throw new Error(`Coupon with code "${code}" was not found.`);
  }
  write(COUPON_KEY, filtered);
  return true;
};

export const toggleCouponActive = (code) => {
  const normCode = (code || '').trim().toUpperCase();
  const coupons = [...getCoupons()];
  const found = coupons.find((c) => c.code === normCode);
  if (!found) throw new Error(`Coupon with code "${code}" was not found.`);
  found.active = !found.active;
  found.updatedAt = new Date().toISOString();
  write(COUPON_KEY, coupons);
  return found;
};

const hasPriorPaidVisit = (appt) =>
  list('appointments').some((a) => a.uhid === appt.uhid && a.id !== appt.id && a.paymentStatus === 'paid');

export const validateCoupon = (rawCode, appt) => {
  const code = (rawCode || '').trim().toUpperCase();
  if (!code) return { ok: false, error: 'Enter a coupon code.' };
  const coupons = getCoupons();
  const coupon = coupons.find((c) => c.code === code && c.active);
  if (!coupon) return { ok: false, error: 'This coupon code is invalid or has expired.' };
  const subtotal = appt.fees.consultation + appt.fees.opd;
  if (coupon.minAmount && subtotal < coupon.minAmount) {
    return { ok: false, error: `${code} needs a minimum bill of ₹${coupon.minAmount}.` };
  }
  if (coupon.firstVisitOnly && hasPriorPaidVisit(appt)) {
    return { ok: false, error: `${code} is valid only on the first appointment for UHID ${appt.uhid}.` };
  }
  const base = coupon.appliesTo === 'opd' ? appt.fees.opd : subtotal;
  let discount = coupon.type === 'percent' ? Math.round((base * coupon.value) / 100) : coupon.value;
  if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.min(discount, base, subtotal - 1);
  return { ok: true, coupon, discount };
};

export const computeBill = (appt, couponCode) => {
  const subtotal = appt.fees.consultation + appt.fees.opd;
  const result = couponCode ? validateCoupon(couponCode, appt) : null;
  const discount = result?.ok ? result.discount : 0;
  return {
    consultation: appt.fees.consultation,
    opd: appt.fees.opd,
    subtotal,
    couponCode: result?.ok ? result.coupon.code : '',
    discount,
    total: subtotal - discount,
  };
};

const luhnValid = (digits) => {
  let sum = 0;
  digits.split('').reverse().forEach((ch, i) => {
    let n = Number(ch);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  });
  return sum % 10 === 0;
};

// Returns field errors for the selected method. Empty object = valid.
export const validatePaymentDetails = (method, details) => {
  const errors = {};
  if (method === 'credit' || method === 'debit') {
    const number = (details.cardNumber || '').replace(/\s/g, '');
    if (!/^\d{16}$/.test(number) || !luhnValid(number)) errors.cardNumber = 'Enter a valid 16-digit card number.';
    else {
      const testCard = TEST_CARDS.find((c) => c.number === number);
      if (!testCard) errors.cardNumber = 'Demo gateway: use one of the listed test cards.';
      else if (testCard.kind !== method) {
        errors.cardNumber = `This is a test ${testCard.kind} card. Use the ${METHOD_LABELS[testCard.kind]} tab.`;
      }
    }
    if (!/^[A-Za-z][A-Za-z .]{1,40}$/.test((details.cardName || '').trim())) errors.cardName = 'Enter the name on the card.';
    const match = /^(\d{2})\/(\d{2})$/.exec(details.expiry || '');
    if (!match || Number(match[1]) < 1 || Number(match[1]) > 12) errors.expiry = 'Use MM/YY format.';
    else {
      const expiryEnd = new Date(2000 + Number(match[2]), Number(match[1]), 1);
      if (expiryEnd <= new Date()) errors.expiry = 'This card has expired.';
    }
    if (!/^\d{3}$/.test(details.cvv || '')) errors.cvv = 'Enter the 3-digit CVV.';
  } else if (method === 'upi') {
    const vpa = (details.vpa || '').trim().toLowerCase();
    if (!/^[a-z0-9.\-_]{2,}@[a-z]{2,}$/.test(vpa)) errors.vpa = 'Enter a valid UPI ID, e.g. name@bank.';
    else if (!TEST_UPI_IDS.some((u) => u.vpa === vpa)) errors.vpa = 'Demo gateway: use success@demo or failure@demo.';
  } else if (method === 'netbanking') {
    if (!NET_BANKS.includes(details.bank)) errors.bank = 'Select your bank.';
  } else {
    errors.method = 'Select a payment method.';
  }
  return errors;
};

const resolveOutcome = (method, details) => {
  if (method === 'credit' || method === 'debit') {
    const number = details.cardNumber.replace(/\s/g, '');
    const card = TEST_CARDS.find((c) => c.number === number);
    if (details.otp !== TEST_CARD_OTP) return { ok: false, reason: '3-D Secure authentication failed (incorrect OTP).' };
    if (card.outcome === 'failure') return { ok: false, reason: 'Card declined by issuing bank (demo failure card).' };
    return { ok: true, instrument: `${card.network} •••• ${number.slice(-4)}` };
  }
  if (method === 'upi') {
    const vpa = details.vpa.trim().toLowerCase();
    const upi = TEST_UPI_IDS.find((u) => u.vpa === vpa);
    if (upi.outcome === 'failure') return { ok: false, reason: 'UPI request declined by payer (demo failure ID).', instrument: vpa };
    return { ok: true, instrument: vpa };
  }
  if (details.bankAction !== 'approve') {
    return { ok: false, reason: 'Transaction cancelled at bank login page.', instrument: details.bank };
  }
  return { ok: true, instrument: details.bank };
};

export const processPayment = ({ appointmentId, method, details, couponCode }) => {
  const appt = getAppointment(appointmentId);
  if (!appt) throw new Error('Appointment not found.');
  if (appt.paymentStatus === 'paid') throw new Error('This appointment is already paid.');
  if (appt.status !== STATUS.PENDING_PAYMENT) throw new Error('This appointment can no longer be paid.');
  const errors = validatePaymentDetails(method, details);
  if (Object.keys(errors).length) {
    throw Object.assign(new Error('Please correct the payment details.'), { fields: errors });
  }
  refreshHold(appointmentId);

  const bill = computeBill(appt, couponCode);
  const outcome = resolveOutcome(method, details);
  const now = new Date().toISOString();
  const txn = insert(KEY, {
    id: newTransactionId(),
    appointmentId,
    uhid: appt.uhid,
    mobile: appt.mobile,
    patientName: appt.patientName,
    doctorId: appt.doctorId,
    doctorName: appt.doctorName,
    amount: bill.total,
    bill,
    method,
    methodLabel: METHOD_LABELS[method],
    instrument: outcome.instrument || '',
    status: outcome.ok ? 'success' : 'failed',
    failureReason: outcome.ok ? '' : outcome.reason,
    createdAt: now,
  });
  if (outcome.ok) {
    markPaid(appointmentId, {
      transactionId: txn.id,
      amount: bill.total,
      method: txn.methodLabel,
      instrument: txn.instrument,
      bill,
      paidAt: now,
    });
  }
  return txn;
};

export const getTransaction = (id) => list(KEY).find((t) => t.id === id) || null;

export const listTransactionsForMobile = (mobile) =>
  list(KEY).filter((t) => t.mobile === mobile).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export const listTransactionsForAppointment = (appointmentId) =>
  list(KEY).filter((t) => t.appointmentId === appointmentId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
