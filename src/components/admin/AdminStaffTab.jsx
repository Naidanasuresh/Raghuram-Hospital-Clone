/**
 * @file AdminStaffTab.jsx
 * Administrator Staff Accounts Management.
 * Manages roles (Admin vs Receptionist) and account activity states.
 * Self-loading with full service fallback and safe defaults.
 */

import React, { useState, useEffect } from 'react';
import {
  getStaff,
  saveStaff,
  toggleStaffActive,
  deleteStaff
} from '../../services';
import {
  Shield,
  User,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  AlertTriangle,
  Lock,
  RefreshCw
} from 'lucide-react';
import ConfirmModal from './ConfirmModal';

export const AdminStaffTab = ({
  staff: propStaff,
  onSaveStaff,
  onToggleActive,
  onDeleteStaff,
  showToast
}) => {
  const [localStaff, setLocalStaff] = useState(propStaff || []);
  const [loading, setLoading] = useState(!propStaff);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);

  const [confirmData, setConfirmData] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    isDanger: false,
    action: () => {}
  });

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    role: 'receptionist',
    email: '',
    phone: '',
    isActive: true
  });
  const [errors, setErrors] = useState({});

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getStaff();
      setLocalStaff(data || []);
    } catch (err) {
      console.error('Failed to load staff list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!propStaff) {
      loadData();
    } else {
      setLocalStaff(propStaff);
    }

    const handleStorageUpdate = () => {
      if (!propStaff) loadData();
    };
    window.addEventListener('srh_storage_update', handleStorageUpdate);
    return () => window.removeEventListener('srh_storage_update', handleStorageUpdate);
  }, [propStaff]);

  const staff = propStaff || localStaff || [];

  const openAddModal = () => {
    setEditingStaff(null);
    setFormData({
      name: '',
      username: '',
      role: 'receptionist',
      email: '',
      phone: '',
      isActive: true
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingStaff(item);
    setFormData({
      name: item.name || '',
      username: item.username || '',
      role: item.role || 'receptionist',
      email: item.email || '',
      phone: item.phone || '',
      isActive: item.isActive !== false
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!formData.name?.trim() || formData.name.trim().length < 2) {
      errs.name = 'Staff name must be at least 2 characters.';
    }
    if (!formData.username?.trim() || formData.username.trim().length < 3) {
      errs.username = 'Username must be at least 3 characters.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...(editingStaff ? { id: editingStaff.id } : {}),
      ...formData,
      username: formData.username.toLowerCase().trim()
    };

    try {
      if (onSaveStaff) {
        await onSaveStaff(payload);
      } else {
        await saveStaff(payload);
        if (showToast) showToast(`Staff account for ${payload.name} saved.`);
        await loadData();
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Failed to save staff:', err);
      if (showToast) showToast('Failed to save staff account: ' + err.message, 'error');
    }
  };

  const handleToggleActiveClick = (member) => {
    const newStatus = member.isActive === false;
    setConfirmData({
      isOpen: true,
      title: `${newStatus ? 'Activate' : 'Deactivate'} Staff Account?`,
      message: `Are you sure you want to ${
        newStatus ? 'activate' : 'deactivate'
      } access for ${member.name} (${member.username})?`,
      confirmLabel: newStatus ? 'Activate Account' : 'Deactivate Account',
      isDanger: !newStatus,
      action: async () => {
        try {
          if (onToggleActive) {
            await onToggleActive(member.id, newStatus);
          } else {
            await toggleStaffActive(member.id, newStatus);
            if (showToast) showToast(`Account ${member.username} ${newStatus ? 'activated' : 'deactivated'}.`);
            await loadData();
          }
        } catch (err) {
          console.error('Toggle staff error:', err);
        }
      }
    });
  };

  const handleDeleteClick = (member) => {
    setConfirmData({
      isOpen: true,
      title: `Delete Staff Account ${member.name}?`,
      message: `Are you sure you want to permanently delete account ${member.username}?`,
      confirmLabel: 'Delete Account',
      isDanger: true,
      action: async () => {
        try {
          if (onDeleteStaff) {
            await onDeleteStaff(member.id);
          } else {
            await deleteStaff(member.id);
            if (showToast) showToast(`Staff account ${member.username} deleted.`);
            await loadData();
          }
        } catch (err) {
          console.error('Delete staff error:', err);
        }
      }
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E3DC] dark:border-[#2E2A27] pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#B8643C]">
            Identity &amp; Access Governance
          </span>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-0.5">
            Internal Staff Accounts ({staff.length})
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="p-2 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A] text-stone-600 dark:text-stone-300 hover:text-[#B8643C] cursor-pointer"
            title="Refresh Staff"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="btn-premium px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 shadow-soft-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Staff Account</span>
          </button>
        </div>
      </div>

      {/* Security Disclaimer Notice */}
      <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-200 text-xs flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Staff Role Access Controls &amp; Security Notice</p>
          <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
            In Demo Mode, default authentication credentials are configured in your local environment. In production, accounts are bound to enterprise authentication via Supabase Auth with Row-Level Security policies.
          </p>
        </div>
      </div>

      {/* Loading state */}
      {loading && staff.length === 0 && (
        <div className="p-12 text-center text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
          Loading staff accounts...
        </div>
      )}

      {/* Staff Table / Cards */}
      <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl overflow-hidden shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF7F2] dark:bg-[#24221F] border-b border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72] dark:text-[#9BA3AF] uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4 font-bold">Staff Member</th>
                <th className="py-3 px-4 font-bold">Role &amp; Permissions</th>
                <th className="py-3 px-4 font-bold">Contact Info</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E3DC] dark:divide-[#2E2A27]">
              {staff.map((member) => {
                const isActive = member.isActive !== false;
                const isAdmin = member.role === 'admin';

                return (
                  <tr
                    key={member.id}
                    className="hover:bg-[#FAF7F2]/60 dark:hover:bg-[#24221F]/40 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                        {member.name}
                      </div>
                      <div className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] font-mono">
                        @{member.username}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          isAdmin
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                            : 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                        }`}
                      >
                        <Shield className="w-3 h-3" />
                        <span>{member.role}</span>
                      </span>
                    </td>

                    <td className="py-3 px-4 text-[#6B6A72] dark:text-[#9BA3AF]">
                      <div>{member.email || 'No email registered'}</div>
                      <div className="font-mono text-[11px]">{member.phone || '—'}</div>
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          isActive
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                        }`}
                      >
                        {isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleToggleActiveClick(member)}
                          className="p-1.5 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] cursor-pointer"
                          title={isActive ? 'Deactivate account' : 'Activate account'}
                        >
                          {isActive ? <EyeOff className="w-4 h-4 text-stone-500" /> : <Eye className="w-4 h-4 text-emerald-600" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(member)}
                          className="p-1.5 rounded-lg text-stone-600 dark:text-stone-300 hover:text-[#B8643C] hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] cursor-pointer"
                          title="Edit Account Details"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        {member.username !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => handleDeleteClick(member)}
                            className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                            title="Delete Account"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Staff Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E3DC] dark:border-[#2E2A27]">
              <h3 className="font-serif font-bold text-lg text-[#1C1917] dark:text-[#EDEBE6]">
                {editingStaff ? 'Edit Staff Account' : 'Add New Staff Account'}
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
                  Staff Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                />
                {errors.name && <p className="text-red-500 text-[10px] mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  Username (Login Identifier) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="e.g. reception_desk"
                  className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                />
                {errors.username && <p className="text-red-500 text-[10px] mt-1">{errors.username}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                  System Role *
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                >
                  <option value="receptionist">Receptionist (OPD Queue &amp; Tokens Only)</option>
                  <option value="admin">Admin (Full System Management)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="9440123456"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                    Official Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="staff@hospital.com"
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6]"
                  />
                </div>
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
                  Save Account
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

export default AdminStaffTab;
