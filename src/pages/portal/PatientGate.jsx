// src/pages/portal/PatientGate.jsx
// Renders children only for a patient session whose verified mobile owns the record.

import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { startPatientSession } from '../../services/portal/auth';
import { getPatientsByMobile } from '../../services/portal/patients';
import { OtpVerification } from '../../components/portal/OtpVerification';
import { Card, Alert } from '../../components/portal/ui';

export const PatientGate = ({ session, requiredMobile, children }) => {
  const [error, setError] = useState('');
  if (session && (!requiredMobile || session.mobile === requiredMobile)) return children;

  return (
    <Card className="max-w-md mx-auto p-6 sm:p-8">
      <span className="w-12 h-12 rounded-2xl bg-[#B8643C]/10 text-[#B8643C] flex items-center justify-center mb-4">
        <Lock className="w-5 h-5" />
      </span>
      <h1 className="font-serif text-2xl font-bold text-[#1C1917]">Verify it’s you</h1>
      <p className="text-sm text-[#6B6A72] mt-1 mb-5">
        {session
          ? 'This record belongs to a different mobile number. Sign in with the mobile number used for booking.'
          : 'Sign in with the mobile number used for booking to continue.'}
      </p>
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      <OtpVerification
        onVerified={(mobile) => {
          if (requiredMobile && mobile !== requiredMobile) {
            setError('This mobile number does not match the booking.');
            return;
          }
          startPatientSession(mobile, getPatientsByMobile(mobile)[0]?.uhid || null);
        }}
      />
    </Card>
  );
};

export default PatientGate;
