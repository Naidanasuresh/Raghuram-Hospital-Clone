// src/pages/portal/PatientLoginPage.jsx
// Patient sign-in with mobile + simulated OTP, then pick one of the UHIDs on that number.

import React from 'react';
import { UserRound, UserPlus, ArrowRight, ChevronRight } from 'lucide-react';
import { startPatientSession, setActiveUhid, endPatientSession } from '../../services/portal/auth';
import { getPatientsByMobile, patientAge } from '../../services/portal/patients';
import { DEMO_PATIENT_MOBILE } from '../../services/portal/seed';
import { useRouter, Link } from '../../context/RouterContext';
import { usePatientSession } from '../../hooks/usePortal';
import { OtpVerification } from '../../components/portal/OtpVerification';
import { Card, Button, Alert } from '../../components/portal/ui';

export const PatientLoginPage = () => {
  const { navigate, path } = useRouter();
  const { session, profiles } = usePatientSession();

  // When shown as a guard on a deep link (e.g. /patient/appointments/6xxxxxx), stay on that URL.
  const onVerified = (mobile) => {
    const found = getPatientsByMobile(mobile);
    startPatientSession(mobile, found.length === 1 ? found[0].uhid : null);
    if (found.length === 0) navigate('/patient/register');
    else if (found.length === 1 && path === '/patient/login') navigate('/patient/dashboard');
  };

  return (
    <div className="bg-[#FAF7F2] min-h-[70vh]">
      <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
        <Card className="p-6 sm:p-8">
          {!session ? (
            <>
              <span className="w-12 h-12 rounded-2xl bg-[#B8643C]/10 text-[#B8643C] flex items-center justify-center mb-4"><UserRound className="w-6 h-6" /></span>
              <h1 className="font-serif text-3xl font-bold text-[#1C1917]">Patient login</h1>
              <p className="text-sm text-[#6B6A72] mt-1 mb-6">Existing and new patients start here. We’ll find every profile registered on your number.</p>
              <OtpVerification onVerified={onVerified} />
              <Alert tone="info" className="mt-6">
                Try the demo patient <strong>{DEMO_PATIENT_MOBILE}</strong> (two family profiles with past visits), or any new number to sign up.
              </Alert>
            </>
          ) : (
            <>
              <h1 className="font-serif text-3xl font-bold text-[#1C1917]">{profiles.length ? 'Select a profile' : 'No profiles yet'}</h1>
              <p className="text-sm text-[#6B6A72] mt-1 mb-6">
                {profiles.length ? `Profiles registered on +91 ${session.mobile}` : `+91 ${session.mobile} is verified. Register a patient to get a UHID.`}
              </p>
              <div className="space-y-2.5">
                {profiles.map((p) => (
                  <button
                    key={p.uhid}
                    type="button"
                    onClick={() => { setActiveUhid(p.uhid); navigate('/patient/dashboard'); }}
                    className="surface surface-hover w-full text-left p-4 flex items-center gap-3 cursor-pointer group"
                  >
                    <span className="w-10 h-10 rounded-full bg-[#B8643C]/10 text-[#B8643C] flex items-center justify-center shrink-0"><UserRound className="w-5 h-5" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-[#1C1917] truncate">{p.title} {p.fullName}</span>
                      <span className="block text-xs text-[#6B6A72]">UHID {p.uhid} · {patientAge(p)} · {p.gender}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#6B6A72] group-hover:text-[#B8643C]" />
                  </button>
                ))}
              </div>
              <div className="mt-5 flex flex-col gap-2">
                <Button variant="outline" icon={UserPlus} onClick={() => navigate('/patient/register')}>Register a new family member</Button>
                <button type="button" onClick={endPatientSession} className="text-xs text-[#6B6A72] hover:text-[#B8643C] cursor-pointer py-2">
                  Use a different mobile number
                </button>
              </div>
            </>
          )}
        </Card>
        <p className="text-center text-xs text-[#6B6A72] mt-6">
          Are you a doctor? <Link to="/doctor/login" className="font-semibold text-[#B8643C] hover:underline">Doctor login <ArrowRight className="w-3 h-3 inline" /></Link>
        </p>
      </div>
    </div>
  );
};

export default PatientLoginPage;
