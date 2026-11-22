/**
 * @file AdminLoginPage.jsx
 * Dedicated Administrator Login Screen for Sri Raghurama Multi-Specialty Hospital.
 * Accessible at `/admin/login` and shown when unauthenticated users attempt to access `/admin`.
 */

import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Globe,
  Calendar,
  AlertCircle,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter, Link } from '../context/RouterContext';
import NoIndexMeta from '../components/common/NoIndexMeta';
import { Card, Button, Field, Input, Alert } from '../components/portal/ui';

export const AdminLoginPage = () => {
  const { login } = useAuth();
  const { navigate } = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = {};
    if (!username.trim()) validationErrors.username = 'Please enter your admin username.';
    if (!password) validationErrors.password = 'Please enter your admin password.';

    setErrors(validationErrors);
    setErrorMsg('');
    if (Object.keys(validationErrors).length > 0) return;

    try {
      setBusy(true);
      const res = await login(username, password, remember);
      setBusy(false);

      if (!res.success) {
        setErrorMsg(res.error || 'Authentication failed. Please verify your credentials.');
        return;
      }

      // Check if user has administrative privileges
      if (res.user.role !== 'admin') {
        setErrorMsg('This account has Receptionist permissions, not Administrator access. Please use the Reception Desk login screen.');
        return;
      }

      // Successful Admin Authentication -> Redirect to Admin Panel
      navigate('/admin', { replace: true });
    } catch (err) {
      setBusy(false);
      setErrorMsg(err.message || 'An unexpected error occurred during sign-in.');
    }
  };

  const handleFillDemo = () => {
    setUsername('admin');
    setPassword('Admin@123');
    setErrors({});
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#141312] text-[#2A2A2E] dark:text-[#EDEBE6] flex flex-col">
      <NoIndexMeta />

      {/* Top Header */}
      <header className="px-4 sm:px-8 h-16 flex items-center justify-between border-b border-[#E7E3DC] dark:border-[#2E2A27] bg-white dark:bg-[#1E1C1A]">
        <Link to="/" className="flex items-center gap-2.5">
          <img src="/images/hospital/logo.png" alt="Hospital Logo" className="w-9 h-9 object-contain" />
          <span>
            <span className="block font-serif font-semibold text-[17px] text-[#1C1917] dark:text-[#EDEBE6] leading-tight">
              Sri Raghurama Hospitals
            </span>
            <span className="block text-[10px] uppercase tracking-wider text-[#B8643C] font-bold">
              Administration Gateway
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <Link
            to="/staff/login"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B6A72] dark:text-[#9BA3AF] hover:text-[#B8643C] transition-colors"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Reception Desk Login</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B6A72] dark:text-[#9BA3AF] hover:text-[#1C1917] dark:hover:text-[#EDEBE6] transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Public Website</span>
          </Link>
        </div>
      </header>

      {/* Main Admin Login Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-2xl p-6 sm:p-8 shadow-soft-lg space-y-6">
          
          {/* Header Title Section */}
          <div>
            <div className="inline-flex items-center gap-1.5 bg-[#FAF7F2] dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] px-3 py-1 rounded-full text-[11px] font-bold text-[#B8643C] uppercase tracking-wider mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Executive Security Clearance</span>
            </div>

            <h1 className="font-serif text-3xl font-bold text-[#1C1917] dark:text-[#EDEBE6]">
              Admin Login
            </h1>
            <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] mt-1 leading-relaxed">
              Hospital Executive Portal • Prathipadu. Manage doctors, staff roster, master patient directory, appointments, discount coupons, and hospital settings.
            </p>
          </div>

          {/* Error Alert */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="leading-snug">{errorMsg}</div>
            </div>
          )}

          {/* Sign In Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Field label="Admin Username" htmlFor="admin-username" error={errors.username} required>
              <Input
                id="admin-username"
                type="text"
                autoComplete="username"
                placeholder="e.g. admin"
                value={username}
                error={errors.username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </Field>

            <Field label="Admin Password" htmlFor="admin-password" error={errors.password} required>
              <div className="relative">
                <Input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  error={errors.password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#6B6A72] hover:text-[#B8643C] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </Field>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 text-[#2A2A2E] dark:text-[#EDEBE6] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 accent-[#B8643C] rounded"
                />
                <span>Remember this workstation</span>
              </label>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full cursor-pointer shadow-soft"
              icon={LogIn}
              loading={busy}
            >
              Sign In to Admin Dashboard
            </Button>
          </form>

          {/* Quick Demo Credentials Autofill */}
          <div className="pt-4 border-t border-[#E7E3DC] dark:border-[#2E2A27] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B6A72] dark:text-[#9BA3AF]">
                Demo Credentials
              </span>
              <button
                type="button"
                onClick={handleFillDemo}
                className="text-xs text-[#B8643C] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>Auto-fill Admin</span>
              </button>
            </div>

            <div className="p-3 bg-[#FAF7F2] dark:bg-[#24221F] rounded-xl border border-[#E7E3DC] dark:border-[#2E2A27] text-xs space-y-1 font-mono">
              <div className="flex justify-between text-[#6B6A72] dark:text-[#9BA3AF]">
                <span>Username:</span>
                <span className="text-[#1C1917] dark:text-[#EDEBE6] font-bold">admin</span>
              </div>
              <div className="flex justify-between text-[#6B6A72] dark:text-[#9BA3AF]">
                <span>Password:</span>
                <span className="text-[#1C1917] dark:text-[#EDEBE6] font-bold">Admin@123</span>
              </div>
            </div>
          </div>

          {/* Alternative Switch Link */}
          <div className="pt-2 text-center text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
            Looking for OPD Receptionist sign-in?{' '}
            <Link to="/staff/login" className="text-[#B8643C] font-semibold hover:underline inline-flex items-center gap-0.5">
              <span>Go to Reception Desk</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {/* Audit Notice */}
          <p className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] text-center leading-relaxed">
            Restricted access for Sri Raghurama Hospital Administrative Officers only.
            All sign-in attempts are logged in the immutable security audit trail.
          </p>

        </div>
      </main>
    </div>
  );
};

export default AdminLoginPage;
