import { ExtensibleSpecimen, WorldMilestone, WorldStratum } from '../worlds/types';

export interface IceCoreEpoch {
  id: string;
  ageKyr: number;
  depthM: number;
  label: string;
  co2Ppm: number;
  tempAnomalyC: number;
  dustFlux: string;
  summary: string;
}

export const MAX_ICE_DEPTH_M = 4000;

export const GLACIER_STRATA: WorldStratum[] = [
  {
    id: 'polar-surface',
    name: 'Antarctic Plateau',
    rootLabel: 'CRYOSPHERE · KATABATIC WIND DESERT',
    subtitle: 'Aurora Australis & Diamond Dust',
    horizonLabel: '— 0 METERS · ICE-SHEET SURFACE',
    railLabel: '0 m',
    accentHex: '#7dd3fc',
    secondaryHex: '#5eead4',
    rgbTop: [9, 30, 46],
    rgbBottom: [6, 20, 34],
    description:
      'Above four kilometers of compacted ancient snow, katabatic gales scour the world’s highest, driest continent while shimmering green-cyan auroral curtains ripple across polar night skies.',
    keyFact: 'Antarctica holds 61% of all fresh water on Earth—locked in an ice sheet up to 4.7 km thick.',
  },
  {
    id: 'crevasse',
    name: 'Blue-Ice Crevasse',
    rootLabel: 'FIRN · SAPPHIRE REFRACTION ZONE',
    subtitle: 'Compressed Snow & Sub-Ice Divers',
    horizonLabel: '— 60 METERS · FIRN-TO-ICE TRANSITION',
    railLabel: '-60 m',
    accentHex: '#38bdf8',
    secondaryHex: '#67e8f9',
    rgbTop: [6, 23, 40],
    rgbBottom: [4, 15, 29],
    description:
      'As snow compacts into dense glacial ice, trapped air pockets shrink and red photons are absorbed—turning subterranean caverns and sea-ice keels into cathedrals of pure sapphire light.',
    keyFact: 'Antarctic coastal sea water stays liquid at -1.9 °C thanks to dissolved oceanic salt.',
  },
  {
    id: 'ancient-ice',
    name: 'Pleistocene Ice Core',
    rootLabel: 'PALEOCLIMATE · FROZEN ATMOSPHERES',
    subtitle: '800,000 Years of Trapped Air Bubbles',
    horizonLabel: '— 400 METERS · GLACIAL ARCHIVE',
    railLabel: '-400 m',
    accentHex: '#5eead4',
    secondaryHex: '#38bdf8',
    rgbTop: [4, 14, 26],
    rgbBottom: [3, 9, 19],
    description:
      'Every annual snowfall seals microscopic capsules of ancient Earth air inside the ice sheet—preserving an unbroken chemical library of eight full ice ages, volcanic eruptions, and CO₂ swings.',
    keyFact: 'The EPICA Dome C core recovered intact atmospheric bubbles dating back 800,000 years.',
  },
  {
    id: 'basal-ice',
    name: 'Basal Pressure Zone',
    rootLabel: 'REGELATION · GEOTHERMAL MELT BOUNDARY',
    subtitle: 'Plastic Ice Flow Under 350 Atmospheres',
    horizonLabel: '— 2,200 METERS · BASAL SHEAR LAYER',
    railLabel: '-2,200 m',
    accentHex: '#93c5fd',
    secondaryHex: '#5eead4',
    rgbTop: [3, 9, 18],
    rgbBottom: [2, 6, 13],
    description:
      'Under crushing overburden pressure, solid ice lowers its freezing point to -3 °C and begins to flow like slow glass—lubricated from below by Earth’s subtle crustal heat flux.',
    keyFact: 'Over 400 subglacial lakes and interconnected liquid rivers lie hidden beneath the Antarctic ice sheet.',
  },
  {
    id: 'subglacial-lake',
    name: 'Lake Vostok Abyss',
    rootLabel: 'ABYSSUS GLACIALIS · SEALED SUBGLACIAL SEA',
    subtitle: 'Isolated 15 Million Years From Sunlight',
    horizonLabel: '— 3,750 METERS · SUBGLACIAL WATER COLUMN',
    railLabel: '-4,000 m',
    accentHex: '#67e8f9',
    secondaryHex: '#a5f3fc',
    rgbTop: [2, 7, 15],
    rgbBottom: [1, 4, 9],
    description:
      'Four kilometers beneath Vostok Station rests a liquid freshwater lake the size of Lake Ontario—supersaturated with dissolved oxygen and sealed from Earth’s surface since the Miocene epoch.',
    keyFact: 'Lake Vostok serves as Earth’s closest natural analog to the buried oceans of Europa and Enceladus.',
  },
];

// Expandable animal/specimen catalog — add more polar fauna here anytime!
export const GLACIER_SPECIMENS: ExtensibleSpecimen[] = [
  {
    id: 'emperor-penguin',
    commonName: 'Emperor Penguin',
    scientificName: 'Aptenodytes forsteri',
    catalogId: 'POLAR-FAUNA 01 · SEA-ICE & CREVASSE',
    zoneId: 'crevasse',
    depthRange: '0 m → 564 m under-ice dives',
    nominalDepthM: 280,
    image: '/images/glacier/emperor-penguin.jpg',
    accentColor: '#38bdf8',
    wavelengthNm: 478,
    lengthLabel: '1.1 – 1.3 m tall',
    pressureTolerance: '57 ATM · -60 °C Surface',
    taxonomyGroup: 'Polar Aves',
    narrative:
      'The deepest-diving bird on Earth plunges over half a kilometer beneath Antarctic pack ice on a single breath. When ascending, it releases a curtain of trapped plumage micro-bubbles that cuts hydrodynamic drag by up to 40%.',
    hotspots: [
      {
        id: 'ep-bubbles',
        label: 'Micro-Bubble Drag Reduction Trail',
        x: 42,
        y: 34,
        wavelengthNm: 470,
        summary:
          'Feathers lock an insulating air blanket at the surface; compressing and venting it underwater rockets the bird upward out of the sea.',
        metric: 'Burst speed up to 9 m/s',
      },
      {
        id: 'ep-flipper',
        label: 'Hydrofoil Wing-Flipper',
        x: 45,
        y: 59,
        wavelengthNm: 485,
        summary:
          'Fused, flattened wing bones act as rigid underwater propellers with dense muscle myoglobin storing huge oxygen reserves.',
        metric: 'Max dive duration: 27.6 minutes',
      },
      {
        id: 'ep-auricular',
        label: 'Counter-Current Vascular Heater',
        x: 64,
        y: 66,
        wavelengthNm: 580,
        summary:
          'Interwoven arteries and veins warm returning venous blood before it reaches the core, preserving heat across sub-zero winters.',
        metric: 'Resting dive heart rate: 15 bpm',
      },
    ],
  },
  {
    id: 'antarctic-icefish',
    commonName: 'Blackfin Antarctic Icefish',
    scientificName: 'Chaenocephalus aceratus',
    catalogId: 'CRYO-FAUNA 02 · SUB-ZERO BENTHOS',
    zoneId: 'ancient-ice',
    depthRange: '-1.9 °C Southern Ocean Shelf',
    nominalDepthM: 520,
    image: '/images/glacier/icefish.jpg',
    accentColor: '#7dd3fc',
    wavelengthNm: 492,
    lengthLabel: '50 – 72 cm length',
    pressureTolerance: 'Antifreeze Blood (-1.9 °C)',
    taxonomyGroup: 'Cryo-Teleost',
    narrative:
      'The only known adult vertebrates on Earth completely lacking red blood cells and hemoglobin. Its blood runs as clear as glacial meltwater—carrying dissolved oxygen directly in frigid plasma while natural antifreeze glycoproteins stop ice crystals from forming.',
    hotspots: [
      {
        id: 'if-gills',
        label: 'Colorless Translucent Gills',
        x: 43,
        y: 54,
        wavelengthNm: 488,
        summary:
          'Without hemoglobin, its gills appear milky white instead of crimson—compensated by a heart four times larger than typical fish.',
        metric: '0% red blood cells · 4× cardiac output',
      },
      {
        id: 'if-afgp',
        label: 'Antifreeze Glycoprotein Plasma',
        x: 61,
        y: 43,
        wavelengthNm: 505,
        summary:
          'Specialized AFGP molecules bind to microscopic ice nuclei in the bloodstream, preventing lethal crystallization in supercooled water.',
        metric: 'Freezing point depressed to -2.2 °C',
      },
      {
        id: 'if-eye',
        label: 'Low-Light Sub-Ice Optics',
        x: 30,
        y: 41,
        wavelengthNm: 468,
        summary:
          'Large rod-rich eyes resolve pale krill silhouettes drifting beneath thick seasonal pack ice during months of polar twilight.',
        metric: 'Peak sensitivity: 475 nm blue',
      },
    ],
  },
  {
    id: 'antarctic-sea-angel',
    commonName: 'Antarctic Sea Angel',
    scientificName: 'Clione antarctica',
    catalogId: 'CRYO-FAUNA 03 · LIVE ANIMATED SPECIMEN',
    zoneId: 'basal-ice',
    depthRange: '0 m → 600 m Polar Pelagic',
    nominalDepthM: 320,
    image: '',
    animatedVisual: 'sea-angel',
    accentColor: '#5eead4',
    wavelengthNm: 502,
    lengthLabel: '2.5 – 4.0 cm translucent',
    pressureTolerance: '-1.8 °C · Chemical Defense',
    taxonomyGroup: 'Pteropod Mollusca',
    narrative:
      'A shell-less swimming sea slug that rows effortlessly through freezing polar darkness on a pair of translucent wing-like parapodia. Its glowing internal core synthesizes pteroenone—a natural fish-deterrent chemical so effective that polar amphipods abduct sea angels as living shields.',
    hotspots: [
      {
        id: 'sa-wings',
        label: 'Gossamer Parapodia Wings',
        x: 27,
        y: 46,
        wavelengthNm: 492,
        summary:
          'Figure-eight clapping wing strokes generate clap-and-fling lift vortices identical to hovering insects—in frigid seawater.',
        metric: '1.5 – 3.0 Hz rhythmic stroke',
      },
      {
        id: 'sa-core',
        label: 'Amber Lipid & Gonad Core',
        x: 50,
        y: 48,
        wavelengthNm: 590,
        summary:
          'Dense energy-rich wax ester droplets allow the sea angel to survive up to six months without feeding between prey blooms.',
        metric: 'Up to 6 months starvation endurance',
      },
      {
        id: 'sa-cones',
        label: 'Eversible Buccal Cones',
        x: 50,
        y: 23,
        wavelengthNm: 520,
        summary:
          'Six hidden tentacle-like cones unfold in milliseconds to extract shelled sea-butterflies (Limacina) cleanly from their spirals.',
        metric: 'Exclusive specialist predator',
      },
    ],
  },
];

export const ICE_CORE_EPOCHS: IceCoreEpoch[] = [
  {
    id: 'modern',
    ageKyr: 0,
    depthM: 12,
    label: 'Modern Atmosphere (Holocene / Anthropocene)',
    co2Ppm: 422,
    tempAnomalyC: 1.2,
    dustFlux: 'Low (0.8 mg/m²/yr)',
    summary: 'Contemporary air trapped in porous upper firn shows CO₂ over 140 ppm above the 800 kyr natural ceiling.',
  },
  {
    id: 'lgm',
    ageKyr: 21,
    depthM: 540,
    label: 'Last Glacial Maximum',
    co2Ppm: 185,
    tempAnomalyC: -9.1,
    dustFlux: 'Extreme (22.4 mg/m²/yr)',
    summary: 'Continental ice sheets covered North America and Northern Europe; global sea level stood 125 meters lower.',
  },
  {
    id: 'eemian',
    ageKyr: 126,
    depthM: 1680,
    label: 'Eemian Interglacial Optimum',
    co2Ppm: 287,
    tempAnomalyC: 2.6,
    dustFlux: 'Very Low (0.5 mg/m²/yr)',
    summary: 'Warmer orbital alignment melted portions of Greenland and West Antarctica, raising global oceans by 6–9 meters.',
  },
  {
    id: 'vostok-peak',
    ageKyr: 325,
    depthM: 2560,
    label: 'MIS-9 Interglacial Peak',
    co2Ppm: 299,
    tempAnomalyC: 2.1,
    dustFlux: 'Low (1.1 mg/m²/yr)',
    summary: 'Sharp carbon dioxide and methane co-rise synchronized with Milankovitch orbital eccentricity cycles.',
  },
  {
    id: 'epica-deep',
    ageKyr: 800,
    depthM: 3270,
    label: 'EPICA Dome C Deepest Record',
    co2Ppm: 205,
    tempAnomalyC: -7.4,
    dustFlux: 'High (14.2 mg/m²/yr)',
    summary: 'Eight hundred millennia of continuous atmospheric chemistry compressed into crystal-clear basal ice.',
  },
];

export const GLACIER_MILESTONES: WorldMilestone[] = [
  {
    marker: '1996 · VOSTOK RADAR',
    title: 'Confirmation of Subglacial Lake Vostok',
    detail: 'Airborne ice-penetrating radar mapped a flat 250 km liquid reflector 4 km beneath the East Antarctic plateau.',
  },
  {
    marker: '2004 · EPICA DOME C',
    title: '800,000-Year Climate Archive',
    detail: 'Drilled 3,270 meters through pristine Antarctic ice, revealing eight full glacial-interglacial CO₂ cycles.',
  },
  {
    marker: '2013 · LAKE WHILLANS',
    title: 'Active Subglacial Ecosystem Found',
    detail: 'Clean hot-water drilling recovered living chemoautotrophic microbes thriving in pitch-black sub-ice water.',
  },
];

export function progressToIceDepth(progress: number): number {
  const clamped = Math.max(0, Math.min(1, progress));
  return Math.round(Math.pow(clamped, 1.35) * MAX_ICE_DEPTH_M);
}

export function getGlacierStratum(depthM: number): WorldStratum {
  if (depthM < 60) return GLACIER_STRATA[0];
  if (depthM < 400) return GLACIER_STRATA[1];
  if (depthM < 2200) return GLACIER_STRATA[2];
  if (depthM < 3700) return GLACIER_STRATA[3];
  return GLACIER_STRATA[4];
}

export function iceDepthToTempC(depthM: number): number {
  // Surface plateau is -55°C; warms steadily toward -2.8°C pressure-melting point at basal Lake Vostok!
  const t = Math.min(1, depthM / MAX_ICE_DEPTH_M);
  return -55 + Math.pow(t, 1.25) * 52.2;
}

export function iceDepthToPressureBar(depthM: number): number {
  // Density of ice ~917 kg/m^3 -> ~0.09 bar per meter
  return 1 + depthM * 0.09;
}

export function iceDepthToAgeKyr(depthM: number): number {
  if (depthM >= 3700) return 15000; // 15 Myr Lake Vostok isolation
  return Math.round(Math.pow(depthM / 3700, 1.85) * 800);
}

export function iceDepthToLightPct(depthM: number): number {
  if (depthM > 140) return 0;
  return 100 * Math.exp(-depthM / 22);
}
