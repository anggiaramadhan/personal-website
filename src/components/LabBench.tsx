import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { LAB_EXPERIMENTS, LAB_PROFILE, type NoteSummary } from '../data/labData';
import { BenchDrawer, type BenchSection } from './BenchDrawer';
import { DevTerminalModal } from './DevTerminalModal';
import { MicroscopeModal } from './MicroscopeModal';
import { PlanetariumModal } from './PlanetariumModal';
import { ScientistAvatar } from './cartoon/ScientistMascot';
import { CornerCobweb } from './cartoon/VintageLabProps';
import { OldLabScene3D, type LabActionId } from './OldLabScene3D';
import { CODE_THEMES_3D, POTION_COLORS_3D } from '../lib/three/labBuilders';

interface LabBenchProps {
  notes: NoteSummary[];
}

const PORTRAIT_SATIRE_LINES = [
  'Official Lab Leadership: President Meow ("Janji 100%*") & VP Quack ("Siaap Boss!"). Strictly cartoon satire! 🐱🦆',
  'Campaign promise #1: Zero bugs in production. Promise #2: Unlimited kopi. *Terms & conditions apply! 📜',
  'Classic classroom wall detail: no matter how many times you fix them, one portrait frame is always crooked! 🖼️',
];

export const LabBench: React.FC<LabBenchProps> = ({ notes }) => {
  const [isNight, setIsNight] = useState(false);
  const [portraitLineIndex, setPortraitLineIndex] = useState(0);
  const [hasPulledLamp, setHasPulledLamp] = useState(false);
  const [microscopeLit, setMicroscopeLit] = useState(true);
  const [flavorIndex, setFlavorIndex] = useState(0);
  const [codeThemeIndex, setCodeThemeIndex] = useState(0);
  const [lampImpulseSeq, setLampImpulseSeq] = useState(0);
  const [scientistExcited, setScientistExcited] = useState(false);
  const [activeSection, setActiveSection] = useState<BenchSection | null>(null);
  const [planetariumOpen, setPlanetariumOpen] = useState(false);
  const [microscopeOpen, setMicroscopeOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [speech, setSpeech] = useState(
    'Programmer by day, curious science lover by night! Pull the lamp to switch ✨'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isNight ? 'night' : 'day');
  }, [isNight]);

  const exciteBriefly = useCallback(() => {
    setScientistExcited(true);
    setTimeout(() => setScientistExcited(false), 1400);
  }, []);

  const toggleLamp = useCallback(() => {
    exciteBriefly();
    setHasPulledLamp(true);
    setLampImpulseSeq((s) => s + 1);
    setIsNight((prev) => {
      const next = !prev;
      setSpeech(
        next
          ? '🌙 Night mode! Pajamas on, lamp lit — time for late-night science curiosity! 🔬'
          : '☀️ Day mode! Casual sweater on — back to coding on the old desk! 💻'
      );
      return next;
    });
  }, [exciteBriefly]);

  const handleQuickDeskAction = useCallback(() => {
    exciteBriefly();
    if (isNight) {
      setFlavorIndex((prev) => {
        const next = (prev + 1) % POTION_COLORS_3D.length;
        setSpeech(`Blub blub! Brewed a midnight ${POTION_COLORS_3D[next].name}! 🧪`);
        return next;
      });
    } else {
      setCodeThemeIndex((prev) => {
        const next = (prev + 1) % CODE_THEMES_3D.length;
        setSpeech(`Switched editor to ${CODE_THEMES_3D[next].name} theme! 💻✨`);
        return next;
      });
    }
  }, [exciteBriefly, isNight]);

  const handleSceneAction = useCallback(
    (id: LabActionId) => {
      exciteBriefly();
      if (id === 'lamp') {
        toggleLamp();
      } else if (id === 'scientist') {
        setSpeech(
          isNight
            ? 'Late-night pajama science shift! Here is a bit about me 👋'
            : 'Daytime coding shift! Here is a bit about me 👋'
        );
        setActiveSection('about');
      } else if (id === 'experiments') {
        setActiveSection('experiments');
      } else if (id === 'notes') {
        setActiveSection('notes');
      } else if (id === 'contact') {
        setActiveSection('contact');
      } else if (id === 'microscope') {
        setMicroscopeLit(true);
        setSpeech('Peeking through the old brass microscope — tiny worlds are awesome! 🔬✨');
        setMicroscopeOpen(true);
      } else if (id === 'duck') {
        setSpeech('Opened the cozy dev shell — try typing whoami, coffee, duck, or nightmode! 💻🦆');
        setTerminalOpen(true);
      } else if (id === 'chalkboard') {
        setSpeech(
          isNight
            ? 'Late-night physics doodles on my trusty old chalkboard! 🖍️'
            : 'My favorite loop on the chalkboard: while (curious) { learn(); build(); } 💻'
        );
      } else if (id === 'sprout') {
        setSpeech('Boing! My little shelf sprout keeps me company day & night 🌱');
      } else if (id === 'portraits') {
        setPortraitLineIndex((prev) => {
          setSpeech(PORTRAIT_SATIRE_LINES[prev % PORTRAIT_SATIRE_LINES.length]);
          return (prev + 1) % PORTRAIT_SATIRE_LINES.length;
        });
      } else if (id === 'telescope') {
        setSpeech('Peering through the brass telescope — the night sky is awesome! 🔭✨');
        setPlanetariumOpen(true);
      } else if (id === 'windowPlant') {
        setSpeech('Fresh breeze & afternoon sun by the open window — best coding spot! 🪴☀️');
      }
    },
    [exciteBriefly, isNight, toggleLamp]
  );

  const firstName = LAB_PROFILE.name.split(' ')[0];

  return (
    <div className="relative h-screen min-h-[640px] w-full overflow-hidden bg-[var(--lab-wall)]">
      {/* Subtle Top-Left Old-Lab Corner Cobweb */}
      <CornerCobweb className="pointer-events-none absolute top-0 left-0 z-20 h-24 w-24 text-[var(--lab-ink)] sm:h-28 sm:w-28" />

      {/* Full-Viewport Interactive 2D-Toon Three.js Dual-Mode Desk Scene */}
      <main className="absolute inset-0 z-10">
        <OldLabScene3D
          isNight={isNight}
          hasPulledLamp={hasPulledLamp}
          microscopeLit={microscopeLit}
          flavorIndex={flavorIndex}
          codeThemeIndex={codeThemeIndex}
          noteCount={notes.length}
          lampImpulseSeq={lampImpulseSeq}
          scientistExcited={scientistExcited}
          onAction={handleSceneAction}
        />
      </main>

      {/* Clean Floating Top Bar (Dynamic Day Programmer / Night Scientist Identity + Mode Switch) */}
      <header className="pointer-events-none absolute top-0 right-0 left-0 z-30 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-4 sm:px-8 sm:pt-5">
        <button
          type="button"
          onClick={() => setActiveSection('about')}
          className="cartoon-pill pointer-events-auto inline-flex cursor-pointer items-center gap-2.5 rounded-full py-1 pr-4 pl-1.5 font-display text-sm font-bold tracking-tight sm:text-base"
        >
          <ScientistAvatar isNight={isNight} className="h-8 w-8 shrink-0" />
          <span>{isNight ? `${firstName} · Night Explorer` : `${firstName} · Programmer`}</span>
        </button>

        <nav className="pointer-events-auto flex items-center gap-2" aria-label="Main navigation">
          <div className="hidden items-center gap-2 md:flex">
            {(
              [
                ['about', 'About'],
                ['notes', 'Notes'],
                ['experiments', isNight ? 'Apparatus' : 'Projects'],
                ['contact', 'Say Hi'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSection(id)}
                className={`cartoon-pill cursor-pointer rounded-full px-4 py-1.5 font-display text-sm font-semibold ${
                  activeSection === id ? 'bg-amber-200 text-[#2c211b]' : ''
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleLamp}
            className="cartoon-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-amber-200 px-3.5 py-1.5 font-display text-sm font-bold text-[#2c211b]"
            title="Switch between Day Code & Night Lab mode"
          >
            {isNight ? (
              <>
                <Moon className="h-4 w-4 text-indigo-700" />
                <span className="hidden sm:inline">Night · Lab</span>
              </>
            ) : (
              <>
                <Sun className="h-4 w-4 text-amber-700" />
                <span className="hidden sm:inline">Day · Code</span>
              </>
            )}
          </button>
        </nav>
      </header>

      {/* Bottom UI: Compact Speech Bar + Thumb-Friendly Mobile Dock & Quick Desk Action */}
      <div className="pointer-events-none absolute right-3 bottom-3.5 left-3 z-30 flex flex-col items-center gap-2 sm:right-4 sm:bottom-5 sm:left-4">
        {/* Speech Plaque + Quick Toy Pill (Theme / Mix) */}
        <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={speech}
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="cartoon-card inline-flex max-w-xl items-center gap-2 rounded-full px-4 py-1.5 text-center font-display text-xs font-medium text-[var(--lab-ink)] sm:px-5 sm:py-2 sm:text-[14px]"
            >
              <span className="hidden text-base sm:inline" aria-hidden="true">
                {isNight ? '🔬' : '💻'}
              </span>
              <span className="line-clamp-2">{speech}</span>
            </motion.div>
          </AnimatePresence>

          {/* Desktop Quick Toy Triggers tucked cleanly beside speech bar (keeps 3D canvas unobstructed!) */}
          <div className="hidden items-center gap-1.5 md:flex">
            <button
              type="button"
              onClick={handleQuickDeskAction}
              className="cartoon-pill cursor-pointer rounded-full bg-amber-200 px-3 py-1.5 font-display text-xs font-bold text-[#2c211b]"
              title={isNight ? 'Mix potion color' : 'Cycle monitor code theme'}
            >
              {isNight ? '🧪 Mix Potion' : '🎨 Code Theme'}
            </button>

            <button
              type="button"
              onClick={() => handleSceneAction(isNight ? 'microscope' : 'duck')}
              className="cartoon-pill cursor-pointer rounded-full px-3 py-1.5 font-display text-xs font-bold"
            >
              {isNight ? '🔬 Microscope' : '🦆 Terminal'}
            </button>

            {isNight && (
              <button
                type="button"
                onClick={() => handleSceneAction('telescope')}
                className="cartoon-pill cursor-pointer rounded-full px-3 py-1.5 font-display text-xs font-bold"
              >
                🔭 Live Sky
              </button>
            )}
          </div>
        </div>

        {/* Thumb-Friendly Mobile Action Dock (< 768px) — zero floating clutter over the 3D scene! */}
        <nav
          aria-label="Mobile quick actions"
          className="cartoon-card pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full px-2 py-1.5 md:hidden"
        >
          <button
            type="button"
            onClick={() => setActiveSection('about')}
            className="shrink-0 cursor-pointer rounded-full border-2 border-[var(--lab-outline)] bg-[var(--lab-card-soft)] px-3 py-1 font-display text-[11px] font-bold text-[var(--lab-ink)]"
          >
            👋 About
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('notes')}
            className="shrink-0 cursor-pointer rounded-full border-2 border-[var(--lab-outline)] bg-[var(--lab-card-soft)] px-3 py-1 font-display text-[11px] font-bold text-[var(--lab-ink)]"
          >
            📓 Notes
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('experiments')}
            className="shrink-0 cursor-pointer rounded-full border-2 border-[var(--lab-outline)] bg-[var(--lab-card-soft)] px-3 py-1 font-display text-[11px] font-bold text-[var(--lab-ink)]"
          >
            {isNight ? '🧪 Lab' : '💻 Projects'}
          </button>
          <button
            type="button"
            onClick={() => handleSceneAction(isNight ? 'microscope' : 'duck')}
            className="shrink-0 cursor-pointer rounded-full border-2 border-[var(--lab-outline)] bg-amber-200 px-3 py-1 font-display text-[11px] font-bold text-[#2c211b]"
          >
            {isNight ? '🔬 Scope' : '🦆 Shell'}
          </button>
          {isNight && (
            <button
              type="button"
              onClick={() => handleSceneAction('telescope')}
              className="shrink-0 cursor-pointer rounded-full border-2 border-[var(--lab-outline)] bg-sky-200 px-3 py-1 font-display text-[11px] font-bold text-[#1f1a17]"
            >
              🔭 Sky
            </button>
          )}
          <button
            type="button"
            onClick={handleQuickDeskAction}
            className="shrink-0 cursor-pointer rounded-full border-2 border-[var(--lab-outline)] bg-[var(--lab-card-soft)] px-3 py-1 font-display text-[11px] font-bold text-[var(--lab-ink)]"
          >
            {isNight ? '✨ Mix' : '🎨 Theme'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('contact')}
            className="shrink-0 cursor-pointer rounded-full border-2 border-[var(--lab-outline)] bg-[var(--lab-card-soft)] px-3 py-1 font-display text-[11px] font-bold text-[var(--lab-ink)]"
          >
            💌 Hi
          </button>
        </nav>
      </div>

      {/* Cozy Archival Slide-Over Drawer for About, Notes, Projects/Apparatus, Say Hi */}
      <BenchDrawer
        activeSection={activeSection}
        isNight={isNight}
        onSelectSection={setActiveSection}
        onClose={() => setActiveSection(null)}
        profile={LAB_PROFILE}
        experiments={LAB_EXPERIMENTS}
        notes={notes}
      />

      {/* Interactive Brass Telescope Mini Planetarium */}
      <PlanetariumModal open={planetariumOpen} onClose={() => setPlanetariumOpen(false)} />

      {/* Interactive Brass Microscope Tiny Worlds Eyepiece */}
      <MicroscopeModal open={microscopeOpen} onClose={() => setMicroscopeOpen(false)} />

      {/* Cozy Interactive Daytime Dev Terminal */}
      <DevTerminalModal
        open={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        profile={LAB_PROFILE}
        experiments={LAB_EXPERIMENTS}
        notes={notes}
        onOpenSection={(section) => setActiveSection(section)}
        onSwitchToNight={() => {
          if (!isNight) toggleLamp();
        }}
      />
    </div>
  );
};
