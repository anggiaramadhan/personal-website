import React, { useState } from 'react';
import { motion } from 'motion/react';

const INK = '#2c211b';

/**
 * Compact Cartoon Scientist Avatar — used as your personal identity icon
 * in the top navbar, About Me profile header, and blog author badge.
 */
export const ScientistAvatar: React.FC<{ className?: string }> = ({ className = 'h-9 w-9' }) => (
  <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
    <circle cx="40" cy="40" r="36" fill="#f7e7c6" stroke={INK} strokeWidth="3.5" />
    {/* Little Lab Coat Shoulders */}
    <path
      d="M15 69 C18 55 27 51 40 51 C53 51 62 55 65 69"
      fill="#fffdf7"
      stroke={INK}
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    {/* Cute Teal Bowtie */}
    <path
      d="M34 55 L40 58 L34 61 Z M46 55 L40 58 L46 61 Z"
      fill="#529a86"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="40" cy="58" r="2.2" fill="#e2b453" stroke={INK} strokeWidth="1.6" />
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
    {/* Round Vintage Glasses */}
    <circle cx="32" cy="37" r="6.8" fill="#fffdf7" fillOpacity="0.6" stroke={INK} strokeWidth="2.6" />
    <circle cx="48" cy="37" r="6.8" fill="#fffdf7" fillOpacity="0.6" stroke={INK} strokeWidth="2.6" />
    <line x1="38.8" y1="37" x2="41.2" y2="37" stroke={INK} strokeWidth="2.6" />
    {/* Eyes */}
    <g className="cute-eyes">
      <circle cx="32" cy="37" r="2.4" fill={INK} />
      <circle cx="48" cy="37" r="2.4" fill={INK} />
      <circle cx="33" cy="36" r="0.9" fill="#ffffff" />
      <circle cx="49" cy="36" r="0.9" fill="#ffffff" />
    </g>
    {/* Rosy Cheeks & Happy Smile */}
    <ellipse cx="26" cy="43" rx="3.2" ry="1.8" fill="#f08c7d" opacity="0.65" />
    <ellipse cx="54" cy="43" rx="3.2" ry="1.8" fill="#f08c7d" opacity="0.65" />
    <path d="M35 45 Q40 49.5 45 45" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

/**
 * Full Cute Cartoon Scientist Mascot standing behind the antique wooden desk!
 * Waves happily on hover/click, wears round glasses, vintage bowtie,
 * and an oversized pocketed lab coat with pens & a glowing mini vial.
 */
export const ScientistMascot: React.FC<{
  excited?: boolean;
  onGreet: () => void;
}> = ({ excited = false, onGreet }) => {
  const [hovered, setHovered] = useState(false);
  const isHappy = hovered || excited;

  return (
    <motion.button
      type="button"
      onClick={onGreet}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
      className="group relative flex cursor-pointer flex-col items-center focus:outline-none"
      aria-label="Meet the Scientist — Open About Me"
    >
      {/* Subtle floating "Hi!" tag on hover */}
      <motion.span
        initial={false}
        animate={{ opacity: hovered ? 1 : 0, y: hovered ? -6 : 4, scale: hovered ? 1 : 0.85 }}
        transition={{ duration: 0.18 }}
        className="cartoon-pill pointer-events-none absolute -top-5 -right-8 z-20 rounded-full bg-amber-200! px-3 py-0.5 font-display text-xs font-bold text-[#2c211b]!"
      >
        That&apos;s me! 👋
      </motion.span>

      <svg
        viewBox="0 0 210 205"
        className="h-[178px] w-[184px] overflow-visible sm:h-[205px] sm:w-[210px]"
      >
        {/* Gentle Breathing Torso + Head Group */}
        <motion.g
          animate={{ y: [0, -3.5, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Left Waving Arm (waves playfully when hovered or excited!) */}
          <motion.g
            animate={
              isHappy
                ? { rotate: [0, -16, 12, -12, 0] }
                : { rotate: [0, -3, 0] }
            }
            transition={{
              duration: isHappy ? 0.9 : 3.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ originX: '54px', originY: '148px' }}
          >
            {/* Lab coat sleeve */}
            <path
              d="M54 148 C34 142 22 126 26 108 C28 98 42 98 44 109 C46 118 52 126 62 132 Z"
              fill="#fdfaf0"
              stroke={INK}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Cute waving cartoon hand */}
            <circle cx="34" cy="100" r="10.5" fill="#ffd9b7" stroke={INK} strokeWidth="3.2" />
            <circle cx="24" cy="95" r="3.5" fill="#ffd9b7" stroke={INK} strokeWidth="2.4" />
          </motion.g>

          {/* Right Arm Resting Comfortably on the Desk */}
          <path
            d="M154 146 C172 152 178 172 170 192 H146 Z"
            fill="#fdfaf0"
            stroke={INK}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <ellipse cx="160" cy="190" rx="12" ry="8.5" fill="#ffd9b7" stroke={INK} strokeWidth="3.2" />

          {/* Oversized Vintage Lab Coat Body */}
          <path
            d="M54 134 C56 114 74 106 105 106 C136 106 154 114 156 134 L164 198 H46 Z"
            fill="#fdfaf0"
            stroke={INK}
            strokeWidth="3.6"
            strokeLinejoin="round"
          />

          {/* Warm Sweater Vest Underneath Coat */}
          <path
            d="M84 112 L105 154 L126 112 Z"
            fill="#c98b5b"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Cream Shirt Collar */}
          <path
            d="M91 110 L105 127 L119 110"
            fill="#fff8e8"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />

          {/* Lab Coat Lapels */}
          <path
            d="M84 112 L71 135 L88 145 L105 156"
            fill="#f5eedc"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M126 112 L139 135 L122 145 L105 156"
            fill="#f5eedc"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Coat Center Line + Vintage Brass Buttons */}
          <line x1="105" y1="156" x2="105" y2="196" stroke={INK} strokeWidth="2.8" />
          <circle cx="96" cy="171" r="3" fill="#e2b453" stroke={INK} strokeWidth="2" />
          <circle cx="96" cy="186" r="3" fill="#e2b453" stroke={INK} strokeWidth="2" />

          {/* Cute Coat Breast Pocket with Pens & Mini Potion Vial */}
          <rect x="121" y="156" width="24" height="20" rx="4" fill="#f3ebd6" stroke={INK} strokeWidth="2.6" />
          {/* Little Fountain Pen */}
          <line x1="128" y1="156" x2="126" y2="145" stroke="#d97757" strokeWidth="4" strokeLinecap="round" />
          <line x1="128" y1="156" x2="126" y2="145" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
          {/* Mini Green Test Tube peeking out */}
          <rect x="134" y="143" width="6" height="14" rx="3" fill="#86efac" stroke={INK} strokeWidth="2" />

          {/* Vintage Teal Bowtie */}
          <path
            d="M93 121 L105 127 L93 133 Z M117 121 L105 127 L117 133 Z"
            fill="#4d937e"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <circle cx="105" cy="127" r="4" fill="#e2b453" stroke={INK} strokeWidth="2.4" />

          {/* Neck */}
          <rect x="96" y="96" width="18" height="16" rx="6" fill="#f5c6a0" stroke={INK} strokeWidth="3" />

          {/* Cute Ears */}
          <circle cx="62" cy="68" r="9.5" fill="#ffd9b7" stroke={INK} strokeWidth="3.2" />
          <circle cx="148" cy="68" r="9.5" fill="#ffd9b7" stroke={INK} strokeWidth="3.2" />

          {/* Back Fluffy Hair */}
          <path
            d="M58 68 C52 34 74 15 105 15 C136 15 158 34 152 68 C149 82 142 86 135 84 H75 C68 86 61 82 58 68 Z"
            fill="#4e372a"
            stroke={INK}
            strokeWidth="3.6"
            strokeLinejoin="round"
          />

          {/* Cute Round Cartoon Face */}
          <ellipse cx="105" cy="68" rx="42" ry="39" fill="#ffd9b7" stroke={INK} strokeWidth="3.6" />

          {/* Fluffy Scientist Hair Bangs + Signature Messy Cowlicks */}
          <path
            d="M62 60 C64 31 85 20 107 24 C122 18 145 30 148 59 C139 49 130 50 123 44 C115 52 96 52 87 43 C79 51 70 50 62 60 Z"
            fill="#4e372a"
            stroke={INK}
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          {/* Bouncy Top Hair Cowlick */}
          <path
            d="M101 21 C103 8 117 7 114 19 C119 11 127 14 122 23"
            fill="#4e372a"
            stroke={INK}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Subtle Raised Eyebrows */}
          <path d="M79 52 Q87 48 94 52" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M116 52 Q123 48 131 52" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />

          {/* Signature Round Vintage Glasses */}
          <g>
            <circle cx="87" cy="69" r="14.5" fill="#fffdf6" fillOpacity="0.58" stroke={INK} strokeWidth="3.4" />
            <circle cx="123" cy="69" r="14.5" fill="#fffdf6" fillOpacity="0.58" stroke={INK} strokeWidth="3.4" />
            {/* Brass Bridge & Side Arms */}
            <path d="M101.5 69 Q105 66 108.5 69" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
            <line x1="63" y1="67" x2="72.5" y2="68" stroke={INK} strokeWidth="3" strokeLinecap="round" />
            <line x1="137.5" y1="68" x2="147" y2="67" stroke={INK} strokeWidth="3" strokeLinecap="round" />
            {/* Cute Diagonal Glass Shines */}
            <path d="M78 62 L83 59" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.9" />
            <path d="M114 62 L119 59" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.9" />
          </g>

          {/* Expressive Blinking Cartoon Eyes */}
          <g className="cute-eyes">
            {isHappy ? (
              <>
                <path d="M81 70 Q87 63 93 70" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
                <path d="M117 70 Q123 63 129 70" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="87" cy="69" r="4.6" fill={INK} />
                <circle cx="123" cy="69" r="4.6" fill={INK} />
                <circle cx="88.8" cy="67.2" r="1.7" fill="#ffffff" />
                <circle cx="124.8" cy="67.2" r="1.7" fill="#ffffff" />
              </>
            )}
          </g>

          {/* Rosy Cheeks */}
          <ellipse cx="73" cy="82" rx="6.5" ry="3.6" fill="#f08c7d" opacity="0.6" />
          <ellipse cx="137" cy="82" rx="6.5" ry="3.6" fill="#f08c7d" opacity="0.6" />

          {/* Cute Little Nose & Warm Curious Smile */}
          <path d="M104 75 Q107 77 104 79" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
          <path
            d={isHappy ? 'M97 86 Q105 97 113 86 Z' : 'M98 87 Q105 93 112 87'}
            fill={isHappy ? '#e77d70' : 'none'}
            stroke={INK}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.g>
      </svg>
    </motion.button>
  );
};
