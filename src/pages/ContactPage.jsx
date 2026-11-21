import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  Send,
  CheckCircle,
  ExternalLink,
  Ambulance,
  HeartPulse
} from 'lucide-react';
import { HOSPITAL_INFO, CLINICAL_SPECIALTIES } from '../data/hospitalData';
import { Reveal } from '../components/common/Reveal';

export const ContactPage = ({ onOpenAppointment }) => {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    department: '',
    message: ''
  });
  const [formErrors, setFormErrors] = useState({
    name: '',
    phone: '',
    message: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = {};
    if (!formData.name.trim() || !/^[a-zA-Z\s.]+$/.test(formData.name)) {
      errors.name = 'Please enter a valid name containing letters only.';
    }
    if (!formData.phone || !/^[6-9]\d{9}$/.test(formData.phone)) {
      errors.phone = 'Please enter a valid 10-digit mobile number.';
    }
    if (formData.message && !/^[a-zA-Z\s.,'?-]+$/.test(formData.message)) {
      errors.message = 'Message must contain letters/characters only (no numbers).';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormSubmitted(true);
  };

  return (
    <div className="w-full bg-[#FAF7F2] text-[#2A2A2E] min-h-screen">
      
      {/* 1. Header Banner */}
      <section className="bg-[#1C1917] text-white py-12 sm:py-16 lg:py-20 border-b border-[#2E2A27]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="max-w-3xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-[#D4805A] bg-[#2E2A27]/60 px-3 py-1 rounded-md border border-[#2E2A27] inline-block mb-3.5">
              Hospital Help Desk & Location Map
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
              Contact Sri Raghurama Multi Speciality Hospital
            </h1>
            <p className="text-slate-300 text-base sm:text-lg mt-3 leading-relaxed font-light">
              Located in Prathipadu (near Kakinada), Kakinada District. Reach out to our 24/7 casualty center, book an OPD consultation, or get direct directions.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 2. Emergency & Quick Contact Cards (Spaced Generously Below Black Border) */}
      <section className="pt-10 sm:pt-14 pb-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          {/* Card 1: Emergency 24/7 */}
          <Reveal delay={0}>
            <div className="card-premium p-5 flex items-start gap-4 h-full bg-white border border-[#E7E3DC] shadow-soft-sm">
              <div className="w-11 h-11 rounded-lg bg-[#FAF7F2] border border-[#E7E3DC] flex items-center justify-center shrink-0">
                <Ambulance className="w-5 h-5 text-[#B8643C]" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B8643C]">
                  24/7 Emergency
                </p>
                <a
                  href={`tel:${HOSPITAL_INFO.emergencyPhone}`}
                  className="font-serif text-base sm:text-lg font-bold text-[#1C1917] hover:text-[#B8643C] block mt-0.5"
                >
                  {HOSPITAL_INFO.emergencyPhone}
                </a>
                <p className="text-[11px] text-[#6B6A72] mt-0.5">
                  Casualty & Ambulance
                </p>
              </div>
            </div>
          </Reveal>

          {/* Card 2: Reception OPD */}
          <Reveal delay={0.12}>
            <div className="card-premium p-5 flex items-start gap-4 h-full bg-white border border-[#E7E3DC] shadow-soft-sm">
              <div className="w-11 h-11 rounded-lg bg-[#FAF7F2] border border-[#E7E3DC] flex items-center justify-center text-[#1C1917] shrink-0">
                <Phone className="w-5 h-5 text-[#1C1917]" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6A72]">
                  Hospital Reception
                </p>
                <a
                  href={`tel:${HOSPITAL_INFO.receptionPhone}`}
                  className="font-serif text-base sm:text-lg font-bold text-[#1C1917] hover:text-[#B8643C] block mt-0.5"
                >
                  {HOSPITAL_INFO.receptionPhone}
                </a>
                <p className="text-[11px] text-[#6B6A72] mt-0.5">
                  Prathipadu OPD Desk
                </p>
              </div>
            </div>
          </Reveal>

          {/* Card 3: WhatsApp Inquiries */}
          <Reveal delay={0.24}>
            <div className="card-premium p-5 flex items-start gap-4 h-full bg-white border border-[#E7E3DC] shadow-soft-sm">
              <div className="w-11 h-11 rounded-lg bg-[#FAF7F2] border border-[#E7E3DC] flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5 text-[#25D366]" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#25D366]">
                  WhatsApp Desk
                </p>
                <a
                  href={`https://wa.me/${HOSPITAL_INFO.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-serif text-base sm:text-lg font-bold text-[#1C1917] hover:text-[#B8643C] block mt-0.5"
                >
                  {HOSPITAL_INFO.whatsappDisplay}
                </a>
                <p className="text-[11px] text-[#6B6A72] mt-0.5">
                  Appointments & Chat
                </p>
              </div>
            </div>
          </Reveal>

          {/* Card 4: Location Map */}
          <Reveal delay={0.36}>
            <div className="card-premium p-5 flex items-start gap-4 h-full bg-white border border-[#E7E3DC] shadow-soft-sm">
              <div className="w-11 h-11 rounded-lg bg-[#FAF7F2] border border-[#E7E3DC] flex items-center justify-center text-[#B8643C] shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6A72]">
                  Location
                </p>
                <a
                  href={HOSPITAL_INFO.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-serif text-base sm:text-lg font-bold text-[#B8643C] hover:underline block mt-0.5"
                >
                  Prathipadu, AP
                </a>
                <p className="text-[11px] text-[#6B6A72] mt-0.5">
                  Click for Directions
                </p>
              </div>
            </div>
          </Reveal>

        </div>
      </section>

      {/* 3. Main Contact Form & Location Details */}
      <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Quick Inquiry Form */}
          <div className="lg:col-span-6">
            <Reveal>
              <div className="card-premium p-7 sm:p-9 bg-white border border-[#E7E3DC] shadow-soft-sm rounded-xl">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#B8643C]">
                  Online Assistance
                </span>
                <h2 className="font-serif text-3xl font-bold text-[#1C1917] mt-1 mb-6">
                  Send an Inquiry or Callback Request
                </h2>

                {formSubmitted ? (
                  <div className="p-8 rounded-lg bg-[#FAF7F2] border border-[#E7E3DC] text-center space-y-3">
                    <CheckCircle className="w-12 h-12 text-[#B8643C] mx-auto" />
                    <h3 className="font-serif text-2xl font-bold text-[#1C1917]">
                      Inquiry Received Successfully!
                    </h3>
                    <p className="text-xs text-[#6B6A72] leading-relaxed max-w-md mx-auto">
                      Thank you. Our hospital reception desk at Prathipadu will contact you at <strong>{formData.phone || 'your phone'}</strong> shortly.
                    </p>
                    <button
                      onClick={() => setFormSubmitted(false)}
                      className="text-xs font-semibold text-[#B8643C] hover:underline pt-2 block mx-auto cursor-pointer"
                    >
                      Submit another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#2A2A2E] mb-1.5">
                        Your Full Name * (Letters Only)
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => {
                          setFormData({ ...formData, name: e.target.value });
                          if (formErrors.name) setFormErrors({ ...formErrors, name: '' });
                        }}
                        placeholder="Enter patient or visitor name"
                        className={`w-full px-4 py-3 rounded-lg border text-xs text-[#2A2A2E] bg-white focus:outline-none focus:ring-1 ${
                          formErrors.name ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-[#E7E3DC] focus:border-[#B8643C] focus:ring-[#B8643C]'
                        }`}
                      />
                      {formErrors.name && (
                        <p className="text-[10px] text-red-600 font-medium mt-1">{formErrors.name}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#2A2A2E] mb-1.5">
                          Phone Number * (10 Digits)
                        </label>
                        <input
                          type="tel"
                          required
                          maxLength={10}
                          value={formData.phone}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                            setFormData({ ...formData, phone: digits });
                            if (formErrors.phone) setFormErrors({ ...formErrors, phone: '' });
                          }}
                          placeholder="10-digit mobile number"
                          className={`w-full px-4 py-3 rounded-lg border text-xs text-[#2A2A2E] bg-white focus:outline-none focus:ring-1 ${
                            formErrors.phone ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-[#E7E3DC] focus:border-[#B8643C] focus:ring-[#B8643C]'
                          }`}
                        />
                        {formErrors.phone && (
                          <p className="text-[10px] text-red-600 font-medium mt-1">{formErrors.phone}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#2A2A2E] mb-1.5">
                          Speciality Required
                        </label>
                        <select
                          value={formData.department}
                          onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                          className="w-full px-4 py-3 rounded-lg border border-[#E7E3DC] text-xs text-[#2A2A2E] bg-white focus:outline-none focus:border-[#B8643C] focus:ring-1 focus:ring-[#B8643C]"
                        >
                          <option value="">Select Department (Optional)</option>
                          {CLINICAL_SPECIALTIES.map((spec) => (
                            <option key={spec.id} value={spec.title}>
                              {spec.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#2A2A2E] mb-1.5">
                        Message or Medical Requirement (Characters Only)
                      </label>
                      <textarea
                        rows={4}
                        value={formData.message}
                        onChange={(e) => {
                          setFormData({ ...formData, message: e.target.value });
                          if (formErrors.message) setFormErrors({ ...formErrors, message: '' });
                        }}
                        placeholder="Briefly describe your question or consultation requirement..."
                        className={`w-full px-4 py-3 rounded-lg border text-xs text-[#2A2A2E] bg-white focus:outline-none focus:ring-1 ${
                          formErrors.message ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-[#E7E3DC] focus:border-[#B8643C] focus:ring-[#B8643C]'
                        }`}
                      />
                      {formErrors.message && (
                        <p className="text-[10px] text-red-600 font-medium mt-1">{formErrors.message}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="btn-premium-accent w-full py-3.5 text-xs sm:text-sm font-semibold tracking-wide flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Inquiry</span>
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>

          {/* Right Column: Address, OPD Timings & Direct Map Link */}
          <div className="lg:col-span-6 space-y-6">
            
            <Reveal delay={0.15}>
              <div className="card-premium p-7 sm:p-9 space-y-5 bg-white border border-[#E7E3DC] shadow-soft-sm rounded-xl">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#B8643C]">
                  Location & Access
                </span>
                <h3 className="font-serif text-3xl font-bold text-[#1C1917]">
                  Hospital Campus in Prathipadu
                </h3>
                
                <div className="space-y-4 text-sm text-[#2A2A2E]">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#B8643C] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-serif text-lg font-bold text-[#1C1917]">Sri Raghurama Multi Speciality Hospital</p>
                      <p className="text-xs text-[#6B6A72]">{HOSPITAL_INFO.address}</p>
                      <p className="text-xs text-[#6B6A72]">{HOSPITAL_INFO.landmark}</p>
                      <p className="text-xs font-semibold text-[#B8643C] mt-0.5">{HOSPITAL_INFO.cityState}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 pt-4 border-t border-[#E7E3DC]">
                    <Clock className="w-5 h-5 text-[#B8643C] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-serif text-lg font-bold text-[#1C1917]">Outpatient Consultation (OPD)</p>
                      <p className="text-xs text-[#6B6A72]">Morning Session: 09:30 AM – 02:00 PM</p>
                      <p className="text-xs text-[#6B6A72]">Evening Session: 05:00 PM – 08:30 PM (Mon – Sat)</p>
                      <p className="text-xs font-semibold text-[#B8643C] mt-1">24/7 Casualty & Trauma Center: Open Always</p>
                    </div>
                  </div>
                </div>

                {/* Direct Google Maps link */}
                <div className="pt-2">
                  <a
                    href={HOSPITAL_INFO.googleMapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-premium-outline inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold"
                  >
                    <ExternalLink className="w-4 h-4 text-[#B8643C]" />
                    <span>Open Prathipadu Location in Google Maps</span>
                  </a>
                </div>
              </div>
            </Reveal>

            {/* Quick Consultation CTA */}
            <Reveal delay={0.25}>
              <div className="bg-[#1C1917] text-white p-7 sm:p-8 rounded-xl space-y-3.5 border border-[#2E2A27] shadow-soft-sm">
                <h4 className="font-serif text-2xl font-bold text-white">
                  Book a Planned OPD Doctor Consultation
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed font-light">
                  Use our interactive appointment calendar to choose your preferred specialist, date, and morning/evening slot.
                </p>
                <button
                  onClick={onOpenAppointment}
                  className="btn-premium-accent px-5 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  Launch Appointment Calendar
                </button>
              </div>
            </Reveal>

          </div>

        </div>
      </section>

      {/* 4. Full Google Maps Embed (Exact Location Map) */}
      <section className="pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="card-premium overflow-hidden bg-white border border-[#E7E3DC] shadow-soft-sm rounded-xl">
            <div className="p-6 sm:p-8 border-b border-[#E7E3DC] flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8643C]">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Prathipadu (near Kakinada), Andhra Pradesh</span>
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#1C1917] mt-1">
                  Sri Raghurama Multi Speciality Hospital Location Map
                </h3>
                <p className="text-xs text-[#6B6A72] mt-0.5">
                  Conveniently located on Main Road in Prathipadu (near Kakinada) with direct 24/7 ambulance and emergency access.
                </p>
              </div>
              
              <a
                href={HOSPITAL_INFO.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-premium-outline inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#B8643C]" />
              </a>
            </div>
            
            <div className="w-full h-96 bg-slate-100">
              <iframe
                src={HOSPITAL_INFO.googleMapsEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Sri Raghurama Multi Speciality Hospital Prathipadu Location Map"
              />
            </div>
          </div>
        </Reveal>
      </section>

    </div>
  );
};

export default ContactPage;
