/**
 * @file AdminDashboardPage.jsx
 * Comprehensive Administrator Portal for Sri Raghurama Multi Speciality Hospital.
 * Accessible ONLY to staff authenticated with the 'admin' role.
 * 
 * Features:
 * - Real-time Overview KPIs & Doctor Load Summary
 * - Doctor Management (Add, Edit, Deactivate, Image Selection)
 * - Hospital Information Management (Contacts, Emergency strip, Timings, Maps)
 * - Clinical Services & Facilities Management
 * - Staff Roster & Role Access Controls
 * - Full Appointment Management & CSV Export
 * - Reports, Visual Charts & Capacity Analytics
 * - Immutable Security Audit Trail Viewer
 * - Clinic Operational Settings & Holiday Calendar
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import NoIndexMeta from '../components/common/NoIndexMeta';
import {
  LayoutDashboard,
  Users,
  Building2,
  Activity,
  ShieldCheck,
  CalendarCheck,
  BarChart3,
  History,
  Settings,
  Calendar,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Info,
  RefreshCw,
  CalendarClock,
  Tag,
  Stethoscope
} from 'lucide-react';

// Tab components
import AdminOverviewTab from '../components/admin/AdminOverviewTab';
import AdminDoctorsTab from '../components/admin/AdminDoctorsTab';
import AdminPatientsTab from '../components/admin/AdminPatientsTab';
import AdminCouponsTab from '../components/admin/AdminCouponsTab';
import AdminHospitalInfoTab from '../components/admin/AdminHospitalInfoTab';
import AdminServicesFacilitiesTab from '../components/admin/AdminServicesFacilitiesTab';
import AdminStaffTab from '../components/admin/AdminStaffTab';
import AdminAppointmentsTab from '../components/admin/AdminAppointmentsTab';
import AdminReportsTab from '../components/admin/AdminReportsTab';
import AdminAuditLogTab from '../components/admin/AdminAuditLogTab';
import AdminSettingsTab from '../components/admin/AdminSettingsTab';
import FollowUpManagement from '../components/followup/FollowUpManagement';

/**
 * Defensive Error Boundary preventing tab runtime errors from taking down the whole dashboard.
 */
class AdminTabErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Admin Tab Render Error caught by Boundary:', error, errorInfo);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.activeTab !== this.props.activeTab && this.state.hasError) {
      this.setState({ hasError: false, error: null });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 rounded-xl bg-white dark:bg-[#1E1C1A] border border-rose-200 dark:border-rose-900 shadow-soft space-y-4">
          <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <div>
              <h3 className="font-serif font-bold text-base">Module Rendering Error</h3>
              <p className="text-xs text-stone-600 dark:text-stone-300">
                An unexpected error occurred while rendering this administrative module.
              </p>
            </div>
          </div>
          <pre className="p-3 rounded-lg bg-stone-100 dark:bg-stone-900 text-xs text-stone-800 dark:text-stone-200 font-mono overflow-x-auto">
            {this.state.error?.message || 'Unknown error'}
          </pre>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, error: null })}
            className="btn-premium px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            Retry Loading Module
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export const AdminDashboardPage = ({ onNavigate }) => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'doctors', label: 'Specialist Doctors', icon: Stethoscope },
    { id: 'patients', label: 'Patient Directory', icon: Users },
    { id: 'appointments', label: 'All Appointments', icon: CalendarCheck },
    { id: 'coupons', label: 'Discount Coupons', icon: Tag },
    { id: 'followups', label: 'Follow-up Reminders', icon: CalendarClock },
    { id: 'staff', label: 'Staff Accounts', icon: ShieldCheck },
    { id: 'hospital', label: 'Hospital Profile', icon: Building2 },
    { id: 'services', label: 'Services & Facilities', icon: Activity },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'audit', label: 'Audit Trail', icon: History },
    { id: 'settings', label: 'Clinic Settings', icon: Settings }
  ];

  const handleTabSelect = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <AdminOverviewTab onNavigateTab={handleTabSelect} onNavigate={onNavigate} />;
      case 'doctors':
        return <AdminDoctorsTab showToast={showToast} />;
      case 'patients':
        return <AdminPatientsTab showToast={showToast} />;
      case 'appointments':
        return <AdminAppointmentsTab showToast={showToast} />;
      case 'coupons':
        return <AdminCouponsTab showToast={showToast} />;
      case 'followups':
        return <FollowUpManagement userRole="admin" showToast={showToast} />;
      case 'staff':
        return <AdminStaffTab showToast={showToast} />;
      case 'hospital':
        return <AdminHospitalInfoTab showToast={showToast} />;
      case 'services':
        return <AdminServicesFacilitiesTab showToast={showToast} />;
      case 'reports':
        return <AdminReportsTab />;
      case 'audit':
        return <AdminAuditLogTab />;
      case 'settings':
        return <AdminSettingsTab showToast={showToast} />;
      default:
        return <AdminOverviewTab onNavigateTab={handleTabSelect} onNavigate={onNavigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] dark:bg-[#141312] text-[#2A2A2E] dark:text-[#EDEBE6]">
      <NoIndexMeta />

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-card text-xs font-semibold animate-fade-in-up bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27]">
          {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
          {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
          {toast.type === 'info' && <Info className="w-4 h-4 text-[#B8643C] shrink-0" />}
          <span className="text-[#1C1917] dark:text-[#EDEBE6]">{toast.message}</span>
        </div>
      )}

      {/* Top Application Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#1E1C1A]/95 backdrop-blur-md border-b border-[#E7E3DC] dark:border-[#2E2A27] px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Hospital Brand & Mobile Menu Button */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-[#1C1917] dark:text-[#EDEBE6] hover:bg-[#FAF7F2] dark:hover:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="w-9 h-9 rounded-lg bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-center p-1 shrink-0">
              <img
                src="/images/hospital/logo.png"
                alt="Sri Raghurama Logo"
                className="w-full h-full object-contain"
              />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif font-bold text-sm sm:text-base text-[#1C1917] dark:text-[#EDEBE6] leading-tight">
                  Sri Raghurama
                </h1>
                <span className="text-[10px] font-bold bg-[#B8643C] text-white px-1.5 py-0.5 rounded uppercase tracking-wider">
                  Admin
                </span>
              </div>
              <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                Multi Speciality Hospital • Prathipadu
              </p>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Receptionist switch link */}
            <button
              type="button"
              onClick={() => onNavigate('/reception')}
              className="hidden sm:inline-flex items-center gap-1.5 btn-premium-outline px-3 py-1.5 text-xs font-semibold cursor-pointer"
              title="Open OPD Reception desk"
            >
              <Calendar className="w-3.5 h-3.5 text-[#B8643C]" />
              <span>Reception Desk</span>
            </button>

            {/* Public Site preview */}
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#6B6A72] dark:text-[#9BA3AF] hover:text-[#1C1917] dark:hover:text-[#EDEBE6] transition-colors cursor-pointer"
              title="Open public website"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </button>

            {/* User profile & Logout */}
            <div className="flex items-center gap-2 pl-2 border-l border-[#E7E3DC] dark:border-[#2E2A27]">
              <div className="hidden sm:block text-right">
                <div className="text-xs font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                  {user?.name || 'Administrator'}
                </div>
                <div className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] uppercase">
                  {user?.role}
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="p-2 text-stone-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
                title="Sign out of Admin Dashboard"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Desktop Sidebar (lg:col-span-3) */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-20 max-h-[calc(100vh-5.5rem)] overflow-y-auto space-y-3 pr-1">
          <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-3 shadow-soft space-y-1">
            <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF]">
              Hospital Administration
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabSelect(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917] shadow-soft-sm'
                      : 'text-[#2A2A2E] dark:text-[#EDEBE6] hover:bg-[#FAF7F2] dark:hover:bg-[#24221F]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#B8643C]' : 'text-[#6B6A72]'}`} />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
                </button>
              );
            })}
          </div>

          {/* Quick Info Box in Sidebar */}
          <div className="bg-gradient-to-br from-[#FAF7F2] to-amber-50/40 dark:from-[#1E1C1A] dark:to-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-[#B8643C] font-bold text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Real-Time Sync</span>
            </div>
            <p className="text-[#6B6A72] dark:text-[#9BA3AF] text-[11px] leading-relaxed">
              Updates made to doctors, facilities, and contact numbers instantly propagate to the public website and reception queue.
            </p>
          </div>
        </aside>

        {/* Mobile Navigation Drawer Overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-4/5 max-w-xs bg-white dark:bg-[#1E1C1A] h-full shadow-2xl p-4 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E7E3DC] dark:border-[#2E2A27]">
                  <div className="flex items-center gap-2">
                    <img
                      src="/images/hospital/logo.png"
                      alt="Sri Raghurama Logo"
                      className="w-6 h-6 object-contain"
                    />
                    <span className="font-serif font-bold text-sm text-[#1C1917] dark:text-[#EDEBE6]">
                      Admin Navigation
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-lg text-stone-500 hover:text-stone-800"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleTabSelect(item.id)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          isActive
                            ? 'bg-[#1C1917] text-white dark:bg-[#FAF7F2] dark:text-[#1C1917]'
                            : 'text-[#2A2A2E] dark:text-[#EDEBE6] hover:bg-[#FAF7F2] dark:hover:bg-[#24221F]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-[#B8643C]' : 'text-[#6B6A72]'}`} />
                          <span>{item.label}</span>
                        </div>
                        {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E7E3DC] dark:border-[#2E2A27] space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('/reception');
                  }}
                  className="w-full btn-premium-outline py-2 text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4 text-[#B8643C]" />
                  <span>Switch to Reception</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="w-full py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Content Area (lg:col-span-9) protected by Error Boundary */}
        <main className="lg:col-span-9 space-y-6 min-w-0">
          <AdminTabErrorBoundary activeTab={activeTab}>
            {renderActiveTabContent()}
          </AdminTabErrorBoundary>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
