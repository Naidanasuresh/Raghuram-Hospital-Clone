// src/pages/patient/PatientProfile.jsx

import React, { useState } from 'react';
import { UserRound, Pencil, Save, UserPlus, BadgeCheck, Users } from 'lucide-react';
import {
  TITLES, GENDERS, MARITAL_STATUSES, updatePatient, patientAge,
} from '../../services/portal/patients';
import { setActiveUhid } from '../../services/portal/auth';
import { calculateAge, formatDate, formatDateTime, todayKey } from '../../services/portal/dates';
import { useRouter } from '../../context/RouterContext';
import {
  Card, CardHeader, Button, Field, Input, Select, Textarea, InfoRow, Alert, PageTitle, useToast, cx,
} from '../../components/portal/ui';

const EditForm = ({ patient, onDone }) => {
  const [form, setForm] = useState({ ...patient, title: patient.title || 'Mr.', gender: patient.gender || 'Male', maritalStatus: patient.maritalStatus || 'Single' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const toast = useToast();
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const age = form.dateOfBirth ? calculateAge(form.dateOfBirth) : null;

  const save = (e) => {
    e.preventDefault();
    try {
      updatePatient(patient.uhid, form);
      toast('Profile updated.');
      onDone();
    } catch (err) {
      setErrors(err.fields || {});
      setError(err.message);
    }
  };

  return (
    <form onSubmit={save} noValidate className="p-5 sm:p-6 space-y-4">
      <div className="grid sm:grid-cols-6 gap-4">
        <Field label="Title" htmlFor="pf-title" error={errors.title} required className="sm:col-span-2">
          <Select id="pf-title" value={form.title} onChange={set('title')} error={errors.title}>{TITLES.map((t) => <option key={t}>{t}</option>)}</Select>
        </Field>
        <Field label="Full name" htmlFor="pf-name" error={errors.fullName} required className="sm:col-span-4">
          <Input id="pf-name" type="text" value={form.fullName} onChange={set('fullName')} error={errors.fullName} maxLength={60} />
        </Field>
        <Field label="Date of birth" htmlFor="pf-dob" error={errors.dateOfBirth} hint={age ? `Age: ${age.years} years ${age.months} months` : undefined} required className="sm:col-span-3">
          <Input id="pf-dob" type="date" max={todayKey()} value={form.dateOfBirth} onChange={set('dateOfBirth')} error={errors.dateOfBirth} />
        </Field>
        <Field label="Gender" htmlFor="pf-gender" error={errors.gender} required className="sm:col-span-3">
          <Select id="pf-gender" value={form.gender} onChange={set('gender')} error={errors.gender}>{GENDERS.map((g) => <option key={g}>{g}</option>)}</Select>
        </Field>
        <Field label="Marital status" htmlFor="pf-ms" error={errors.maritalStatus} required className="sm:col-span-3">
          <Select id="pf-ms" value={form.maritalStatus} onChange={set('maritalStatus')} error={errors.maritalStatus}>{MARITAL_STATUSES.map((m) => <option key={m}>{m}</option>)}</Select>
        </Field>
        <Field label="Pincode" htmlFor="pf-pin" error={errors.pincode} required className="sm:col-span-3">
          <Input id="pf-pin" type="text" inputMode="numeric" maxLength={6} value={form.pincode} onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) }))} error={errors.pincode} />
        </Field>
        <Field label="Address" htmlFor="pf-addr" error={errors.address} required className="sm:col-span-6">
          <Textarea id="pf-addr" rows={2} value={form.address} onChange={set('address')} error={errors.address} maxLength={250} />
        </Field>
      </div>
      <p className="text-xs text-[#6B6A72]">The mobile number and UHID cannot be changed.</p>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="flex gap-2">
        <Button type="submit" icon={Save}>Save changes</Button>
        <Button variant="outline" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  );
};

export const PatientProfile = ({ patient, profiles }) => {
  const { navigate } = useRouter();
  const [editing, setEditing] = useState(false);

  return (
    <div className="space-y-6">
      <PageTitle eyebrow="Patient portal" title="My Profile" subtitle="Registration details for the active UHID." />
      {patient.profileIncomplete && (
        <Alert tone="warning" title="Profile registered at the reception desk">Please add your date of birth, marital status, pincode and address using Edit.</Alert>
      )}
      <Card>
        <CardHeader
          icon={UserRound}
          title={`${patient.title} ${patient.fullName}`}
          subtitle={`UHID ${patient.uhid} · Registered ${formatDateTime(patient.createdAt)}`}
          action={!editing && <Button size="sm" variant="outline" icon={Pencil} onClick={() => setEditing(true)}>Edit</Button>}
        />
        {editing ? (
          <EditForm patient={patient} onDone={() => setEditing(false)} />
        ) : (
          <div className="p-5 sm:p-6 grid sm:grid-cols-2 gap-x-10">
            <InfoRow label="UHID"><span className="font-mono">{patient.uhid}</span></InfoRow>
            <InfoRow label="Mobile"><span className="inline-flex items-center gap-1">+91 {patient.mobile}<BadgeCheck className="w-3.5 h-3.5 text-emerald-600" /></span></InfoRow>
            <InfoRow label="Date of birth">{patient.dateOfBirth ? formatDate(patient.dateOfBirth) : 'Not recorded'}</InfoRow>
            <InfoRow label="Age">{patientAge(patient)}</InfoRow>
            <InfoRow label="Gender">{patient.gender}</InfoRow>
            <InfoRow label="Marital status">{patient.maritalStatus || 'Not recorded'}</InfoRow>
            <InfoRow label="Pincode">{patient.pincode || 'Not recorded'}</InfoRow>
            <InfoRow label="Address">{patient.address || 'Not recorded'}</InfoRow>
          </div>
        )}
      </Card>

      <Card>
        <CardHeader
          icon={Users}
          title="Profiles on this mobile number"
          subtitle="Each family member has a separate UHID and medical history."
          action={<Button size="sm" icon={UserPlus} onClick={() => navigate('/patient/register')}>Add member</Button>}
        />
        <ul className="p-3 grid sm:grid-cols-2 gap-2">
          {profiles.map((p) => (
            <li key={p.uhid}>
              <button
                type="button"
                onClick={() => { setActiveUhid(p.uhid); setEditing(false); }}
                className={cx('w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer', p.uhid === patient.uhid ? 'border-[#B8643C] bg-[#B8643C]/5' : 'border-[#E7E3DC] hover:border-[#B8643C]/50')}
              >
                <span className="block text-sm font-semibold text-[#1C1917]">{p.title} {p.fullName}</span>
                <span className="block text-xs text-[#6B6A72]">UHID {p.uhid} · {patientAge(p)} · {p.gender}</span>
                {p.uhid === patient.uhid && <span className="chip mt-1.5 bg-[#B8643C] text-white !py-px">Active</span>}
              </button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
};

export default PatientProfile;
