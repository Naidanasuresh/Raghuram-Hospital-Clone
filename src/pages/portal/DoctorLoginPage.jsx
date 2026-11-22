// src/pages/portal/DoctorLoginPage.jsx
// Doctor sign-in with email + password (demo accounts listed for convenience).

import React, { useState } from 'react';
import { Stethoscope, LogIn, Eye, EyeOff, ChevronDown } from 'lucide-react';
import { loginDoctor } from '../../services/portal/auth';
import { DOCTOR_ACCOUNTS } from '../../data/portal/doctorAccounts';
import { getDoctor } from '../../data/portal/doctors';
import { getSpeciality } from '../../data/portal/specialities';
import { useRouter, Link } from '../../context/RouterContext';
import { Card, Button, Field, Input, Alert, DemoTag, cx } from '../../components/portal/ui';

export const DoctorLoginPage = () => {
  const { navigate } = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [listOpen, setListOpen] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) found.email = 'Enter a valid email address.';
    if (!password) found.password = 'Enter your password.';
    setErrors(found);
    setError('');
    if (Object.keys(found).length) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 500));
    try {
      await loginDoctor(email, password);
      navigate('/doctor/dashboard');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="bg-[#FAF7F2] min-h-[70vh]">
      <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
        <Card className="p-6 sm:p-8">
          <span className="w-12 h-12 rounded-2xl bg-[#1C1917] dark:bg-[#D9885F] text-white dark:text-[#141312] flex items-center justify-center mb-4"><Stethoscope className="w-6 h-6" /></span>
          <h1 className="font-serif text-3xl font-bold text-[#1C1917]">Doctor login</h1>
          <p className="text-sm text-[#6B6A72] mt-1 mb-6">Sign in to see appointments assigned to you.</p>
          <form onSubmit={submit} noValidate className="space-y-4">
            <Field label="Email" htmlFor="doc-email" error={errors.email} required>
              <Input id="doc-email" type="email" autoComplete="username" placeholder="name@sriraghurama.demo" value={email} error={errors.email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Password" htmlFor="doc-pass" error={errors.password} required>
              <div className="relative">
                <Input id="doc-pass" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} error={errors.password} onChange={(e) => setPassword(e.target.value)} className="pr-11" />
                <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#6B6A72] hover:text-[#B8643C] cursor-pointer">
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </Field>
            {error && <Alert tone="error">{error}</Alert>}
            <Button type="submit" size="lg" className="w-full" icon={LogIn} loading={busy}>Sign in</Button>
          </form>

          <div className="mt-6 surface-muted">
            <button type="button" onClick={() => setListOpen((o) => !o)} className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left cursor-pointer" aria-expanded={listOpen}>
              <span className="text-xs font-semibold text-[#1C1917] flex items-center gap-2"><DemoTag>Demo</DemoTag> Demo doctor accounts (password shared separately)</span>
              <ChevronDown className={cx('w-4 h-4 text-[#6B6A72] transition-transform', listOpen && 'rotate-180')} />
            </button>
            {listOpen && (
              <ul className="px-2 pb-2 max-h-64 overflow-y-auto custom-scrollbar" data-lenis-prevent>
                {DOCTOR_ACCOUNTS.filter((a) => getDoctor(a.doctorId)?.isActive).map((a) => {
                  const doctor = getDoctor(a.doctorId);
                  return (
                    <li key={a.email}>
                      <button
                        type="button"
                        onClick={() => { setEmail(a.email); setErrors({}); setError(''); }}
                        className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-white dark:hover:bg-[#24221F] cursor-pointer"
                      >
                        <span className="block text-xs font-semibold text-[#1C1917]">{doctor.name} <span className="font-normal text-[#6B6A72]">· {getSpeciality(doctor.specialityId)?.name}</span></span>
                        <span className="block text-[11px] text-[#6B6A72] font-mono">{a.email}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Card>
        <p className="text-center text-xs text-[#6B6A72] mt-6">
          Patient? <Link to="/patient/login" className="font-semibold text-[#B8643C] hover:underline">Patient login</Link>
        </p>
      </div>
    </div>
  );
};

export default DoctorLoginPage;
