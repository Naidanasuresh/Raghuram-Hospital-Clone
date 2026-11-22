/**
 * @file AdminCouponsTab.jsx
 * Administrator Coupon & Voucher Management.
 * Allows hospital administrators to create, edit, toggle active status,
 * and delete promotional discount coupons applied during online OPD checkout.
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Tag,
  Plus,
  Search,
  Filter,
  Check,
  Copy,
  Edit2,
  Trash2,
  AlertCircle,
  Percent,
  IndianRupee,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  RefreshCw,
  X,
  CheckCircle2,
  Calendar,
  HelpCircle
} from 'lucide-react';
import { getCoupons, saveCoupon, toggleCouponActive, deleteCoupon } from '../../services';
import ConfirmModal from './ConfirmModal';

export const AdminCouponsTab = ({ showToast }) => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all | active | inactive
  const [typeFilter, setTypeFilter] = useState('all'); // all | flat | percent
  const [copiedCode, setCopiedCode] = useState(null);

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    type: 'percent',
    value: '',
    appliesTo: 'total',
    minAmount: '',
    maxDiscount: '',
    firstVisitOnly: false,
    active: true,
    description: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Delete confirmation
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    code: null
  });

  const loadCoupons = async () => {
    try {
      setLoading(true);
      const data = await getCoupons();
      setCoupons(data || []);
    } catch (err) {
      console.error('Failed to load coupons:', err);
      showToast?.('Could not load discount coupons.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();

    const handleUpdate = () => {
      loadCoupons();
    };

    window.addEventListener('srh_storage_update', handleUpdate);
    window.addEventListener('srh_portal_change', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('srh_storage_update', handleUpdate);
      window.removeEventListener('srh_portal_change', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  // Filtered coupons
  const filteredCoupons = useMemo(() => {
    return coupons.filter((c) => {
      // Search filter
      const q = searchQuery.trim().toLowerCase();
      if (q && !c.code.toLowerCase().includes(q) && !(c.description || '').toLowerCase().includes(q)) {
        return false;
      }
      // Status filter
      if (statusFilter === 'active' && !c.active) return false;
      if (statusFilter === 'inactive' && c.active) return false;
      // Type filter
      if (typeFilter !== 'all' && c.type !== typeFilter) return false;
      return true;
    });
  }, [coupons, searchQuery, statusFilter, typeFilter]);

  // Statistics
  const stats = useMemo(() => {
    const total = coupons.length;
    const active = coupons.filter((c) => c.active).length;
    const inactive = total - active;
    const percentCount = coupons.filter((c) => c.type === 'percent').length;
    const flatCount = coupons.filter((c) => c.type === 'flat').length;
    return { total, active, inactive, percentCount, flatCount };
  }, [coupons]);

  // Copy code to clipboard
  const handleCopyCode = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingCoupon(null);
    setFormData({
      code: '',
      type: 'percent',
      value: '',
      appliesTo: 'total',
      minAmount: '',
      maxDiscount: '',
      firstVisitOnly: false,
      active: true,
      description: ''
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      appliesTo: coupon.appliesTo || 'total',
      minAmount: coupon.minAmount || '',
      maxDiscount: coupon.maxDiscount || '',
      firstVisitOnly: Boolean(coupon.firstVisitOnly),
      active: Boolean(coupon.active),
      description: coupon.description || ''
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Form Validation
  const validateForm = () => {
    const errors = {};
    const code = (formData.code || '').trim().toUpperCase();
    if (!code) {
      errors.code = 'Coupon code is required.';
    } else if (!/^[A-Z0-9_-]{2,20}$/.test(code)) {
      errors.code = 'Code must be 2–20 characters (letters, numbers, dashes).';
    } else if (!editingCoupon && coupons.some((c) => c.code === code)) {
      errors.code = 'A coupon with this code already exists.';
    }

    const val = Number(formData.value);
    if (formData.value === '' || isNaN(val) || val <= 0) {
      errors.value = 'Discount value must be greater than 0.';
    } else if (formData.type === 'percent' && val > 100) {
      errors.value = 'Percentage discount cannot exceed 100%.';
    }

    if (formData.minAmount !== '' && (isNaN(Number(formData.minAmount)) || Number(formData.minAmount) < 0)) {
      errors.minAmount = 'Minimum amount must be a positive number.';
    }

    if (formData.maxDiscount !== '' && (isNaN(Number(formData.maxDiscount)) || Number(formData.maxDiscount) < 0)) {
      errors.maxDiscount = 'Max discount must be a positive number.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit Add/Edit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      await saveCoupon({
        ...formData,
        code: formData.code.trim().toUpperCase(),
        value: Number(formData.value),
        minAmount: formData.minAmount !== '' ? Number(formData.minAmount) : 0,
        maxDiscount: formData.maxDiscount !== '' ? Number(formData.maxDiscount) : null
      });

      showToast?.(
        editingCoupon
          ? `Coupon ${formData.code.toUpperCase()} updated successfully.`
          : `New coupon ${formData.code.toUpperCase()} created and active!`,
        'success'
      );
      setModalOpen(false);
      loadCoupons();
    } catch (err) {
      console.error('Failed to save coupon:', err);
      showToast?.(err.message || 'Failed to save coupon.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle active status
  const handleToggleActive = async (code) => {
    try {
      const updated = await toggleCouponActive(code);
      showToast?.(
        `Coupon ${code} is now ${updated.active ? 'ACTIVE' : 'INACTIVE'}.`,
        updated.active ? 'success' : 'info'
      );
      loadCoupons();
    } catch (err) {
      console.error('Failed to toggle coupon:', err);
      showToast?.('Failed to update coupon status.', 'error');
    }
  };

  // Confirm delete
  const handleDeleteConfirm = async () => {
    const code = deleteModal.code;
    if (!code) return;

    try {
      await deleteCoupon(code);
      showToast?.(`Coupon ${code} was permanently deleted.`, 'success');
      loadCoupons();
    } catch (err) {
      console.error('Failed to delete coupon:', err);
      showToast?.(err.message || 'Failed to delete coupon.', 'error');
    } finally {
      setDeleteModal({ isOpen: false, code: null });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E3DC] dark:border-[#2E2A27] pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#B8643C]">
            Billing & Patient Incentives
          </span>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-0.5">
            Discount Coupons & Vouchers
          </h2>
          <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] mt-1">
            Create promotional codes and discount rules applied by patients during OPD booking checkout.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadCoupons}
            className="p-2 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72] hover:text-[#1C1917] dark:hover:text-[#EDEBE6] hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] transition-colors cursor-pointer"
            title="Refresh coupon list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#B8643C]' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="btn-premium px-4 py-2 text-xs font-semibold flex items-center gap-1.5 shadow-soft cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Coupon</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft">
          <div className="flex items-center justify-between text-[#6B6A72] dark:text-[#9BA3AF] text-xs">
            <span>Total Coupons</span>
            <Tag className="w-4 h-4 text-[#B8643C]" />
          </div>
          <div className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-1">
            {stats.total}
          </div>
          <div className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5">
            {stats.percentCount} percent • {stats.flatCount} flat
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft">
          <div className="flex items-center justify-between text-[#6B6A72] dark:text-[#9BA3AF] text-xs">
            <span>Active & Usable</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-serif text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">
            {stats.active}
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-500 mt-0.5">
            Available at checkout
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft">
          <div className="flex items-center justify-between text-[#6B6A72] dark:text-[#9BA3AF] text-xs">
            <span>Inactive / Paused</span>
            <ToggleLeft className="w-4 h-4 text-stone-400" />
          </div>
          <div className="font-serif text-2xl font-bold text-stone-600 dark:text-stone-400 mt-1">
            {stats.inactive}
          </div>
          <div className="text-[11px] text-stone-500 mt-0.5">
            Temporarily disabled
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft">
          <div className="flex items-center justify-between text-[#6B6A72] dark:text-[#9BA3AF] text-xs">
            <span>Patient Portal Sync</span>
            <Sparkles className="w-4 h-4 text-amber-600" />
          </div>
          <div className="font-serif text-lg font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-1.5 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Instant</span>
          </div>
          <div className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5">
            Live at /pay/:id
          </div>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-3 shadow-soft flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B6A72]" />
          <input
            type="text"
            placeholder="Search by code or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs px-2.5 py-2 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="text-xs px-2.5 py-2 rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
          >
            <option value="all">All Discount Types</option>
            <option value="percent">Percentage (%)</option>
            <option value="flat">Flat Amount (₹)</option>
          </select>

          {(searchQuery || statusFilter !== 'all' || typeFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setTypeFilter('all');
              }}
              className="text-xs text-[#B8643C] hover:underline px-2 py-1"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Coupons Grid / Cards */}
      {filteredCoupons.length === 0 ? (
        <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-8 text-center space-y-3 shadow-soft">
          <Tag className="w-10 h-10 mx-auto text-stone-300 dark:text-stone-600" />
          <h3 className="font-serif font-bold text-base text-[#1C1917] dark:text-[#EDEBE6]">
            No coupons found
          </h3>
          <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] max-w-sm mx-auto">
            {searchQuery || statusFilter !== 'all' || typeFilter !== 'all'
              ? 'Try modifying your search query or filter selections.'
              : 'No discount coupons have been configured yet. Click "Create Coupon" to add your first discount code.'}
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="btn-premium px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create New Coupon</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredCoupons.map((coupon) => {
            const isPercent = coupon.type === 'percent';
            return (
              <div
                key={coupon.code}
                className={`bg-white dark:bg-[#1E1C1A] border rounded-xl p-5 shadow-soft transition-all space-y-4 flex flex-col justify-between ${
                  coupon.active
                    ? 'border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C]/40'
                    : 'border-stone-200 dark:border-stone-800 opacity-75 bg-stone-50/40 dark:bg-stone-900/20'
                }`}
              >
                {/* Card Top: Code, Discount Badge, Status */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm bg-stone-100 dark:bg-stone-800 text-[#1C1917] dark:text-[#EDEBE6] px-2.5 py-1 rounded-md border border-stone-200 dark:border-stone-700 tracking-wider">
                        {coupon.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(coupon.code)}
                        className="p-1 text-stone-400 hover:text-[#B8643C] transition-colors"
                        title="Copy coupon code"
                      >
                        {copiedCode === coupon.code ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        coupon.active
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
                      }`}
                    >
                      {coupon.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  {/* Discount Value Display */}
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-2xl font-bold text-[#B8643C]">
                      {isPercent ? `${coupon.value}% OFF` : `₹${coupon.value} FLAT`}
                    </span>
                    <span className="text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
                      applies to {coupon.appliesTo === 'opd' ? 'OPD Fee' : 'Total Bill'}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] leading-relaxed line-clamp-2">
                    {coupon.description || 'No special conditions.'}
                  </p>

                  {/* Conditions Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {coupon.minAmount ? (
                      <span className="text-[10px] font-medium bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-900/40">
                        Min. bill ₹{coupon.minAmount}
                      </span>
                    ) : null}

                    {coupon.maxDiscount ? (
                      <span className="text-[10px] font-medium bg-blue-50 dark:bg-blue-950/30 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-900/40">
                        Max discount ₹{coupon.maxDiscount}
                      </span>
                    ) : null}

                    {coupon.firstVisitOnly ? (
                      <span className="text-[10px] font-medium bg-purple-50 dark:bg-purple-950/30 text-purple-800 dark:text-purple-300 px-2 py-0.5 rounded border border-purple-200 dark:border-purple-900/40">
                        1st Visit Only
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Card Bottom: Action Buttons */}
                <div className="pt-3 border-t border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(coupon.code)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#6B6A72] hover:text-[#1C1917] dark:hover:text-[#EDEBE6] transition-colors cursor-pointer"
                    title={coupon.active ? 'Disable this coupon' : 'Enable this coupon'}
                  >
                    {coupon.active ? (
                      <>
                        <ToggleRight className="w-5 h-5 text-emerald-600" />
                        <span className="text-[11px]">Enabled</span>
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="w-5 h-5 text-stone-400" />
                        <span className="text-[11px]">Disabled</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(coupon)}
                      className="p-1.5 text-stone-500 hover:text-[#B8643C] hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
                      title="Edit coupon parameters"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteModal({ isOpen: true, code: coupon.code })}
                      className="p-1.5 text-stone-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
                      title="Delete coupon permanently"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Coupon Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative w-full max-w-lg bg-white dark:bg-[#1E1C1A] rounded-2xl shadow-soft-lg border border-[#E7E3DC] dark:border-[#2E2A27] p-6 space-y-5 my-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E3DC] dark:border-[#2E2A27]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-center text-[#B8643C]">
                  <Tag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-[#1C1917] dark:text-[#EDEBE6]">
                    {editingCoupon ? `Edit Coupon: ${editingCoupon.code}` : 'Create New Promotional Coupon'}
                  </h3>
                  <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                    Applies discount at patient checkout
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Row 1: Code and Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] mb-1">
                    Coupon Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    disabled={Boolean(editingCoupon)}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. FESTIVE20"
                    className="w-full px-3 py-2 text-xs font-mono uppercase rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C] disabled:opacity-60"
                  />
                  {formErrors.code && (
                    <p className="text-[11px] text-rose-600 mt-1">{formErrors.code}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] mb-1">
                    Discount Type <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Value and Applies To */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] mb-1">
                    Discount Value {formData.type === 'percent' ? '(%)' : '(₹)'} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={formData.type === 'percent' ? '100' : '5000'}
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    placeholder={formData.type === 'percent' ? 'e.g. 15' : 'e.g. 100'}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
                  />
                  {formErrors.value && (
                    <p className="text-[11px] text-rose-600 mt-1">{formErrors.value}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] mb-1">
                    Applies To <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.appliesTo}
                    onChange={(e) => setFormData({ ...formData, appliesTo: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
                  >
                    <option value="total">Total Bill (Consultation + OPD)</option>
                    <option value="opd">OPD Registration Fee Only</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Minimum Bill and Max Discount Cap */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] mb-1">
                    Minimum Bill Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.minAmount}
                    onChange={(e) => setFormData({ ...formData, minAmount: e.target.value })}
                    placeholder="Optional (e.g. 300)"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
                  />
                  {formErrors.minAmount && (
                    <p className="text-[11px] text-rose-600 mt-1">{formErrors.minAmount}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] mb-1">
                    Maximum Discount Cap (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.maxDiscount}
                    onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                    placeholder="Optional (e.g. 200)"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
                  />
                  {formErrors.maxDiscount && (
                    <p className="text-[11px] text-rose-600 mt-1">{formErrors.maxDiscount}</p>
                  )}
                </div>
              </div>

              {/* Row 4: Description */}
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#EDEBE6] mb-1">
                  Description / Patient Terms
                </label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g. 15% off bills of ₹500 or more, up to ₹200."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-1 focus:ring-[#B8643C]"
                />
              </div>

              {/* Toggles */}
              <div className="pt-2 border-t border-[#E7E3DC] dark:border-[#2E2A27] space-y-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-[#1C1917] dark:text-[#EDEBE6]">
                  <input
                    type="checkbox"
                    checked={formData.firstVisitOnly}
                    onChange={(e) => setFormData({ ...formData, firstVisitOnly: e.target.checked })}
                    className="rounded border-[#E7E3DC] text-[#B8643C] focus:ring-[#B8643C]"
                  />
                  <span>First-time UHID visit only (disallow for return visits)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs text-[#1C1917] dark:text-[#EDEBE6]">
                  <input
                    type="checkbox"
                    checked={formData.active}
                    onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                    className="rounded border-[#E7E3DC] text-[#B8643C] focus:ring-[#B8643C]"
                  />
                  <span>Coupon is active and available immediately at checkout</span>
                </label>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#E7E3DC] dark:border-[#2E2A27]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72] hover:text-[#1C1917] dark:hover:text-[#EDEBE6] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-premium px-5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {submitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingCoupon ? 'Update Coupon' : 'Create Coupon'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title={`Delete Coupon: ${deleteModal.code}`}
        message={`Are you sure you want to permanently delete coupon "${deleteModal.code}"? Patients will no longer be able to use this promo code during booking. This action cannot be undone.`}
        confirmLabel="Delete Coupon"
        cancelLabel="Cancel"
        isDanger={true}
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteModal({ isOpen: false, code: null })}
      />
    </div>
  );
};

export default AdminCouponsTab;
