import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Focus,
  Microscope,
  Sparkles,
  SunMedium,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface SpecimenSlide {
  id: 'tardigrade' | 'leaf' | 'crystal' | 'microchip';
  name: string;
  badge: string;
  scaleText: string;
  sweetSpot: number; // optimal focus value 0..100
  startFocus: number; // slightly blurred starting focus so user turns the dial!
  headline: string;
  fact: string;
  funNote: string;
}

const SLIDES: SpecimenSlide[] = [
  {
    id: 'tardigrade',
    name: 'Pond Drop · Tardigrade',
    badge: 'WATER BEAR',
    scaleText: '~0.4 mm long',
    sweetSpot: 66,
    startFocus: 34,
    headline: 'A tiny chubby “water bear” living in moss and raindrops',
    fact: 'Tardigrades are microscopic eight-legged creatures smaller than a grain of sand, yet they are the toughest survivors on Earth — enduring boiling heat, freezing vacuum of outer space, and decades without a single drop of water!',
    funNote: 'Turn the Focus knob until the blur snaps crisp — watch its little legs paddle!',
  },
  {
    id: 'leaf',
    name: 'Leaf Cell · Chloroplasts',
    badge: 'SOLAR FACTORY',
    scaleText: '~50 µm wide',
    sweetSpot: 44,
    startFocus: 74,
    headline: 'Tiny green solar panels gently swirling inside every leaf',
    fact: 'Peek inside a single thin leaf cell and you can literally watch bright green chloroplasts drifting in slow circles (called cytoplasmic streaming) to catch sunlight and turn air + water into sugar!',
    funNote: 'Every breath of oxygen we take starts inside tiny green rooms just like these.',
  },
  {
    id: 'crystal',
    name: 'Salt & Frost · Crystal',
    badge: 'ATOMIC ORDER',
    scaleText: '~120 µm grain',
    sweetSpot: 76,
    startFocus: 42,
    headline: 'Hidden geometric architecture inside everyday kitchen salt',
    fact: 'Even ordinary table salt is built from trillions of sodium and chloride atoms stacked into crisp, razor-straight cubes! Under polarized microscope light, colorless crystals flash pastel rainbow colors.',
    funNote: 'Try toggling Polarized Light above to see the crystal facets shimmer!',
  },
  {
    id: 'microchip',
    name: 'Silicon Wafer · Microchip',
    badge: 'DAYTIME BRIDGE',
    scaleText: '~5 nm gates',
    sweetSpot: 54,
    startFocus: 22,
    headline: 'Billions of microscopic switches powering every line of code',
    fact: 'Put a computer processor under a microscope and it looks like a glowing miniature city! Modern chips pack tens of billions of tiny silicon transistors into a fingernail-sized square, flipping billions of times every second.',
    funNote: 'Proof that daytime programming and nighttime science are really the same magic.',
  },
];

interface MicroscopeModalProps {
  open: boolean;
  onClose: () => void;
}

export const MicroscopeModal: React.FC<MicroscopeModalProps> = ({ open, onClose }) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [focusVal, setFocusVal] = useState(SLIDES[0].startFocus);
  const [highZoom, setHighZoom] = useState(false);
  const [polarized, setPolarized] = useState(false);
  const [discovered, setDiscovered] = useState<string[]>([SLIDES[0].id]);

  const slide = SLIDES[slideIdx];
  const focusError = Math.abs(focusVal - slide.sweetSpot);
  const isSharp = focusError <= 5;
  // Optical blur scales smoothly from 0px (at sweet spot) up to 7.5px
  const blurPx = isSharp ? 0 : Math.min(7.5, ((focusError - 5) / 40) * 7.5);

  const selectSlide = (idx: number) => {
    const next = SLIDES[idx];
    setSlideIdx(idx);
    setFocusVal(next.startFocus);
    setDiscovered((prev) => (prev.includes(next.id) ? prev : [...prev, next.id]));
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') selectSlide((slideIdx + 1) % SLIDES.length);
      if (e.key === 'ArrowLeft') selectSlide((slideIdx - 1 + SLIDES.length) % SLIDES.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, slideIdx]);

  const lensBg = polarized
    ? 'radial-gradient(circle at 50% 48%, #2e2558 0%, #1d284b 58%, #11162c 100%)'
    : slide.id === 'microchip'
      ? 'radial-gradient(circle at 50% 48%, #1f3330 0%, #13211f 62%, #0a1211 100%)'
      : 'radial-gradient(circle at 50% 48%, #eef7e8 0%, #d4ead0 62%, #9dc4a1 100%)';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          {/* Cozy Lab Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#141110]/80 backdrop-blur-sm"
          />

          {/* Brass Microscope Eyepiece Modal */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Antique Brass Microscope Eyepiece"
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="cartoon-card relative z-10 flex max-h-[93vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border-[3px] border-[#1f1a17] bg-[#21332c] text-[#f8f4e8]"
          >
            {/* Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-[2.5px] border-[#131f1a] bg-[#2a4238] px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#131f1a] bg-[#e5b852] text-[#1f1a17]">
                  <Microscope className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-base leading-tight font-bold text-[#fff8e7] sm:text-lg">
                    Brass Microscope · Tiny Worlds
                  </h2>
                  <p className="text-[11px] text-[#bfe3d2]">
                    Turn the focus knob & swap glass slides ({discovered.length}/{SLIDES.length}{' '}
                    slides viewed)
                  </p>
                </div>
              </div>

              {/* Optical Controls */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPolarized((p) => !p)}
                  className={`cursor-pointer rounded-full border-2 border-[#131f1a] px-2.5 py-1 font-display text-[11px] font-bold transition-transform hover:-translate-y-0.5 sm:text-xs ${
                    polarized ? 'bg-violet-300 text-[#1c1633]' : 'bg-[#365448] text-[#dff5ea]'
                  }`}
                >
                  <SunMedium className="mr-1 inline h-3 w-3" />
                  {polarized ? 'Polarized' : 'Backlit'}
                </button>

                <button
                  type="button"
                  onClick={() => setHighZoom((z) => !z)}
                  className={`cursor-pointer rounded-full border-2 border-[#131f1a] px-2.5 py-1 font-display text-[11px] font-bold transition-transform hover:-translate-y-0.5 sm:text-xs ${
                    highZoom ? 'bg-amber-200 text-[#1f1a17]' : 'bg-[#365448] text-[#dff5ea]'
                  }`}
                >
                  {highZoom ? (
                    <>
                      <ZoomOut className="mr-1 inline h-3 w-3" />
                      400×
                    </>
                  ) : (
                    <>
                      <ZoomIn className="mr-1 inline h-3 w-3" />
                      100×
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-[#131f1a] bg-[#fcf6e8] text-[#1f1a17] transition-transform hover:scale-105"
                  aria-label="Close microscope"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Main Body: Circular Backlit Lens + Focus Dial on Left, Story Card on Right */}
            <div className="lab-scroll grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 md:grid-cols-[1.08fr_0.95fr] md:p-6">
              {/* Left Column: Brass Eyepiece Lens + Tactile Focus Dial */}
              <div className="flex flex-col items-center justify-between gap-4 rounded-[22px] border-[2.5px] border-[#131f1a] bg-[#182620] p-4 sm:p-5">
                {/* Slide Tray Selector Tabs */}
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {SLIDES.map((s, idx) => {
                    const active = idx === slideIdx;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => selectSlide(idx)}
                        className={`cursor-pointer rounded-full border-2 border-[#131f1a] px-2.5 py-1 font-display text-[11px] font-bold transition-transform hover:-translate-y-0.5 ${
                          active
                            ? 'bg-[#fef08a] text-[#1f1a17]'
                            : 'bg-[#283e35] text-[#cde8db] hover:text-white'
                        }`}
                      >
                        {s.id === 'tardigrade'
                          ? '🦠 Pond'
                          : s.id === 'leaf'
                            ? '🌿 Leaf'
                            : s.id === 'crystal'
                              ? '❄️ Crystal'
                              : '💻 Chip'}
                      </button>
                    );
                  })}
                </div>

                {/* Circular Backlit Brass Eyepiece Viewport */}
                <div className="relative flex h-60 w-60 items-center justify-center overflow-hidden rounded-full border-[6px] border-[#e5b852] shadow-[0_0_32px_rgba(229,184,82,0.18),inset_0_0_40px_rgba(0,0,0,0.5)] sm:h-68 sm:w-68">
                  <div className="absolute inset-0 transition-colors duration-300" style={{ background: lensBg }} />

                  {/* Animated Specimen Layer with Real Optical Blur + Magnification */}
                  <div
                    style={{
                      filter: `blur(${blurPx.toFixed(1)}px)`,
                      transform: `scale(${highZoom ? 1.42 : 1})`,
                      transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), filter 0.1s linear',
                    }}
                    className="relative z-10 h-full w-full"
                  >
                    <SpecimenArtwork id={slide.id} polarized={polarized} />
                  </div>

                  {/* Subtle Microscope Micrometer Reticle Overlay */}
                  <svg
                    viewBox="0 0 100 100"
                    className="pointer-events-none absolute inset-0 z-20 h-full w-full opacity-35"
                  >
                    <line x1="12" y1="50" x2="88" y2="50" stroke="#1f2937" strokeWidth="0.35" />
                    <line x1="50" y1="12" x2="50" y2="88" stroke="#1f2937" strokeWidth="0.35" />
                    {[25, 35, 45, 55, 65, 75].map((t) => (
                      <line key={t} x1={t} y1="48.5" x2={t} y2="51.5" stroke="#1f2937" strokeWidth="0.4" />
                    ))}
                  </svg>

                  {/* Lens Top Magnification & Focus Status Pill */}
                  <div className="pointer-events-none absolute bottom-3 z-30 flex items-center gap-1.5 rounded-full border border-[#131f1a] bg-[#16221d]/88 px-3 py-0.5 font-display text-[10px] font-bold">
                    <span className="text-[#f5d58c]">{highZoom ? '400×' : '100×'}</span>
                    <span className="text-white/40">·</span>
                    <span className={isSharp ? 'text-emerald-300' : 'text-amber-300'}>
                      {isSharp ? 'IN FOCUS ✓' : 'TURN FOCUS KNOB'}
                    </span>
                  </div>
                </div>

                {/* Tactile Focus Knob Slider + One-Click Auto-Focus */}
                <div className="w-full max-w-xs space-y-2 rounded-2xl border-2 border-[#131f1a] bg-[#22352d] px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="microscope-focus"
                      className="inline-flex items-center gap-1.5 font-display text-xs font-bold text-[#fef6e1]"
                    >
                      <Focus className="h-3.5 w-3.5 text-[#e5b852]" />
                      Focus Dial ({focusVal}%)
                    </label>
                    <button
                      type="button"
                      onClick={() => setFocusVal(slide.sweetSpot)}
                      className="cursor-pointer rounded-full border border-[#131f1a] bg-amber-200 px-2.5 py-0.5 font-display text-[10.5px] font-bold text-[#1f1a17] transition-transform hover:scale-105"
                    >
                      <Sparkles className="mr-1 inline h-2.5 w-2.5" />
                      Auto-Focus
                    </button>
                  </div>
                  <input
                    id="microscope-focus"
                    type="range"
                    min={0}
                    max={100}
                    value={focusVal}
                    onChange={(e) => setFocusVal(Number(e.target.value))}
                    className="h-2.5 w-full cursor-pointer appearance-none rounded-full bg-[#131f1a] accent-[#e5b852]"
                  />
                </div>
              </div>

              {/* Right Column: Warm Parchment Tiny-World Wonder Card */}
              <div className="flex flex-col justify-between rounded-[22px] border-[2.5px] border-[#131f1a] bg-[#fcf6e8] p-5 text-[#2c211b] shadow-[0_4px_0_#131f1a]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={slide.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border-2 border-[#2c211b] bg-emerald-200 px-2.5 py-0.5 font-display text-[10.5px] font-bold tracking-wide text-[#2c211b]">
                        {slide.badge}
                      </span>
                      <span className="font-display text-xs font-semibold text-[#685547]">
                        Scale: {slide.scaleText}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-2xl leading-tight font-bold">
                      {slide.name}
                    </h3>
                    <p className="mt-1 font-display text-xs font-semibold text-emerald-800">
                      {slide.headline}
                    </p>

                    <p className="mt-4 text-sm leading-relaxed text-[#4f4036]">{slide.fact}</p>

                    <div className="mt-4 rounded-2xl border-2 border-[#2c211b] bg-[#f3e5c7] p-3 text-xs leading-relaxed font-medium text-[#2c211b]">
                      <span className="font-display font-bold">🔬 Lab note: </span>
                      {slide.funNote}
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Prev / Dots / Next Footer */}
                <div className="mt-5 flex items-center justify-between border-t-2 border-dashed border-[#2c211b]/20 pt-3.5">
                  <button
                    type="button"
                    onClick={() => selectSlide((slideIdx - 1 + SLIDES.length) % SLIDES.length)}
                    className="cartoon-pill inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 font-display text-xs font-bold"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev Slide
                  </button>

                  <div className="flex items-center gap-1.5">
                    {SLIDES.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => selectSlide(idx)}
                        aria-label={`Load ${s.name}`}
                        className={`h-2.5 w-2.5 cursor-pointer rounded-full border border-[#2c211b] transition-transform ${
                          idx === slideIdx
                            ? 'scale-125 bg-amber-400'
                            : discovered.includes(s.id)
                              ? 'bg-emerald-400'
                              : 'bg-[#dfd1b4]'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => selectSlide((slideIdx + 1) % SLIDES.length)}
                    className="cartoon-pill inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 font-display text-xs font-bold"
                  >
                    Next Slide
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

/* Animated 2D-Cartoon Specimen Slide Artwork */
const SpecimenArtwork: React.FC<{ id: SpecimenSlide['id']; polarized: boolean }> = ({
  id,
  polarized,
}) => {
  const INK = '#24202b';

  if (id === 'tardigrade') {
    return (
      <svg viewBox="0 0 200 200" className="h-full w-full">
        {/* Drifting Tiny Microbes & Air Bubbles in Pond Water */}
        <motion.circle
          cx="46"
          cy="56"
          r="9"
          fill={polarized ? '#93c5fd' : '#bbf7d0'}
          fillOpacity="0.55"
          stroke={INK}
          strokeWidth="2"
          animate={{ y: [0, -8, 0], x: [0, 5, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.ellipse
          cx="154"
          cy="142"
          rx="14"
          ry="7"
          fill={polarized ? '#f9a8d4' : '#86efac'}
          fillOpacity="0.65"
          stroke={INK}
          strokeWidth="2"
          animate={{ x: [0, -10, 0], y: [0, -6, 0], rotate: [10, 22, 10] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <circle cx="152" cy="54" r="5" fill="#ffffff" fillOpacity="0.6" stroke={INK} strokeWidth="1.5" />
        <circle cx="52" cy="148" r="4" fill="#ffffff" fillOpacity="0.6" stroke={INK} strokeWidth="1.5" />

        {/* Cute Swimming Chubby Cartoon Tardigrade ("Water Bear")! */}
        <motion.g
          animate={{
            x: [-5, 7, -5],
            y: [4, -6, 4],
            rotate: [-6, 5, -6],
          }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '100px', originY: '100px' }}
        >
          {/* Little Wiggling Tardigrade Legs */}
          {[74, 92, 110, 126].map((lx, i) => (
            <motion.ellipse
              key={lx}
              cx={lx}
              cy="121"
              rx="6"
              ry="10"
              fill={polarized ? '#c4b5fd' : '#9ee5be'}
              stroke={INK}
              strokeWidth="2.4"
              animate={{ rotate: i % 2 === 0 ? [-14, 14, -14] : [14, -14, 14] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ originX: `${lx}px`, originY: '114px' }}
            />
          ))}
          {/* Chubby Segmented Body */}
          <ellipse
            cx="100"
            cy="98"
            rx="44"
            ry="26"
            fill={polarized ? '#ddd6fe' : '#a7f3d0'}
            stroke={INK}
            strokeWidth="3"
          />
          {/* Segment Folds */}
          <path d="M84 74 Q88 98 84 122" fill="none" stroke={INK} strokeWidth="2" opacity="0.4" />
          <path d="M104 73 Q108 98 104 123" fill="none" stroke={INK} strokeWidth="2" opacity="0.4" />
          <path d="M122 76 Q125 98 122 120" fill="none" stroke={INK} strokeWidth="2" opacity="0.4" />
          {/* Cute Little Snout & Tiny Eyes */}
          <ellipse cx="56" cy="98" rx="7" ry="9" fill={polarized ? '#f9a8d4' : '#6ee7b7'} stroke={INK} strokeWidth="2.4" />
          <circle cx="67" cy="91" r="2.8" fill={INK} />
          <circle cx="67" cy="105" r="2.8" fill={INK} />
        </motion.g>
      </svg>
    );
  }

  if (id === 'leaf') {
    const cells = [
      [100, 100],
      [54, 74],
      [146, 74],
      [54, 126],
      [146, 126],
      [100, 48],
      [100, 152],
    ];
    return (
      <svg viewBox="0 0 200 200" className="h-full w-full">
        {cells.map(([cx, cy], idx) => (
          <g key={idx}>
            <polygon
              points={`${cx - 24},${cy - 14} ${cx},${cy - 27} ${cx + 24},${cy - 14} ${cx + 24},${cy + 14} ${cx},${cy + 27} ${cx - 24},${cy + 14}`}
              fill={polarized ? '#312e81' : '#dcfce7'}
              fillOpacity="0.72"
              stroke={polarized ? '#a78bfa' : '#15803d'}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Swirling Green Chloroplasts (Cytoplasmic Streaming!) */}
            <motion.g
              animate={{ rotate: idx % 2 === 0 ? 360 : -360 }}
              transition={{ duration: 11 + idx * 1.4, repeat: Infinity, ease: 'linear' }}
              style={{ originX: `${cx}px`, originY: `${cy}px` }}
            >
              <ellipse cx={cx - 10} cy={cy - 6} rx="5.5" ry="3.5" fill={polarized ? '#38bdf8' : '#22c55e'} stroke={INK} strokeWidth="1.5" />
              <ellipse cx={cx + 10} cy={cy + 5} rx="5" ry="3.2" fill={polarized ? '#f472b6' : '#4ade80'} stroke={INK} strokeWidth="1.5" />
              <ellipse cx={cx + 3} cy={cy - 12} rx="4.5" ry="3" fill={polarized ? '#fde047' : '#16a34a'} stroke={INK} strokeWidth="1.4" />
            </motion.g>
          </g>
        ))}
      </svg>
    );
  }

  if (id === 'crystal') {
    return (
      <svg viewBox="0 0 200 200" className="h-full w-full">
        {/* Sparkling Salt Cubes & 6-Fold Crystal Facets */}
        <motion.g
          animate={{ rotate: [-3, 3, -3] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '100px', originY: '100px' }}
        >
          {/* Large Center Salt Cube */}
          <polygon
            points="100,52 142,74 142,122 100,144 58,122 58,74"
            fill={polarized ? '#c4b5fd' : '#e0f2fe'}
            fillOpacity="0.82"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polygon points="100,52 142,74 100,96 58,74" fill={polarized ? '#fbcfe8' : '#ffffff'} fillOpacity="0.85" stroke={INK} strokeWidth="2.2" />
          <polygon points="100,96 142,74 142,122 100,144" fill={polarized ? '#93c5fd' : '#bae6fd'} fillOpacity="0.85" stroke={INK} strokeWidth="2.2" />

          {/* Smaller Companion Salt Cube */}
          <polygon
            points="146,118 168,129 168,153 146,164 124,153 124,129"
            fill={polarized ? '#fde68a' : '#f0f9ff'}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <polygon points="146,118 168,129 146,140 124,129" fill="#ffffff" fillOpacity="0.85" stroke={INK} strokeWidth="1.8" />

          {/* Tiny Sparkling Glint Stars */}
          <motion.path
            d="M66 56 L69 63 L76 66 L69 69 L66 76 L63 69 L56 66 L63 63 Z"
            fill="#fef08a"
            stroke={INK}
            strokeWidth="1.6"
            animate={{ scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 2.2, repeat: Infinity }}
            style={{ originX: '66px', originY: '66px' }}
          />
          <motion.path
            d="M144 58 L146 63 L151 65 L146 67 L144 72 L142 67 L137 65 L142 63 Z"
            fill="#7dd3fc"
            stroke={INK}
            strokeWidth="1.5"
            animate={{ scale: [1.1, 0.75, 1.1] }}
            transition={{ duration: 2.6, repeat: Infinity }}
            style={{ originX: '144px', originY: '65px' }}
          />
        </motion.g>
      </svg>
    );
  }

  // Silicon Microchip Wafer (Day Programmer Easter Egg!)
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      {/* Microscopic Gold & Cyan Silicon Bus Traces */}
      <g stroke={polarized ? '#f472b6' : '#38bdf8'} strokeWidth="2.6" fill="none" strokeLinecap="round" opacity="0.8">
        <polyline points="20,66 64,66 78,80" />
        <polyline points="20,100 72,100" />
        <polyline points="20,134 64,134 78,120" />
        <polyline points="180,66 136,66 122,80" />
        <polyline points="180,100 128,100" />
        <polyline points="180,134 136,134 122,120" />
        <polyline points="100,20 100,72" />
        <polyline points="100,180 100,128" />
      </g>

      {/* Core Die Square */}
      <rect
        x="72"
        y="72"
        width="56"
        height="56"
        rx="8"
        fill={polarized ? '#312e81' : '#1e3a34'}
        stroke="#e5b852"
        strokeWidth="3.5"
      />

      {/* Pulsing Microscopic Transistor Logic Gates */}
      {[
        [84, 84, '#4ade80', 0],
        [104, 84, '#fde047', 0.3],
        [84, 104, '#7dd3fc', 0.6],
        [104, 104, '#f9a8d4', 0.9],
      ].map(([x, y, col, delay], i) => (
        <motion.rect
          key={i}
          x={x as number}
          y={y as number}
          width="12"
          height="12"
          rx="3"
          fill={col as string}
          animate={{ opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1.4, repeat: Infinity, delay: delay as number }}
        />
      ))}

      {/* Traveling Data Signal Pulses */}
      <motion.circle
        cx={24}
        cy={100}
        r="3.5"
        fill="#fef08a"
        initial={{ cx: 24, cy: 100, opacity: 0 }}
        animate={{ cx: [24, 72], cy: [100, 100], opacity: [0, 1, 0] }}
        transition={{ duration: 1.3, repeat: Infinity, ease: 'linear' }}
      />
      <motion.circle
        cx={176}
        cy={100}
        r="3.5"
        fill="#86efac"
        initial={{ cx: 176, cy: 100, opacity: 0 }}
        animate={{ cx: [176, 128], cy: [100, 100], opacity: [0, 1, 0] }}
        transition={{ duration: 1.3, repeat: Infinity, delay: 0.65, ease: 'linear' }}
      />
    </svg>
  );
};
