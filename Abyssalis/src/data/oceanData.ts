export interface OceanZone {
  id: string;
  name: string;
  greekRoot: string;
  subtitle: string;
  minDepth: number;
  maxDepth: number;
  accentHex: string;
  secondaryHex: string;
  rgbTop: [number, number, number];
  rgbBottom: [number, number, number];
  description: string;
  keyFact: string;
}

export interface AnatomyHotspot {
  id: string;
  label: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  wavelengthNm?: number;
  summary: string;
  metric: string;
}

export interface Specimen {
  id: string;
  commonName: string;
  scientificName: string;
  catalogId: string;
  zoneId: string;
  depthRange: string;
  nominalDepthM: number;
  image: string;
  accentColor: string;
  wavelengthNm: number;
  lengthLabel: string;
  pressureTolerance: string;
  narrative: string;
  hotspots: AnatomyHotspot[];
}

export interface BiolumSpectrum {
  id: string;
  wavelengthNm: number;
  name: string;
  colorHex: string;
  glowRgba: string;
  organism: string;
  chemistry: string;
  transmissionAt50m: number; // % remaining in clear ocean water
  attenuationCoeff: number; // k (m^-1)
  ecologicalRole: string;
}

export interface DepthMilestone {
  depthM: number;
  label: string;
  category: 'human' | 'biology' | 'wreck' | 'geology';
  detail: string;
}

export const MAX_DEPTH_M = 10935;

export const OCEAN_ZONES: OceanZone[] = [
  {
    id: 'epipelagic',
    name: 'Epipelagic',
    greekRoot: 'EPI · UPON THE SEA',
    subtitle: 'The Sunlit Zone',
    minDepth: 0,
    maxDepth: 200,
    accentHex: '#5eead4',
    secondaryHex: '#38bdf8',
    rgbTop: [7, 53, 82],
    rgbBottom: [4, 29, 58],
    description:
      'Where solar radiation pierces the water column, fueling phytoplankton blooms that generate over half of Earth’s atmospheric oxygen.',
    keyFact: '90% of all marine biomass lives within these first 200 meters.',
  },
  {
    id: 'mesopelagic',
    name: 'Mesopelagic',
    greekRoot: 'MESOS · MIDDLE TWILIGHT',
    subtitle: 'The Twilight Zone',
    minDepth: 200,
    maxDepth: 1000,
    accentHex: '#38bdf8',
    secondaryHex: '#818cf8',
    rgbTop: [4, 24, 52],
    rgbBottom: [3, 12, 31],
    description:
      'Photosynthesis ceases. Only narrow bands of blue photons survive. Each dusk, billions of organisms rise upward in the largest animal migration on Earth.',
    keyFact: 'Home to the deep scattering layer—once mistaken for a false seafloor on WWII sonar.',
  },
  {
    id: 'bathypelagic',
    name: 'Bathypelagic',
    greekRoot: 'BATHYS · DEEP MIDNIGHT',
    subtitle: 'The Midnight Zone',
    minDepth: 1000,
    maxDepth: 4000,
    accentHex: '#22d3ee',
    secondaryHex: '#a78bfa',
    rgbTop: [3, 10, 26],
    rgbBottom: [2, 5, 14],
    description:
      'Total solar absence. The only light here is biological—cold chemical fire synthesized by luciferin and luciferase across 76% of observed species.',
    keyFact: 'Contains the SOFAR sound channel, where whale songs can propagate across entire ocean basins.',
  },
  {
    id: 'abyssopelagic',
    name: 'Abyssopelagic',
    greekRoot: 'ABYSSOS · BOTTOMLESS',
    subtitle: 'The Abyssal Plain',
    minDepth: 4000,
    maxDepth: 6000,
    accentHex: '#f59e0b',
    secondaryHex: '#fb7185',
    rgbTop: [2, 4, 11],
    rgbBottom: [2, 3, 8],
    description:
      'Near-freezing darkness broken only by tectonic fractures where 380°C mineral-laden plumes power entire chemosynthetic ecosystems independent of the sun.',
    keyFact: 'Hydrothermal vents may be the exact crucible where life on Earth first emerged.',
  },
  {
    id: 'hadalpelagic',
    name: 'Hadalpelagic',
    greekRoot: 'HADES · THE UNSEEN REALM',
    subtitle: 'The Hadal Trench',
    minDepth: 6000,
    maxDepth: 10935,
    accentHex: '#67e8f9',
    secondaryHex: '#c084fc',
    rgbTop: [2, 3, 7],
    rgbBottom: [1, 2, 5],
    description:
      'Subduction trenches deeper than Mount Everest is tall. Hydrostatic pressure exceeds 1,086 atmospheres—forcing life to evolve pressure-stabilizing piezolytes at the molecular level.',
    keyFact: 'Fewer humans have reached the Challenger Deep than have walked on the Moon.',
  },
];

export const SPECIMENS: Specimen[] = [
  {
    id: 'siphonophore',
    commonName: 'Giant Siphonophore',
    scientificName: 'Marrus orthocanna',
    catalogId: 'SPEC-0420 · MESOPELAGIC',
    zoneId: 'mesopelagic',
    depthRange: '300m – 2,000m',
    nominalDepthM: 640,
    image: '/images/siphonophore.jpg',
    accentColor: '#f59e0b',
    wavelengthNm: 508,
    lengthLabel: 'Up to 40m colony',
    pressureTolerance: '200 ATM',
    narrative:
      'Not a single animal, but a drifting superorganism—hundreds of genetically identical zooids wired along a shared stem, dividing labor into propulsion engines, luminous lures, and stinging curtains.',
    hotspots: [
      {
        id: 'nectophore',
        label: 'Nectosome Propulsion Bell',
        x: 23,
        y: 20,
        wavelengthNm: 480,
        summary:
          'Translucent muscular swimming bells contract in synchronized waves, propelling the entire colonial chain silently through twilight currents.',
        metric: 'Synchronized jet impulse · 0.12 m/s',
      },
      {
        id: 'gastrozooid',
        label: 'Luminescent Gastrozooid Core',
        x: 49,
        y: 46,
        wavelengthNm: 575,
        summary:
          'Amber-orange digestive zooids distribute nutrients along the central stolon stem, illuminating the colony from within like floating lanterns.',
        metric: 'Shared vascular stolon · 100% clonal',
      },
      {
        id: 'dactylozooid',
        label: 'Dactylozooid Curtain',
        x: 73,
        y: 76,
        wavelengthNm: 472,
        summary:
          'Trailing nematocyst-armed filaments mimic copepods with bioluminescent flickers, ensnaring mesopelagic crustaceans drifting in the dark.',
        metric: 'Micro-harpoon firing · 700 ns',
      },
    ],
  },
  {
    id: 'atolla',
    commonName: 'Alarm Crown Jellyfish',
    scientificName: 'Atolla wyvillei',
    catalogId: 'SPEC-1840 · BATHYPELAGIC',
    zoneId: 'bathypelagic',
    depthRange: '1,000m – 4,000m',
    nominalDepthM: 1840,
    image: '/images/atolla-jellyfish.jpg',
    accentColor: '#22d3ee',
    wavelengthNm: 472,
    lengthLabel: '15–20 cm bell',
    pressureTolerance: '400 ATM',
    narrative:
      'When seized by a predator in the midnight void, Atolla unleashes a dazzling rotating wave of electric-blue bioluminescence—a biological "burglar alarm" visible over 100 meters away, summoning an even larger predator to attack its attacker.',
    hotspots: [
      {
        id: 'dome',
        label: 'Crimson Absorption Dome',
        x: 50,
        y: 27,
        wavelengthNm: 680,
        summary:
          'Deep red pigmentation renders the central stomach completely invisible in the midnight zone, absorbing both ambient blue photons and the bioluminescent glow of swallowed prey.',
        metric: 'Reflectance @ 470nm: < 0.8%',
      },
      {
        id: 'burglar-ring',
        label: 'Burglar-Alarm Photophore Ring',
        x: 66,
        y: 37,
        wavelengthNm: 472,
        summary:
          'Rapidly propagated calcium-triggered photoprotein flashes circle the bell rim at 472nm—the exact wavelength of maximum seawater transparency.',
        metric: 'Peak Emission: 472 nm · Range >100m',
      },
      {
        id: 'trailing-tentacle',
        label: 'Hypertrophied Trailing Tentacle',
        x: 54,
        y: 69,
        summary:
          'One exceptionally long central tentacle trails behind the drifting bell, acting as a deep-water dragline to capture pelagic shrimp and krill.',
        metric: 'Extension ratio: 4.5× bell diameter',
      },
    ],
  },
  {
    id: 'vampire-squid',
    commonName: 'Vampire Squid',
    scientificName: 'Vampyroteuthis infernalis',
    catalogId: 'SPEC-2480 · OXYGEN MINIMUM',
    zoneId: 'bathypelagic',
    depthRange: '600m – 3,000m',
    nominalDepthM: 2480,
    image: '/images/vampire-squid.jpg',
    accentColor: '#60a5fa',
    wavelengthNm: 455,
    lengthLabel: '30 cm mantle',
    pressureTolerance: '300 ATM',
    narrative:
      'A phylogenetic relic bridging octopuses and squids, thriving inside the suffocating Oxygen Minimum Zone where dissolved O₂ drops below 5%. Instead of dark ink—useless in pitch black—it ejects clouds of glowing bioluminescent mucus.',
    hotspots: [
      {
        id: 'fins',
        label: 'Hydrofoil Mantle Fins',
        x: 70,
        y: 25,
        summary:
          'Translucent ear-like fins provide ultra-low-energy gliding through oxygen-starved waters, conserving a metabolic rate among the slowest of any cephalopod.',
        metric: 'Oxygen saturation habitat: 3–5%',
      },
      {
        id: 'sapphire-eye',
        label: 'Proportional Giant Photoreceptor',
        x: 58,
        y: 42,
        wavelengthNm: 455,
        summary:
          'Possesses the largest eye-to-body ratio in the animal kingdom (2.5 cm diameter), capable of resolving single-photon bioluminescent flickers in total darkness.',
        metric: 'Eye-to-body ratio: 1:12 (Earth record)',
      },
      {
        id: 'arm-photophores',
        label: 'Arm-Tip Photophore Arrays',
        x: 61,
        y: 71,
        wavelengthNm: 465,
        summary:
          'Complex lid-controlled light organs run down all eight webbed arms, allowing the animal to project dazzling decoy flashes or invert into a spiny "pineapple posture."',
        metric: 'Flash duration: 0.2s – 9.5 min',
      },
    ],
  },
];

export const BIOLUM_SPECTRA: BiolumSpectrum[] = [
  {
    id: 'deep-azure',
    wavelengthNm: 445,
    name: 'Deep Azure',
    colorHex: '#3b82f6',
    glowRgba: 'rgba(59, 130, 246, 0.55)',
    organism: 'Vampyroteuthis & Pelagic Copepods',
    chemistry: 'Coelenterazine + Photoprotein',
    transmissionAt50m: 58,
    attenuationCoeff: 0.011,
    ecologicalRole: 'Long-range signaling & startle clouds across the clear open-ocean water column.',
  },
  {
    id: 'pelagic-cyan',
    wavelengthNm: 472,
    name: 'Pelagic Cyan',
    colorHex: '#22d3ee',
    glowRgba: 'rgba(34, 211, 238, 0.55)',
    organism: 'Atolla wyvillei & Lanternfish',
    chemistry: 'Coelenterazine Luciferin',
    transmissionAt50m: 64,
    attenuationCoeff: 0.009,
    ecologicalRole: 'The optical sweet spot of seawater: travels furthest of any color for burglar-alarm flashes and counter-illumination.',
  },
  {
    id: 'emerald-gfp',
    wavelengthNm: 508,
    name: 'Benthic Emerald',
    colorHex: '#34d399',
    glowRgba: 'rgba(52, 211, 153, 0.52)',
    organism: 'Aequorea victoria & Sea Pens',
    chemistry: 'Aequorin → GFP Energy Transfer',
    transmissionAt50m: 38,
    attenuationCoeff: 0.019,
    ecologicalRole: 'Favored in coastal and benthic waters where suspended particles shift peak optical clarity toward green.',
  },
  {
    id: 'amber-rare',
    wavelengthNm: 575,
    name: 'Abyssal Amber',
    colorHex: '#f59e0b',
    glowRgba: 'rgba(245, 158, 11, 0.52)',
    organism: 'Tomopteris (Gossamer Worm)',
    chemistry: 'Unique Yellow Luciferin',
    transmissionAt50m: 2.1,
    attenuationCoeff: 0.077,
    ecologicalRole: 'One of the rarest marine emissions on Earth—ejected as glowing golden sparks to confuse predators at close range.',
  },
  {
    id: 'far-red',
    wavelengthNm: 705,
    name: 'Sniper Far-Red',
    colorHex: '#f43f5e',
    glowRgba: 'rgba(244, 63, 94, 0.58)',
    organism: 'Malacosteus niger (Stoplight Loosejaw)',
    chemistry: 'Chlorophyll-derived Retinal Sensitizer',
    transmissionAt50m: 0.0001,
    attenuationCoeff: 0.62,
    ecologicalRole: 'A private tactical headlamp: nearly every deep-sea animal is blind to red light, letting loosejaws illuminate crimson shrimp undetected.',
  },
];

export const DEPTH_MILESTONES: DepthMilestone[] = [
  { depthM: 40, label: 'Recreational Scuba Limit', category: 'human', detail: '4.9 ATM · Nitrogen narcosis begins below 30m.' },
  { depthM: 214, label: 'No-Limits Freedive Record', category: 'human', detail: '22.3 ATM · Lungs compressed to the size of oranges.' },
  { depthM: 900, label: 'Modern Submarine Crush Depth', category: 'human', detail: '90.8 ATM · HY-100 steel hulls reach structural failure.' },
  { depthM: 2250, label: 'Sperm Whale Maximum Dive', category: 'biology', detail: '226 ATM · Collapsible ribcage hunting giant squid.' },
  { depthM: 3800, label: 'RMS Titanic Wreck Site', category: 'wreck', detail: '381 ATM · Resting on the North Atlantic abyssal plain.' },
  { depthM: 8849, label: 'Mount Everest Inverted', category: 'geology', detail: '888 ATM · Still 2,086 meters above the Challenger Deep floor.' },
  { depthM: 10935, label: 'Challenger Deep Floor', category: 'geology', detail: '1,086 ATM · Deepest measured point of Earth’s seabed.' },
];

export const HYDROTHERMAL_HOTSPOTS: AnatomyHotspot[] = [
  {
    id: 'plume',
    label: 'Superheated Sulfide Plume',
    x: 52,
    y: 23,
    summary:
      'Seawater heated by magma chambers erupts at up to 400°C. Dissolved iron, copper, and zinc sulfides precipitate instantly on contact with 1.8°C abyssal water, creating billowing "black smoke."',
    metric: 'Exit velocity: 1.5–3.0 m/s · pH 2.8',
  },
  {
    id: 'throat',
    label: '380°C Chimney Orifice',
    x: 49,
    y: 59,
    summary:
      'At 400 atmospheres of pressure, water cannot boil—even at 380°C it remains a supercritical fluid, glowing faintly with blackbody thermal radiation detected by deep-sea shrimp eyes.',
    metric: 'ΔT Gradient: 378°C over 12 cm',
  },
  {
    id: 'tubeworms',
    label: 'Riftia pachyptila Colony',
    x: 29,
    y: 72,
    summary:
      'Giant 2-meter tube worms with no mouth and no gut. Their crimson hemoglobin plumes absorb hydrogen sulfide to feed billions of symbiotic chemosynthetic bacteria inside their trophosome.',
    metric: 'Zero sunlight · 100% chemosynthetic',
  },
  {
    id: 'vent-fauna',
    label: 'Benthic Vent Crabs & Mussels',
    x: 76,
    y: 84,
    summary:
      'Ghostly blind Bythograea crabs and Bathymodiolus mussels graze bacterial mats along the warm basalt aprons where mineral precipitation builds towering spires.',
    metric: 'Biomass density: 1,000× surrounding abyss',
  },
];

// Physics & Oceanographic calculations

export function depthToPressureAtm(depthM: number): number {
  // Accounts for seawater density (~1025 kg/m3) + slight compressibility at great depths
  const g = 9.80665;
  const rhoAvg = 1025 + depthM * 0.0022;
  const pa = 101325 + rhoAvg * g * depthM;
  return pa / 101325;
}

export function depthToPressureMpa(depthM: number): number {
  return depthToPressureAtm(depthM) * 0.101325;
}

export function depthToTemperatureC(depthM: number): number {
  if (depthM <= 50) return 22.4 - (depthM / 50) * 0.8;
  if (depthM <= 1000) {
    // Rapid thermocline decay
    const t = (depthM - 50) / 950;
    return 4.0 + 17.6 * Math.exp(-3.4 * t);
  }
  if (depthM <= 4500) {
    const t = (depthM - 1000) / 3500;
    return 4.0 - 2.4 * t;
  }
  // Adiabatic compression warms hadal water slightly from ~1.6°C to ~2.5°C
  const t = (depthM - 4500) / (MAX_DEPTH_M - 4500);
  return 1.6 + t * 0.9;
}

export function depthToLightPercent(depthM: number): number {
  if (depthM >= 1000) return 0;
  // Clear pelagic seawater attenuation
  const pct = 100 * Math.exp(-depthM / 58);
  return pct < 0.0001 ? 0 : pct;
}

export function depthToSoundSpeedMs(depthM: number): number {
  // Simplified Mackenzie nine-term sound speed profile (S = 34.7 PSU)
  const T = depthToTemperatureC(depthM);
  const S = 34.7;
  const D = depthM;
  return (
    1448.96 +
    4.591 * T -
    5.304e-2 * T * T +
    2.374e-4 * T * T * T +
    1.34 * (S - 35) +
    1.63e-2 * D +
    1.675e-7 * D * D -
    1.025e-2 * T * (S - 35) -
    7.139e-13 * T * D * D * D
  );
}

export function getZoneForDepth(depthM: number): OceanZone {
  for (let i = OCEAN_ZONES.length - 1; i >= 0; i--) {
    if (depthM >= OCEAN_ZONES[i].minDepth) {
      return OCEAN_ZONES[i];
    }
  }
  return OCEAN_ZONES[0];
}

// Nonlinear mapping from scroll progress [0..1] to real ocean depth [0..10935m]
// Gives generous vertical space to Epipelagic (0-200m) and Mesopelagic (200-1000m)
// while smoothly accelerating through the vast Midnight, Abyssal, and Hadal realms.
export function progressToDepth(p: number): number {
  const clamped = Math.max(0, Math.min(1, p));
  const stops: [number, number][] = [
    [0.0, 0],
    [0.14, 200],
    [0.32, 1000],
    [0.58, 4000],
    [0.78, 6000],
    [1.0, MAX_DEPTH_M],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [p0, d0] = stops[i];
    const [p1, d1] = stops[i + 1];
    if (clamped <= p1) {
      const t = (clamped - p0) / (p1 - p0);
      return d0 + t * (d1 - d0);
    }
  }
  return MAX_DEPTH_M;
}

export function depthToProgress(depthM: number): number {
  const clamped = Math.max(0, Math.min(MAX_DEPTH_M, depthM));
  const stops: [number, number][] = [
    [0.0, 0],
    [0.14, 200],
    [0.32, 1000],
    [0.58, 4000],
    [0.78, 6000],
    [1.0, MAX_DEPTH_M],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [p0, d0] = stops[i];
    const [p1, d1] = stops[i + 1];
    if (clamped <= d1) {
      const t = (clamped - d0) / (d1 - d0);
      return p0 + t * (p1 - p0);
    }
  }
  return 1;
}
