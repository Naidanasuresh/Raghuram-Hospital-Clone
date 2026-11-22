// src/pages/LoginPage.jsx
// Login chooser: exactly two portals — Patient (mobile OTP) and Doctor (email + password).

import React from 'react';
import { motion } from 'framer-motion';
import { UserRound, Stethoscope, ArrowRight, Smartphone, Mail } from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { DemoTag } from '../components/portal/ui';

const OPTIONS = [
  {
    to: '/patient/login',
    icon: UserRound,
    method: Smartphone,
    title: 'Patient Login / Sign up',
    text: 'Sign in with your mobile number and a one-time password. New patients can register and get a UHID.',
    cta: 'Continue with mobile',
  },
  {
    to: '/doctor/login',
    icon: Stethoscope,
    method: Mail,
    title: 'Doctor Login',
    text: 'Consultants sign in with their hospital email and password to manage today’s OPD.',
    cta: 'Continue with email',
  },
];

export const LoginPage = () => {
  const { navigate } = useRouter();
  return (
    <div className="bg-[#FAF7F2] min-h-[70vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="text-center mb-10">
          <DemoTag>Demo portal · data stays in this browser</DemoTag>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#1C1917] tracking-tight mt-4">Welcome back</h1>
          <p className="text-sm sm:text-base text-[#6B6A72] mt-2">Choose how you would like to sign in.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {OPTIONS.map((o, i) => (
            <motion.button
              key={o.to}
              type="button"
              onClick={() => navigate(o.to)}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="surface surface-hover text-left p-6 sm:p-8 group cursor-pointer"
            >
              <span className="w-12 h-12 rounded-2xl bg-[#B8643C]/10 text-[#B8643C] group-hover:bg-[#B8643C] group-hover:text-white flex items-center justify-center transition-colors">
                <o.icon className="w-6 h-6" />
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#1C1917] mt-5">{o.title}</h2>
              <p className="text-sm text-[#6B6A72] mt-1.5 leading-relaxed">{o.text}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#B8643C]">
                <o.method className="w-4 h-4" /> {o.cta}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </span>
            </motion.button>
          ))}
        </div>
        <p className="text-center text-xs text-[#6B6A72] mt-10">
          Hospital staff? <a href="/staff/login" className="font-semibold text-[#B8643C] hover:underline">Staff sign in</a>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
