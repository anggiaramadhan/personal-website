import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const INK = '#2c211b';

export const VINTAGE_POTIONS = [
  { name: 'Emerald Tonic', fill: '#6cc89a', foam: '#bbf7d0' },
  { name: 'Amber Elixir', fill: '#efb458', foam: '#fef08a' },
  { name: 'Rose Brew', fill: '#ee8f99', foam: '#fecdd3' },
  { name: 'Cobalt Fizz', fill: '#75b7e8', foam: '#bae6fd' },
];

/* -------------------------------------------------------------------------- */
/* 1. Vintage Brass & Green-Enamel Hanging Lab Lamp (Pull-Chain Day/Night!)   */
/* -------------------------------------------------------------------------- */
export const VintageHangingLamp: React.FC<{
  isNight: boolean;
  onToggle: () => void;
}> = ({ isNight, onToggle }) => {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      whileHover={{ rotate: [-2.5, 2.5, 0] }}
      whileTap={{ y: 7 }}
      transition={{ type: 'spring', stiffness: 300, damping: 14 }}
      style={{ originY: 0 }}
      className="group relative flex cursor-pointer flex-col items-center focus:outline-none"
      title={isNight ? 'Pull brass chain for Daytime!' : 'Pull brass chain to turn on the Lab Lamp!'}
      aria-label="Pull vintage brass laboratory lamp chain"
    >
      <svg viewBox="0 0 180 128" className="h-[96px] w-[144px] overflow-visible sm:h-[116px] sm:w-[172px]">
        {/* Warm Golden Tungsten Light Cone washing down over Scientist & Old Desk */}
        {isNight && (
          <polygon
            points="50,82 130,82 420,760 -240,760"
            fill="url(#vintageLampBeam)"
            className="pointer-events-none"
          />
        )}
        <defs>
          <linearGradient id="vintageLampBeam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.38" />
            <stop offset="48%" stopColor="#fcd34d" stopOpacity="0.18" />
            <stop offset="85%" stopColor="#f59e0b" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Braided Antique Cord */}
        <line x1="90" y1="0" x2="90" y2="38" stroke={INK} strokeWidth="3.6" />
        {/* Brass Socket Cap */}
        <rect x="81" y="34" width="18" height="14" rx="4" fill="#d9a441" stroke={INK} strokeWidth="3" />

        {/* Brass Bead Pull-Chain hanging right side */}
        <line x1="112" y1="80" x2="112" y2="112" stroke="#d9a441" strokeWidth="2.8" strokeDasharray="3 3" />
        <line x1="112" y1="80" x2="112" y2="112" stroke={INK} strokeWidth="1.2" strokeDasharray="3 3" />
        <ellipse cx="112" cy="116" rx="5.5" ry="7" fill="#e6b956" stroke={INK} strokeWidth="2.6" />

        {/* Warm Edison Bulb underneath shade */}
        <circle
          cx="90"
          cy="82"
          r="13"
          fill={isNight ? '#fef08a' : '#f7edd4'}
          stroke={INK}
          strokeWidth="2.8"
        />
        {isNight && (
          <path d="M86 80 Q90 86 94 80" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
        )}

        {/* Classic Old Banker / Factory Green Enamel Lamp Shade */}
        <path
          d="M42 82 C44 54 64 44 90 44 C116 44 136 54 138 82 Z"
          fill="#3d7a64"
          stroke={INK}
          strokeWidth="3.6"
          strokeLinejoin="round"
        />
        {/* Brass Rim Band */}
        <path
          d="M39 82 H141"
          stroke="#e2b453"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M39 82 H141"
          stroke={INK}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Enamel Specular Highlight */}
        <path
          d="M61 60 A26 22 0 0 1 80 51"
          fill="none"
          stroke="#86c5ab"
          strokeWidth="3.8"
          strokeLinecap="round"
          opacity="0.85"
        />
      </svg>
    </motion.button>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Antique Bubbling Flask Apparatus on Brass Stand (Experiments/Projects)  */
/* -------------------------------------------------------------------------- */
export const AntiquePotionApparatus: React.FC<{
  flavorIndex: number;
  onMix: (e: React.MouseEvent) => void;
  onOpen: () => void;
}> = ({ flavorIndex, onMix, onOpen }) => {
  const flavor = VINTAGE_POTIONS[flavorIndex % VINTAGE_POTIONS.length];
  const [hovered, setHovered] = useState(false);

  return (
    <div className="relative flex flex-col items-center">
      {/* Tiny Mix! Bubble Button */}
      <motion.button
        type="button"
        onClick={onMix}
        whileHover={{ scale: 1.12, rotate: -6 }}
        whileTap={{ scale: 0.88 }}
        title="Mix vintage potion!"
        className="cartoon-pill absolute -top-2 -right-2 z-20 cursor-pointer rounded-full bg-amber-200! px-2.5 py-0.5 font-display text-[11px] font-bold text-[#2c211b]!"
      >
        Mix! ✨
      </motion.button>

      <motion.button
        type="button"
        onClick={onOpen}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        whileHover={{ y: -7, rotate: [-1.5, 2, 0] }}
        whileTap={{ scaleY: 0.9, scaleX: 1.08 }}
        transition={{ type: 'spring', stiffness: 340, damping: 16 }}
        className="relative flex cursor-pointer flex-col items-center focus:outline-none"
        aria-label="Open Experiments and Projects"
      >
        <svg viewBox="0 0 144 152" className="h-[130px] w-[124px] overflow-visible sm:h-[144px] sm:w-[136px]">
          {/* Animated Rising Bubbles */}
          {[
            { cx: 70, r: 6, delay: 0 },
            { cx: 83, r: 4.5, delay: 0.6 },
            { cx: 75, r: 3.5, delay: 1.15 },
          ].map((b, i) => (
            <motion.circle
              key={i}
              cx={b.cx}
              cy={26}
              r={b.r}
              fill={flavor.foam}
              stroke={INK}
              strokeWidth="2.1"
              animate={{
                y: hovered ? [8, -30] : [10, -20],
                opacity: [0, 1, 1, 0],
                scale: [0.65, 1.1, 0.9],
              }}
              transition={{
                duration: hovered ? 1.15 : 2.1,
                repeat: Infinity,
                delay: b.delay,
                ease: 'easeOut',
              }}
            />
          ))}

          {/* Desk Contact Shadow */}
          <ellipse cx="72" cy="140" rx="48" ry="7.5" fill={INK} fillOpacity="0.22" />

          {/* Old Brass Retort Stand Rod (Left) */}
          <rect x="20" y="130" width="96" height="8" rx="4" fill="#c9963d" stroke={INK} strokeWidth="2.8" />
          <line x1="30" y1="30" x2="30" y2="130" stroke="#c9963d" strokeWidth="6" strokeLinecap="round" />
          <line x1="30" y1="30" x2="30" y2="130" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          {/* Brass Clamp holding flask neck */}
          <line x1="30" y1="54" x2="62" y2="54" stroke="#e2b453" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="30" y1="54" x2="62" y2="54" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="30" cy="54" r="5" fill="#e2b453" stroke={INK} strokeWidth="2.4" />

          {/* Vintage Round-Bottom / Erlenmeyer Flask */}
          <path
            d="M60 28 H92 V37 H87 V58 L113 112 C118 122 111 131 99 131 H53 C41 131 34 122 39 112 L65 58 V37 H60 Z"
            fill="#fffdf5"
            fillOpacity="0.9"
            stroke={INK}
            strokeWidth="3.4"
            strokeLinejoin="round"
          />

          {/* Bubbly Vintage Potion */}
          <path
            d="M54 84 Q65 79 76 84 T98 84 L110 111 C114 119 108 127 98 127 H54 C44 127 38 119 42 111 Z"
            fill={flavor.fill}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <ellipse cx="76" cy="84" rx="22" ry="4.2" fill={flavor.foam} stroke={INK} strokeWidth="2.1" />

          {/* Glass Highlight + Cute Tiny Face */}
          <path d="M67 64 L52 99" stroke="#ffffff" strokeWidth="4.2" strokeLinecap="round" opacity="0.82" />
          <g className="cute-eyes">
            <circle cx="66" cy="105" r="3.4" fill={INK} />
            <circle cx="86" cy="105" r="3.4" fill={INK} />
          </g>
          <path d="M71 112 Q76 116 81 112" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />

          {/* Cork / Glass Rim */}
          <rect x="57" y="24" width="38" height="10" rx="5" fill="#e2d1b3" stroke={INK} strokeWidth="3" />
        </svg>

        <span className="cartoon-pill mt-0.5 rounded-full px-3.5 py-1 font-display text-sm font-semibold">
          Apparatus
        </span>
      </motion.button>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Old Stack of Yellowed Field Notes + Quill & Inkwell (Blog / Notes)      */
/* -------------------------------------------------------------------------- */
export const AntiqueFieldNotes: React.FC<{ noteCount: number; onOpen: () => void }> = ({
  noteCount,
  onOpen,
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ y: -7, rotate: 2 }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 340, damping: 16 }}
      className="relative flex cursor-pointer flex-col items-center focus:outline-none"
      aria-label="Open Old Field Notes and Blog"
    >
      <svg viewBox="0 0 154 146" className="h-[126px] w-[134px] overflow-visible sm:h-[138px] sm:w-[146px]">
        {/* Desk Contact Shadow */}
        <ellipse cx="77" cy="134" rx="54" ry="8" fill={INK} fillOpacity="0.22" />

        {/* Bottom Old Leather Tome */}
        <rect x="20" y="96" width="106" height="32" rx="7" fill="#7c4738" stroke={INK} strokeWidth="3.2" />
        <rect x="26" y="102" width="94" height="20" rx="3" fill="#f6ebd0" stroke={INK} strokeWidth="2.2" />
        <line x1="30" y1="109" x2="114" y2="109" stroke={INK} strokeWidth="1.4" opacity="0.35" />
        <line x1="30" y1="115" x2="114" y2="115" stroke={INK} strokeWidth="1.4" opacity="0.35" />

        {/* Top Open / Tilted Aged Field Journal */}
        <motion.g
          animate={{ rotate: hovered ? -3 : 0, y: hovered ? -3 : 0 }}
          style={{ originX: '72px', originY: '82px' }}
        >
          {/* Red Silk Ribbon Bookmark */}
          <path d="M98 94 V116 L104 111 L110 116 V94 Z" fill="#c94c4c" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />

          {/* Aged Parchment Notebook Cover */}
          <rect x="28" y="42" width="90" height="58" rx="9" fill="#e7cfa1" stroke={INK} strokeWidth="3.2" />
          {/* Leather Spine Strip */}
          <rect x="28" y="42" width="16" height="58" rx="6" fill="#9a603a" stroke={INK} strokeWidth="3.2" />
          {/* Aged Sticky Note / Wax Seal */}
          <rect x="52" y="54" width="54" height="34" rx="5" fill="#fbf3df" stroke={INK} strokeWidth="2.4" />
          <line x1="60" y1="64" x2="98" y2="64" stroke={INK} strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
          <line x1="60" y1="73" x2="90" y2="73" stroke={INK} strokeWidth="2.4" strokeLinecap="round" opacity="0.5" />
          <circle cx="96" cy="80" r="6" fill="#d45b5b" stroke={INK} strokeWidth="2" />
        </motion.g>

        {/* Little Inkwell + Cute Feather Quill */}
        <g>
          <motion.path
            d="M118 76 C126 48 144 26 146 16 C132 24 120 40 115 66 Z"
            fill="#fff8e8"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
            animate={{ rotate: hovered ? [0, 8, -4, 0] : 0 }}
            style={{ originX: '116px', originY: '76px' }}
          />
          <line x1="115" y1="84" x2="136" y2="30" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <rect x="104" y="76" width="24" height="22" rx="6" fill="#46586e" stroke={INK} strokeWidth="3" />
          <rect x="108" y="70" width="16" height="7" rx="3" fill="#e2b453" stroke={INK} strokeWidth="2.4" />
        </g>
      </svg>

      <span className="cartoon-pill mt-0.5 rounded-full px-3.5 py-1 font-display text-sm font-semibold">
        Notes ({noteCount})
      </span>
    </motion.button>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Antique Brass-Mounted Glass Prism Curio (Playful Rainbow Boop Toy!)     */
/* -------------------------------------------------------------------------- */
export const AntiquePrismCurio: React.FC<{
  rainbowActive: boolean;
  onBoop: () => void;
}> = ({ rainbowActive, onBoop }) => {
  return (
    <div className="relative flex flex-col items-center">
      {/* Cozy Vintage Pastel Rainbow Arc */}
      <AnimatePresence>
        {rainbowActive && (
          <motion.svg
            key="vintage-rainbow"
            viewBox="0 0 220 120"
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="pointer-events-none absolute -top-14 left-1/2 z-0 h-[116px] w-[200px] -translate-x-1/2 overflow-visible sm:-top-16 sm:h-[128px] sm:w-[220px]"
          >
            <path d="M22 108 A88 88 0 0 1 198 108" fill="none" stroke="#ee8f99" strokeWidth="11" strokeLinecap="round" opacity="0.88" />
            <path d="M33 108 A77 77 0 0 1 187 108" fill="none" stroke="#f5cb69" strokeWidth="11" strokeLinecap="round" opacity="0.88" />
            <path d="M44 108 A66 66 0 0 1 176 108" fill="none" stroke="#7fd1a2" strokeWidth="11" strokeLinecap="round" opacity="0.88" />
            <path d="M55 108 A55 55 0 0 1 165 108" fill="none" stroke="#7ec4e8" strokeWidth="11" strokeLinecap="round" opacity="0.88" />
            <path d="M66 108 A44 44 0 0 1 154 108" fill="none" stroke="#baa7e8" strokeWidth="11" strokeLinecap="round" opacity="0.88" />
            {/* Little Twinkling Vintage Stars */}
            <path className="animate-twinkle" d="M22 40 L25 46 L31 49 L25 52 L22 58 L19 52 L13 49 L19 46 Z" fill="#fde047" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
            <path className="animate-twinkle" style={{ animationDelay: '0.9s' }} d="M198 34 L201 40 L207 43 L201 46 L198 52 L195 46 L189 43 L195 40 Z" fill="#f9a8d4" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          </motion.svg>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={onBoop}
        whileHover={{ y: -7, scale: 1.05 }}
        whileTap={{ scaleY: 0.86, scaleX: 1.1 }}
        transition={{ type: 'spring', stiffness: 360, damping: 14 }}
        className="relative z-10 flex cursor-pointer flex-col items-center focus:outline-none"
        aria-label="Boop the antique glass prism"
      >
        <svg viewBox="0 0 132 138" className="h-[116px] w-[114px] overflow-visible sm:h-[128px] sm:w-[124px]">
          <ellipse cx="66" cy="128" rx="40" ry="6.5" fill={INK} fillOpacity="0.22" />

          {/* Antique Brass Stand Base */}
          <rect x="30" y="114" width="72" height="12" rx="6" fill="#d9a441" stroke={INK} strokeWidth="3" />
          <rect x="44" y="106" width="44" height="10" rx="4" fill="#e6be67" stroke={INK} strokeWidth="2.8" />

          {/* Cute Rounded Glass Prism Body */}
          <path
            d="M59 24 C62 17 70 17 73 24 L112 98 C115 104 110 110 103 110 H29 C22 110 17 104 20 98 Z"
            fill={rainbowActive ? '#e6f5fc' : '#f4f8fa'}
            stroke={INK}
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          <path d="M66 26 L104 106 H66 Z" fill="#cde8f5" opacity="0.5" />
          <path d="M55 44 L37 78" stroke="#ffffff" strokeWidth="4.6" strokeLinecap="round" opacity="0.9" />

          {/* Cute Blinking Face */}
          <g className="cute-eyes">
            {rainbowActive ? (
              <>
                <path d="M49 82 Q54 75 59 82" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
                <path d="M73 82 Q78 75 83 82" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="54" cy="81" r="3.6" fill={INK} />
                <circle cx="78" cy="81" r="3.6" fill={INK} />
              </>
            )}
          </g>
          <ellipse cx="45" cy="87" rx="4.5" ry="2.5" fill="#f08c7d" opacity="0.6" />
          <ellipse cx="87" cy="87" rx="4.5" ry="2.5" fill="#f08c7d" opacity="0.6" />
          <path d="M61 88 Q66 93 71 88" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        </svg>

        <span className="cartoon-pill mt-0.5 rounded-full bg-amber-200 px-3.5 py-1 font-display text-sm font-bold text-[#2c211b]">
          {rainbowActive ? 'Rainbow ✨' : 'Boop Prism'}
        </span>
      </motion.button>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Antique Corked Message Bottle & Wax-Sealed Letter (Say Hi / Contact)    */
/* -------------------------------------------------------------------------- */
export const AntiqueMessageBottle: React.FC<{ onOpen: () => void }> = ({ onOpen }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ y: -7, rotate: -3 }}
      whileTap={{ scale: 0.93 }}
      transition={{ type: 'spring', stiffness: 340, damping: 16 }}
      className="relative flex cursor-pointer flex-col items-center focus:outline-none"
      aria-label="Open Say Hi and Contact"
    >
      <svg viewBox="0 0 132 146" className="h-[126px] w-[116px] overflow-visible sm:h-[138px] sm:w-[126px]">
        <ellipse cx="66" cy="134" rx="40" ry="7" fill={INK} fillOpacity="0.22" />

        {/* Floating Little Heart Spark when Hovered */}
        <motion.path
          d="M94 26 C94 20 102 18 104 24 C106 18 114 20 114 26 C114 33 104 39 104 39 C104 39 94 33 94 26 Z"
          fill="#ee7b86"
          stroke={INK}
          strokeWidth="2.2"
          animate={{ y: hovered ? [-2, -10, -2] : 0, scale: hovered ? 1.12 : 0.85, opacity: hovered ? 1 : 0.65 }}
          transition={{ duration: 1.1, repeat: Infinity }}
        />

        {/* Cork Stopper */}
        <path d="M55 24 H77 L75 40 H57 Z" fill="#c98e59" stroke={INK} strokeWidth="3" strokeLinejoin="round" />

        {/* Old Glass Apothecary Bottle */}
        <path
          d="M54 38 H78 V52 C92 58 98 70 98 84 V114 C98 124 90 130 80 130 H52 C42 130 34 124 34 114 V84 C34 70 40 58 54 52 Z"
          fill="#e7f3ef"
          fillOpacity="0.88"
          stroke={INK}
          strokeWidth="3.4"
          strokeLinejoin="round"
        />

        {/* Rolled Parchment Scroll Inside Bottle */}
        <g transform="rotate(-10 66 94)">
          <rect x="52" y="64" width="28" height="58" rx="6" fill="#f8e7c2" stroke={INK} strokeWidth="2.6" />
          <line x1="52" y1="92" x2="80" y2="92" stroke="#d45b5b" strokeWidth="5.5" />
          <circle cx="66" cy="92" r="5" fill="#d45b5b" stroke={INK} strokeWidth="2" />
        </g>

        {/* Glass Rim & Shine */}
        <rect x="50" y="36" width="32" height="9" rx="4.5" fill="#d6ebe3" stroke={INK} strokeWidth="2.8" />
        <path d="M44 74 V108" stroke="#ffffff" strokeWidth="4.2" strokeLinecap="round" opacity="0.82" />
      </svg>

      <span className="cartoon-pill mt-0.5 rounded-full px-3.5 py-1 font-display text-sm font-semibold">
        Say Hi! 💌
      </span>
    </motion.button>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. Dusty Old Chalkboard on Back Wall (Pure Vintage Lab Atmosphere)         */
/* -------------------------------------------------------------------------- */
export const OldChalkboard: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <motion.button
    type="button"
    onClick={onClick}
    whileHover={{ rotate: -1.5, scale: 1.03 }}
    whileTap={{ scale: 0.97 }}
    className="cursor-pointer focus:outline-none"
    title="Peek at the dusty chalkboard!"
    aria-label="Dusty chalkboard with science doodles"
  >
    <svg viewBox="0 0 184 126" className="h-[104px] w-[152px] drop-shadow-sm xl:h-[118px] xl:w-[174px]">
      {/* Wooden Frame */}
      <rect x="4" y="6" width="176" height="110" rx="10" fill="#8b5936" stroke={INK} strokeWidth="3.4" />
      {/* Dusty Green Slate */}
      <rect x="14" y="16" width="156" height="90" rx="5" fill="#355245" stroke={INK} strokeWidth="2.6" />
      {/* Subtle Chalk Smudge */}
      <ellipse cx="95" cy="58" rx="54" ry="26" fill="#ffffff" opacity="0.06" />
      {/* Cute Chalk Doodles */}
      <text
        x="28"
        y="46"
        fill="#f6f1de"
        opacity="0.85"
        fontFamily="Fredoka, sans-serif"
        fontSize="18"
        fontWeight="600"
      >
        E = mc²
      </text>
      <path d="M28 58 Q56 54 88 58" stroke="#f6f1de" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      {/* Tiny Chalk Atom */}
      <ellipse cx="136" cy="56" rx="18" ry="8" transform="rotate(-30 136 56)" fill="none" stroke="#f6f1de" strokeWidth="1.8" opacity="0.7" />
      <ellipse cx="136" cy="56" rx="18" ry="8" transform="rotate(30 136 56)" fill="none" stroke="#f6f1de" strokeWidth="1.8" opacity="0.7" />
      <circle cx="136" cy="56" r="3.5" fill="#fde68a" opacity="0.85" />
      {/* Chalk Star + Heart */}
      <text x="32" y="88" fill="#fde68a" opacity="0.75" fontFamily="Fredoka, sans-serif" fontSize="13">
        ★ stay curious!
      </text>
      {/* Chalk Ledge + White Chalk Piece */}
      <rect x="26" y="109" width="132" height="9" rx="4" fill="#a86f44" stroke={INK} strokeWidth="2.6" />
      <rect x="112" y="103" width="22" height="6" rx="2" fill="#f8f5eb" stroke={INK} strokeWidth="1.8" />
    </svg>
  </motion.button>
);

/* -------------------------------------------------------------------------- */
/* 7. Old Wooden Wall Shelf with Dusty Bottles & Little Sprout                */
/* -------------------------------------------------------------------------- */
export const AntiqueWallShelf: React.FC<{ onPokeSprout: () => void }> = ({ onPokeSprout }) => {
  const [happy, setHappy] = useState(false);

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-end gap-2.5 px-3">
        {/* Cute Potted Sprout */}
        <motion.button
          type="button"
          onClick={() => {
            setHappy(true);
            onPokeSprout();
            setTimeout(() => setHappy(false), 1100);
          }}
          whileHover={{ scale: 1.1, rotate: -5 }}
          whileTap={{ scaleY: 0.85 }}
          className="relative cursor-pointer focus:outline-none"
          title="Poke the old shelf sprout!"
          aria-label="Poke cute sprout on shelf"
        >
          <AnimatePresence>
            {happy && (
              <motion.span
                initial={{ opacity: 0, y: 4, scale: 0.6 }}
                animate={{ opacity: 1, y: -15, scale: 1.1 }}
                exit={{ opacity: 0, y: -22 }}
                className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 text-xs"
              >
                💚
              </motion.span>
            )}
          </AnimatePresence>
          <svg viewBox="0 0 64 68" className="h-[58px] w-[54px]">
            <path d="M32 36 V20" stroke={INK} strokeWidth="3" strokeLinecap="round" />
            <path d="M32 25 C21 23 18 14 24 10 C29 8 33 16 32 25 Z" fill="#7fd1a2" stroke={INK} strokeWidth="2.5" />
            <path d="M32 23 C43 21 46 12 40 8 C35 6 31 14 32 23 Z" fill="#52b788" stroke={INK} strokeWidth="2.5" />
            <path d="M18 36 H46 L42 62 H22 Z" fill="#c97a4b" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
            <rect x="15" y="32" width="34" height="7" rx="3.5" fill="#d98a5b" stroke={INK} strokeWidth="2.6" />
            <circle cx="27" cy="49" r="1.8" fill={INK} />
            <circle cx="37" cy="49" r="1.8" fill={INK} />
            <path d="M29 53 Q32 56 35 53" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </motion.button>

        {/* Dusty Apothecary Bottles & Mini Hourglass */}
        <svg viewBox="0 0 92 60" className="h-[52px] w-[82px]">
          {/* Amber Bottle */}
          <rect x="6" y="18" width="22" height="36" rx="7" fill="#d99a4e" stroke={INK} strokeWidth="2.8" />
          <rect x="11" y="11" width="12" height="8" rx="3" fill="#b77b47" stroke={INK} strokeWidth="2.4" />
          <rect x="10" y="30" width="14" height="10" rx="2" fill="#fbf3df" stroke={INK} strokeWidth="1.6" />
          {/* Dusty Teal Vial */}
          <rect x="35" y="24" width="20" height="30" rx="8" fill="#77b3a9" stroke={INK} strokeWidth="2.8" />
          <rect x="40" y="18" width="10" height="7" rx="3" fill="#c9963d" stroke={INK} strokeWidth="2.2" />
          {/* Mini Vintage Hourglass */}
          <rect x="62" y="14" width="24" height="5" rx="2" fill="#8b5936" stroke={INK} strokeWidth="2.2" />
          <rect x="62" y="49" width="24" height="5" rx="2" fill="#8b5936" stroke={INK} strokeWidth="2.2" />
          <path d="M66 19 L82 19 L74 34 L82 49 L66 49 L74 34 Z" fill="#f7edd4" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M69 47 L79 47 L74 39 Z" fill="#e2b453" />
        </svg>
      </div>
      {/* Aged Wooden Plank Shelf + Iron Brackets */}
      <div className="h-3.5 w-44 rounded-full border-[2.5px] border-[var(--lab-outline)] bg-[var(--lab-shelf)] shadow-[0_4px_0_var(--lab-outline)]" />
      <div className="flex w-32 justify-between">
        <span className="h-3.5 w-2.5 rounded-b-sm border-x-2 border-b-2 border-[var(--lab-outline)] bg-[#6e462b]" />
        <span className="h-3.5 w-2.5 rounded-b-sm border-x-2 border-b-2 border-[var(--lab-outline)] bg-[#6e462b]" />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 8. Tiny Subtle Corner Cobweb (Instant "Old Lab" Storybook Charm!)          */
/* -------------------------------------------------------------------------- */
export const CornerCobweb: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 90 90"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <g stroke="currentColor" strokeWidth="1.6" fill="none" opacity="0.22" strokeLinecap="round">
      <line x1="0" y1="0" x2="82" y2="12" />
      <line x1="0" y1="0" x2="66" y2="48" />
      <line x1="0" y1="0" x2="40" y2="72" />
      <line x1="0" y1="0" x2="10" y2="84" />
      <path d="M24 4 Q20 18 4 24" />
      <path d="M48 7 Q38 34 7 48" />
      <path d="M72 11 Q56 50 10 72" />
    </g>
  </svg>
);
