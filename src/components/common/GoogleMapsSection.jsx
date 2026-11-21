import React from 'react';
import {
  MapPin,
  Navigation,
  Phone,
  Clock,
  Compass,
  Building,
  ExternalLink,
  ShieldCheck,
  Ambulance
} from 'lucide-react';
import { HOSPITAL_INFO } from '../../data/hospitalData';

export const GoogleMapsSection = () => {
  return (
    <section id="location-map" className="py-16 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-[#FAF7F2] text-[#B8643C] border border-[#E7E3DC]">
            <Navigation className="w-3.5 h-3.5 text-[#B8643C]" />
            Hospital Location & Directions
          </div>
          <h2 className="font-serif text-3xl font-bold text-[#1C1917] tracking-tight">
            Find Sri Raghurama Multi Speciality Hospital on Google Maps
          </h2>
          <p className="text-sm text-[#6B6A72]">
            Centrally situated on Main Road in Prathipadu (near Kakinada) with 24/7 casualty drop-off and ambulance parking.
          </p>
        </div>

        {/* Map & Direction Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Column: Interactive Google Map */}
          <div className="lg:col-span-8 bg-[#FAF7F2] rounded-lg overflow-hidden border border-[#E7E3DC] shadow-soft-sm relative min-h-[420px] flex flex-col">
            <div className="bg-[#1C1917] text-white px-5 py-3 flex items-center justify-between text-xs border-b border-[#2E2A27]">
              <span className="flex items-center gap-2 font-semibold">
                <MapPin className="w-4 h-4 text-[#B8643C]" />
                Sri Raghurama Multi Speciality Hospital • Prathipadu (near Kakinada)
              </span>
              <a
                href={HOSPITAL_INFO.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#D4805A] hover:text-white font-semibold transition-colors"
              >
                <span>Open Full Map</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Embedded Google Map (Prathipadu near Kakinada) */}
            <iframe
              title="Sri Raghurama Multi Speciality Hospital Google Maps Location"
              src={HOSPITAL_INFO.googleMapsEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: '380px', flex: 1 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full"
            />
          </div>

          {/* Right Column: Address, Landmark & Navigation Details */}
          <div className="lg:col-span-4 flex flex-col justify-between space-y-4">
            
            {/* Address Card */}
            <div className="bg-[#FAF7F2] p-6 rounded-lg border border-[#E7E3DC] space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E7E3DC] text-[#B8643C] flex items-center justify-center shrink-0 shadow-soft-sm">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-[#1C1917] text-base">
                    Hospital Address
                  </h4>
                  <p className="text-xs text-[#B8643C] font-semibold">
                    Sri Raghurama Multi Speciality Hospital • Prathipadu
                  </p>
                </div>
              </div>

              <div className="text-xs text-[#6B6A72] leading-relaxed border-t border-[#E7E3DC] pt-3 space-y-1">
                <p className="font-bold text-[#1C1917]">{HOSPITAL_INFO.nameEn}</p>
                <p>{HOSPITAL_INFO.address}</p>
                <p>{HOSPITAL_INFO.cityState}</p>
                <p className="text-[#8C827A] pt-1">
                  <strong>Landmark:</strong> {HOSPITAL_INFO.landmark}
                </p>
              </div>

              {/* Transit & Accessibility */}
              <div className="space-y-2 pt-2 border-t border-slate-200/80 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>2 minutes from Old Bus Stand</span>
                </div>
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Directly Opposite Municipal Complex</span>
                </div>
                <div className="flex items-center gap-2">
                  <Ambulance className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Dedicated 24/7 Emergency Casualty Gate</span>
                </div>
              </div>

              {/* Open Directions Button */}
              <div className="pt-2">
                <a
                  href={HOSPITAL_INFO.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl transition-colors text-xs shadow-sm"
                >
                  <Navigation className="w-4 h-4 text-emerald-400" />
                  <span>Get Driving Directions on Google Maps</span>
                </a>
              </div>
            </div>

            {/* Quick Contact & Emergency Card */}
            <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-5 rounded-3xl space-y-2 shadow-sm">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold">Need Help Finding Us?</span>
                <span className="text-emerald-300">24/7 Active</span>
              </div>
              <p className="text-xs text-emerald-100">
                Call our reception desk for live landmark guidance or dispatch our hospital ambulance.
              </p>
              <div className="pt-1 flex items-center justify-between">
                <a
                  href={`tel:${HOSPITAL_INFO.receptionPhone}`}
                  className="text-xs font-bold text-white hover:underline flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  {HOSPITAL_INFO.receptionPhone}
                </a>
                <span className="text-[11px] bg-white/10 px-2 py-0.5 rounded text-emerald-200">
                  Casualty Line
                </span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};

export default GoogleMapsSection;
