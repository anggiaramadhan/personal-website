/**
 * Central Personal Branding & Lab Data
 * -------------------------------------
 * Replace these placeholder details with your own profile, projects,
 * instruments (skills), and contact channels whenever you're ready.
 */

export interface NoteSummary {
  slug: string;
  logId: string;
  title: string;
  subtitle: string;
  date: string;
  readTime: string;
  tags: string[];
  wavelength: string;
  html: string;
}

export interface LabProfile {
  labCode: string;
  name: string;
  initials: string;
  role: string;
  location: string;
  status: string;
  tagline: string;
  bio: string[];
  email: string;
  frequency: string;
  socials: { label: string; handle: string; url: string }[];
  instruments: { category: string; spec: string; items: string[] }[];
  timeline: { year: string; title: string; org: string; note: string }[];
}

export interface LabExperiment {
  id: string;
  code: string;
  title: string;
  status: 'PUBLISHED' | 'ACTIVE' | 'PROTOTYPE';
  year: string;
  hypothesis: string;
  summary: string;
  wavelengthColor: string;
  stack: string[];
  metrics: { label: string; value: string }[];
  link: string;
}

export const LAB_PROFILE: LabProfile = {
  labCode: 'OPTICS LAB // 01',
  name: 'Alex Rivera',
  initials: 'AR',
  role: 'Creative Engineer & Interface Researcher',
  location: 'Jakarta / Remote',
  status: 'IN LAB · OPEN TO COLLAB',
  tagline: 'Building tactile digital instruments where physics, optics, and software meet.',
  bio: [
    'Welcome to Bench 01. I design and engineer interactive web software, visual tools, and playful systems inspired by real-world scientific apparatus.',
    'My work sits at the intersection of frontend architecture, computational physics, and calm editorial design — turning abstract concepts into things you can poke, bend, and observe directly in the browser.',
    'When I am not shipping products or tuning spring curves, I write field notes on optics simulations, interface craft, and building resilient software.',
  ],
  email: 'hello@opticslab.example',
  frequency: '142.8 MHz',
  socials: [
    { label: 'GitHub', handle: '@alexrivera-lab', url: 'https://github.com' },
    { label: 'X / Twitter', handle: '@alex_optics', url: 'https://x.com' },
    { label: 'LinkedIn', handle: '/in/alexrivera', url: 'https://linkedin.com' },
    { label: 'RSS Feed', handle: '/notes/rss.xml', url: '#notes' },
  ],
  instruments: [
    {
      category: 'Optics & Motion',
      spec: '60 FPS / HiDPI',
      items: ['Canvas 2D', 'WebGL / Shaders', 'Motion', 'SVG Geometry', 'Spring Physics'],
    },
    {
      category: 'Frontend Apparatus',
      spec: 'Type-Safe',
      items: ['Astro', 'React 19', 'TypeScript', 'Tailwind CSS', 'Next.js'],
    },
    {
      category: 'Systems & Tooling',
      spec: 'Production',
      items: ['Node / Bun', 'MDX Pipelines', 'Design Systems', 'Edge Workers', 'Accessibility'],
    },
  ],
  timeline: [
    {
      year: '2025 — Now',
      title: 'Principal Creative Engineer',
      org: 'Independent Studio / Lab 01',
      note: 'Designing interactive web products, developer tools, and visual explainers.',
    },
    {
      year: '2022 — 2025',
      title: 'Senior Frontend Engineer',
      org: 'Spectrum Systems',
      note: 'Led the core design system and real-time telemetry canvas used by 40k+ users.',
    },
    {
      year: '2020 — 2022',
      title: 'UI & Interaction Engineer',
      org: 'Aperture Digital',
      note: 'Built data-rich web applications and micro-interaction libraries.',
    },
  ],
};

export const LAB_EXPERIMENTS: LabExperiment[] = [
  {
    id: 'exp-01',
    code: 'EXP-01',
    title: 'Refracta — 2D Ray & Lens Sandbox',
    status: 'PUBLISHED',
    year: '2026',
    hypothesis: 'Can browser-native Snell’s law tracing make classical optics intuitive without heavy 3D overhead?',
    summary:
      'An interactive optical table built on pure Canvas 2D supporting crown-glass prisms, parabolic mirrors, and Cauchy chromatic dispersion at 120Hz.',
    wavelengthColor: '#0ea5e9',
    stack: ['TypeScript', 'Canvas 2D', 'Optics Math'],
    metrics: [
      { label: 'Frame Budget', value: '1.8 ms' },
      { label: 'Spectral Bands', value: '7 λ' },
    ],
    link: '#',
  },
  {
    id: 'exp-02',
    code: 'EXP-02',
    title: 'Harmonic — Browser Oscilloscope Synth',
    status: 'ACTIVE',
    year: '2026',
    hypothesis: 'Pairing Web Audio synthesis with Braun-inspired tactile dials invites deeper sonic exploration.',
    summary:
      'A minimalist dual-channel Lissajous & harmonic waveform instrument with real-time FFT readout and physical rotary controls.',
    wavelengthColor: '#10b981',
    stack: ['React', 'Web Audio API', 'Motion'],
    metrics: [
      { label: 'Latency', value: '< 6 ms' },
      { label: 'Harmonics', value: '16x' },
    ],
    link: '#',
  },
  {
    id: 'exp-03',
    code: 'EXP-03',
    title: 'Fieldbook — Static Scientific Publishing',
    status: 'PUBLISHED',
    year: '2025',
    hypothesis: 'Technical essays read better when styled like crisp archival lab journals with embedded live diagrams.',
    summary:
      'An Astro + MDX publishing kit featuring live interactive margins, inline KaTeX formulas, and zero-JS static articles with React islands.',
    wavelengthColor: '#8b5cf6',
    stack: ['Astro', 'MDX', 'Tailwind CSS'],
    metrics: [
      { label: 'Lighthouse', value: '100 / 100' },
      { label: 'First Paint', value: '0.3 s' },
    ],
    link: '#',
  },
  {
    id: 'exp-04',
    code: 'EXP-04',
    title: 'Pendulum — Coupled Oscillator Study',
    status: 'PROTOTYPE',
    year: '2025',
    hypothesis: 'Exploring chaotic double-pendulum trajectories as generative micro-interactions for UI transitions.',
    summary:
      'A Runge-Kutta (RK4) physics playground visualizing phase-space portraits and energy conservation in real time.',
    wavelengthColor: '#f59e0b',
    stack: ['RK4 Integrator', 'SVG', 'React'],
    metrics: [
      { label: 'Step Size', value: 'dt = 0.008' },
      { label: 'Drift', value: '< 0.01%' },
    ],
    link: '#',
  },
];
