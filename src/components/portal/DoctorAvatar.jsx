// src/components/portal/DoctorAvatar.jsx
// Shows the hospital doctor's real portrait when available; otherwise an illustrated
// portrait (fictional demo doctors never borrow a real person's photograph).

import React, { useState } from 'react';
import { cx } from './ui';

const PALETTES = [
  ['#F3E4DA', '#B8643C', '#8D5524'],
  ['#E7EEF0', '#2E5E6E', '#C68642'],
  ['#EFE9DF', '#6B4F3A', '#E0AC69'],
  ['#E9E6F2', '#4B3F72', '#A26B3F'],
  ['#E6EFE7', '#3E6B48', '#D1A07A'],
];

const hash = (text) => text.split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const initials = (name) =>
  name
    .replace(/^Dr\.\s*/, '')
    .split(/\s+/)
    .filter((p) => !/^[A-Z]\.?$/.test(p) && !/^[A-Z]\.[A-Z]/.test(p))
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

const Illustration = ({ doctor }) => {
  const [bg, accent, skin] = PALETTES[hash(doctor.id) % PALETTES.length];
  const female = doctor.gender === 'female';
  return (
    <svg viewBox="0 0 200 240" className="w-full h-full" role="img" aria-label={`Illustrated portrait of ${doctor.name}`}>
      <rect width="200" height="240" fill={bg} />
      <circle cx="160" cy="40" r="70" fill={accent} opacity="0.08" />
      <text x="16" y="34" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="26" fontWeight="700" fill={accent} opacity="0.55">
        {initials(doctor.name)}
      </text>
      {female && <path d="M58 108 Q56 50 100 46 Q144 50 142 108 L146 160 L54 160 Z" fill="#2A211C" />}
      <rect x="88" y="126" width="24" height="26" rx="6" fill={skin} />
      <ellipse cx="100" cy="98" rx="34" ry="40" fill={skin} />
      {!female && <path d="M66 92 Q66 56 100 56 Q134 56 134 92 Q126 70 100 72 Q76 72 66 92 Z" fill="#2A211C" />}
      {female && <path d="M66 94 Q70 60 100 60 Q130 60 134 94 Q118 74 100 76 Q82 74 66 94 Z" fill="#2A211C" />}
      <path d="M30 240 Q34 160 100 150 Q166 160 170 240 Z" fill="#FFFFFF" />
      <path d="M100 150 L84 240 M100 150 L116 240" stroke="#E7E3DC" strokeWidth="2" />
      <path d="M88 150 L100 176 L112 150" fill={accent} />
      <path d="M74 160 Q70 200 96 206" stroke="#3F3A36" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="98" cy="207" r="6" fill="#D6D3CD" stroke="#3F3A36" strokeWidth="2.5" />
    </svg>
  );
};

export const DoctorAvatar = ({ doctor, className, rounded = 'rounded-xl' }) => {
  const [failed, setFailed] = useState(false);
  return (
    <div className={cx('relative overflow-hidden bg-[#FAF7F2] shrink-0', rounded, className)}>
      {doctor.image && !failed ? (
        <img
          src={doctor.image}
          alt={doctor.name}
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      ) : (
        <Illustration doctor={doctor} />
      )}
    </div>
  );
};
