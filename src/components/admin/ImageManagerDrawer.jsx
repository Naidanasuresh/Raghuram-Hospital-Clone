import React, { useState } from 'react';
import {
  X,
  Camera,
  Upload,
  RefreshCw,
  FileCheck,
  Download,
  AlertCircle,
  HelpCircle,
  FolderOpen,
  Check,
  Copy,
  Layers,
  Sparkles
} from 'lucide-react';
import { useImageContext } from '../../context/ImageContext';
import { IMAGE_REGISTRY } from '../../data/imageRegistry';
import { DOCTORS_DATA } from '../../data/doctorsData';
import SafeImage from '../common/SafeImage';

export const ImageManagerDrawer = () => {
  const {
    isAdminOpen,
    setIsAdminOpen,
    imageOverrides,
    doctorsList,
    replaceImage,
    updateDoctorDetails,
    resetToDefaults,
    previewNotification
  } = useImageContext();

  const [activeTab, setActiveTab] = useState('doctors');
  const [copiedKey, setCopiedKey] = useState(null);
  const [editingDoctorId, setEditingDoctorId] = useState(null);

  if (!isAdminOpen) return null;

  // Handle local file selection to preview
  const handleFileChange = (e, section, key) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const dataUri = loadEvent.target.result;
      replaceImage(section, key, dataUri);
    };
    reader.readAsDataURL(file);
  };

  const copyPathToClipboard = (path, key) => {
    navigator.clipboard?.writeText(path);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  // Export JSON configuration for easy saving
  const handleExportConfig = () => {
    const exportData = {
      doctors: doctorsList,
      overrides: imageOverrides,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sri-raghurama-image-config-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs = [
    { id: 'doctors', label: `Doctors (${doctorsList.length})` },
    { id: 'hospital', label: 'Hospital Campus' },
    { id: 'departments', label: 'Departments' },
    { id: 'facilities', label: 'Facilities' },
    { id: 'services', label: 'Services' },
    { id: 'gallery', label: 'Gallery' }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex justify-end animate-in fade-in">
      <div
        className="w-full max-w-2xl bg-white h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300 border-l border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                Image Replacement & Admin Preview
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
                  Phase 1 Architecture
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Preview uploaded doctor photographs and hospital images live on the site
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAdminOpen(false)}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Floating Notification */}
        {previewNotification && (
          <div className="bg-emerald-600 text-white text-xs px-4 py-2 flex items-center justify-between animate-in fade-in">
            <span>{previewNotification.message}</span>
            <Check className="w-4 h-4" />
          </div>
        )}

        {/* Tabs Bar */}
        <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50 px-4 pt-2 gap-1 scrollbar-none">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 text-xs font-semibold whitespace-nowrap rounded-t-lg transition-colors border-b-2 ${
                activeTab === tab.id
                  ? 'bg-white text-emerald-700 border-emerald-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          
          {/* Top Instructions Banner */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              <FolderOpen className="w-4 h-4 text-emerald-600" />
              How Future Image Replacement Works:
            </div>
            <p>
              1. <strong>Live Preview:</strong> Click <em>"Preview Photo"</em> on any card below to test how your original image looks on the live website.
            </p>
            <p>
              2. <strong>Permanent Production Replace:</strong> Simply place the original file with the exact name indicated (e.g. <code className="bg-slate-200 text-slate-800 px-1 py-0.5 rounded font-mono font-semibold">public/images/doctors/doctor-1.jpg</code>). The website will automatically display it without rewriting any component!
            </p>
          </div>

          {/* TAB 1: DOCTORS REPLACEMENT */}
          {activeTab === 'doctors' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">
                  Doctor Profile Photographs & Mock Data
                </h4>
                <span className="text-xs text-slate-500">
                  {doctorsList.length} Centralized Profiles
                </span>
              </div>

              <div className="space-y-4">
                {doctorsList.map((doc) => {
                  const overrideKey = `doctor.${doc.id}`;
                  const currentPreview = imageOverrides[overrideKey] || doc.imagePath;
                  const isCustom = Boolean(imageOverrides[overrideKey]);

                  return (
                    <div
                      key={doc.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3"
                    >
                      <div className="flex gap-4 items-start">
                        {/* Thumbnail */}
                        <div className="w-20 h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200 relative group">
                          <img
                            src={currentPreview}
                            alt={doc.namePlaceholder}
                            className="w-full h-full object-cover"
                          />
                          {isCustom && (
                            <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white" title="Custom preview active" />
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0 space-y-1 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <h5 className="font-bold text-slate-900 text-sm truncate">
                              {doc.namePlaceholder}
                            </h5>
                            <span className="font-mono text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200 shrink-0">
                              {doc.id}
                            </span>
                          </div>

                          <div className="text-emerald-700 font-medium">
                            {doc.specialization}
                          </div>

                          <div className="text-slate-500 text-[11px] truncate">
                            Credentials: {doc.qualificationPlaceholder}
                          </div>

                          <div className="text-slate-500 text-[11px] truncate">
                            OPD: {doc.availabilityPlaceholder}
                          </div>

                          {/* File path to replace */}
                          <div className="flex items-center gap-2 pt-1">
                            <span className="font-mono text-[10px] text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                              public{doc.imagePath}
                            </span>
                            <button
                              onClick={() => copyPathToClipboard(`public${doc.imagePath}`, doc.id)}
                              className="text-[10px] text-emerald-600 hover:text-emerald-800 flex items-center gap-0.5 font-medium"
                              title="Copy relative file path"
                            >
                              {copiedKey === doc.id ? (
                                <span className="text-emerald-600 font-bold">Copied!</span>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" /> Copy Path
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Actions: Upload Preview / Edit Details */}
                      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <label className="cursor-pointer inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1.5 rounded-lg text-xs transition-colors">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Preview New Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleFileChange(e, 'doctor', doc.id)}
                          />
                        </label>

                        <button
                          onClick={() => setEditingDoctorId(editingDoctorId === doc.id ? null : doc.id)}
                          className="text-xs text-slate-600 hover:text-slate-900 font-medium underline"
                        >
                          {editingDoctorId === doc.id ? 'Close Details Editor' : 'Edit Credentials Placeholder'}
                        </button>
                      </div>

                      {/* Inline Doctor Data Editor (to preview actual doctor information before final code update) */}
                      {editingDoctorId === doc.id && (
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3 mt-2 text-xs">
                          <div className="font-bold text-slate-800">
                            Update Verified Doctor Details (Preview Mode)
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <label className="text-[11px] text-slate-600 block mb-0.5">Doctor Full Name:</label>
                              <input
                                type="text"
                                value={doc.namePlaceholder}
                                onChange={(e) => updateDoctorDetails(doc.id, { namePlaceholder: e.target.value })}
                                className="w-full px-2 py-1.5 rounded border border-slate-300 text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] text-slate-600 block mb-0.5">Degrees / Qualifications:</label>
                              <input
                                type="text"
                                value={doc.qualificationPlaceholder}
                                onChange={(e) => updateDoctorDetails(doc.id, { qualificationPlaceholder: e.target.value })}
                                className="w-full px-2 py-1.5 rounded border border-slate-300 text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] text-slate-600 block mb-0.5">Years of Experience:</label>
                              <input
                                type="text"
                                value={doc.experiencePlaceholder}
                                onChange={(e) => updateDoctorDetails(doc.id, { experiencePlaceholder: e.target.value })}
                                className="w-full px-2 py-1.5 rounded border border-slate-300 text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] text-slate-600 block mb-0.5">Availability / Timings:</label>
                              <input
                                type="text"
                                value={doc.availabilityPlaceholder}
                                onChange={(e) => updateDoctorDetails(doc.id, { availabilityPlaceholder: e.target.value })}
                                className="w-full px-2 py-1.5 rounded border border-slate-300 text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* OTHER TABS: HOSPITAL, DEPARTMENTS, FACILITIES, SERVICES, GALLERY */}
          {activeTab !== 'doctors' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 capitalize">
                  {activeTab} Images Registry
                </h4>
                <span className="text-xs text-slate-500">
                  Target folder: <code className="font-mono">public/images/{activeTab}/</code>
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {Object.keys(IMAGE_REGISTRY[activeTab] || {}).map((itemKey) => {
                  const item = IMAGE_REGISTRY[activeTab][itemKey];
                  const overrideKey = `${activeTab}.${itemKey}`;
                  const currentPreview = imageOverrides[overrideKey] || item.path;
                  const isCustom = Boolean(imageOverrides[overrideKey]);

                  return (
                    <div
                      key={itemKey}
                      className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col sm:flex-row gap-4 items-start justify-between"
                    >
                      <div className="flex gap-3.5 items-start">
                        <div className="w-24 h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200 relative">
                          <img
                            src={currentPreview}
                            alt={item.label}
                            className="w-full h-full object-cover"
                          />
                          {isCustom && (
                            <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white" />
                          )}
                        </div>

                        <div className="space-y-1 text-xs">
                          <h5 className="font-bold text-slate-900 text-sm">
                            {item.label}
                          </h5>
                          <p className="text-slate-500 text-[11px] line-clamp-1">
                            {item.description}
                          </p>
                          <div className="flex items-center gap-2 pt-0.5">
                            <span className="font-mono text-[10px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                              public{item.path}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {item.recommendedSize}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="sm:self-center shrink-0">
                        <label className="cursor-pointer inline-flex items-center gap-1.5 bg-slate-900 hover:bg-emerald-600 text-white font-semibold px-3 py-1.5 rounded-lg text-xs transition-colors">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Preview Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleFileChange(e, activeTab, itemKey)}
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Drawer Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={resetToDefaults}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-red-600 font-semibold px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-red-50 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset All Previews
            </button>
            <button
              onClick={handleExportConfig}
              className="inline-flex items-center gap-1.5 text-emerald-700 hover:text-emerald-800 font-semibold px-3 py-2 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 transition-colors"
              title="Download or Export current doctors & images JSON"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON Config
            </button>
          </div>

          <button
            onClick={() => setIsAdminOpen(false)}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2 rounded-xl transition-colors shadow-sm"
          >
            Apply & Close
          </button>
        </div>

      </div>
    </div>
  );
};

export default ImageManagerDrawer;
