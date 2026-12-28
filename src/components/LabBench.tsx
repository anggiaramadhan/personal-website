import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, Sun } from 'lucide-react';
import { LAB_EXPERIMENTS, LAB_PROFILE, type NoteSummary } from '../data/labData';
import { BenchDrawer, type BenchSection } from './BenchDrawer';
import { ScientistAvatar } from './cartoon/ScientistMascot';
import { CornerCobweb } from './cartoon/VintageLabProps';
import { OldLabScene3D, type LabActionId } from './OldLabScene3D';
import { POTION_COLORS_3D } from '../lib/three/labBuilders';

interface LabBenchProps {
  notes: NoteSummary[];
}

export const LabBench: React.FC<LabBenchProps> = ({ notes }) => {
  const [isNight, setIsNight] = useState(false);
  const [microscopeLit, setMicroscopeLit] = useState(true);
  const [flavorIndex, setFlavorIndex] = useState(0);
  const [lampImpulseSeq, setLampImpulseSeq] = useState(0);
  const [scientistExcited, setScientistExcited] = useState(false);
  const [activeSection, setActiveSection] = useState<BenchSection | null>(null);
  const [speech, setSpeech] = useState(
    'Pull the hanging lamp, mix a potion, or tap anything on my old desk! ✨'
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
    setLampImpulseSeq((s) => s + 1);
    setIsNight((prev) => {
      const next = !prev;
      setSpeech(
        next
          ? '*Click!* Late-night lamp mode — watch the golden light swing! 🕯️'
          : '*Click!* Back to dusty afternoon sunlight in the old lab ☀️'
      );
      return next;
    });
  }, [exciteBriefly]);

  const handleMixPotion = useCallback(() => {
    exciteBriefly();
    setFlavorIndex((prev) => {
      const next = (prev + 1) % POTION_COLORS_3D.length;
      setSpeech(`Blub blub! Brewed a bubbly ${POTION_COLORS_3D[next].name}! 🧪`);
      return next;
    });
  }, [exciteBriefly]);

  const handleSceneAction = useCallback(
    (id: LabActionId) => {
      exciteBriefly();
      if (id === 'lamp') {
        toggleLamp();
      } else if (id === 'scientist') {
        setSpeech('Hi there! Here is a little bit about me and my lab 👋');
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
      } else if (id === 'chalkboard') {
        setSpeech('Careful — that dusty chalkboard is older than my glasses! 🖍️');
      } else if (id === 'sprout') {
        setSpeech('Boing! My little shelf sprout loves visitors 🌱');
      } else if (id === 'telescope') {
        setSpeech(
          isNight
            ? 'Peeking through my little telescope — the stars look extra bright tonight! 🔭✨'
            : 'Aimed my little telescope out the window — waiting for tonight’s stars! 🔭☁️'
        );
      }
    },
    [exciteBriefly, isNight, toggleLamp]
  );

  const firstName = LAB_PROFILE.name.split(' ')[0];

  return (
    <div className="relative h-screen min-h-[640px] w-full overflow-hidden bg-[var(--lab-wall)]">
      {/* Subtle Top-Left Old-Lab Corner Cobweb */}
      <CornerCobweb className="pointer-events-none absolute top-0 left-0 z-20 h-24 w-24 text-[var(--lab-ink)] sm:h-28 sm:w-28" />

      {/* Full-Viewport Interactive 3D Three.js Old Cartoon Laboratory */}
      <main className="absolute inset-0 z-10">
        <OldLabScene3D
          isNight={isNight}
          microscopeLit={microscopeLit}
          flavorIndex={flavorIndex}
          noteCount={notes.length}
          lampImpulseSeq={lampImpulseSeq}
          scientistExcited={scientistExcited}
          onAction={handleSceneAction}
          onMixPotion={handleMixPotion}
        />
      </main>

      {/* Clean Floating Top Bar (Identity Avatar + Simple Navigation + Lamp Switch) */}
      <header className="pointer-events-none absolute top-0 right-0 left-0 z-30 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-4 sm:px-8 sm:pt-5">
        <button
          type="button"
          onClick={() => setActiveSection('about')}
          className="cartoon-pill pointer-events-auto inline-flex cursor-pointer items-center gap-2.5 rounded-full py-1 pr-4 pl-1.5 font-display text-base font-bold tracking-tight"
        >
          <ScientistAvatar className="h-8 w-8 shrink-0" />
          <span>Prof. {firstName}&apos;s Old Lab</span>
        </button>

        <nav className="pointer-events-auto flex items-center gap-2" aria-label="Main navigation">
          <div className="hidden items-center gap-2 md:flex">
            {(
              [
                ['about', 'About'],
                ['notes', 'Notes'],
                ['experiments', 'Apparatus'],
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
            className="cartoon-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-display text-sm font-semibold"
            title="Pull the swinging vintage laboratory lamp"
          >
            {isNight ? (
              <>
                <Flame className="h-4 w-4 text-amber-300" />
                <span className="hidden sm:inline">Lamp On</span>
              </>
            ) : (
              <>
                <Sun className="h-4 w-4 text-amber-600" />
                <span className="hidden sm:inline">Daytime</span>
              </>
            )}
          </button>
        </nav>
      </header>

      {/* Bottom-Center Reactive Scientist Speech Plaque (Unobstructed 3D Center Stage!) */}
      <div className="pointer-events-none absolute right-4 bottom-5 left-4 z-30 flex flex-col items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={speech}
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="cartoon-card pointer-events-auto inline-flex max-w-xl items-center gap-2.5 rounded-full px-5 py-2 text-center font-display text-sm font-medium text-[var(--lab-ink)] sm:text-[15px]"
          >
            <span className="hidden text-base sm:inline" aria-hidden="true">
              🧑‍🔬
            </span>
            <span>{speech}</span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Cozy Archival Slide-Over Drawer for About, Notes, Apparatus, Say Hi */}
      <BenchDrawer
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onClose={() => setActiveSection(null)}
        profile={LAB_PROFILE}
        experiments={LAB_EXPERIMENTS}
        notes={notes}
      />
    </div>
  );
};
