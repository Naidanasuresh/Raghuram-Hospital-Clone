// src/components/portal/OtpVerification.jsx
// Two-step simulated OTP: enter mobile -> enter the 6-digit code shown in the demo notice.

import React, { useEffect, useRef, useState } from 'react';
import { Smartphone, KeyRound, ArrowRight, RefreshCw, Pencil } from 'lucide-react';
import { requestOtp, verifyOtp, OTP_RESEND_SECONDS } from '../../services/portal/auth';
import { Button, Field, Input, DemoTag, Alert } from './ui';

export const OtpVerification = ({ initialMobile = '', onVerified, submitLabel = 'Verify & Continue', compact }) => {
  const [mobile, setMobile] = useState(initialMobile);
  const [stage, setStage] = useState('mobile');
  const [code, setCode] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const codeRef = useRef(null);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const onEnter = (action) => (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      action();
    }
  };

  const send = () => {
    setError('');
    try {
      const { code: issued } = requestOtp(mobile);
      setDemoCode(issued);
      setStage('code');
      setCode('');
      setCooldown(OTP_RESEND_SECONDS);
      setTimeout(() => codeRef.current?.focus(), 50);
    } catch (err) {
      setError(err.message);
    }
  };

  const verify = async () => {
    setError('');
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6-digit OTP.');
      return;
    }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 450));
    try {
      verifyOtp(mobile, code);
      onVerified(mobile);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (stage === 'mobile') {
    return (
      <div className="space-y-4">
        <Field label="Mobile number" htmlFor="otp-mobile" error={error} hint={compact ? undefined : 'We’ll send a one-time password to verify this number.'} required>
          <div className="flex">
            <span className="inline-flex items-center px-3 rounded-l-[0.625rem] border border-r-0 border-[#E7E3DC] bg-[#FAF7F2] text-sm text-[#6B6A72] font-medium">+91</span>
            <Input
              id="otp-mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              placeholder="10-digit mobile number"
              value={mobile}
              error={error}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
              onKeyDown={onEnter(send)}
              className="rounded-l-none"
            />
          </div>
        </Field>
        <Button onClick={send} className="w-full" icon={Smartphone} iconRight={ArrowRight}>
          Send OTP
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Alert tone="warning" title="Simulated SMS">
        <span className="flex flex-wrap items-center gap-2">
          Your demo OTP for +91 {mobile} is
          <strong className="font-mono text-base tracking-[0.25em]">{demoCode}</strong>
          <DemoTag>No SMS sent</DemoTag>
        </span>
      </Alert>
      <Field label="Enter OTP" htmlFor="otp-code" error={error} required>
        <Input
          id="otp-code"
          ref={codeRef}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="••••••"
          value={code}
          error={error}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          onKeyDown={onEnter(verify)}
          className="font-mono tracking-[0.5em] text-center text-lg"
        />
      </Field>
      <Button onClick={verify} className="w-full" icon={KeyRound} loading={busy}>
        {submitLabel}
      </Button>
      <div className="flex items-center justify-between text-xs">
        <button type="button" onClick={() => setStage('mobile')} className="inline-flex items-center gap-1 text-[#6B6A72] hover:text-[#B8643C] cursor-pointer">
          <Pencil className="w-3 h-3" /> Change number
        </button>
        <button
          type="button"
          onClick={send}
          disabled={cooldown > 0}
          className="inline-flex items-center gap-1 font-semibold text-[#B8643C] disabled:text-[#6B6A72] disabled:cursor-not-allowed cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" />
          {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
        </button>
      </div>
    </div>
  );
};

export default OtpVerification;
