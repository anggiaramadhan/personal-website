import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { LAB_EXPERIMENTS, LAB_PROFILE, type NoteSummary } from '../data/labData';
import { BenchDrawer, type BenchSection } from './BenchDrawer';
import { PlanetariumModal } from './PlanetariumModal';
import { ScientistAvatar } from './cartoon/ScientistMascot';
import { CornerCobweb } from './cartoon/VintageLabProps';
import { OldLabScene3D, type LabActionId } from './OldLabScene3D';
import { CODE_THEMES_3D, POTION_COLORS_3D } from '../lib/three/labBuilders';

interface LabBenchProps {
  notes: NoteSummary[];
}

export const LabBench: React.FC<LabBenchProps> = ({ notes }) => {
  const [isNight, setIsNight] = useState(false);
  const [hasPulledLamp, setHasPulledLamp] = useState(false);
  const [microscopeLit, setMicroscopeLit] = useState(true);
  const [flavorIndex, setFlavorIndex] = useState(0);
  const [codeThemeIndex, setCodeThemeIndex] = useState(0);
  const [lampImpulseSeq, setLampImpulseSeq] = useState(0);
  const [scientistExcited, setScientistExcited] = useState(false);
  const [activeSection, setActiveSection] = useState<BenchSection | null>(null);
  const [planetariumOpen, setPlanetariumOpen] = useState(false);
  const [speech, setSpeech] = useState(
    'Programmer by day, scientist by night! Pull the hanging lamp to switch modes ✨'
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
          ? '🌙 Night Scientist mode! Pajamas on, lamp lit — time for experiments! 🔬'
          : '☀️ Day Programmer mode! Casual sweater on — back to coding on the old desk! 💻'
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
        setMicroscopeLit((prev) => {
          const next = !prev;
          setSpeech(
            next
              ? 'Ooh! Specimen lamp on — tiny glowing worlds under the old brass lens! 🔬'
              : 'Adjusted focus and clicked off the specimen light 🔬'
          );
          return next;
        });
      } else if (id === 'duck') {
        setSpeech('Quack! Explained the bug to my rubber duck and fixed it instantly! 🦆✨');
      } else if (id === 'chalkboard') {
        setSpeech(
          isNight
            ? 'Late-night physics doodles on my trusty old chalkboard! 🖍️'
            : 'My favorite loop on the chalkboard: while (curious) { learn(); build(); } 💻'
        );
      } else if (id === 'sprout') {
        setSpeech('Boing! My little shelf sprout keeps me company day & night 🌱');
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
          onQuickDeskAction={handleQuickDeskAction}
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
          <span>{isNight ? `${firstName} · Night Scientist` : `${firstName} · Day Programmer`}</span>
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
            title="Switch between Day Programmer & Night Scientist"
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

      {/* Bottom-Center Reactive Speech Plaque */}
      <div className="pointer-events-none absolute right-4 bottom-5 left-4 z-30 flex flex-col items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={speech}
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="cartoon-card pointer-events-auto inline-flex max-w-2xl items-center gap-2.5 rounded-full px-5 py-2 text-center font-display text-xs font-medium text-[var(--lab-ink)] sm:text-[15px]"
          >
            <span className="hidden text-base sm:inline" aria-hidden="true">
              {isNight ? '🔬' : '💻'}
            </span>
            <span>{speech}</span>
          </motion.div>
        </AnimatePresence>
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
    </div>
  );
};
