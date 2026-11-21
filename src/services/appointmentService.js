import { HOSPITAL_INFO } from '../data/hospitalData';

/**
 * Format the appointment request into a clean WhatsApp text message.
 */
export const formatAppointmentMessage = ({
  doctor,
  date,
  slot,
  patientName,
  patientPhone,
  patientConcern
}) => {
  const formattedDate = date instanceof Date
    ? date.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    : date;

  const lines = [
    `*Sri Raghurama Multi Speciality Hospital - Prathipadu (near Kakinada)*`,
    ``,
    `*OPD Appointment Request*`,
    `--------------------------------`,
    `*Patient Name:* ${patientName}`,
    `*Phone Number:* ${patientPhone}`,
    `*Selected Doctor:* ${doctor?.name || 'Specialist'} (${doctor?.role || doctor?.departmentName || 'Consultant'})`,
    `*Appointment Date:* ${formattedDate}`,
    `*Time Slot:* ${slot}`,
    `*Reason for Consultation:* ${patientConcern?.trim() || 'General OPD Consultation'}`,
    `--------------------------------`,
    `Please check doctor availability and confirm my appointment. Thank you!`
  ];

  return lines.join('\n');
};

/**
 * Build the direct URL-encoded WhatsApp link
 */
export const buildWhatsAppUrl = (message) => {
  const encodedText = encodeURIComponent(message);
  return `https://wa.me/${HOSPITAL_INFO.whatsappNumber}?text=${encodedText}`;
};

/**
 * Modular submission service.
 * Prepares the appointment request and opens WhatsApp with the pre-filled message.
 * 
 * Note: This module is decoupled so that future backend integration
 * (e.g. Google Sheets API, hospital webhooks, or CRM database) can be plugged in
 * directly here without modifying the Appointment UI component.
 */
export const submitAppointmentRequest = async (appointmentData) => {
  const message = formatAppointmentMessage(appointmentData);
  const whatsappUrl = buildWhatsAppUrl(message);

  // Open WhatsApp in a new tab/window
  if (typeof window !== 'undefined') {
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  }

  return {
    success: true,
    method: 'whatsapp',
    whatsappUrl,
    timestamp: new Date().toISOString()
  };
};
