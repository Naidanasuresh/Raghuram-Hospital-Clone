// src/components/portal/PatientRegistrationForm.jsx
// New patient registration. Mobile must be OTP-verified (or come from a verified session).
// On success a unique 9-digit UHID is issued by the service.

import React, { useMemo, useState } from 'react';
import { UserPlus, BadgeCheck, ShieldCheck } from 'lucide-react';
import {
  TITLES, GENDERS, MARITAL_STATUSES, validatePatient, registerPatient, getPatientsByMobile,
} from '../../services/portal/patients';
import { calculateAge, todayKey } from '../../services/portal/dates';
import { Button, Field, Input, Select, Textarea, Alert } from './ui';
import OtpVerification from './OtpVerification';

const TITLE_GENDER = { 'Mr.': 'Male', Master: 'Male', 'Mrs.': 'Female', 'Ms.': 'Female', Miss: 'Female' };

const EMPTY = {
  title: '', fullName: '', dateOfBirth: '', gender: '', maritalStatus: '', mobile: '', pincode: '', address: '',
};

export const PatientRegistrationForm = ({ verifiedMobile, onRegistered, onUseExisting, submitLabel = 'Register & Generate UHID' }) => {
  const [form, setForm] = useState({ ...EMPTY, mobile: verifiedMobile || '' });
  const [mobileVerified, setMobileVerified] = useState(Boolean(verifiedMobile));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);

  const age = useMemo(() => (form.dateOfBirth ? calculateAge(form.dateOfBirth) : null), [form.dateOfBirth]);
  const existingProfiles = mobileVerified ? getPatientsByMobile(form.mobile) : [];

  const set = (key) => (e) => {
    const value = e.target.value;
    const next = { ...form, [key]: value };
    if (key === 'title' && TITLE_GENDER[value] && !form.gender) next.gender = TITLE_GENDER[value];
    setForm(next);
    if (touched) setErrors(validatePatient(next));
  };

  const submit = async (e) => {
    e.preventDefault();
    setTouched(true);
    setFormError(null);
    const found = validatePatient(form);
    setErrors(found);
    if (Object.keys(found).length) {
      setFormError({ message: 'Please correct the highlighted fields.' });
      return;
    }
    if (!mobileVerified) {
      setFormError({ message: 'Verify the mobile number with OTP before registering.' });
      return;
    }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 400));
    try {
      const patient = registerPatient(form);
      onRegistered(patient);
    } catch (err) {
      setErrors(err.fields || {});
      setFormError({ message: err.message, existingUhid: err.existingUhid });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
        <Field label="Title" htmlFor="reg-title" error={errors.title} required className="sm:col-span-2">
          <Select id="reg-title" value={form.title} onChange={set('title')} error={errors.title}>
            <option value="">Select</option>
            {TITLES.map((t) => <option key={t}>{t}</option>)}
          </Select>
        </Field>
        <Field label="Full name" htmlFor="reg-name" error={errors.fullName} required className="sm:col-span-4">
          <Input id="reg-name" type="text" autoComplete="name" placeholder="As on ID proof" value={form.fullName} onChange={set('fullName')} error={errors.fullName} maxLength={60} />
        </Field>
        <Field label="Date of birth" htmlFor="reg-dob" error={errors.dateOfBirth} required className="sm:col-span-3">
          <Input id="reg-dob" type="date" max={todayKey()} min="1900-01-01" value={form.dateOfBirth} onChange={set('dateOfBirth')} error={errors.dateOfBirth} />
        </Field>
        <Field label="Age (auto-calculated)" htmlFor="reg-age" className="sm:col-span-3">
          <Input id="reg-age" type="text" readOnly tabIndex={-1} value={age ? `${age.years} years ${age.months} months` : ''} placeholder="From date of birth" className="bg-[#FAF7F2]" />
        </Field>
        <Field label="Gender" htmlFor="reg-gender" error={errors.gender} required className="sm:col-span-3">
          <Select id="reg-gender" value={form.gender} onChange={set('gender')} error={errors.gender}>
            <option value="">Select</option>
            {GENDERS.map((g) => <option key={g}>{g}</option>)}
          </Select>
        </Field>
        <Field label="Marital status" htmlFor="reg-marital" error={errors.maritalStatus} required className="sm:col-span-3">
          <Select id="reg-marital" value={form.maritalStatus} onChange={set('maritalStatus')} error={errors.maritalStatus}>
            <option value="">Select</option>
            {MARITAL_STATUSES.map((m) => <option key={m}>{m}</option>)}
          </Select>
        </Field>
        <Field label="Pincode" htmlFor="reg-pin" error={errors.pincode} required className="sm:col-span-2">
          <Input id="reg-pin" type="text" inputMode="numeric" maxLength={6} placeholder="6 digits" value={form.pincode}
            onChange={(e) => set('pincode')({ target: { value: e.target.value.replace(/\D/g, '').slice(0, 6) } })} error={errors.pincode} />
        </Field>
        <Field label="Address" htmlFor="reg-address" error={errors.address} required className="sm:col-span-4">
          <Textarea id="reg-address" rows={2} className="min-h-[44px]" placeholder="House no., street, village / town, district" value={form.address} onChange={set('address')} error={errors.address} maxLength={250} />
        </Field>
      </div>

      <div className="surface-muted p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck className="w-4 h-4 text-[#B8643C]" />
          <p className="text-sm font-semibold text-[#1C1917]">Mobile verification</p>
        </div>
        {mobileVerified ? (
          <div className="space-y-3">
            <p className="inline-flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-300 font-medium">
              <BadgeCheck className="w-4 h-4" /> +91 {form.mobile} verified
            </p>
            {existingProfiles.length > 0 && (
              <p className="text-xs text-[#6B6A72]">
                {existingProfiles.length} profile{existingProfiles.length > 1 ? 's' : ''} already on this number:{' '}
                {existingProfiles.map((p) => `${p.title} ${p.fullName}`).join(', ')}. You can add another family member.
              </p>
            )}
          </div>
        ) : (
          <div className="max-w-sm">
            <OtpVerification
              compact
              initialMobile={form.mobile}
              submitLabel="Verify mobile"
              onVerified={(mobile) => {
                setForm((f) => ({ ...f, mobile }));
                setMobileVerified(true);
                setErrors((er) => ({ ...er, mobile: undefined }));
              }}
            />
            {errors.mobile && <p className="text-xs text-red-600 mt-2">{errors.mobile}</p>}
          </div>
        )}
      </div>

      {formError && (
        <Alert tone="error" title={formError.message}>
          {formError.existingUhid && onUseExisting && (
            <button type="button" onClick={() => onUseExisting(formError.existingUhid)} className="underline font-semibold cursor-pointer">
              Use the existing profile (UHID {formError.existingUhid})
            </button>
          )}
        </Alert>
      )}

      <Button type="submit" size="lg" icon={UserPlus} loading={busy} disabled={!mobileVerified} className="w-full sm:w-auto">
        {submitLabel}
      </Button>
    </form>
  );
};

export default PatientRegistrationForm;
