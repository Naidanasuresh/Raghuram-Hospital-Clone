/**
 * @file LoginPage.jsx
 * Demo login screen for staff members (Admin & Receptionist).
 * 
 * ⚠️ DEMO AUTHENTICATION:
 * This login is strictly for local prototype demonstration using client-side .env credentials.
 * NEVER enter real production passwords or sensitive patient credentials.
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, User, Shield, AlertTriangle, ArrowRight, ArrowLeft, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import NoIndexMeta from '../components/common/NoIndexMeta';
import { DEMO_CREDENTIALS } from '../services/authService';

export const LoginPage = ({ onNavigate, redirectAfterLogin }) => {
  const { login, loading } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const res = await login(username, password, rememberMe);
    if (res.success) {
      if (redirectAfterLogin) {
        onNavigate(redirectAfterLogin);
      } else if (res.user.role === 'admin') {
        onNavigate('/admin');
      } else {
        onNavigate('/reception');
      }
    } else {
      setError(res.error || 'Authentication failed. Please verify credentials.');
    }
  };

  const fillCredentials = (role) => {
    if (role === 'admin') {
      setUsername(DEMO_CREDENTIALS.admin.username);
      setPassword(DEMO_CREDENTIALS.admin.password);
    } else {
      setUsername(DEMO_CREDENTIALS.receptionist.username);
      setPassword(DEMO_CREDENTIALS.receptionist.password);
    }
    setError('');
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#FAF7F2] dark:bg-[#141312] text-[#2A2A2E] dark:text-[#EDEBE6]">
      <NoIndexMeta />

      {/* Top Demo Warning Strip */}
      <div className="bg-amber-500 text-stone-950 px-4 py-2 border-b border-amber-600 text-xs font-semibold text-center flex items-center justify-center gap-2">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-950 shrink-0" />
        <span>DEMO MODE: Not secure. Do not use real patient data.</span>
      </div>

      {/* Main Login Box */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-2xl p-6 sm:p-8 shadow-soft-lg space-y-6">
          
          {/* Hospital Header & Logo */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] flex items-center justify-center mx-auto p-1.5 shadow-soft-sm">
              <img
                src="/images/hospital/logo.png"
                alt="Sri Raghurama Multi Speciality Hospital"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6]">
                Staff Portal Sign In
              </h2>
              <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5">
                Sri Raghurama Multi Speciality Hospital • Prathipadu
              </p>
            </div>
          </div>

          {/* Quick Demo Credentials Autofill Pill Bar */}
          <div className="p-3 bg-[#FAF7F2] dark:bg-[#24221F] rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#B8643C]">
              <span>Quick Demo Autofill:</span>
              <span className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] lowercase font-normal">(tap to test)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillCredentials('admin')}
                className="p-2 rounded-lg bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C] text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#1C1917] dark:text-[#EDEBE6] group-hover:text-[#B8643C]">
                  <Shield className="w-3 h-3 text-[#B8643C]" />
                  <span>Admin</span>
                </div>
                <div className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5">
                  Full management access
                </div>
              </button>

              <button
                type="button"
                onClick={() => fillCredentials('receptionist')}
                className="p-2 rounded-lg bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] hover:border-[#B8643C] text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#1C1917] dark:text-[#EDEBE6] group-hover:text-[#B8643C]">
                  <User className="w-3 h-3 text-[#B8643C]" />
                  <span>Receptionist</span>
                </div>
                <div className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5">
                  OPD & tokens only
                </div>
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#6B6A72] absolute left-3 top-3.5" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin or receptionist"
                  className="w-full text-xs pl-9 pr-3 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF] mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6B6A72] absolute left-3 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Demo password"
                  className="w-full text-xs pl-9 pr-10 py-2.5 min-h-[44px] rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:ring-2 focus:ring-[#B8643C]/20 focus:border-[#B8643C]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-[#6B6A72] hover:text-[#1C1917] dark:hover:text-[#EDEBE6]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#E7E3DC] text-[#B8643C] focus:ring-[#B8643C]"
                />
                <span className="text-[#6B6A72] dark:text-[#9BA3AF]">Keep demo session active</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] btn-premium-accent inline-flex items-center justify-center gap-2 text-xs font-semibold shadow-soft-sm cursor-pointer"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In to Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Return to Public Site */}
          <div className="pt-2 border-t border-[#E7E3DC] dark:border-[#2E2A27] text-center">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 text-xs text-[#6B6A72] dark:text-[#9BA3AF] hover:text-[#B8643C] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Public Hospital Website</span>
            </button>
          </div>

        </div>
      </div>

      {/* Footer Info */}
      <div className="p-4 text-center text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
        Sri Raghurama Multi Speciality Hospital • Prathipadu (near Kakinada), Andhra Pradesh
      </div>
    </div>
  );
};

export default LoginPage;
