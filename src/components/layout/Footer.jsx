import React from 'react';
import {
  HeartPulse,
  Phone,
  Mail,
  MapPin,
  Clock,
  ArrowRight,
  ShieldCheck,
  Calendar,
  ExternalLink
} from 'lucide-react';
import { HOSPITAL_INFO } from '../../data/hospitalData';

export const Footer = ({ onNavigate, onOpenAppointment }) => {
  return (
    <footer className="bg-[#1C1917] text-stone-300 pt-20 pb-12 border-t border-[#2E2A27]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-14 border-b border-[#2E2A27]">
          
          {/* Column 1: Hospital Brand & Logo */}
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 flex items-center justify-center p-0.5 bg-transparent shrink-0">
                <img
                  src="/images/hospital/logo.png"
                  alt="Sri Raghurama Multi Speciality Hospital Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-white leading-none">
                  Sri Raghurama Multi Speciality Hospital
                </h3>
                <p className="font-sans text-xs text-[#D4805A] font-medium tracking-wide mt-1">
                  Mother • Child • Family Care
                </p>
              </div>
            </div>
            
            <p className="text-sm text-stone-300 leading-relaxed font-light">
              Committed to providing compassionate, quality healthcare in Prathipadu (near Kakinada) with senior medical specialists, modern surgical facilities, and round-the-clock emergency casualty.
            </p>

            <div className="pt-1">
              <div className="inline-flex items-center gap-2 bg-[#2E2A27]/60 border border-[#2E2A27] text-stone-200 text-xs px-3.5 py-1.5 rounded-lg font-medium">
                <ShieldCheck className="w-4 h-4 text-[#B8643C]" />
                <span>Established 2014 • Prathipadu (near Kakinada), AP</span>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-4">
            <h4 className="font-serif text-lg font-bold tracking-wide text-white border-b border-[#2E2A27] pb-2 inline-block">
              Quick Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  onClick={() => onNavigate('home')}
                  className="flex items-center gap-2 text-stone-300 hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5 text-[#B8643C]" />
                  <span>Home</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('about')}
                  className="flex items-center gap-2 text-stone-300 hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5 text-[#B8643C]" />
                  <span>About Us</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('services')}
                  className="flex items-center gap-2 text-stone-300 hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5 text-[#B8643C]" />
                  <span>Medical Services & Doctors</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('contact')}
                  className="flex items-center gap-2 text-stone-300 hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5 text-[#B8643C]" />
                  <span>Contact Us & Location</span>
                </button>
              </li>
              <li className="pt-2">
                <button
                  onClick={onOpenAppointment}
                  className="btn-premium-accent inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Book Appointment</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Clinical Specialties */}
          <div className="space-y-4">
            <h4 className="font-serif text-lg font-bold tracking-wide text-white border-b border-[#2E2A27] pb-2 inline-block">
              Key Specialties
            </h4>
            <ul className="space-y-2 text-sm text-stone-300 font-light">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B8643C]" />
                <span>Obstetrics & Gynaecology</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B8643C]" />
                <span>Pediatrics & Level-II NICU</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B8643C]" />
                <span>Neurology & Stroke Care</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B8643C]" />
                <span>Orthopaedics & Joint Replacement</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B8643C]" />
                <span>Urology & Andrology</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B8643C]" />
                <span>Laparoscopic & General Surgery</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B8643C]" />
                <span>Cardiology & 2D Echo</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B8643C]" />
                <span>ENT (Ear, Nose & Throat Care)</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Hospital Hours */}
          <div className="space-y-4">
            <h4 className="font-serif text-lg font-bold tracking-wide text-white border-b border-[#2E2A27] pb-2 inline-block">
              Hospital Location & Help
            </h4>
            
            <div className="space-y-3.5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#B8643C] shrink-0 mt-1" />
                <div>
                  <span className="text-stone-200">{HOSPITAL_INFO.address}, {HOSPITAL_INFO.cityState}</span>
                  <a
                    href={HOSPITAL_INFO.googleMapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#D4805A] hover:underline flex items-center gap-1 mt-0.5"
                  >
                    <span>View Prathipadu Map</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#B8643C] shrink-0" />
                <a href={`tel:${HOSPITAL_INFO.emergencyPhone}`} className="text-stone-200 hover:text-white transition-colors">
                  {HOSPITAL_INFO.emergencyPhone}
                </a>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#B8643C] shrink-0" />
                <a href={`mailto:${HOSPITAL_INFO.email}`} className="text-stone-200 hover:text-white transition-colors">
                  {HOSPITAL_INFO.email}
                </a>
              </div>

              <div className="flex items-start gap-3 pt-2 text-xs text-stone-300 bg-[#2E2A27]/40 p-3.5 rounded-lg border border-[#2E2A27]">
                <Clock className="w-4 h-4 text-[#D4805A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Prathipadu Timings:</p>
                  <p className="text-stone-300 mt-0.5">OPD: 09:30 AM – 02:00 PM & 05:00 PM – 08:30 PM</p>
                  <p className="text-[#D4805A] font-semibold mt-1">24/7 Casualty & Trauma Center</p>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-400 gap-4 font-light">
          <p>© {new Date().getFullYear()} Sri Raghurama Multi Speciality Hospital. All rights reserved.</p>
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
            <span>Prathipadu (near Kakinada), Andhra Pradesh</span>
            <span>•</span>
            <a href="/staff/login" className="hover:text-white transition-colors underline decoration-stone-600 underline-offset-2">
              OPD Receptionist Sign In
            </a>
            <span>•</span>
            <a href="/admin/login" className="hover:text-white transition-colors underline decoration-stone-600 underline-offset-2 font-medium">
              Admin Login
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
