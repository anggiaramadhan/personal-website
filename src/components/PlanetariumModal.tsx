import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  MapPin,
  Sparkles,
  Telescope,
  X,
} from 'lucide-react';
import {
  CITY_PRESETS,
  COMPASS_AZIMUTH,
  computeLiveSky,
  findBestCompassDirection,
  type CompassDir,
  type LiveSkyObject,
  type ObserverLocation,
} from '../lib/astronomySky';

type TimeSlot = 'tonight' | 'midnight' | 'dawn' | 'now';

const COMPASS_ORDER: CompassDir[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

function buildObservationDate(slot: TimeSlot, dayOffset: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  if (slot === 'now') return d;
  if (slot === 'tonight') d.setHours(21, 0, 0, 0);
  else if (slot === 'midnight') d.setHours(0, 15, 0, 0);
  else if (slot === 'dawn') d.setHours(4, 45, 0, 0);
  return d;
}

function formatSkyDateTime(date: Date): { dateLabel: string; timeLabel: string } {
  const dateLabel = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timeLabel = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return { dateLabel, timeLabel };
}

interface ShootingStar {
  id: number;
  startX: number;
  startY: number;
}

interface PlanetariumModalProps {
  open: boolean;
  onClose: () => void;
}

export const PlanetariumModal: React.FC<PlanetariumModalProps> = ({ open, onClose }) => {
  const [location, setLocation] = useState<ObserverLocation>(CITY_PRESETS[0]);
  const [timeSlot, setTimeSlot] = useState<TimeSlot>('tonight');
  const [dayOffset, setDayOffset] = useState<number>(0);
  const [compass, setCompass] = useState<CompassDir>(() =>
    findBestCompassDirection(buildObservationDate('tonight', 0), CITY_PRESETS[0])
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [discovered, setDiscovered] = useState<string[]>([]);
  const [showLines, setShowLines] = useState(true);
  const [eyepieceMode, setEyepieceMode] = useState(false);
  const [geoStatus, setGeoStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [meteors, setMeteors] = useState<ShootingStar[]>([]);

  const obsDate = useMemo(() => buildObservationDate(timeSlot, dayOffset), [timeSlot, dayOffset]);

  // Real astronomical calculation powered by astronomy-engine!
  const sky = useMemo(
    () => computeLiveSky(obsDate, location, compass),
    [obsDate, location, compass]
  );

  // Keep a valid object selected whenever compass/time/location changes
  const selected: LiveSkyObject | null = useMemo(() => {
    if (sky.objectsInView.length === 0) return sky.allVisibleObjects[0] ?? null;
    const found = sky.objectsInView.find((o) => o.id === selectedId);
    if (found) return found;
    // Prefer Moon -> brightest planet -> brightest star in current view
    const priority = [...sky.objectsInView].sort((a, b) => {
      const rank = (k: LiveSkyObject['kind']) => (k === 'moon' ? 0 : k === 'planet' ? 1 : 2);
      if (rank(a.kind) !== rank(b.kind)) return rank(a.kind) - rank(b.kind);
      return a.mag - b.mag;
    });
    return priority[0] ?? null;
  }, [sky.objectsInView, sky.allVisibleObjects, selectedId]);

  useEffect(() => {
    if (selected && !discovered.includes(selected.id)) {
      setDiscovered((prev) => (prev.includes(selected.id) ? prev : [...prev, selected.id]));
    }
  }, [selected, discovered]);

  // Priority-based 8-direction label collision avoidance (prevents overlapping text in tight clusters!)
  const labelLayout = useMemo(() => {
    interface Box {
      left: number;
      right: number;
      top: number;
      bottom: number;
    }
    interface PlacedLabel {
      x: number;
      y: number;
      anchor: 'start' | 'middle' | 'end';
      visible: boolean;
    }

    const overlaps = (a: Box, b: Box) =>
      a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

    // Reserve top-left header box so star labels never overlap the date/city title
    const occupied: Box[] = [{ left: 0, right: 34, top: 0, bottom: 16 }];
    const result = new Map<string, PlacedLabel>();

    const priorityRank = (o: LiveSkyObject) => {
      if (o.id === hoveredId) return -2;
      if (o.id === selected?.id) return -1;
      if (o.kind === 'moon') return 0;
      if (o.kind === 'planet') return 1;
      return 2 + o.mag * 0.1;
    };

    const sorted = [...sky.objectsInView].sort((a, b) => priorityRank(a) - priorityRank(b));

    for (const obj of sorted) {
      const isForced = obj.id === selected?.id || obj.id === hoveredId;
      const fontSize = obj.kind === 'star' ? 2.65 : 3.1;
      const estW = Math.max(5.5, obj.label.length * fontSize * 0.57 + 1.4);
      const estH = fontSize * 1.25;
      const pad =
        obj.kind === 'moon' ? 3.8 : obj.kind === 'planet' ? 2.5 : 2.1;

      const candidates: { x: number; y: number; anchor: 'start' | 'middle' | 'end' }[] = [
        { x: obj.x + pad, y: obj.y + 0.9, anchor: 'start' }, // Right
        { x: obj.x - pad, y: obj.y + 0.9, anchor: 'end' }, // Left
        { x: obj.x, y: obj.y - pad - 1.1, anchor: 'middle' }, // Top
        { x: obj.x, y: obj.y + pad + 2.4, anchor: 'middle' }, // Bottom
        { x: obj.x + pad * 0.85, y: obj.y - pad * 0.85, anchor: 'start' }, // Top-Right
        { x: obj.x - pad * 0.85, y: obj.y - pad * 0.85, anchor: 'end' }, // Top-Left
        { x: obj.x + pad * 0.85, y: obj.y + pad + 1.5, anchor: 'start' }, // Bottom-Right
        { x: obj.x - pad * 0.85, y: obj.y + pad + 1.5, anchor: 'end' }, // Bottom-Left
      ];

      let placed: PlacedLabel | null = null;

      for (const cand of candidates) {
        const left =
          cand.anchor === 'start'
            ? cand.x
            : cand.anchor === 'end'
              ? cand.x - estW
              : cand.x - estW / 2;
        const right = left + estW;
        const top = cand.y - estH * 0.82;
        const bottom = top + estH;

        // Keep comfortably inside sky frame & above silhouetted rooftops
        if (left < 2.5 || right > 97.5 || top < 3 || bottom > 82) continue;

        const box: Box = { left: left - 0.6, right: right + 0.6, top: top - 0.4, bottom: bottom + 0.4 };
        const hitsLabel = occupied.some((occ) => overlaps(box, occ));
        // Avoid painting text directly over another bright star's core dot
        const hitsOtherStar = sky.objectsInView.some(
          (other) =>
            other.id !== obj.id &&
            other.x > box.left - 0.8 &&
            other.x < box.right + 0.8 &&
            other.y > box.top - 0.8 &&
            other.y < box.bottom + 0.8
        );

        if (!hitsLabel && !hitsOtherStar) {
          occupied.push(box);
          placed = { x: cand.x, y: cand.y, anchor: cand.anchor, visible: true };
          break;
        }
      }

      if (placed) {
        result.set(obj.id, placed);
      } else if (isForced) {
        // Always display the actively selected or hovered star's label cleanly
        const fallbackAnchor = obj.x > 74 ? 'end' : 'start';
        const fx = fallbackAnchor === 'start' ? obj.x + pad : obj.x - pad;
        const fy = Math.max(17, Math.min(80, obj.y - pad * 0.9));
        result.set(obj.id, { x: fx, y: fy, anchor: fallbackAnchor, visible: true });
      } else {
        result.set(obj.id, { x: obj.x, y: obj.y, anchor: 'start', visible: false });
      }
    }

    return result;
  }, [sky.objectsInView, selected?.id, hoveredId]);

  const bgStars = useMemo(() => {
    return Array.from({ length: 82 }, (_, i) => ({
      id: i,
      x: ((i * 41 + 7) % 96) + 2,
      y: ((i * 29 + 5) % 78) + 3,
      r: i % 11 === 0 ? 0.4 : i % 4 === 0 ? 0.26 : 0.17,
      opacity: i % 7 === 0 ? 0.78 : i % 3 === 0 ? 0.48 : 0.26,
      delay: (i % 9) * 0.4,
      color: i % 13 === 0 ? '#fde68a' : i % 10 === 0 ? '#bfdbfe' : '#ffffff',
    }));
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (eyepieceMode) setEyepieceMode(false);
        else onClose();
      }
      if (e.key === 'ArrowRight' && sky.objectsInView.length > 0 && selected) {
        const idx = sky.objectsInView.findIndex((o) => o.id === selected.id);
        const next = sky.objectsInView[(idx + 1) % sky.objectsInView.length];
        setSelectedId(next.id);
      }
      if (e.key === 'ArrowLeft' && sky.objectsInView.length > 0 && selected) {
        const idx = sky.objectsInView.findIndex((o) => o.id === selected.id);
        const prev =
          sky.objectsInView[(idx - 1 + sky.objectsInView.length) % sky.objectsInView.length];
        setSelectedId(prev.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, eyepieceMode, sky.objectsInView, selected]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('error');
      return;
    }
    setGeoStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const customLoc: ObserverLocation = {
          id: 'custom',
          name: `My Sky (${pos.coords.latitude.toFixed(1)}°, ${pos.coords.longitude.toFixed(1)}°)`,
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        };
        setLocation(customLoc);
        setCompass(findBestCompassDirection(obsDate, customLoc));
        setGeoStatus('idle');
      },
      () => {
        setGeoStatus('error');
        setTimeout(() => setGeoStatus('idle'), 2600);
      },
      { timeout: 6000 }
    );
  };

  const handleTimeChange = (slot: TimeSlot) => {
    setTimeSlot(slot);
    const nextDate = buildObservationDate(slot, dayOffset);
    setCompass(findBestCompassDirection(nextDate, location));
  };

  const handleCityChange = (loc: ObserverLocation) => {
    setLocation(loc);
    setCompass(findBestCompassDirection(obsDate, loc));
  };

  const launchMeteor = () => {
    const id = Date.now() + Math.random();
    const startX = 16 + Math.random() * 55;
    const startY = 8 + Math.random() * 26;
    setMeteors((prev) => [...prev.slice(-3), { id, startX, startY }]);
    setTimeout(() => {
      setMeteors((prev) => prev.filter((m) => m.id !== id));
    }, 1050);
  };

  const { dateLabel, timeLabel } = formatSkyDateTime(obsDate);

  // Dynamic atmospheric gradient driven by the Sun's REAL altitude!
  const skyGradient =
    sky.skyPhase === 'day'
      ? 'linear-gradient(180deg, #3b82c4 0%, #68a9e0 48%, #a9d5f5 84%, #dff1fb 95%, #131826 100%)'
      : sky.skyPhase === 'twilight'
        ? 'linear-gradient(180deg, #16306c 0%, #244586 38%, #3c5f9e 68%, #778cb7 83%, #d4b9b5 92%, #ecc8b6 96%, #131826 100%)'
        : 'linear-gradient(180deg, #0d1b3f 0%, #152b5e 46%, #203d78 78%, #34528a 92%, #131826 100%)';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          {/* Deep Night Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0b132b]/82 backdrop-blur-sm"
          />

          {/* Live Astronomical Telescope Window Modal */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Live Window Telescope Sky Chart"
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="cartoon-card relative z-10 flex max-h-[93vh] w-full max-w-5xl flex-col overflow-hidden rounded-[28px] border-[3px] border-[#1f1a17] bg-[#162752] text-[#f8f4e8]"
          >
            {/* Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-[2.5px] border-[#0f1a38] bg-[#1b3166] px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0f1a38] bg-[#e5b852] text-[#1f1a17]">
                  <Telescope className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-base leading-tight font-bold text-[#fff8e7] sm:text-lg">
                    Live Window Telescope · Real Sky
                  </h2>
                  <p className="text-[11px] text-[#bfd1f7]">
                    {location.name} · {dateLabel} {timeLabel} · {sky.objectsInView.length} real
                    objects in view
                  </p>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowLines((v) => !v)}
                  className={`cursor-pointer rounded-full border-2 border-[#0f1a38] px-2.5 py-1 font-display text-[11px] font-bold transition-transform hover:-translate-y-0.5 sm:text-xs ${
                    showLines ? 'bg-amber-200 text-[#1f1a17]' : 'bg-[#264284] text-[#dce8ff]'
                  }`}
                >
                  <Sparkles className="mr-1 inline h-3 w-3" />
                  Constellations
                </button>

                <button
                  type="button"
                  onClick={() => setEyepieceMode((v) => !v)}
                  className={`cursor-pointer rounded-full border-2 border-[#0f1a38] px-2.5 py-1 font-display text-[11px] font-bold transition-transform hover:-translate-y-0.5 sm:text-xs ${
                    eyepieceMode ? 'bg-sky-300 text-[#102044]' : 'bg-[#264284] text-[#dce8ff]'
                  }`}
                >
                  <Eye className="mr-1 inline h-3 w-3" />
                  {eyepieceMode ? 'Wide Sky' : 'Eyepiece'}
                </button>

                <button
                  type="button"
                  onClick={launchMeteor}
                  className="cursor-pointer rounded-full border-2 border-[#0f1a38] bg-[#264284] px-2.5 py-1 font-display text-[11px] font-bold text-[#fef08a] transition-transform hover:-translate-y-0.5 sm:text-xs"
                >
                  ☄️ Meteor
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-[#0f1a38] bg-[#fcf6e8] text-[#1f1a17] transition-transform hover:scale-105"
                  aria-label="Close telescope view"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="lab-scroll grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 md:grid-cols-[1.2fr_0.9fr] md:p-5">
              {/* Left Column: Real Astronomical Sky Chart + Time/Compass Controls */}
              <div className="flex flex-col gap-2.5">
                {/* Time-of-Night & Day Offset Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1 rounded-full border-2 border-[#0f1a38] bg-[#13224a] p-0.5">
                    {(
                      [
                        ['tonight', 'Tonight 21:00'],
                        ['midnight', 'Midnight'],
                        ['dawn', 'Before Dawn'],
                        ['now', 'Live Now'],
                      ] as const
                    ).map(([slot, label]) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => handleTimeChange(slot)}
                        className={`cursor-pointer rounded-full px-2.5 py-0.5 font-display text-[10.5px] font-bold transition-colors ${
                          timeSlot === slot
                            ? 'bg-[#fef08a] text-[#162752]'
                            : 'text-[#b7cbee] hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* +Day Stepper (Watch real Moon & planets move night by night!) */}
                  <div className="flex items-center gap-1 rounded-full border-2 border-[#0f1a38] bg-[#13224a] p-0.5">
                    {[0, 1, 2].map((dOff) => (
                      <button
                        key={dOff}
                        type="button"
                        onClick={() => setDayOffset(dOff)}
                        className={`cursor-pointer rounded-full px-2 py-0.5 font-display text-[10.5px] font-bold transition-colors ${
                          dayOffset === dOff
                            ? 'bg-sky-300 text-[#102044]'
                            : 'text-[#b7cbee] hover:text-white'
                        }`}
                      >
                        {dOff === 0 ? 'Today' : `+${dOff}d`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Sky Horizon Canvas */}
                <div className="relative aspect-[4/3.8] w-full overflow-hidden rounded-[22px] border-[3px] border-[#e5b852] shadow-[inset_0_0_32px_rgba(0,0,0,0.45)]">
                  <div className="absolute inset-0" style={{ background: skyGradient }} />

                  {/* Daytime notice banner if user clicked "Live Now" while Sun is up */}
                  {sky.skyPhase === 'day' && (
                    <div className="absolute top-3 right-3 z-20 rounded-full border border-[#0f1a38] bg-[#fcf6e8]/95 px-3 py-1 font-display text-[10.5px] font-bold text-[#2c211b]">
                      ☀️ Sun is up! Try “Tonight 21:00” or “Before Dawn”
                    </div>
                  )}

                  <svg
                    viewBox="0 0 100 102"
                    preserveAspectRatio="xMidYMid slice"
                    className="relative z-10 h-full w-full select-none"
                  >
                    <defs>
                      <radialGradient id="liveGlowWarm" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#fff7d6" stopOpacity="0.95" />
                        <stop offset="45%" stopColor="#f59e6c" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#f59e6c" stopOpacity="0" />
                      </radialGradient>
                      <radialGradient id="liveGlowCool" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                        <stop offset="45%" stopColor="#93c5fd" stopOpacity="0.38" />
                        <stop offset="100%" stopColor="#93c5fd" stopOpacity="0" />
                      </radialGradient>
                    </defs>

                    {/* Top-Left Live Date/Time Chart Header */}
                    <text
                      x="4.5"
                      y="8.5"
                      fill="#ffffff"
                      fontFamily="Fredoka, sans-serif"
                      fontSize="4.2"
                      fontWeight="700"
                    >
                      {dateLabel}
                    </text>
                    <text
                      x="4.5"
                      y="12.8"
                      fill="#dbeafe"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      fontSize="2.7"
                      fontStyle="italic"
                      opacity="0.92"
                    >
                      {timeLabel} · {location.name}
                    </text>

                    {/* Subtle Background Starfield (dims cleanly during daytime) */}
                    {sky.skyPhase !== 'day' &&
                      bgStars.map((st) => (
                        <circle
                          key={st.id}
                          cx={st.x}
                          cy={st.y}
                          r={st.r}
                          fill={st.color}
                          opacity={sky.skyPhase === 'twilight' ? st.opacity * 0.72 : st.opacity}
                          className="animate-twinkle"
                          style={{ animationDelay: `${st.delay}s` }}
                        />
                      ))}

                    {/* Real Constellation Lines Connecting Live Visible Stars */}
                    {showLines &&
                      sky.constellationLines.map((seg) => (
                        <line
                          key={seg.id}
                          x1={seg.x1}
                          y1={seg.y1}
                          x2={seg.x2}
                          y2={seg.y2}
                          stroke="#93c5fd"
                          strokeOpacity={sky.skyPhase === 'day' ? 0.2 : 0.45}
                          strokeWidth="0.32"
                          strokeDasharray="1.1 1.1"
                        />
                      ))}

                    {/* REAL Astronomical Objects (Moon with live phase, Planets, Bright Catalog Stars) */}
                    {sky.objectsInView.map((obj) => {
                      const isSel = selected?.id === obj.id;
                      const isWarm =
                        obj.id === 'antares' ||
                        obj.id === 'betelgeuse' ||
                        obj.id === 'aldebaran' ||
                        obj.id === 'mars' ||
                        obj.id === 'saturn' ||
                        obj.id === 'arcturus' ||
                        obj.id === 'gacrux';

                      // Apparent magnitude -> realistic visual star radius
                      const dotR =
                        obj.kind === 'moon'
                          ? 2.4
                          : obj.kind === 'planet'
                            ? Math.max(0.9, Math.min(1.45, 1.25 - obj.mag * 0.1))
                            : Math.max(0.55, Math.min(1.25, 1.05 - obj.mag * 0.18));

                      const placedLabel = labelLayout.get(obj.id);

                      return (
                        <g
                          key={obj.id}
                          onClick={() => setSelectedId(obj.id)}
                          onMouseEnter={() => setHoveredId(obj.id)}
                          onMouseLeave={() => setHoveredId((prev) => (prev === obj.id ? null : prev))}
                          className="cursor-pointer"
                        >
                          {obj.kind === 'moon' ? (
                            <>
                              {isSel && (
                                <circle
                                  cx={obj.x}
                                  cy={obj.y}
                                  r="4.5"
                                  fill="none"
                                  stroke="#fef08a"
                                  strokeWidth="0.4"
                                  strokeDasharray="1 0.8"
                                />
                              )}
                              <LiveMoonGlyph
                                x={obj.x}
                                y={obj.y}
                                r={2.6}
                                phaseDeg={obj.moonPhaseDeg ?? 60}
                              />
                            </>
                          ) : (
                            <>
                              <circle
                                cx={obj.x}
                                cy={obj.y}
                                r={dotR * 3.1}
                                fill={isWarm ? 'url(#liveGlowWarm)' : 'url(#liveGlowCool)'}
                                opacity={sky.skyPhase === 'day' ? 0.35 : 1}
                              />
                              {isSel && (
                                <circle
                                  cx={obj.x}
                                  cy={obj.y}
                                  r="3.2"
                                  fill="none"
                                  stroke="#fef08a"
                                  strokeWidth="0.4"
                                  strokeDasharray="1 0.8"
                                />
                              )}
                              <circle cx={obj.x} cy={obj.y} r={dotR} fill={obj.color} />
                            </>
                          )}

                          {placedLabel?.visible && (
                            <text
                              x={placedLabel.x}
                              y={placedLabel.y}
                              textAnchor={placedLabel.anchor}
                              fill={
                                isSel || hoveredId === obj.id
                                  ? '#fef08a'
                                  : obj.kind === 'planet' || obj.kind === 'moon'
                                    ? '#fff7d1'
                                    : '#eaf1ff'
                              }
                              fontFamily="Plus Jakarta Sans, sans-serif"
                              fontSize={obj.kind === 'star' ? '2.65' : '3.1'}
                              fontWeight={isSel || hoveredId === obj.id || obj.kind !== 'star' ? '700' : '500'}
                            >
                              {obj.label}
                            </text>
                          )}

                          {/* Generous click hitbox */}
                          <circle cx={obj.x} cy={obj.y} r="4.8" fill="transparent" />
                        </g>
                      );
                    })}

                    {/* Empty-view hint if user faces a quiet direction */}
                    {sky.objectsInView.length === 0 && (
                      <text
                        x="50"
                        y="46"
                        textAnchor="middle"
                        fill="#dbeafe"
                        fontFamily="Fredoka, sans-serif"
                        fontSize="3.5"
                      >
                        Quiet patch of sky — turn the compass below!
                      </text>
                    )}

                    {/* Cozy Silhouetted Neighborhood Rooftops & Pine Trees Horizon */}
                    <g fill="#101524">
                      <path
                        d="M 0 90 Q 25 87 52 89 T 100 88 L 100 102 L 0 102 Z"
                        fill="#182036"
                        opacity="0.7"
                      />
                      <path d="M 0 92 L 10 92 L 13 89 L 20 89 L 23 92 L 30 92 L 30 102 L 0 102 Z" />
                      <rect x="38" y="83" width="0.7" height="10" />
                      <rect x="35.8" y="84.3" width="5" height="0.55" />
                      <path d="M 44 92 L 44 86.5 L 50 83 L 61 83 L 64 87 L 64 92 L 68 92 L 68 102 L 41 102 L 41 92 Z" />
                      <path d="M 74 92 L 77.5 83 L 81 92 Z" />
                      <path d="M 79 92 L 83.5 81.5 L 88 92 Z" />
                      <path d="M 86 92 L 90.5 84 L 95 92 Z" />
                      <path d="M 92 92 L 96.5 85 L 100 92 Z" />
                      <rect x="0" y="91.5" width="100" height="12" />
                    </g>

                    {/* Tiny Warm Lit House Windows */}
                    <rect x="57.8" y="87.4" width="1.5" height="1.8" rx="0.2" fill="#fde68a" opacity="0.88" />
                    <circle cx="48.2" cy="88.6" r="0.6" fill="#fef08a" opacity="0.9" />
                    <circle cx="40.5" cy="84.7" r="0.55" fill="#fffbeb" opacity="0.85" />

                    {/* Horizon Compass Caption */}
                    <text
                      x="50"
                      y="97.2"
                      textAnchor="middle"
                      fill="#fde047"
                      fontFamily="Fredoka, sans-serif"
                      fontSize="3.5"
                      fontWeight="700"
                    >
                      {COMPASS_AZIMUTH[compass].label} ({COMPASS_AZIMUTH[compass].az}°)
                    </text>
                  </svg>

                  {/* Shooting Stars */}
                  {meteors.map((m) => (
                    <motion.div
                      key={m.id}
                      initial={{ left: `${m.startX}%`, top: `${m.startY}%`, opacity: 0 }}
                      animate={{
                        left: `${m.startX + 24}%`,
                        top: `${m.startY + 16}%`,
                        opacity: [0, 1, 1, 0],
                      }}
                      transition={{ duration: 0.9, ease: 'easeOut' }}
                      className="pointer-events-none absolute z-20 h-[2px] w-14 rotate-[32deg] rounded-full bg-gradient-to-l from-[#fffbeb] via-[#bae6fd] to-transparent shadow-[0_0_8px_#fffbeb]"
                    />
                  ))}

                  {/* 60× Circular Brass Telescope Eyepiece Close-Up */}
                  <AnimatePresence>
                    {eyepieceMode && selected && (
                      <motion.div
                        key="eyepiece"
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.25 }}
                        className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#060914]/92 p-5"
                      >
                        <div className="relative flex h-56 w-56 items-center justify-center overflow-hidden rounded-full border-[5px] border-[#e5b852] bg-[radial-gradient(circle_at_50%_50%,#14234a_0%,#080d1e_76%,#040710_100%)] shadow-[0_0_40px_rgba(229,184,82,0.22),inset_0_0_30px_rgba(0,0,0,0.8)] sm:h-64 sm:w-64">
                          <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#e5b852]/20" />
                          <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-[#e5b852]/20" />

                          <MagnifiedEyepieceView target={selected} />

                          <span className="pointer-events-none absolute bottom-3 rounded-full bg-black/55 px-2.5 py-0.5 font-display text-[10px] font-semibold text-[#f5d58c]">
                            60× TELESCOPE EYEPIECE
                          </span>
                        </div>

                        <p className="mt-3 text-center font-display text-xs text-[#c7d9fa]">
                          <strong className="text-[#fef08a]">{selected.fullName}</strong> · Az{' '}
                          {selected.azimuth.toFixed(1)}° · Alt {selected.altitude.toFixed(1)}° · mag{' '}
                          {selected.mag.toFixed(1)}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Interactive 360° Compass Heading Switcher + City / Location Picker */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 rounded-full border-2 border-[#0f1a38] bg-[#13224a] p-0.5">
                    <Compass className="ml-1.5 h-3.5 w-3.5 text-[#fde047]" />
                    {COMPASS_ORDER.map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() => setCompass(dir)}
                        className={`cursor-pointer rounded-full px-2 py-0.5 font-display text-[10.5px] font-bold transition-colors ${
                          compass === dir
                            ? 'bg-[#fde047] text-[#162752]'
                            : 'text-[#b7cbee] hover:text-white'
                        }`}
                      >
                        {dir}
                      </button>
                    ))}
                  </div>

                  {/* City Presets + Real Browser Geolocation */}
                  <div className="flex flex-wrap items-center gap-1">
                    {CITY_PRESETS.slice(0, 4).map((city) => (
                      <button
                        key={city.id}
                        type="button"
                        onClick={() => handleCityChange(city)}
                        className={`cursor-pointer rounded-full border border-[#0f1a38] px-2 py-0.5 font-display text-[10px] font-bold ${
                          location.id === city.id
                            ? 'bg-amber-200 text-[#1f1a17]'
                            : 'bg-[#20366e] text-[#c7dafc] hover:text-white'
                        }`}
                      >
                        {city.name}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleUseMyLocation}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#0f1a38] bg-[#2a458a] px-2 py-0.5 font-display text-[10px] font-bold text-[#fef08a] hover:bg-[#3454a6]"
                      title="Use your real GPS location"
                    >
                      <MapPin className="h-2.5 w-2.5" />
                      {geoStatus === 'loading'
                        ? 'Locating…'
                        : geoStatus === 'error'
                          ? 'Blocked'
                          : 'My Sky'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Live Telemetry & Curious-Learner Story Card */}
              <div className="flex flex-col justify-between rounded-[22px] border-[2.5px] border-[#0f1a38] bg-[#fcf6e8] p-5 text-[#2c211b] shadow-[0_4px_0_#0f1a38]">
                {selected ? (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={selected.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full border-2 border-[#2c211b] bg-amber-200 px-2.5 py-0.5 font-display text-[10.5px] font-bold tracking-wide text-[#2c211b]">
                          {selected.tag}
                        </span>
                        <span className="font-display text-xs font-semibold text-[#685547]">
                          {selected.distanceText}
                        </span>
                      </div>

                      <div className="mt-3.5 flex items-center gap-3">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-[2.5px] border-[#2c211b] bg-[#13234a] shadow-[0_3px_0_#2c211b]">
                          <MagnifiedEyepieceView target={selected} compact />
                        </div>
                        <div>
                          <h3 className="font-display text-2xl leading-tight font-bold">
                            {selected.fullName}
                          </h3>
                          <p className="mt-0.5 font-display text-xs font-semibold text-amber-800">
                            {selected.headline}
                          </p>
                        </div>
                      </div>

                      {/* Real-time Computed Sky Coordinates Strip */}
                      <div className="mt-3.5 flex flex-wrap gap-2 text-[11px] font-semibold text-[#5a493d]">
                        <span className="rounded-lg border border-[#2c211b]/20 bg-[#f2e4c7] px-2 py-0.5">
                          Alt {selected.altitude.toFixed(1)}°
                        </span>
                        <span className="rounded-lg border border-[#2c211b]/20 bg-[#f2e4c7] px-2 py-0.5">
                          Az {selected.azimuth.toFixed(1)}°
                        </span>
                        <span className="rounded-lg border border-[#2c211b]/20 bg-[#f2e4c7] px-2 py-0.5">
                          Mag {selected.mag.toFixed(1)}
                        </span>
                        {selected.constellation && (
                          <span className="rounded-lg border border-[#2c211b]/20 bg-[#f2e4c7] px-2 py-0.5">
                            {selected.constellation}
                          </span>
                        )}
                      </div>

                      <p className="mt-3.5 text-sm leading-relaxed text-[#4f4036]">
                        {selected.fact}
                      </p>

                      <div className="mt-3.5 rounded-2xl border-2 border-[#2c211b] bg-[#f3e5c7] p-3 text-xs leading-relaxed font-medium text-[#2c211b]">
                        <span className="font-display font-bold">✨ Stargazer note: </span>
                        {selected.funNote}
                      </div>

                      {/* Quick Jump to Objects Currently Above Horizon in This Direction */}
                      <div className="mt-4">
                        <div className="mb-1.5 font-display text-[11px] font-bold text-[#685547]">
                          In view {COMPASS_AZIMUTH[compass].label.toLowerCase()} right now:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {sky.objectsInView.slice(0, 10).map((t) => {
                            const active = t.id === selected.id;
                            return (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => setSelectedId(t.id)}
                                className={`cursor-pointer rounded-full border-2 border-[#2c211b] px-2.5 py-0.5 font-display text-[11px] font-bold transition-transform hover:-translate-y-0.5 ${
                                  active
                                    ? 'bg-amber-200 text-[#2c211b]'
                                    : 'bg-white text-[#4f4036]'
                                }`}
                              >
                                {t.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                ) : (
                  <p className="text-sm text-[#5a493d]">
                    Rotate the compass below to spot bright stars, planets, and the Moon!
                  </p>
                )}

                {/* Prev / Next Footer */}
                <div className="mt-5 flex items-center justify-between border-t-2 border-dashed border-[#2c211b]/20 pt-3.5">
                  <button
                    type="button"
                    disabled={sky.objectsInView.length === 0}
                    onClick={() => {
                      if (!selected || sky.objectsInView.length === 0) return;
                      const idx = sky.objectsInView.findIndex((o) => o.id === selected.id);
                      const prev =
                        sky.objectsInView[
                          (idx - 1 + sky.objectsInView.length) % sky.objectsInView.length
                        ];
                      setSelectedId(prev.id);
                    }}
                    className="cartoon-pill inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 font-display text-xs font-bold disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>

                  <span className="font-display text-[11px] font-bold text-[#685547]">
                    {discovered.length} sky objects explored ✨
                  </span>

                  <button
                    type="button"
                    disabled={sky.objectsInView.length === 0}
                    onClick={() => {
                      if (!selected || sky.objectsInView.length === 0) return;
                      const idx = sky.objectsInView.findIndex((o) => o.id === selected.id);
                      const next = sky.objectsInView[(idx + 1) % sky.objectsInView.length];
                      setSelectedId(next.id);
                    }}
                    className="cartoon-pill inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 font-display text-xs font-bold disabled:opacity-40"
                  >
                    Next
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

/**
 * Draws the REAL lunar phase dynamically from Astronomy.MoonPhase() (0..360 deg)!
 * 0° = New, 90° = First Quarter, 180° = Full, 270° = Last Quarter.
 */
const LiveMoonGlyph: React.FC<{ x: number; y: number; r: number; phaseDeg: number }> = ({
  x,
  y,
  r,
  phaseDeg,
}) => {
  const rad = (phaseDeg * Math.PI) / 180;
  const waxing = phaseDeg < 180;
  const rx = Math.abs(Math.cos(rad)) * r;
  const gibbous = phaseDeg > 90 && phaseDeg < 270;

  // Outer semicircular limb (right half for waxing, left half for waning)
  const outerSweep = waxing ? 1 : 0;
  // Terminator elliptical sweep
  const innerSweep = gibbous ? outerSweep : outerSweep === 1 ? 0 : 1;

  const litPath = `M ${x} ${y - r} A ${r} ${r} 0 0 ${outerSweep} ${x} ${y + r} A ${rx.toFixed(3)} ${r} 0 0 ${innerSweep} ${x} ${y - r} Z`;

  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#1b2c59" stroke="#93c5fd" strokeOpacity="0.35" strokeWidth="0.2" />
      {phaseDeg > 6 && phaseDeg < 354 && <path d={litPath} fill="#fff7cf" />}
    </g>
  );
};

/* Magnified 60× Telescope Eyepiece Rendering */
const MagnifiedEyepieceView: React.FC<{ target: LiveSkyObject; compact?: boolean }> = ({
  target,
  compact = false,
}) => {
  const sizeClass = compact ? 'h-12 w-12' : 'h-36 w-36';

  if (target.kind === 'moon') {
    return (
      <svg viewBox="0 0 100 100" className={sizeClass}>
        <LiveMoonGlyph x={50} y={50} r={34} phaseDeg={target.moonPhaseDeg ?? 120} />
        <circle cx="40" cy="46" r="5" fill="#d8c68a" opacity="0.25" />
        <circle cx="58" cy="60" r="4" fill="#d8c68a" opacity="0.22" />
      </svg>
    );
  }

  if (target.id === 'saturn') {
    return (
      <svg viewBox="0 0 120 100" className={sizeClass}>
        <ellipse
          cx="60"
          cy="50"
          rx="44"
          ry="13"
          transform="rotate(-22 60 50)"
          fill="none"
          stroke="#f6e09e"
          strokeWidth="6"
          opacity="0.88"
        />
        <circle cx="60" cy="50" r="19" fill="#e9c878" />
        <path d="M 42 46 Q 60 52 78 46" fill="none" stroke="#d4aa54" strokeWidth="3" />
        <path
          d="M 20 66 A 44 13 -22 0 0 100 34"
          fill="none"
          stroke="#fff0be"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (target.id === 'jupiter') {
    return (
      <svg viewBox="0 0 120 100" className={sizeClass}>
        {/* Jupiter + 4 tiny Galilean moons lined up on the equatorial plane! */}
        <circle cx="16" cy="62" r="2.2" fill="#fffbeb" />
        <circle cx="30" cy="58" r="2.4" fill="#fffbeb" />
        <circle cx="92" cy="41" r="2.6" fill="#fffbeb" />
        <circle cx="106" cy="37" r="2.0" fill="#fffbeb" />
        <circle cx="60" cy="50" r="22" fill="#f3d8a8" />
        <path d="M 39 44 Q 60 40 81 44" fill="none" stroke="#c78152" strokeWidth="4.2" />
        <path d="M 39 55 Q 60 58 81 55" fill="none" stroke="#d49566" strokeWidth="3.6" />
        <ellipse cx="67" cy="56" rx="4.5" ry="2.8" fill="#d96b4c" />
      </svg>
    );
  }

  if (target.id === 'mars') {
    return (
      <svg viewBox="0 0 100 100" className={sizeClass}>
        <circle cx="50" cy="50" r="24" fill="#e06d4c" />
        <ellipse cx="50" cy="30" rx="9" ry="3.5" fill="#fff7ed" opacity="0.82" />
        <path d="M 32 54 Q 50 47 68 56" fill="none" stroke="#a6432a" strokeWidth="5" opacity="0.45" />
      </svg>
    );
  }

  if (target.id === 'venus') {
    return (
      <svg viewBox="0 0 100 100" className={sizeClass}>
        <circle cx="50" cy="50" r="24" fill="#fff7d6" className="drop-shadow-[0_0_12px_rgba(255,247,214,0.75)]" />
      </svg>
    );
  }

  if (target.id === 'alpha-lib' || target.id === 'castor' || target.id === 'acrux') {
    return (
      <svg viewBox="0 0 100 100" className={sizeClass}>
        <circle cx="42" cy="54" r="14" fill="#93c5fd" opacity="0.22" />
        <circle cx="42" cy="54" r="6" fill="#ffffff" />
        <circle cx="63" cy="39" r="9" fill="#bfdbfe" opacity="0.22" />
        <circle cx="63" cy="39" r="3.8" fill="#e0f2fe" />
      </svg>
    );
  }

  // Real spectral star color + optical diffraction spikes
  return (
    <svg viewBox="0 0 100 100" className={sizeClass}>
      <circle cx="50" cy="50" r="26" fill={target.color} opacity="0.22" />
      <circle cx="50" cy="50" r="14" fill={target.color} opacity="0.44" />
      <line x1="50" y1="14" x2="50" y2="86" stroke={target.color} strokeWidth="1.3" opacity="0.65" />
      <line x1="14" y1="50" x2="86" y2="50" stroke={target.color} strokeWidth="1.3" opacity="0.65" />
      <circle cx="50" cy="50" r="8.2" fill="#ffffff" />
    </svg>
  );
};
