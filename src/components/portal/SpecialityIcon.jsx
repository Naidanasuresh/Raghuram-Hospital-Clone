// src/components/portal/SpecialityIcon.jsx

import React from 'react';
import { HeartPulse, Brain, Bone, Sparkles, Stethoscope } from 'lucide-react';

const ICONS = { HeartPulse, Brain, Bone, Sparkles, Stethoscope };

export const SpecialityIcon = ({ speciality, className = 'w-5 h-5' }) => {
  const Icon = ICONS[speciality.icon] || Stethoscope;
  return <Icon className={className} />;
};

export default SpecialityIcon;
