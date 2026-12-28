import React from 'react';

const INK = '#2c211b';

/**
 * Dual-Mode Curious-Learner Avatar:
 * - Daytime (isNight = false): Casual sage-teal crewneck sweater + cream tee + yellow pencil behind ear (Programmer)
 * - Nighttime (isNight = true): Cozy navy-blue striped pajamas + star collar + yellow pencil behind ear (Night Scientist)
 */
export const ScientistAvatar: React.FC<{ className?: string; isNight?: boolean }> = ({
  className = 'h-9 w-9',
  isNight = false,
}) => (
  <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
    <circle
      cx="40"
      cy="40"
      r="36"
      fill={isNight ? '#283254' : '#f7e7c6'}
      stroke={INK}
      strokeWidth="3.5"
    />

    {isNight ? (
      <>
        {/* Cozy Nighttime Striped Pajamas */}
        <path
          d="M15 69 C18 55 27 51 40 51 C53 51 62 55 65 69"
          fill="#3f5185"
          stroke={INK}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <line x1="27" y1="54" x2="27" y2="69" stroke="#c8dbf8" strokeWidth="3.2" />
        <line x1="40" y1="53" x2="40" y2="69" stroke="#c8dbf8" strokeWidth="3.2" />
        <line x1="53" y1="54" x2="53" y2="69" stroke="#c8dbf8" strokeWidth="3.2" />
        {/* Pajama Collar Piping */}
        <path
          d="M31 53 Q40 60 49 53"
          fill="none"
          stroke="#dfeafc"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M31 53 Q40 60 49 53"
          fill="none"
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </>
    ) : (
      <>
        {/* Cozy Daytime Casual Sage-Teal Sweater */}
        <path
          d="M15 69 C18 55 27 51 40 51 C53 51 62 55 65 69"
          fill="#4e9480"
          stroke={INK}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Crisp Cream Crewneck Tee Collar */}
        <path
          d="M31 53 Q40 60 49 53"
          fill="none"
          stroke="#fff5e0"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M31 53 Q40 60 49 53"
          fill="none"
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Casual Crossbody Strap */}
        <line x1="25" y1="53" x2="36" y2="69" stroke="#b67646" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="25" y1="53" x2="36" y2="69" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      </>
    )}

    {/* Little Yellow Pencil Tucked Behind Ear */}
    <g transform="rotate(-28 19 31)">
      <rect x="13" y="21" width="5" height="19" rx="2" fill="#f6c94c" stroke={INK} strokeWidth="2" />
      <rect x="13" y="20" width="5" height="4.5" rx="1.5" fill="#f08b95" stroke={INK} strokeWidth="1.8" />
    </g>

    {/* Fluffy Messy Hair Back */}
    <path
      d="M18 38 C16 20 26 11 40 11 C54 11 64 20 62 38 Z"
      fill="#4e372a"
      stroke={INK}
      strokeWidth="3"
    />
    {/* Cute Head */}
    <circle cx="40" cy="36" r="18" fill="#ffd9b7" stroke={INK} strokeWidth="3" />
    {/* Playful Hair Bangs + Little Cowlick Tuft */}
    <path
      d="M22 31 C25 18 37 15 44 19 C49 14 57 18 58 31 C53 26 48 27 44 24 C38 28 29 25 22 31 Z"
      fill="#4e372a"
      stroke={INK}
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    <path d="M40 13 C42 7 48 8 46 13" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />

    {/* Signature Round Glasses */}
    <circle cx="32" cy="37" r="6.8" fill="#fffdf7" fillOpacity="0.6" stroke={INK} strokeWidth="2.6" />
    <circle cx="48" cy="37" r="6.8" fill="#fffdf7" fillOpacity="0.6" stroke={INK} strokeWidth="2.6" />
    <line x1="38.8" y1="37" x2="41.2" y2="37" stroke={INK} strokeWidth="2.6" />
    {/* Blinking Eyes */}
    <g className="cute-eyes">
      <circle cx="32" cy="37" r="2.4" fill={INK} />
      <circle cx="48" cy="37" r="2.4" fill={INK} />
      <circle cx="33" cy="36" r="0.9" fill="#ffffff" />
      <circle cx="49" cy="36" r="0.9" fill="#ffffff" />
    </g>
    {/* Rosy Cheeks & Happy Curious Smile */}
    <ellipse cx="26" cy="43" rx="3.2" ry="1.8" fill="#f08c7d" opacity="0.65" />
    <ellipse cx="54" cy="43" rx="3.2" ry="1.8" fill="#f08c7d" opacity="0.65" />
    <path d="M35 45 Q40 49.5 45 45" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);
