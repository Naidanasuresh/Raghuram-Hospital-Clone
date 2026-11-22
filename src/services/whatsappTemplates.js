/**
 * @file whatsappTemplates.js
 * Centralized Bilingual WhatsApp Messaging Service (Telugu + English).
 * Supports:
 *  1. Appointment Request Received
 *  2. Appointment Confirmation
 *  3. Follow-up Reminder (Exact official hospital templates)
 *  4. Appointment Cancellation
 *  5. Appointment Rescheduling
 * 
 * Provides dynamic placeholder interpolation, localized date formatting,
 * language preference persistence, and safe Unicode URL encoding.
 */

export const MESSAGE_TYPES = {
  REQUEST_RECEIVED: 'REQUEST_RECEIVED',
  CONFIRMATION: 'CONFIRMATION',
  FOLLOWUP_REMINDER: 'FOLLOWUP_REMINDER',
  CANCELLATION: 'CANCELLATION',
  RESCHEDULED: 'RESCHEDULED'
};

export const MESSAGE_TYPE_LABELS = {
  REQUEST_RECEIVED: {
    te: 'అపాయింట్మెంట్ అభ్యర్థన అందింది',
    en: 'Appointment Request Received'
  },
  CONFIRMATION: {
    te: 'అపాయింట్మెంట్ నిర్ధారణ',
    en: 'Appointment Confirmation'
  },
  FOLLOWUP_REMINDER: {
    te: 'తదుపరి సంప్రదింపు రిమైండర్',
    en: 'Follow-up Reminder'
  },
  CANCELLATION: {
    te: 'అపాయింట్మెంట్ రద్దు',
    en: 'Appointment Cancellation'
  },
  RESCHEDULED: {
    te: 'అపాయింట్మెంట్ రీషెడ్యూల్',
    en: 'Appointment Rescheduled'
  }
};

export const SUPPORTED_LANGUAGES = [
  { code: 'te', label: 'తెలుగు (Telugu)', shortLabel: 'తెలుగు' },
  { code: 'en', label: 'English', shortLabel: 'English' }
];

export const DEFAULT_LANGUAGE = 'te';

/**
 * Format date nicely based on selected language
 * @param {string} dateStr YYYY-MM-DD
 * @param {'te'|'en'} lang
 */
export function formatDateForLanguage(dateStr, lang = 'te') {
  if (!dateStr) return '';
  try {
    const dateObj = new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00'));
    if (isNaN(dateObj.getTime())) return dateStr;
    
    if (lang === 'te') {
      return dateObj.toLocaleDateString('te-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    }
    return dateObj.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

/**
 * Bilingual Templates Map
 */
export const WHATSAPP_TEMPLATES = {
  [MESSAGE_TYPES.REQUEST_RECEIVED]: {
    te: (d) =>
      `నమస్కారం ${d.patientName || 'పేషెంట్'} గారు,\n\n` +
      `శ్రీ రఘురామా హాస్పిటల్స్లో మీ OPD సంప్రదింపు అభ్యర్థన (Ref: ${d.ref || ''}) మాకు అందింది.\n\n` +
      `డాక్టర్: ${d.doctorName || ''}\n` +
      `కోరిన తేదీ: ${d.formattedDate || d.date || ''}\n` +
      `కోరిన సమయం: ${d.slot || ''}\n\n` +
      `మా రిసెప్షన్ బృందం త్వరలో మిమ్మల్ని సంప్రదించి అపాయింట్మెంట్ నిర్ధారిస్తుంది.\n\n` +
      `ధన్యవాదాలు,\n` +
      `శ్రీ రఘురామా హాస్పిటల్స్, ప్రత్తిపాడు\n` +
      `ఫోన్: +91 94401 23456`,

    en: (d) =>
      `Dear ${d.patientName || 'Patient'},\n\n` +
      `Greetings from Sri Raghurama Multi Speciality Hospital, Prathipadu.\n\n` +
      `We have received your OPD consultation request (Ref: ${d.ref || ''}).\n\n` +
      `Doctor: ${d.doctorName || ''}\n` +
      `Requested Date: ${d.formattedDate || d.date || ''}\n` +
      `Preferred Slot: ${d.slot || ''}\n\n` +
      `Our reception team will contact you shortly to confirm your appointment.\n\n` +
      `Thank you,\n` +
      `Sri Raghurama Hospitals\n` +
      `Phone: +91 94401 23456`
  },

  [MESSAGE_TYPES.CONFIRMATION]: {
    te: (d) =>
      `నమస్కారం ${d.patientName || 'పేషెంట్'} గారు,\n\n` +
      `శ్రీ రఘురామా హాస్పిటల్స్లో మీ OPD అపాయింట్మెంట్ నిర్ధారించబడింది.\n\n` +
      `రిఫరెన్స్ నెం: ${d.ref || ''}\n` +
      `డాక్టర్: ${d.doctorName || ''}\n` +
      `తేదీ: ${d.formattedDate || d.date || ''}\n` +
      `సమయం: ${d.slot || ''}\n` +
      (d.tokenNumber ? `OPD టోకెన్: #${d.tokenNumber}\n` : '') +
      `\nదయచేసి నిర్ణీత సమయానికి 15 నిమిషాల ముందుగా రిసెప్షన్ వద్ద సంప్రదించండి.\n\n` +
      `ధన్యవాదాలు,\n` +
      `శ్రీ రఘురామా హాస్పిటల్స్, ప్రత్తిపాడు\n` +
      `ఫోన్: +91 94401 23456`,

    en: (d) =>
      `Dear ${d.patientName || 'Patient'},\n\n` +
      `Your OPD appointment at Sri Raghurama Multi Speciality Hospital is confirmed.\n\n` +
      `Reference ID: ${d.ref || ''}\n` +
      `Doctor: ${d.doctorName || ''}\n` +
      `Date: ${d.formattedDate || d.date || ''}\n` +
      `Time: ${d.slot || ''}\n` +
      (d.tokenNumber ? `OPD Token: #${d.tokenNumber}\n` : '') +
      `\nPlease arrive at the hospital reception 15 minutes before your scheduled slot.\n\n` +
      `Thank you,\n` +
      `Sri Raghurama Hospitals\n` +
      `Phone: +91 94401 23456`
  },

  [MESSAGE_TYPES.FOLLOWUP_REMINDER]: {
    // Official hospital follow-up reminder (Telugu)
    te: (d) =>
      `నమస్కారం ${d.patientName || ''} గారు,
` +
      `శ్రీ రఘురామా హాస్పిటల్స్ లో మీ డాక్టర్ సూచించిన తదుపరి సంప్రదింపు తేదీ ${d.formattedDate || d.followUpDate || ''}.
` +
      `డాక్టర్: ${d.doctorName || ''}
` +
      `దయచేసి మీ అపాయింట్మెంట్‌ను నిర్ధారించుకోవడానికి మా రిసెప్షన్‌ను సంప్రదించండి.
` +
      `ధన్యవాదాలు,
` +
      `శ్రీ రఘురామా హాస్పిటల్స్`,

    // Official hospital follow-up reminder (English)
    en: (d) =>
      `Dear ${d.patientName || ''},
` +
      `As advised by your doctor, this is a reminder for your follow-up consultation at Sri Raghurama Hospitals.
` +
      `Doctor: ${d.doctorName || ''}
` +
      `Suggested Follow-up Date: ${d.formattedDate || d.followUpDate || ''}
` +
      `Please contact our reception to confirm your appointment.
` +
      `Thank you,
` +
      `Sri Raghurama Hospitals`
  },

  [MESSAGE_TYPES.CANCELLATION]: {
    te: (d) =>
      `నమస్కారం ${d.patientName || 'పేషెంట్'} గారు,\n\n` +
      `శ్రీ రఘురామా హాస్పిటల్స్లో మీ అపాయింట్మెంట్ (Ref: ${d.ref || ''}) రద్దు చేయబడింది.\n\n` +
      `డాక్టర్: ${d.doctorName || ''}\n` +
      `తేదీ: ${d.formattedDate || d.date || ''}\n` +
      (d.reason ? `కారణం: ${d.reason}\n` : '') +
      `\nమరలా కొత్త అపాయింట్మెంట్ బుక్ చేసుకోవడానికి దయచేసి మా రిసెప్షన్ను సంప్రదించండి.\n\n` +
      `ధన్యవాదాలు,\n` +
      `శ్రీ రఘురామా హాస్పిటల్స్, ప్రత్తిపాడు\n` +
      `ఫోన్: +91 94401 23456`,

    en: (d) =>
      `Dear ${d.patientName || 'Patient'},\n\n` +
      `Your appointment (Ref: ${d.ref || ''}) at Sri Raghurama Hospitals has been cancelled.\n\n` +
      `Doctor: ${d.doctorName || ''}\n` +
      `Date: ${d.formattedDate || d.date || ''}\n` +
      (d.reason ? `Reason: ${d.reason}\n` : '') +
      `\nTo schedule a new appointment, please contact our reception desk.\n\n` +
      `Thank you,\n` +
      `Sri Raghurama Hospitals\n` +
      `Phone: +91 94401 23456`
  },

  [MESSAGE_TYPES.RESCHEDULED]: {
    te: (d) =>
      `నమస్కారం ${d.patientName || 'పేషెంట్'} గారు,\n\n` +
      `శ్రీ రఘురామా హాస్పిటల్స్లో మీ అపాయింట్మెంట్ (Ref: ${d.ref || ''}) కొత్త సమయానికి రీషెడ్యూల్ చేయబడింది.\n\n` +
      `డాక్టర్: ${d.doctorName || ''}\n` +
      `కొత్త తేదీ: ${d.formattedDate || d.date || ''}\n` +
      `కొత్త సమయం: ${d.slot || ''}\n` +
      (d.tokenNumber ? `OPD టోకెన్: #${d.tokenNumber}\n` : '') +
      `\nదయచేసి నిర్ణీత సమయానికి హాస్పిటల్ రిసెప్షన్ను సంప్రదించండి.\n\n` +
      `ధన్యవాదాలు,\n` +
      `శ్రీ రఘురామా హాస్పిటల్స్, ప్రత్తిపాడు\n` +
      `ఫోన్: +91 94401 23456`,

    en: (d) =>
      `Dear ${d.patientName || 'Patient'},\n\n` +
      `Your appointment (Ref: ${d.ref || ''}) at Sri Raghurama Hospitals has been rescheduled.\n\n` +
      `Doctor: ${d.doctorName || ''}\n` +
      `New Date: ${d.formattedDate || d.date || ''}\n` +
      `New Time: ${d.slot || ''}\n` +
      (d.tokenNumber ? `OPD Token: #${d.tokenNumber}\n` : '') +
      `\nPlease report to the reception desk at your updated time.\n\n` +
      `Thank you,\n` +
      `Sri Raghurama Hospitals\n` +
      `Phone: +91 94401 23456`
  }
};

/**
 * Generate Dynamic WhatsApp Message Text
 * @param {Object} params
 * @param {string} params.type - One of MESSAGE_TYPES
 * @param {'te'|'en'} params.lang - 'te' or 'en'
 * @param {Object} params.data - Patient & appointment details
 * @returns {string} Fully interpolated message text
 */
export function generateWhatsAppMessage({ type, lang = DEFAULT_LANGUAGE, data }) {
  const templateGroup = WHATSAPP_TEMPLATES[type] || WHATSAPP_TEMPLATES[MESSAGE_TYPES.CONFIRMATION];
  const generator = templateGroup[lang] || templateGroup[DEFAULT_LANGUAGE];
  
  const rawDate = data.followUpDate || data.date || data.appointmentDate || '';
  const formattedDate = formatDateForLanguage(rawDate, lang);

  return generator({
    ...data,
    formattedDate
  });
}

/**
 * Generate wa.me deep link with properly encoded Unicode payload
 * @param {string} phone 10-digit phone number
 * @param {string} messageText Message in Telugu or English
 * @returns {string} URL ready for window.open
 */
export function buildWhatsAppUrl(phone, messageText) {
  const mobile = normalizeIndianMobile(phone);
  if (!mobile) {
    throw new Error('A valid 10-digit Indian mobile number is required to open WhatsApp.');
  }
  return `https://wa.me/91${mobile}?text=${encodeURIComponent(messageText || '')}`;
}

/**
 * Normalise an Indian mobile number: strips spaces, +, dashes, a leading 0 or 91.
 * Returns the 10-digit number, or '' when it is not a valid Indian mobile number.
 * @param {string} phone
 */
export function normalizeIndianMobile(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : '';
}

/** tel: link with +91 for a valid Indian mobile number, or '' when invalid. */
export function buildTelUrl(phone) {
  const mobile = normalizeIndianMobile(phone);
  return mobile ? `tel:+91${mobile}` : '';
}

const LANGUAGE_PREF_KEY = 'srh_patient_language_prefs';

/**
 * Get preferred communication language for a patient phone number
 * Default to Telugu ('te') if none saved.
 * @param {string} phone
 * @returns {'te'|'en'}
 */
export function getPatientPreferredLanguage(phone) {
  if (!phone) return DEFAULT_LANGUAGE;
  try {
    const clean = phone.replace(/\D/g, '');
    const stored = localStorage.getItem(LANGUAGE_PREF_KEY);
    if (!stored) return DEFAULT_LANGUAGE;
    const prefs = JSON.parse(stored);
    return prefs[clean] || DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

/**
 * Save preferred communication language for a patient phone number
 * @param {string} phone
 * @param {'te'|'en'} lang
 */
export function savePatientPreferredLanguage(phone, lang) {
  if (!phone || !['te', 'en'].includes(lang)) return;
  try {
    const clean = phone.replace(/\D/g, '');
    const stored = localStorage.getItem(LANGUAGE_PREF_KEY);
    const prefs = stored ? JSON.parse(stored) : {};
    prefs[clean] = lang;
    localStorage.setItem(LANGUAGE_PREF_KEY, JSON.stringify(prefs));
  } catch (err) {
    console.error('Failed to save patient language preference:', err);
  }
}
