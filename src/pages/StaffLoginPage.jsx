// src/pages/StaffLoginPage.jsx
// Hospital staff sign-in (Receptionist / Admin). Separate from the public patient & doctor login.
// Demo authentication only — see services/authService.js.

import React, { useState } from 'react';
import { LogIn, Eye, EyeOff, Building2, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter, Link } from '../context/RouterContext';
import NoIndexMeta from '../components/common/NoIndexMeta';
import { Card, Button, Field, Input, Alert } from '../components/portal/ui';

export const StaffLoginPage = () => {
  const { login } = useAuth();
  const { navigate } = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!username.trim()) found.username = 'Enter your username.';
    if (!password) found.password = 'Enter your password.';
    setErrors(found);
    setError('');
    if (Object.keys(found).length) return;
    setBusy(true);
    const res = await login(username, password, remember);
    setBusy(false);
    if (!res.success) {
      setError(res.error);
      return;
    }
    navigate(res.user.role === 'admin' ? '/admin' : '/reception', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col">
      <NoIndexMeta />
      <header className="px-4 sm:px-8 h-16 flex items-center justify-between border-b border-[#E7E3DC] bg-white">
        <Link to="/" className="flex items-center gap-2.5">
          <img src="/images/hospital/logo.png" alt="" className="w-9 h-9 object-contain" />
          <span>
            <span className="block font-serif font-semibold text-[17px] text-[#1C1917] leading-tight">Sri Raghurama Hospitals</span>
            <span className="block text-[10px] uppercase tracking-wider text-[#6B6A72] font-medium">Staff access</span>
          </span>
        </Link>
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-[#6B6A72] hover:text-[#B8643C]">
          <Globe className="w-4 h-4" /> Public site
        </Link>
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md p-6 sm:p-8">
          <span className="w-12 h-12 rounded-2xl bg-[#1C1917] dark:bg-[#D9885F] text-white dark:text-[#141312] flex items-center justify-center mb-4">
            <Building2 className="w-6 h-6" />
          </span>
          <h1 className="font-serif text-3xl font-bold text-[#1C1917]">Reception Desk Sign In</h1>
          <p className="text-sm text-[#6B6A72] mt-1 mb-6">OPD reception queue, appointments, and walk-in tokens.</p>
          <form onSubmit={submit} noValidate className="space-y-4">
            <Field label="Username" htmlFor="staff-user" error={errors.username} required>
              <Input id="staff-user" type="text" autoComplete="username" value={username} error={errors.username} onChange={(e) => setUsername(e.target.value)} />
            </Field>
            <Field label="Password" htmlFor="staff-pass" error={errors.password} required>
              <div className="relative">
                <Input id="staff-pass" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} error={errors.password} onChange={(e) => setPassword(e.target.value)} className="pr-11" />
                <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#6B6A72] hover:text-[#B8643C] cursor-pointer">
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </Field>
            <label className="flex items-center gap-2 text-sm text-[#2A2A2E] cursor-pointer">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="w-4 h-4 accent-[#B8643C]" />
              Keep me signed in on this computer
            </label>
            {error && <Alert tone="error">{error}</Alert>}
            <Button type="submit" size="lg" className="w-full" icon={LogIn} loading={busy}>Sign in to Reception</Button>
          </form>
          <div className="mt-4 pt-4 border-t border-[#E7E3DC] text-center text-xs text-[#6B6A72]">
            Hospital Administrator?{' '}
            <Link to="/admin/login" className="text-[#B8643C] font-semibold hover:underline">
              Go to Admin Login
            </Link>
          </div>
          <p className="text-[11px] text-[#6B6A72] mt-4 leading-relaxed">
            This build uses browser-only demonstration sign-in. It is not production-secure; a hospital deployment needs server-side authentication.
          </p>
        </Card>
      </main>
    </div>
  );
};

export default StaffLoginPage;
