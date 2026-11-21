// src/data/portal/billing.js
// Charges, coupons and demo payment test data. Future Admin app will manage these values.

export const OPD_REGISTRATION_FEE = 150;

// type: 'percent' | 'flat'; appliesTo: 'total' | 'opd'
export const COUPONS = [
  {
    code: 'FIRST100',
    type: 'flat',
    value: 100,
    appliesTo: 'total',
    minAmount: 300,
    firstVisitOnly: true,
    description: '₹100 off on the first appointment of a UHID (min. bill ₹300).',
    active: true,
  },
  {
    code: 'HEALTH10',
    type: 'percent',
    value: 10,
    appliesTo: 'total',
    maxDiscount: 150,
    description: '10% off the total bill, up to ₹150.',
    active: true,
  },
  {
    code: 'OPD50',
    type: 'percent',
    value: 50,
    appliesTo: 'opd',
    description: '50% off the OPD registration charge.',
    active: true,
  },
  {
    code: 'WELCOME15',
    type: 'percent',
    value: 15,
    appliesTo: 'total',
    minAmount: 500,
    maxDiscount: 200,
    description: '15% off bills of ₹500 or more, up to ₹200.',
    active: true,
  },
];

// Demo payment gateway test data. Only these values are accepted, so real credentials are never needed.
export const TEST_CARDS = [
  { number: '4111111111111111', kind: 'credit', network: 'Visa', outcome: 'success' },
  { number: '4000000000000002', kind: 'credit', network: 'Visa', outcome: 'failure' },
  { number: '5555555555554444', kind: 'debit', network: 'Mastercard', outcome: 'success' },
  { number: '5105105105105100', kind: 'debit', network: 'Mastercard', outcome: 'failure' },
];

export const TEST_CARD_OTP = '123456';

export const TEST_UPI_IDS = [
  { vpa: 'success@demo', outcome: 'success' },
  { vpa: 'failure@demo', outcome: 'failure' },
];

export const NET_BANKS = [
  'State Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Andhra Bank (Union Bank)',
  'Kotak Mahindra Bank',
];
