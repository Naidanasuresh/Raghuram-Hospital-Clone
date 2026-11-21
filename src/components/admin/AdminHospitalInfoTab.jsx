/**
 * @file AdminHospitalInfoTab.jsx
 * Administrator Hospital Profile and Contact Settings.
 * Edits reflect live across the public website via HospitalDataContext.
 * Self-loading with full service fallback and safe defaults.
 */

import React, { useState, useEffect } from 'react';
import { getHospitalInfo, saveHospitalInfo } from '../../services';
import {
  Building,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Globe,
  Save,
  CheckCircle2,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

const DEFAULT_HOSPITAL_INFO = {
  name: 'Sri Raghurama Multi Speciality Hospital',
  nameEn: 'Sri Raghurama Multi Speciality Hospital',
  nameTe: 'శ్రీ రఘురామా మల్టీ స్పెషాలిటీ హాస్పిటల్',
  subBrand: 'Mother • Child • Family Care',
  tagline: 'Committed to Providing Quality Healthcare with Compassion and Clinical Excellence',
  emergencyPhone: '+91 94401 23456',
  emergencyPhoneAlt: '+91 94401 23457',
  receptionPhone: '+91 866 2456789',
  whatsappNumber: '919440123456',
  email: 'sriraghuramahospitals@gmail.com',
  address: 'Main Road, Prathipadu (near Kakinada), Kakinada District',
  cityState: 'Andhra Pradesh - 533432',
  landmark: 'Near Main Road, Prathipadu, Kakinada District (near Kakinada)',
  googleMapsDirectionsUrl: '',
  opdMorningHours: '09:30 AM – 02:00 PM',
  opdEveningHours: '05:00 PM – 08:30 PM',
  emergencyNotice: '24/7 Casualty, Emergency Obstetrics & Level-II NICU Open 365 Days',
  instagramUrl: ''
};

export const AdminHospitalInfoTab = ({
  hospitalInfo: propHospitalInfo,
  onSaveHospitalInfo,
  showToast
}) => {
  const [formData, setFormData] = useState(propHospitalInfo || DEFAULT_HOSPITAL_INFO);
  const [loading, setLoading] = useState(!propHospitalInfo);
  const [isSaved, setIsSaved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getHospitalInfo();
      if (data) {
        setFormData({ ...DEFAULT_HOSPITAL_INFO, ...data });
      }
    } catch (err) {
      console.error('Failed to load hospital info:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!propHospitalInfo) {
      loadData();
    } else {
      setFormData({ ...DEFAULT_HOSPITAL_INFO, ...propHospitalInfo });
    }

    const handleStorageUpdate = () => {
      if (!propHospitalInfo) loadData();
    };
    window.addEventListener('srh_storage_update', handleStorageUpdate);
    return () => window.removeEventListener('srh_storage_update', handleStorageUpdate);
  }, [propHospitalInfo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (onSaveHospitalInfo) {
        await onSaveHospitalInfo(formData);
      } else {
        await saveHospitalInfo(formData);
        if (showToast) showToast('Hospital profile updated successfully.');
      }
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3500);
    } catch (err) {
      console.error('Failed to save hospital info:', err);
      if (showToast) showToast('Failed to save hospital info: ' + err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E3DC] dark:border-[#2E2A27] pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#B8643C]">
            Profile &amp; Contact Configurations
          </span>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-0.5">
            Hospital Information
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {loading && (
            <span className="text-xs text-[#6B6A72] flex items-center gap-1">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              Loading...
            </span>
          )}
          {isSaved && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 rounded-lg text-xs font-semibold animate-in fade-in">
              <CheckCircle2 className="w-4 h-4" />
              <span>Changes saved to live public site!</span>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Section 1: Names & Branding */}
        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-5 shadow-soft space-y-4">
          <h3 className="font-serif text-base font-bold text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-2">
            <Building className="w-4 h-4 text-[#B8643C]" />
            <span>Official Identity &amp; Branding</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Hospital Name (English) *
              </label>
              <input
                type="text"
                required
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Hospital Name (Telugu Script)
              </label>
              <input
                type="text"
                value={formData.nameTe || ''}
                onChange={(e) => setFormData({ ...formData, nameTe: e.target.value })}
                placeholder="శ్రీ రఘురామా మల్టీ స్పెషాలిటీ హాస్పిటల్"
                className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Sub-Brand Tagline
              </label>
              <input
                type="text"
                value={formData.subBrand || ''}
                onChange={(e) => setFormData({ ...formData, subBrand: e.target.value })}
                className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Emergency Strip Announcement
              </label>
              <input
                type="text"
                value={formData.emergencyNotice || ''}
                onChange={(e) => setFormData({ ...formData, emergencyNotice: e.target.value })}
                className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Contact Numbers & WhatsApp */}
        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-5 shadow-soft space-y-4">
          <h3 className="font-serif text-base font-bold text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#B8643C]" />
            <span>Emergency &amp; Reception Contact Lines</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                24/7 Emergency Casualty Line *
              </label>
              <input
                type="text"
                required
                value={formData.emergencyPhone || ''}
                onChange={(e) => setFormData({ ...formData, emergencyPhone: e.target.value })}
                className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Official WhatsApp Number (No + sign) *
              </label>
              <input
                type="text"
                required
                value={formData.whatsappNumber || ''}
                onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Reception Landline / Desk
              </label>
              <input
                type="text"
                value={formData.receptionPhone || ''}
                onChange={(e) => setFormData({ ...formData, receptionPhone: e.target.value })}
                className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Location & Timings */}
        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-5 shadow-soft space-y-4">
          <h3 className="font-serif text-base font-bold text-[#1C1917] dark:text-[#EDEBE6] flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#B8643C]" />
            <span>Campus Location &amp; OPD Sessions</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Street Address *
              </label>
              <input
                type="text"
                required
                value={formData.address || ''}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                City, District &amp; PIN *
              </label>
              <input
                type="text"
                required
                value={formData.cityState || ''}
                onChange={(e) => setFormData({ ...formData, cityState: e.target.value })}
                className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Morning OPD Timings
              </label>
              <input
                type="text"
                value={formData.opdMorningHours || ''}
                onChange={(e) => setFormData({ ...formData, opdMorningHours: e.target.value })}
                className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Evening OPD Timings
              </label>
              <input
                type="text"
                value={formData.opdEveningHours || ''}
                onChange={(e) => setFormData({ ...formData, opdEveningHours: e.target.value })}
                className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Google Maps Navigation Link
              </label>
              <input
                type="url"
                value={formData.googleMapsDirectionsUrl || ''}
                onChange={(e) => setFormData({ ...formData, googleMapsDirectionsUrl: e.target.value })}
                placeholder="https://maps.google.com/..."
                className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto min-h-[44px] btn-premium px-6 py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-2 shadow-soft cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSubmitting ? 'Saving Changes...' : 'Save Hospital Settings'}</span>
          </button>
        </div>

      </form>
    </div>
  );
};

export default AdminHospitalInfoTab;
