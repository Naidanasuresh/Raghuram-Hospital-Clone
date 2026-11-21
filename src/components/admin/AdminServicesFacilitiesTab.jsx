/**
 * @file AdminServicesFacilitiesTab.jsx
 * Administrator management for clinical services and hospital medical facilities.
 * Self-loading with full service fallback and safe defaults.
 */

import React, { useState, useEffect } from 'react';
import {
  getServices,
  saveServices,
  getFacilities,
  saveFacilities
} from '../../services';
import {
  Activity,
  Building,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Image as ImageIcon,
  RefreshCw
} from 'lucide-react';
import ConfirmModal from './ConfirmModal';

export const AdminServicesFacilitiesTab = ({
  services: propServices,
  facilities: propFacilities,
  onSaveServices,
  onSaveFacilities,
  showToast
}) => {
  const [localServices, setLocalServices] = useState(propServices || []);
  const [localFacilities, setLocalFacilities] = useState(propFacilities || []);
  const [loading, setLoading] = useState(!propServices || !propFacilities);

  const [activeSubTab, setActiveSubTab] = useState('services'); // 'services' | 'facilities'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [confirmData, setConfirmData] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    isDanger: false,
    action: () => {}
  });

  // Modal form states
  const [title, setTitle] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [badge, setBadge] = useState('');
  const [imagePath, setImagePath] = useState('');
  const [isActive, setIsActive] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sData, fData] = await Promise.all([getServices(), getFacilities()]);
      setLocalServices(sData || []);
      setLocalFacilities(fData || []);
    } catch (err) {
      console.error('Failed to load services & facilities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!propServices || !propFacilities) {
      loadData();
    } else {
      if (propServices) setLocalServices(propServices);
      if (propFacilities) setLocalFacilities(propFacilities);
    }

    const handleStorageUpdate = () => {
      if (!propServices || !propFacilities) loadData();
    };
    window.addEventListener('srh_storage_update', handleStorageUpdate);
    return () => window.removeEventListener('srh_storage_update', handleStorageUpdate);
  }, [propServices, propFacilities]);

  const services = propServices || localServices || [];
  const facilities = propFacilities || localFacilities || [];

  const openAddModal = () => {
    setEditingItem(null);
    setTitle('');
    setShortDesc('');
    setBadge(activeSubTab === 'facilities' ? 'Advanced Care' : 'Specialist Department');
    setImagePath(
      activeSubTab === 'facilities'
        ? '/images/facilities/modular-ot.jpg'
        : '/images/services/normal-delivery.jpg'
    );
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setTitle(item.title || '');
    setShortDesc(item.desc || item.shortDesc || '');
    setBadge(item.badge || item.category || '');
    setImagePath(item.image || item.banner || item.portrait || '/images/hospital/logo.png');
    setIsActive(item.isActive !== false);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      if (activeSubTab === 'services') {
        let updated;
        if (editingItem) {
          updated = services.map((s) =>
            s.id === editingItem.id
              ? { ...s, title, shortDesc, category: badge, banner: imagePath, isActive }
              : s
          );
        } else {
          const newService = {
            id: `srv-${Date.now()}`,
            slug: title.toLowerCase().replace(/\s+/g, '-'),
            title,
            category: badge,
            shortDesc,
            banner: imagePath,
            isActive: true,
            keyServices: ['Comprehensive clinical evaluation', 'Consultant specialist care']
          };
          updated = [...services, newService];
        }

        if (onSaveServices) {
          await onSaveServices(updated);
        } else {
          await saveServices(updated);
          setLocalServices(updated);
          if (showToast) showToast('Services list updated successfully.');
        }
      } else {
        let updated;
        if (editingItem) {
          updated = facilities.map((f) =>
            f.id === editingItem.id
              ? { ...f, title, desc: shortDesc, badge, image: imagePath, isActive }
              : f
          );
        } else {
          const newFacility = {
            id: `fac-${Date.now()}`,
            title,
            desc: shortDesc,
            badge,
            image: imagePath,
            isActive: true,
            highlights: ['Advanced technology', 'Strict infection control', '24/7 readiness']
          };
          updated = [...facilities, newFacility];
        }

        if (onSaveFacilities) {
          await onSaveFacilities(updated);
        } else {
          await saveFacilities(updated);
          setLocalFacilities(updated);
          if (showToast) showToast('Facilities list updated successfully.');
        }
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Failed to save item:', err);
      if (showToast) showToast('Error saving item: ' + err.message, 'error');
    }
  };

  const handleToggleActive = (item) => {
    const newStatus = item.isActive === false;
    setConfirmData({
      isOpen: true,
      title: `${newStatus ? 'Activate' : 'Deactivate'} ${item.title}?`,
      message: `Are you sure you want to set ${item.title} to ${newStatus ? 'Active' : 'Inactive'} on the public site?`,
      confirmLabel: newStatus ? 'Activate' : 'Deactivate',
      isDanger: !newStatus,
      action: async () => {
        try {
          if (activeSubTab === 'services') {
            const updated = services.map((s) =>
              s.id === item.id ? { ...s, isActive: newStatus } : s
            );
            if (onSaveServices) {
              await onSaveServices(updated);
            } else {
              await saveServices(updated);
              setLocalServices(updated);
              if (showToast) showToast(`Service ${item.title} ${newStatus ? 'activated' : 'deactivated'}.`);
            }
          } else {
            const updated = facilities.map((f) =>
              f.id === item.id ? { ...f, isActive: newStatus } : f
            );
            if (onSaveFacilities) {
              await onSaveFacilities(updated);
            } else {
              await saveFacilities(updated);
              setLocalFacilities(updated);
              if (showToast) showToast(`Facility ${item.title} ${newStatus ? 'activated' : 'deactivated'}.`);
            }
          }
        } catch (err) {
          console.error('Toggle active error:', err);
        }
      }
    });
  };

  const currentList = activeSubTab === 'services' ? services : facilities;

  return (
    <div className="space-y-5">
      
      {/* Top Header & Sub-Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E3DC] dark:border-[#2E2A27] pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#B8643C]">
            Clinical Offerings &amp; Infrastructure
          </span>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-0.5">
            Services &amp; Facilities Management
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="p-2 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-stone-600 dark:text-stone-300 hover:text-[#B8643C] cursor-pointer"
            title="Refresh Services & Facilities"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="btn-premium px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 shadow-soft-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New {activeSubTab === 'services' ? 'Service' : 'Facility'}</span>
          </button>
        </div>
      </div>

      {/* Pill Toggle Switcher between Services and Facilities */}
      <div className="flex items-center gap-2 bg-[#FAF7F2] dark:bg-[#24221F] p-1 rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] w-fit">
        <button
          type="button"
          onClick={() => setActiveSubTab('services')}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
            activeSubTab === 'services'
              ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917] shadow-soft-sm'
              : 'text-[#6B6A72] dark:text-[#9BA3AF] hover:text-[#1C1917]'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Clinical Specialties ({services.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('facilities')}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
            activeSubTab === 'facilities'
              ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917] shadow-soft-sm'
              : 'text-[#6B6A72] dark:text-[#9BA3AF] hover:text-[#1C1917]'
          }`}
        >
          <Building className="w-3.5 h-3.5" />
          <span>Hospital Facilities ({facilities.length})</span>
        </button>
      </div>

      {/* Loading state */}
      {loading && currentList.length === 0 && (
        <div className="p-12 text-center text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
          Loading clinical offerings &amp; facilities...
        </div>
      )}

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {currentList.map((item) => {
          const itemActive = item.isActive !== false;
          const displayImg = item.image || item.banner || item.portrait || '/images/facilities/modular-ot.jpg';

          return (
            <div
              key={item.id}
              className={`bg-white dark:bg-[#1E1C1A] border rounded-xl overflow-hidden shadow-soft flex flex-col justify-between transition-all ${
                itemActive
                  ? 'border-[#E7E3DC] dark:border-[#2E2A27]'
                  : 'border-stone-300 dark:border-stone-800 opacity-60 bg-stone-50/50 dark:bg-[#171615]'
              }`}
            >
              {/* Card Image */}
              <div className="relative aspect-video w-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                <img
                  src={displayImg}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = '/images/facilities/modular-ot.jpg';
                  }}
                />
                <span className="absolute top-2.5 left-2.5 bg-black/70 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                  {item.badge || item.category || 'Specialty'}
                </span>
                <span
                  className={`absolute top-2.5 right-2.5 text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                    itemActive
                      ? 'bg-emerald-500 text-white'
                      : 'bg-stone-500 text-white'
                  }`}
                >
                  {itemActive ? 'Active' : 'Hidden'}
                </span>
              </div>

              {/* Card Content */}
              <div className="p-4 space-y-2 flex-1">
                <h3 className="font-serif font-bold text-base text-[#1C1917] dark:text-[#EDEBE6]">
                  {item.title}
                </h3>
                <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] line-clamp-2 leading-relaxed">
                  {item.desc || item.shortDesc}
                </p>
              </div>

              {/* Action Bar */}
              <div className="px-4 py-3 bg-[#FAF7F2]/50 dark:bg-[#24221F]/50 border-t border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleToggleActive(item)}
                  className="text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer text-[#6B6A72] hover:text-[#1C1917]"
                >
                  {itemActive ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Show</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="btn-premium px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {currentList.length === 0 && !loading && (
        <div className="text-center py-12 bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
          No {activeSubTab} registered.
        </div>
      )}

      {/* Edit / Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E3DC] dark:border-[#2E2A27]">
              <h3 className="font-serif font-bold text-lg text-[#1C1917] dark:text-[#EDEBE6]">
                {editingItem ? `Edit ${activeSubTab === 'services' ? 'Service' : 'Facility'}` : `Add New ${activeSubTab === 'services' ? 'Service' : 'Facility'}`}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  Title / Name *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  Category / Badge
                </label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  Image Path (16:9 Aspect Ratio)
                </label>
                <input
                  type="text"
                  value={imagePath}
                  onChange={(e) => setImagePath(e.target.value)}
                  placeholder="/images/facilities/..."
                  className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#6B6A72] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-premium px-5 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmData.isOpen}
        title={confirmData.title}
        message={confirmData.message}
        confirmLabel={confirmData.confirmLabel}
        isDanger={confirmData.isDanger}
        onConfirm={confirmData.action}
        onClose={() => setConfirmData({ ...confirmData, isOpen: false })}
      />

    </div>
  );
};

export default AdminServicesFacilitiesTab;
