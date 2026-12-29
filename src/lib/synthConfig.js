export const PALETTES = [
  {
    id: 'sunset',
    name: 'Synthwave Sunset',
    swatch: '#a78bfa',
    colors: ['#ff5e7e', '#ff9e57', '#a855f7', '#38bdf8'],
    bg: '#110c1c',
  },
  {
    id: 'rosewood',
    name: 'Warm Analog',
    swatch: '#e07a96',
    colors: ['#f472b6', '#fb923c', '#facc15', '#f87171'],
    bg: '#161113',
  },
  {
    id: 'amber',
    name: 'Vintage Brass',
    swatch: '#f3b778',
    colors: ['#f59e0b', '#fbbf24', '#ea580c', '#fde68a'],
    bg: '#16130e',
  },
  {
    id: 'mint',
    name: 'Phosphor Mint',
    swatch: '#84c7ae',
    colors: ['#34d399', '#2dd4bf', '#6ee7b7', '#38bdf8'],
    bg: '#0d1714',
  },
  {
    id: 'cyan',
    name: 'Electric Cyan',
    swatch: '#6cc5d9',
    colors: ['#22d3ee', '#818cf8', '#38bdf8', '#c084fc'],
    bg: '#0c141c',
  },
];

export const SYNESTHESIA_MODES = [
  { id: 'Classic', label: 'Classic' },
  { id: 'Flow', label: 'Flow' },
  { id: 'Particles', label: 'Particles' },
  { id: 'Waves', label: 'Waves' },
];

export const GENRE_STYLES = {
  Electronic: {
    description: 'Neon synthwave horizon grid & pulsing sun',
    defaultMode: 'Classic',
  },
  'Lo-Fi': {
    description: 'Warm analog tape rings & vinyl dust drift',
    defaultMode: 'Flow',
  },
  Ambient: {
    description: 'Aurora interference ribbons & slownebula',
    defaultMode: 'Waves',
  },
  HipHop: {
    description: 'Sub-bass shockwave geometry & kinetic bars',
    defaultMode: 'Classic',
  },
  Rock: {
    description: 'High-energy lightning arcs & jagged mountain peaks',
    defaultMode: 'Waves',
  },
  Cinematic: {
    description: 'Orbital starfield & sweeping harmonic rings',
    defaultMode: 'Particles',
  },
  Jazz: {
    description: 'Brass Lissajous curves & warm harmonic trails',
    defaultMode: 'Flow',
  },
  Classical: {
    description: 'Symmetric rose-curve mandalas & strings',
    defaultMode: 'Flow',
  },
  Pop: {
    description: 'Crisp prismatic bursts & rhythmic pulses',
    defaultMode: 'Particles',
  },
  RnB: {
    description: 'Silky liquid ribbons & velvet glow',
    defaultMode: 'Waves',
  },
  Folk: {
    description: 'Organic acoustic ripples & ember particles',
    defaultMode: 'Particles',
  },
};

export const DEFAULT_VISUAL_CONTROLS = {
  motion: 80,
  complexity: 65,
  brightness: 70,
  scale: 90,
  trail: 50,
};

export const DEFAULT_REACTIVITY = {
  bass: 90,
  mid: 70,
  high: 50,
  sensitivity: 80,
};

export const DEFAULT_EFFECTS = {
  glow: true,
  blur: false,
  particles: true,
  mirror: false,
  depth: true,
};

export const DEFAULT_OUTPUT = {
  resolution: '1080p',
  fps: 60,
};

export const BUILT_IN_PRESETS = [
  {
    id: 'builtin-retro',
    name: 'Retro',
    builtin: true,
    config: {
      eqGains: [2, 1, 0, 2, 0, 1, 2, 1],
      mode: 'Flow',
      paletteId: 'sunset',
      visualControls: { ...DEFAULT_VISUAL_CONTROLS },
      reactivity: { ...DEFAULT_REACTIVITY },
      effects: { ...DEFAULT_EFFECTS },
      output: { ...DEFAULT_OUTPUT },
    },
  },
  {
    id: 'builtin-synthwave',
    name: 'Synthwave',
    builtin: true,
    config: {
      eqGains: [4, 2, -1, 0, 2, 3, 4, 2],
      mode: 'Classic',
      paletteId: 'cyan',
      visualControls: { motion: 90, complexity: 80, brightness: 85, scale: 95, trail: 65 },
      reactivity: { bass: 95, mid: 65, high: 75, sensitivity: 85 },
      effects: { glow: true, blur: false, particles: true, mirror: true, depth: true },
      output: { resolution: '1080p', fps: 60 },
    },
  },
  {
    id: 'builtin-lofi',
    name: 'Lo-Fi Tape',
    builtin: true,
    config: {
      eqGains: [3, 2, 1, 0, -2, -3, -4, -5],
      mode: 'Flow',
      paletteId: 'amber',
      visualControls: { motion: 45, complexity: 50, brightness: 60, scale: 80, trail: 75 },
      reactivity: { bass: 75, mid: 85, high: 35, sensitivity: 70 },
      effects: { glow: true, blur: true, particles: true, mirror: false, depth: false },
      output: { resolution: '1080p', fps: 60 },
    },
  },
  {
    id: 'builtin-ambient',
    name: 'Ambient Drift',
    builtin: true,
    config: {
      eqGains: [1, 0, 1, 2, 1, 2, 3, 2],
      mode: 'Waves',
      paletteId: 'mint',
      visualControls: { motion: 40, complexity: 75, brightness: 65, scale: 100, trail: 85 },
      reactivity: { bass: 60, mid: 80, high: 70, sensitivity: 75 },
      effects: { glow: true, blur: true, particles: false, mirror: true, depth: true },
      output: { resolution: '1080p', fps: 60 },
    },
  },
];
