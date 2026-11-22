/**
 * @file ProtectedRoute.jsx
 * Route guard enforcing role permissions for internal hospital dashboards.
 * 
 * Rules:
 * 1. Unauthenticated users -> Redirected to /login with return target.
 * 2. Admin role -> Allowed access to both /admin and /reception.
 * 3. Receptionist role -> Allowed access ONLY to /reception.
 *    If receptionist navigates to /admin -> Redirected to /reception with an unauthorized alert.
 */

import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, ShieldAlert, ArrowRight } from 'lucide-react';
import NoIndexMeta from './NoIndexMeta';

export const ProtectedRoute = ({ requiredRole, children, onNavigate }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] dark:bg-[#141312]">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-3 border-[#B8643C] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-[#6B6A72] font-medium">Verifying session...</p>
        </div>
      </div>
    );
  }

  // 1. Not authenticated -> redirect to login
  if (!isAuthenticated || !user) {
    const isTargetAdmin = requiredRole === 'admin';
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF7F2] dark:bg-[#141312] p-4">
        <NoIndexMeta />
        <div className="max-w-md w-full bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-6 sm:p-8 shadow-soft text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-300 text-amber-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-serif text-xl font-bold text-[#1C1917] dark:text-[#EDEBE6]">
              {isTargetAdmin ? 'Admin Login Required' : 'Authentication Required'}
            </h3>
            <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] mt-1 leading-relaxed">
              {isTargetAdmin
                ? 'Please sign in with your hospital administrator account to access the administration panel.'
                : 'Please sign in with a staff account to access this internal hospital dashboard.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(isTargetAdmin ? '/admin/login' : '/staff/login')}
            className="w-full min-h-[44px] btn-premium-accent inline-flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer"
          >
            <span>{isTargetAdmin ? 'Go to Admin Login' : 'Go to Staff Login'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // 2. Receptionist trying to access /admin -> unauthorized redirect to /reception
  if (requiredRole === 'admin' && user.role !== 'admin') {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF7F2] dark:bg-[#141312]">
        <NoIndexMeta />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white dark:bg-[#1E1C1A] border border-red-200 dark:border-red-900/50 rounded-xl p-6 sm:p-8 shadow-soft text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-red-50 dark:bg-red-950/40 border border-red-300 text-red-600 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-red-600 uppercase tracking-wider">
                Access Restricted
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-1">
                Admin Privileges Required
              </h3>
              <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] mt-2 leading-relaxed">
                You are currently signed in as <strong>{user.username}</strong> ({user.name}) with the{' '}
                <span className="font-semibold text-[#B8643C]">Receptionist</span> role. Receptionist accounts do not have permission to access the Hospital Administration Panel.
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
              <button
                type="button"
                onClick={() => onNavigate('/reception')}
                className="w-full sm:w-auto min-h-[44px] btn-premium-accent px-5 py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <span>Return to Receptionist Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Authorized -> Render dashboard
  return <>{children}</>;
};

export default ProtectedRoute;
