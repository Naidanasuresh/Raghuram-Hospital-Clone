/**
 * @file AdminSettingsTab.jsx
 * Operational configuration and clinic appointment rules for Sri Raghurama Multi Speciality Hospital.
 * Settings persist to mock localStorage adapter or future Supabase system config.
 */

import React, { useState, useEffect } from 'react';
import { getSettings, saveSettings } from '../../services';
import {
  Settings,
  Save,
  RotateCcw,
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Plus,
  Trash2,
  Info
} from 'lucide-react';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const AdminSettingsTab = ({ showToast }) => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newHoliday, setNewHoliday] = useState('');

  const loadCurrentSettings = async () => {
    setLoading(true);
    try {
      const data = await getSettings();
      setSettings(data || {});
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCurrentSettings();
  }, []);

  const handleToggleClosedDay = (day) => {
    setSettings((prev) => {
      const closedDays = prev.closedDays || [];
      const isClosed = closedDays.includes(day);
      return {
        ...prev,
        closedDays: isClosed ? closedDays.filter((d) => d !== day) : [...closedDays, day]
      };
    });
  };

  const handleAddHoliday = (e) => {
    e.preventDefault();
    if (!newHoliday) return;
    if (settings.clinicHolidays?.includes(newHoliday)) {
      if (showToast) showToast('Holiday date already exists in schedule.', 'info');
      return;
    }
    setSettings((prev) => ({
      ...prev,
      clinicHolidays: [...(prev.clinicHolidays || []), newHoliday].sort()
    }));
    setNewHoliday('');
  };

  const handleRemoveHoliday = (holidayDate) => {
    setSettings((prev) => ({
      ...prev,
      clinicHolidays: (prev.clinicHolidays || []).filter((h) => h !== holidayDate)
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSettings(settings);
      if (showToast) {
        showToast('Clinic operational settings saved successfully.', 'success');
      }
    } catch (err) {
      console.error('Failed to save settings:', err);
      if (showToast) {
        showToast('Error saving settings: ' + err.message, 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return (
      <div className="p-12 text-center text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
        Loading hospital configuration...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#B8643C]">
            Clinic Policies & Workflow Rules
          </span>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-0.5">
            Operational Settings
          </h2>
          <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5">
            Manage appointment scheduling constraints, OPD slot duration, token rules, and clinic holiday calendars.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadCurrentSettings}
            disabled={saving}
            className="btn-premium-outline px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="btn-premium px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Appointment & Slot Rules */}
        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-5 shadow-soft space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E7E3DC] dark:border-[#2E2A27]">
            <Clock className="w-4 h-4 text-[#B8643C]" />
            <h3 className="font-serif font-bold text-base text-[#1C1917] dark:text-[#EDEBE6]">
              OPD Scheduling & Capacity Rules
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Slot Duration */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-[#1C1917] dark:text-[#EDEBE6]">
                Consultation Slot Duration (Minutes)
              </label>
              <select
                value={settings.slotDurationMinutes}
                onChange={(e) =>
                  setSettings({ ...settings, slotDurationMinutes: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:border-[#B8643C]"
              >
                <option value={10}>10 Minutes (Express Consultation)</option>
                <option value={15}>15 Minutes (Standard General OPD)</option>
                <option value={20}>20 Minutes (Pediatric / Gynae Review)</option>
                <option value={30}>30 Minutes (Comprehensive Evaluation)</option>
              </select>
              <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                Calculates total appointment slots generated across morning and evening sessions.
              </p>
            </div>

            {/* Max Daily Appointments Per Doctor */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-[#1C1917] dark:text-[#EDEBE6]">
                Max Daily Consultations Per Specialist
              </label>
              <input
                type="number"
                min="10"
                max="100"
                value={settings.maxDailyAppointmentsPerDoctor}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    maxDailyAppointmentsPerDoctor: Number(e.target.value)
                  })
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:border-[#B8643C]"
              />
              <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                Caps the booking threshold to protect physician consultation quality.
              </p>
            </div>
          </div>

          {/* Workflow Toggles */}
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2]/50 dark:bg-[#24221F]/50 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoAssignTokenOnConfirm}
                onChange={(e) =>
                  setSettings({ ...settings, autoAssignTokenOnConfirm: e.target.checked })
                }
                className="mt-0.5 accent-[#B8643C] w-4 h-4 cursor-pointer"
              />
              <div className="space-y-0.5 text-xs">
                <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
                  Automatic Sequential OPD Token
                </span>
                <span className="text-[#6B6A72] dark:text-[#9BA3AF] text-[11px] block">
                  Generates sequential daily token (1, 2, 3...) when an appointment transitions to 'Confirmed'. Never duplicates existing tokens.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2]/50 dark:bg-[#24221F]/50 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.allowOnlineBooking}
                onChange={(e) =>
                  setSettings({ ...settings, allowOnlineBooking: e.target.checked })
                }
                className="mt-0.5 accent-[#B8643C] w-4 h-4 cursor-pointer"
              />
              <div className="space-y-0.5 text-xs">
                <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
                  Accept Online Booking Requests
                </span>
                <span className="text-[#6B6A72] dark:text-[#9BA3AF] text-[11px] block">
                  When enabled, public site appointment request modal submits booking requests directly into the reception queue.
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* Section 2: Clinic Schedule & Closed Days */}
        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-5 shadow-soft space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E7E3DC] dark:border-[#2E2A27]">
            <Calendar className="w-4 h-4 text-[#B8643C]" />
            <h3 className="font-serif font-bold text-base text-[#1C1917] dark:text-[#EDEBE6]">
              Routine Closed Days & Weekly Schedule
            </h3>
          </div>

          <div className="space-y-2 text-xs">
            <span className="font-semibold text-[#1C1917] dark:text-[#EDEBE6] block">
              Routine Closed Days (OPD Closed for Routine Bookings)
            </span>
            <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
              Emergency Casualty & Level-II NICU remain open 24/7 regardless of selected closed days.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-1">
              {WEEKDAYS.map((day) => {
                const isClosed = settings.closedDays?.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleToggleClosedDay(day)}
                    className={`px-3 py-2.5 rounded-lg border text-xs font-semibold transition-colors text-center cursor-pointer ${
                      isClosed
                        ? 'bg-rose-50 border-rose-300 text-rose-800 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200'
                        : 'bg-[#FAF7F2] border-[#E7E3DC] text-[#1C1917] dark:bg-[#24221F] dark:border-[#2E2A27] dark:text-[#EDEBE6] hover:border-[#B8643C]'
                    }`}
                  >
                    <div>{day.slice(0, 3)}</div>
                    <div className="text-[10px] mt-0.5 opacity-80">
                      {isClosed ? 'Closed' : 'Open'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clinic Holidays */}
          <div className="pt-4 border-t border-[#E7E3DC] dark:border-[#2E2A27] space-y-3">
            <span className="font-semibold text-xs text-[#1C1917] dark:text-[#EDEBE6] block">
              Official Clinic Holidays & Planned Closures
            </span>

            <div className="flex flex-col sm:flex-row items-center gap-2">
              <input
                type="date"
                value={newHoliday}
                onChange={(e) => setNewHoliday(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:border-[#B8643C]"
              />
              <button
                type="button"
                onClick={handleAddHoliday}
                className="w-full sm:w-auto btn-premium-outline px-3.5 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#B8643C]" />
                <span>Add Holiday Date</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {(settings.clinicHolidays || []).length === 0 ? (
                <span className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] italic">
                  No upcoming clinic holidays registered.
                </span>
              ) : (
                settings.clinicHolidays.map((holidayDate) => (
                  <div
                    key={holidayDate}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] text-xs text-[#1C1917] dark:text-[#EDEBE6]"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#B8643C]" />
                    <span className="font-semibold">{holidayDate}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveHoliday(holidayDate)}
                      className="text-stone-400 hover:text-rose-600 transition-colors cursor-pointer"
                      title="Remove holiday"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Section 3: Emergency Casualty Banner */}
        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-5 shadow-soft space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E7E3DC] dark:border-[#2E2A27]">
            <AlertCircle className="w-4 h-4 text-[#B8643C]" />
            <h3 className="font-serif font-bold text-base text-[#1C1917] dark:text-[#EDEBE6]">
              Public Emergency Notice Banner
            </h3>
          </div>

          <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2]/50 dark:bg-[#24221F]/50 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.emergencyNoticeEnabled}
              onChange={(e) =>
                setSettings({ ...settings, emergencyNoticeEnabled: e.target.checked })
              }
              className="mt-0.5 accent-[#B8643C] w-4 h-4 cursor-pointer"
            />
            <div className="space-y-0.5 text-xs">
              <span className="font-bold text-[#1C1917] dark:text-[#EDEBE6] block">
                Display 24/7 Casualty Top Strip on Public Website
              </span>
              <span className="text-[#6B6A72] dark:text-[#9BA3AF] text-[11px] block">
                Highlights 24/7 Emergency Casualty, Emergency Obstetrics & Level-II NICU at the top of all public pages.
              </span>
            </div>
          </label>
        </div>

        {/* Submit Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="btn-premium px-6 py-2.5 text-xs font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Changes...' : 'Save All Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettingsTab;
