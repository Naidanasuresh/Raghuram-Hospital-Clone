/**
 * @file DemoBanner.jsx
 * Prominent top warning banner required across all internal dashboard screens.
 * Clearly communicates that the application is running in an unauthenticated / demo state.
 */

import React from 'react';
import { AlertTriangle, LogOut, User, Shield, Stethoscope, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const DemoBanner = ({ onNavigate }) => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    if (onNavigate) {
      onNavigate('/login');
    } else {
      window.location.href = '/login';
    }
  };

  return (
    <div className="bg-amber-500 text-stone-950 px-3 sm:px-4 py-2 border-b border-amber-600 shadow-sm text-xs font-medium">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Warning Badge & Notice */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 bg-amber-950 text-amber-200 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shrink-0">
            <AlertTriangle className="w-3 h-3 text-amber-300" />
            <span>Prototype</span>
          </span>
          <span className="font-semibold text-amber-950">
            DEMO MODE: Not secure. Do not use real patient data.
          </span>
        </div>

        {/* User Info & Quick Action Controls */}
        <div className="flex items-center gap-3 shrink-0 ml-auto">
          {user && (
            <div className="flex items-center gap-1.5 text-stone-900 bg-amber-400/80 px-2.5 py-1 rounded border border-amber-600/30">
              <User className="w-3.5 h-3.5 text-amber-950" />
              <span className="font-bold">{user.username}</span>
              <span className="text-[10px] uppercase font-bold tracking-wide bg-amber-900 text-white px-1.5 py-0.5 rounded">
                {user.role}
              </span>
            </div>
          )}

          {/* Role switcher for Admin */}
          {user?.role === 'admin' && (
            <div className="hidden md:flex items-center gap-1 text-[11px]">
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('/admin')}
                className="hover:underline font-semibold text-stone-900 px-1.5 py-0.5 rounded"
              >
                Admin Panel
              </button>
              <span>|</span>
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('/reception')}
                className="hover:underline font-semibold text-stone-900 px-1.5 py-0.5 rounded"
              >
                Receptionist View
              </button>
            </div>
          )}

          {/* Return to Public Site */}
          <button
            type="button"
            onClick={() => onNavigate ? onNavigate('/') : (window.location.href = '/')}
            className="inline-flex items-center gap-1 text-stone-900 hover:text-black font-semibold text-[11px] hover:underline"
            title="View public website"
          >
            <ArrowLeft className="w-3 h-3" />
            <span className="hidden sm:inline">Public Site</span>
          </button>

          {/* Logout Button */}
          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 bg-stone-900 hover:bg-stone-800 text-white px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer"
              title="Sign out of demo session"
            >
              <LogOut className="w-3 h-3 text-amber-400" />
              <span>Logout</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DemoBanner;
