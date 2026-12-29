import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CornerDownLeft, Terminal, X } from 'lucide-react';
import type { LabExperiment, LabProfile, NoteSummary } from '../data/labData';
import type { BenchSection } from './BenchDrawer';

interface TerminalLine {
  id: number;
  kind: 'cmd' | 'out' | 'accent' | 'duck';
  text: string;
}

interface DevTerminalModalProps {
  open: boolean;
  onClose: () => void;
  profile: LabProfile;
  experiments: LabExperiment[];
  notes: NoteSummary[];
  onOpenSection: (section: BenchSection) => void;
  onSwitchToNight: () => void;
}

const DUCK_TIPS = [
  'Quack! Explain line 1 to me slowly — half of bugs vanish mid-sentence. 🦆',
  'Quack! Did you check if that value is undefined, or did it sneak past null? 🦆',
  'Quack! Sometimes stepping away for coffee fixes what 2 hours of staring couldn’t. ☕',
  'Quack! Console-log your assumptions — especially the ones you are 100% sure about! 🦆',
];

const QUICK_COMMANDS = ['whoami', 'stack', 'projects', 'notes', 'coffee', 'duck', 'nightmode', 'clear'];

export const DevTerminalModal: React.FC<DevTerminalModalProps> = ({
  open,
  onClose,
  profile,
  experiments,
  notes,
  onOpenSection,
  onSwitchToNight,
}) => {
  const [input, setInput] = useState('');
  const [coffeeCount, setCoffeeCount] = useState(1);
  const [duckTipIdx, setDuckTipIdx] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [histCursor, setHistCursor] = useState(-1);
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 1,
      kind: 'accent',
      text: `Welcome to ${profile.name.split(' ')[0].toLowerCase()}@desk — Cozy Dev Terminal 💻`,
    },
    {
      id: 2,
      kind: 'out',
      text: 'Type a command below or click a quick chip (try: whoami, stack, coffee, duck, nightmode).',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 140);
    }
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const runCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;
    const cmd = trimmed.toLowerCase();

    setHistory((prev) => [trimmed, ...prev.slice(0, 24)]);
    setHistCursor(-1);
    setInput('');

    if (cmd === 'clear' || cmd === 'cls') {
      setLines([
        {
          id: Date.now(),
          kind: 'out',
          text: 'Terminal cleared ✨  Type "help" for commands.',
        },
      ]);
      return;
    }

    const nextEntries: Omit<TerminalLine, 'id'>[] = [{ kind: 'cmd', text: `anggia@desk ~ % ${trimmed}` }];

    if (cmd === 'help' || cmd === '?') {
      nextEntries.push(
        { kind: 'accent', text: 'Available commands:' },
        { kind: 'out', text: '  whoami     → About Anggia & current status' },
        { kind: 'out', text: '  stack      → Favorite languages, frameworks & tools' },
        { kind: 'out', text: '  projects   → List lab projects (or "open projects")' },
        { kind: 'out', text: '  notes      → List blog notes (or "open notes")' },
        { kind: 'out', text: '  coffee     → Brew a fresh mug of coffee ☕' },
        { kind: 'out', text: '  duck       → Ask the desk rubber duck for advice 🦆' },
        { kind: 'out', text: '  nightmode  → Pull the hanging lamp & switch to Night Lab 🌙' },
        { kind: 'out', text: '  clear      → Clear terminal history' }
      );
    } else if (cmd === 'whoami') {
      nextEntries.push(
        { kind: 'accent', text: `${profile.name} — ${profile.role}` },
        { kind: 'out', text: `Location : ${profile.location}` },
        { kind: 'out', text: `Email    : ${profile.email}` },
        { kind: 'out', text: `Status   : ${profile.status}` },
        { kind: 'out', text: 'Vibe     : Programmer by day 💻 · Curious science lover by night 🔭' }
      );
    } else if (cmd === 'stack' || cmd === 'skills') {
      profile.instruments.forEach((group) => {
        nextEntries.push({
          kind: 'out',
          text: `• ${group.category.padEnd(18, ' ')} : ${group.items.join(', ')}`,
        });
      });
    } else if (cmd === 'projects' || cmd === 'ls') {
      nextEntries.push({ kind: 'accent', text: `Found ${experiments.length} projects on the workbench:` });
      experiments.forEach((exp) => {
        nextEntries.push({
          kind: 'out',
          text: `  [${exp.code}] ${exp.title} (${exp.stack.join(' · ')})`,
        });
      });
      nextEntries.push({ kind: 'out', text: 'Tip: type "open projects" to inspect the full cards.' });
    } else if (cmd === 'open projects') {
      onClose();
      onOpenSection('experiments');
      return;
    } else if (cmd === 'notes' || cmd === 'blog') {
      nextEntries.push({ kind: 'accent', text: `Found ${notes.length} notes in the notebook:` });
      notes.forEach((n) => {
        nextEntries.push({ kind: 'out', text: `  • ${n.date} — ${n.title} (${n.readTime})` });
      });
      nextEntries.push({ kind: 'out', text: 'Tip: type "open notes" to read them.' });
    } else if (cmd === 'open notes' || cmd === 'open blog') {
      onClose();
      onOpenSection('notes');
      return;
    } else if (cmd === 'coffee' || cmd === 'sudo make-coffee') {
      const nextCup = coffeeCount + 1;
      setCoffeeCount(nextCup);
      nextEntries.push(
        { kind: 'accent', text: `☕ Brewing cup #${nextCup}…` },
        { kind: 'out', text: '   ( (      Fresh pour-over ready on the old wooden desk!' },
        { kind: 'out', text: '    ) )     Curiosity +25% · Bug-squashing focus +40%' },
        { kind: 'out', text: '  ........  ' },
        { kind: 'out', text: '  |      |] ' },
        { kind: 'out', text: '  \\______/  ' }
      );
    } else if (cmd === 'duck' || cmd === 'quack') {
      const tip = DUCK_TIPS[duckTipIdx % DUCK_TIPS.length];
      setDuckTipIdx((i) => i + 1);
      nextEntries.push({ kind: 'duck', text: tip });
    } else if (cmd === 'nightmode' || cmd === 'night' || cmd === 'stargaze') {
      nextEntries.push({
        kind: 'accent',
        text: '🌙 Pulling the vintage brass lamp chain… switching to pajamas & Night Lab!',
      });
      setLines((prev) => [
        ...prev,
        ...nextEntries.map((e, i) => ({ ...e, id: Date.now() + i })),
      ]);
      setTimeout(() => {
        onClose();
        onSwitchToNight();
      }, 420);
      return;
    } else {
      nextEntries.push(
        { kind: 'out', text: `zsh: command not found: ${trimmed}` },
        { kind: 'duck', text: 'Quack! Try "help", "whoami", "stack", "coffee", "duck", or "nightmode" 🦆' }
      );
    }

    const baseId = Date.now();
    setLines((prev) => [...prev, ...nextEntries.map((e, i) => ({ ...e, id: baseId + i }))]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' && history.length > 0) {
      e.preventDefault();
      const nextIdx = Math.min(history.length - 1, histCursor + 1);
      setHistCursor(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histCursor <= 0) {
        setHistCursor(-1);
        setInput('');
      } else {
        const nextIdx = histCursor - 1;
        setHistCursor(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          {/* Warm Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1f1a17]/65 backdrop-blur-sm"
          />

          {/* Cozy Retro-Cartoon Dev Terminal */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Cozy Dev Terminal"
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 310, damping: 25 }}
            className="cartoon-card relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[26px] border-[3px] border-[#2c211b] bg-[#1e2433] text-[#f5efe0]"
          >
            {/* Retro Cream/Warm Title Bar */}
            <div className="flex items-center justify-between gap-2 border-b-[2.5px] border-[#2c211b] bg-[#f4e6ca] px-4 py-2.5 text-[#2c211b]">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-3 w-3 rounded-full border-[1.8px] border-[#2c211b] bg-[#fb7185]" />
                  <span className="h-3 w-3 rounded-full border-[1.8px] border-[#2c211b] bg-[#fcd34d]" />
                  <span className="h-3 w-3 rounded-full border-[1.8px] border-[#2c211b] bg-[#4ade80]" />
                </div>
                <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold">
                  <Terminal className="h-3.5 w-3.5" />
                  anggia@desk — Cozy Dev Shell 🦆
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-[#2c211b] bg-[#fffdf7] text-[#2c211b] transition-transform hover:scale-105"
                aria-label="Close terminal"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Clickable Quick-Command Chips (zero friction on mobile & desktop!) */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-[#252d40] px-4 py-2.5">
              <span className="mr-1 font-display text-[11px] font-semibold text-[#9fb1d6]">
                Quick run:
              </span>
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => runCommand(cmd)}
                  className="cursor-pointer rounded-full border-[1.8px] border-[#111622] bg-[#323d56] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#fef08a] transition-transform hover:-translate-y-0.5 hover:bg-[#3d4a69]"
                >
                  {cmd}
                </button>
              ))}
            </div>

            {/* Scrollable Monospace Output Log */}
            <div
              ref={scrollRef}
              onClick={() => inputRef.current?.focus()}
              className="lab-scroll min-h-[240px] flex-1 space-y-1.5 overflow-y-auto p-4 font-mono text-xs leading-relaxed sm:p-5 sm:text-[13px]"
            >
              {lines.map((line) => (
                <div
                  key={line.id}
                  className={
                    line.kind === 'cmd'
                      ? 'pt-1.5 font-semibold text-[#7dd3fc]'
                      : line.kind === 'accent'
                        ? 'font-semibold text-[#86efac]'
                        : line.kind === 'duck'
                          ? 'rounded-xl border border-amber-300/25 bg-amber-300/10 px-3 py-1.5 text-[#fef08a]'
                          : 'whitespace-pre-wrap text-[#dce3f2]'
                  }
                >
                  {line.text}
                </div>
              ))}
            </div>

            {/* Interactive Prompt Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(input);
              }}
              className="flex items-center gap-2 border-t border-white/10 bg-[#171c29] px-4 py-3"
            >
              <span className="shrink-0 font-mono text-xs font-bold text-[#86efac] sm:text-[13px]">
                anggia@desk ~ %
              </span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder='Type "help", "whoami", "coffee", or "nightmode"...'
                className="min-w-0 flex-1 bg-transparent font-mono text-xs text-[#fff8eb] placeholder:text-[#6f7e9e] focus:outline-none sm:text-[13px]"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="submit"
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border-2 border-[#111622] bg-amber-200 px-3 py-1 font-display text-xs font-bold text-[#2c211b] transition-transform hover:scale-105"
              >
                Run
                <CornerDownLeft className="h-3 w-3" />
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
