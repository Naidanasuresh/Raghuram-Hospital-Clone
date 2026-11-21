// src/pages/portal/PatientRegisterPage.jsx
// Standalone patient registration. Shows the generated UHID on success.

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck, CalendarPlus, LayoutDashboard, Copy } from 'lucide-react';
import { startPatientSession, setActiveUhid } from '../../services/portal/auth';
import { useRouter } from '../../context/RouterContext';
import { usePatientSession } from '../../hooks/usePortal';
import { PatientRegistrationForm } from '../../components/portal/PatientRegistrationForm';
import { Card, Button, InfoRow, useToast } from '../../components/portal/ui';
import { patientAge } from '../../services/portal/patients';

export const PatientRegisterPage = () => {
  const { navigate } = useRouter();
  const { session } = usePatientSession();
  const [registered, setRegistered] = useState(null);
  const toast = useToast();

  const onRegistered = (patient) => {
    if (session?.mobile === patient.mobile) setActiveUhid(patient.uhid);
    else startPatientSession(patient.mobile, patient.uhid);
    setRegistered(patient);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-[#FAF7F2] min-h-[70vh]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        {registered ? (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="p-6 sm:p-10 text-center">
              <span className="mx-auto w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 flex items-center justify-center"><BadgeCheck className="w-8 h-8" /></span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] mt-4">Registration successful</h1>
              <p className="text-sm text-[#6B6A72] mt-1">Please note the UHID for all future visits.</p>
              <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border-2 border-dashed border-[#B8643C]/50 px-6 py-4">
                <div className="text-left">
                  <p className="text-[10px] uppercase tracking-widest text-[#6B6A72] font-semibold">UHID</p>
                  <p className="font-mono text-3xl font-bold tracking-[0.15em] text-[#B8643C]">{registered.uhid}</p>
                </div>
                <button
                  type="button"
                  aria-label="Copy UHID"
                  onClick={() => navigator.clipboard?.writeText(registered.uhid).then(() => toast('UHID copied.'), () => {})}
                  className="w-9 h-9 rounded-lg border border-[#E7E3DC] text-[#6B6A72] hover:text-[#B8643C] flex items-center justify-center cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <div className="max-w-sm mx-auto mt-6 text-left">
                <InfoRow label="Name">{registered.title} {registered.fullName}</InfoRow>
                <InfoRow label="Age / Gender">{patientAge(registered)} · {registered.gender}</InfoRow>
                <InfoRow label="Mobile">+91 {registered.mobile}</InfoRow>
              </div>
              <div className="mt-8 flex flex-wrap justify-center gap-2">
                <Button icon={CalendarPlus} onClick={() => navigate('/specialities')}>Book an appointment</Button>
                <Button variant="outline" icon={LayoutDashboard} onClick={() => navigate('/patient/dashboard')}>Go to dashboard</Button>
              </div>
            </Card>
          </motion.div>
        ) : (
          <Card className="p-6 sm:p-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B8643C]">New patient</p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917] mt-1">Patient registration</h1>
            <p className="text-sm text-[#6B6A72] mt-1 mb-7">
              All fields are required. One mobile number can hold profiles for several family members.
            </p>
            <PatientRegistrationForm
              verifiedMobile={session?.mobile}
              onRegistered={onRegistered}
              onUseExisting={(uhid) => {
                setActiveUhid(uhid);
                navigate('/patient/dashboard');
              }}
            />
          </Card>
        )}
      </div>
    </div>
  );
};

export default PatientRegisterPage;
