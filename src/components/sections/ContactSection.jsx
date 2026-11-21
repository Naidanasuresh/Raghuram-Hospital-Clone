import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  Ambulance,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import { HOSPITAL_INFO } from '../../data/hospitalData';

export const ContactSection = ({ onOpenAppointment }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    department: 'obgyn',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', phone: '', department: 'obgyn', message: '' });
    }, 4000);
  };

  return (
    <section id="contact" className="py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-300">
            <MapPin className="w-3.5 h-3.5 text-sky-700" />
            Reach Sri Raghurama Multi Speciality Hospital
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Contact & Hospital Location
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Conveniently situated in the heart of town with 24/7 emergency drop-off, dedicated ambulance, and accessible patient admission wings.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column: Contact Cards & Coordinates */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* 24/7 Emergency Card */}
            <div className="bg-gradient-to-r from-rose-600 to-red-700 text-white p-6 rounded-2xl shadow-lg space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <Ambulance className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-bold">24/7 Casualty & Ambulance</h3>
                  <p className="text-xs text-rose-100">Immediate trauma & maternity emergency response</p>
                </div>
              </div>
              <div className="pt-2 border-t border-rose-500/50 flex flex-col gap-1 text-sm font-bold">
                <a href={`tel:${HOSPITAL_INFO.emergencyPhone}`} className="hover:underline flex items-center gap-2">
                  <Phone className="w-4 h-4" /> Casualty Hotline: {HOSPITAL_INFO.emergencyPhone}
                </a>
                <a href={`tel:${HOSPITAL_INFO.ambulancePhone}`} className="hover:underline flex items-center gap-2 text-rose-100">
                  <Ambulance className="w-4 h-4" /> Ambulance Service: {HOSPITAL_INFO.ambulancePhone}
                </a>
              </div>
            </div>

            {/* Address & OPD Timings Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
              
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Hospital Address</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    <strong>{HOSPITAL_INFO.nameEn} ({HOSPITAL_INFO.nameTe})</strong><br />
                    {HOSPITAL_INFO.address}<br />
                    {HOSPITAL_INFO.cityState}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Hospital Reception & OPD</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Phone: <a href={`tel:${HOSPITAL_INFO.receptionPhone}`} className="text-sky-700 font-semibold hover:underline">{HOSPITAL_INFO.receptionPhone}</a><br />
                    Email: <a href={`mailto:${HOSPITAL_INFO.email}`} className="text-sky-700 hover:underline">{HOSPITAL_INFO.email}</a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Consultation Timings</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    <strong>Outpatient (OPD):</strong> 9:30 AM - 2:00 PM & 5:00 PM - 9:00 PM<br />
                    <strong>Emergency & Labor Room:</strong> 24 Hours / 365 Days
                  </p>
                </div>
              </div>

            </div>

          </div>

          {/* Right Column: Quick Contact & Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
              <div className="mb-6 space-y-1">
                <h3 className="text-xl font-bold text-slate-900">
                  Send a Quick Medical Inquiry
                </h3>
                <p className="text-xs text-slate-500">
                  Our reception team will call you back within 30 minutes during OPD hours.
                </p>
              </div>

              {submitted ? (
                <div className="bg-sky-50 border border-sky-200 rounded-xl p-6 text-center space-y-2 animate-in fade-in">
                  <div className="w-12 h-12 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-sky-900 text-base">Inquiry Received</h4>
                  <p className="text-xs text-sky-700">
                    Thank you. Our patient care executive from Sri Raghurama Multi Speciality Hospital will contact you shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Patient / Attendant Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Ramesh Kumar"
                        className="w-full text-base sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Contact Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="e.g. +91 98765 43210"
                        className="w-full text-base sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Department of Interest
                    </label>
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full text-base sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 bg-white"
                    >
                      <option value="obgyn">Obstetrics & Gynaecology (Dr. B. Sarada Devi)</option>
                      <option value="pediatrics">Pediatrics & Neonatology (Dr. I.A. Raghuram)</option>
                      <option value="cardiology">Cardiology & Echo (Cardiologist)</option>
                      <option value="surgery">Laparoscopic & General Surgery</option>
                      <option value="diagnostics">Ultrasound / Diagnostics / Pathology</option>
                      <option value="aarogyasri">Dr. YSR Aarogyasri Free Treatment Help</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Brief Medical Query / Symptoms (Optional)
                    </label>
                    <textarea
                      rows="4"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Describe symptoms, expected date of delivery, or doctor preference..."
                      className="w-full text-base sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 bg-white"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-bold px-7 py-3 rounded-xl transition-colors text-xs sm:text-sm shadow-sm"
                    >
                      <Send className="w-4 h-4" />
                      Submit Inquiry
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

export default ContactSection;
