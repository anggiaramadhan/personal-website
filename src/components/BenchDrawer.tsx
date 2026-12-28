import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, Check, Copy, ExternalLink, Send, X } from 'lucide-react';
import type { LabExperiment, LabProfile, NoteSummary } from '../data/labData';
import { ScientistAvatar } from './cartoon/ScientistMascot';

export type BenchSection = 'about' | 'notes' | 'experiments' | 'contact';

interface BenchDrawerProps {
  activeSection: BenchSection | null;
  isNight?: boolean;
  onSelectSection: (section: BenchSection) => void;
  onClose: () => void;
  profile: LabProfile;
  experiments: LabExperiment[];
  notes: NoteSummary[];
}

const TABS: { id: BenchSection; emoji: string; label: string }[] = [
  { id: 'about', emoji: '🤓', label: 'About' },
  { id: 'notes', emoji: '📜', label: 'Notes' },
  { id: 'experiments', emoji: '🧪', label: 'Apparatus' },
  { id: 'contact', emoji: '💌', label: 'Say Hi' },
];

export const BenchDrawer: React.FC<BenchDrawerProps> = ({
  activeSection,
  isNight = false,
  onSelectSection,
  onClose,
  profile,
  experiments,
  notes,
}) => {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  useEffect(() => {
    setSelectedSlug(null);
  }, [activeSection]);

  useEffect(() => {
    if (!activeSection) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedSlug) setSelectedSlug(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeSection, onClose, selectedSlug]);

  const selectedNote = notes.find((n) => n.slug === selectedSlug) ?? null;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard denial
    }
  };

  return (
    <AnimatePresence>
      {activeSection && (
        <div className="fixed inset-0 z-50 flex justify-end p-2 sm:p-4">
          {/* Warm Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#2c211b]/40 backdrop-blur-[3px]"
          />

          {/* Cozy Vintage Cartoon Parchment Sheet */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            initial={{ x: '105%', rotate: 1 }}
            animate={{ x: 0, rotate: 0 }}
            exit={{ x: '105%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="cartoon-card relative z-10 flex h-full w-full max-w-[580px] flex-col overflow-hidden rounded-[28px]"
          >
            {/* Friendly Tab Bar */}
            <div className="flex items-center justify-between gap-2 border-b-[2.5px] border-[var(--lab-outline)] bg-[var(--lab-card-soft)] px-4 py-3">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {TABS.map((tab) => {
                  const active = tab.id === activeSection;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onSelectSection(tab.id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 py-1 font-display text-xs font-semibold transition-all sm:text-sm ${
                        active
                          ? 'border-[var(--lab-outline)] bg-amber-200 text-[#2c211b] shadow-[0_2px_0_var(--lab-outline)]'
                          : 'border-transparent text-[var(--lab-ink-muted)] hover:bg-[var(--lab-card)] hover:text-[var(--lab-ink)]'
                      }`}
                    >
                      <span>{tab.emoji}</span>
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="cartoon-pill inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="lab-scroll flex-1 overflow-y-auto px-6 py-6 sm:px-8">
              {activeSection === 'about' && (
                <div className="space-y-5">
                  {/* Your Cartoon Dual-Mode Identity Badge */}
                  <div className="flex items-center gap-4">
                    <ScientistAvatar isNight={isNight} className="h-18 w-18 shrink-0" />
                    <div>
                      <h2 className="font-display text-3xl font-bold">{profile.name}</h2>
                      <p className="text-sm font-medium text-[var(--lab-ink-muted)]">
                        {isNight
                          ? `Night Scientist · ${profile.location}`
                          : `Day Programmer · ${profile.location}`}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 text-[15px] leading-relaxed text-[var(--lab-ink-muted)]">
                    {profile.bio.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-bold">Tools on my workbench</h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {profile.instruments.flatMap((g) => g.items).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border-2 border-[var(--lab-outline)] bg-[var(--lab-card-soft)] px-3 py-1 font-display text-xs font-semibold"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeSection === 'notes' && (
                <div>
                  {selectedNote ? (
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedSlug(null)}
                          className="cartoon-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-display text-xs font-semibold"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                          All notes
                        </button>
                        <a
                          href={`/notes/${selectedNote.slug}`}
                          className="inline-flex items-center gap-1 font-display text-xs font-semibold text-amber-700 hover:underline dark:text-amber-300"
                        >
                          Open full page
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-[var(--lab-ink-muted)]">
                        <span>{selectedNote.date}</span>
                        <span>·</span>
                        <span>{selectedNote.readTime}</span>
                      </div>
                      <h2 className="mt-2 font-display text-3xl leading-tight font-bold">
                        {selectedNote.title}
                      </h2>
                      <p className="mt-2 text-sm text-[var(--lab-ink-muted)]">
                        {selectedNote.subtitle}
                      </p>

                      <article
                        className="lab-prose mt-6 border-t-2 border-dashed border-[var(--lab-outline)]/25 pt-5"
                        dangerouslySetInnerHTML={{ __html: selectedNote.html }}
                      />
                    </div>
                  ) : (
                    <div>
                      <h2 className="font-display text-3xl font-bold">Old Field Notes 📜</h2>
                      <p className="mt-1 text-sm text-[var(--lab-ink-muted)]">
                        Dog-eared stories, sketches, and curious ideas from the desk.
                      </p>

                      <div className="mt-5 space-y-3.5">
                        {notes.map((note) => (
                          <button
                            key={note.slug}
                            type="button"
                            onClick={() => setSelectedSlug(note.slug)}
                            className="cartoon-pill group block w-full cursor-pointer rounded-2xl p-4 text-left"
                          >
                            <div className="flex items-center justify-between text-xs font-medium text-[var(--lab-ink-muted)]">
                              <span>
                                {note.date} · {note.readTime}
                              </span>
                              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </div>
                            <h3 className="mt-1.5 font-display text-xl font-bold">{note.title}</h3>
                            <p className="mt-1 text-sm text-[var(--lab-ink-muted)]">
                              {note.subtitle}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeSection === 'experiments' && (
                <div>
                  <h2 className="font-display text-3xl font-bold">Lab Apparatus & Projects 🧪</h2>
                  <p className="mt-1 text-sm text-[var(--lab-ink-muted)]">
                    Curious contraptions and software projects brewed on this workbench.
                  </p>

                  <div className="mt-5 space-y-4">
                    {experiments.map((exp, idx) => {
                      const vintageTags = [
                        'bg-emerald-200',
                        'bg-amber-200',
                        'bg-rose-200',
                        'bg-sky-200',
                      ];
                      return (
                        <div
                          key={exp.id}
                          className="rounded-2xl border-[2.5px] border-[var(--lab-outline)] bg-[var(--lab-card-soft)] p-4 shadow-[0_4px_0_var(--lab-outline)]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`rounded-full border-2 border-[#2c211b] px-2.5 py-0.5 font-display text-xs font-bold text-[#2c211b] ${
                                vintageTags[idx % vintageTags.length]
                              }`}
                            >
                              {exp.year}
                            </span>
                          </div>
                          <h3 className="mt-2 font-display text-xl font-bold">{exp.title}</h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-[var(--lab-ink-muted)]">
                            {exp.summary}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {exp.stack.map((tech) => (
                              <span
                                key={tech}
                                className="rounded-full border-2 border-[var(--lab-outline)] bg-[var(--lab-card)] px-2.5 py-0.5 font-display text-[11px] font-semibold"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeSection === 'contact' && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-display text-3xl font-bold">Send a Bottled Note 💌</h2>
                    <p className="mt-1 text-sm text-[var(--lab-ink-muted)]">
                      Always happy to swap ideas, build playful things, or chat science!
                    </p>
                  </div>

                  {/* Quick Copy Email */}
                  <div className="flex items-center justify-between gap-3 rounded-2xl border-[2.5px] border-[var(--lab-outline)] bg-[var(--lab-card-soft)] p-4">
                    <span className="truncate font-display text-base font-semibold">
                      {profile.email}
                    </span>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="cartoon-pill inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-display text-xs font-bold"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>

                  {/* Social Buttons */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {profile.socials.map((soc) => (
                      <a
                        key={soc.label}
                        href={soc.url}
                        target={soc.url.startsWith('http') ? '_blank' : undefined}
                        rel={soc.url.startsWith('http') ? 'noreferrer' : undefined}
                        className="cartoon-pill flex items-center justify-between rounded-2xl px-4 py-3 font-display text-sm font-semibold"
                      >
                        <span>{soc.label}</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    ))}
                  </div>

                  {/* Friendly Note Form */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setSent(true);
                      setForm({ name: '', email: '', message: '' });
                    }}
                    className="space-y-3 rounded-2xl border-[2.5px] border-[var(--lab-outline)] bg-[var(--lab-card-soft)] p-4"
                  >
                    <div className="font-display text-base font-bold">Drop a letter on the desk ✨</div>
                    {sent ? (
                      <div className="rounded-xl border-2 border-[var(--lab-outline)] bg-emerald-100 p-4 text-sm font-medium text-[#2c211b]">
                        Sealed and delivered (demo)! Connect this form to your favorite email
                        handler when ready.
                        <button
                          type="button"
                          onClick={() => setSent(false)}
                          className="mt-2 block cursor-pointer font-display font-bold underline"
                        >
                          Write another
                        </button>
                      </div>
                    ) : (
                      <>
                        <input
                          type="text"
                          required
                          placeholder="Your name"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className="w-full rounded-xl border-2 border-[var(--lab-outline)] bg-[var(--lab-card)] px-3.5 py-2 text-sm focus:outline-none"
                        />
                        <input
                          type="email"
                          required
                          placeholder="Your email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          className="w-full rounded-xl border-2 border-[var(--lab-outline)] bg-[var(--lab-card)] px-3.5 py-2 text-sm focus:outline-none"
                        />
                        <textarea
                          rows={3}
                          required
                          placeholder="Say hello..."
                          value={form.message}
                          onChange={(e) => setForm({ ...form, message: e.target.value })}
                          className="w-full resize-none rounded-xl border-2 border-[var(--lab-outline)] bg-[var(--lab-card)] px-3.5 py-2 text-sm focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="cartoon-pill inline-flex cursor-pointer items-center gap-2 rounded-full bg-amber-200! px-5 py-2 font-display text-sm font-bold text-[#2c211b]!"
                        >
                          <Send className="h-4 w-4" />
                          Send Note
                        </button>
                      </>
                    )}
                  </form>
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
