import { AnatomyHotspot, Specimen } from './oceanData';

export interface ForestStratum {
  id: string;
  name: string;
  latinRoot: string;
  subtitle: string;
  topAltitudeM: number;
  bottomAltitudeM: number;
  accentHex: string;
  secondaryHex: string;
  rgbTop: [number, number, number];
  rgbBottom: [number, number, number];
  description: string;
  keyFact: string;
}

export interface CanopyLightBand {
  id: string;
  name: string;
  wavelengthLabel: string;
  colorHex: string;
  canopyTransmission: number; // attenuation factor per 10m of foliage density
  biologicalRole: string;
}

export const MAX_ALTITUDE_M = 70;

export const FOREST_STRATA: ForestStratum[] = [
  {
    id: 'emergent',
    name: 'Emergent Crown',
    latinRoot: 'EMERGERE · ABOVE THE SEA OF LEAVES',
    subtitle: 'The Sunlit Sky Giants',
    topAltitudeM: 70,
    bottomAltitudeM: 45,
    accentHex: '#fbbf24',
    secondaryHex: '#34d399',
    rgbTop: [19, 52, 46],
    rgbBottom: [10, 35, 29],
    description:
      'Solitary titan Ceiba and Brazil nut crowns punch twenty meters above the unbroken canopy roof—enduring searing equatorial sun, torrential squalls, and sweeping trade winds.',
    keyFact: 'A single emergent tree transpires up to 1,000 liters of water vapor into the sky every day.',
  },
  {
    id: 'canopy',
    name: 'Upper Canopy',
    latinRoot: 'CONOPEUM · THE SOLAR ROOF',
    subtitle: 'The Living Cathedral',
    topAltitudeM: 45,
    bottomAltitudeM: 25,
    accentHex: '#34d399',
    secondaryHex: '#38bdf8',
    rgbTop: [9, 36, 27],
    rgbBottom: [6, 24, 18],
    description:
      'An interlocking labyrinth of branches, lianas, and bromeliad sky-ponds thirty meters in the air. Over seventy percent of rainforest biodiversity lives out its entire life here without ever touching soil.',
    keyFact: 'Intercepts up to 90% of incoming solar photons and slows heavy rain into a gentle mist.',
  },
  {
    id: 'understory',
    name: 'Understory',
    latinRoot: 'SUB-SILVA · EMERALD TWILIGHT',
    subtitle: 'The Humid Shade Realm',
    topAltitudeM: 25,
    bottomAltitudeM: 5,
    accentHex: '#4ade80',
    secondaryHex: '#2dd4bf',
    rgbTop: [6, 22, 16],
    rgbBottom: [4, 15, 11],
    description:
      'Wind vanishes. Humidity climbs past 90%. Plants unfurl massive velvety leaves and iridescent blue nanostructures to harvest the last stray 3% of filtered emerald light.',
    keyFact: 'Home to nocturnal glass frogs, camouflaged boas, and acoustic insect choruses reaching 95 dB.',
  },
  {
    id: 'floor',
    name: 'Forest Floor',
    latinRoot: 'HUMUS · THE CATHEDRAL BASE',
    subtitle: 'Buttress Roots & Rapid Decay',
    topAltitudeM: 5,
    bottomAltitudeM: 0,
    accentHex: '#a3e635',
    secondaryHex: '#f59e0b',
    rgbTop: [4, 14, 10],
    rgbBottom: [3, 9, 7],
    description:
      'Less than two percent of daylight reaches the mossy floor. Fallen leaves are dismantled by fungi, termites, and leafcutter ants in under six weeks—feeding shallow buttress roots instantly.',
    keyFact: 'Nearly all rainforest nutrients reside in living biomass, not in the thin tropical soil.',
  },
  {
    id: 'rhizosphere',
    name: 'Mycelial Web',
    latinRoot: 'RHIZA · THE LIVING UNDERGROUND',
    subtitle: 'The Wood Wide Web',
    topAltitudeM: 0,
    bottomAltitudeM: -2,
    accentHex: '#2dd4bf',
    secondaryHex: '#86efac',
    rgbTop: [3, 9, 7],
    rgbBottom: [2, 6, 5],
    description:
      'Beneath the leaf litter stretches a dense neural web of mycorrhizal fungi fusing tree roots together—shuttling carbon sugars from sunlit emergent titans down to shaded seedlings in the dark.',
    keyFact: 'A single teaspoon of rainforest soil contains several kilometers of microscopic fungal hyphae.',
  },
];

export const RAINFOREST_SPECIMENS: Specimen[] = [
  {
    id: 'blue-morpho',
    commonName: 'Blue Morpho Butterfly',
    scientificName: 'Morpho menelaus',
    catalogId: 'FLORA-FAUNA 01 · CANOPY & EMERGENT',
    zoneId: 'canopy',
    depthRange: '55m – 15m altitude',
    nominalDepthM: 38,
    image: '/images/rainforest/blue-morpho.jpg',
    accentColor: '#38bdf8',
    wavelengthNm: 465,
    lengthLabel: '12–15 cm wingspan',
    pressureTolerance: '92% RH Canopy',
    narrative:
      'Its dazzling electric-blue wings contain zero blue pigment. Instead, microscopic Christmas-tree-shaped chitin nanostructures bend and interfere with sunlight—flashing blinding azure on the upstroke and vanishing into bark-brown camouflage on the downstroke.',
    hotspots: [
      {
        id: 'photonic-scales',
        label: 'Photonic Chitin Nanostructures',
        x: 31,
        y: 39,
        wavelengthNm: 465,
        summary:
          'Multi-layered 200 nm lamellae reflect constructive blue interference at wide viewing angles, remaining vivid for centuries without chemical fading.',
        metric: 'Peak structural reflection: 465 nm · Zero pigment',
      },
      {
        id: 'ocelli-margin',
        label: 'Dappled Wing Margin',
        x: 84,
        y: 29,
        wavelengthNm: 510,
        summary:
          'Dark melanin borders studded with white spot motifs break up the butterfly’s silhouette against blinding canopy sunflecks, thwarting aerial jacamars.',
        metric: 'Wingbeat flash rate: 5–7 Hz strobe decoy',
      },
      {
        id: 'hydrophobic-veins',
        label: 'Superhydrophobic Wing Veins',
        x: 64,
        y: 58,
        summary:
          'Nano-grooved wing scales force equatorial rain droplets to bead up and roll off instantaneously, keeping the butterfly airborne even during monsoon squalls.',
        metric: 'Water contact angle: > 152° (Lotus effect)',
      },
    ],
  },
  {
    id: 'glass-frog',
    commonName: 'Fleischmann’s Glass Frog',
    scientificName: 'Hyalinobatrachium fleischmanni',
    catalogId: 'FLORA-FAUNA 02 · EMERALD UNDERSTORY',
    zoneId: 'understory',
    depthRange: '22m – 4m altitude',
    nominalDepthM: 14,
    image: '/images/rainforest/glass-frog.jpg',
    accentColor: '#4ade80',
    wavelengthNm: 530,
    lengthLabel: '2.2–2.8 cm body',
    pressureTolerance: '95% RH Mist',
    narrative:
      'By day, this tiny nocturnal amphibian sleeps motionless on the underside of translucent leaves—actively hiding 89% of its own red blood cells inside its crystalline liver so its body turns nearly transparent to predators below.',
    hotspots: [
      {
        id: 'golden-eye',
        label: 'Binocular Nocturnal Eye',
        x: 45,
        y: 31,
        wavelengthNm: 560,
        summary:
          'Forward-facing golden irises maximize low-light depth perception in the 3%-sunlight understory, spotting tiny mosquitoes and midges from leaf edges.',
        metric: 'Low-light sensitivity: 10× human twilight vision',
      },
      {
        id: 'translucent-dermis',
        label: 'Edge-Diffusing Translucent Skin',
        x: 61,
        y: 42,
        wavelengthNm: 530,
        summary:
          'By sequestering crimson erythrocytes inside a mirror-coated liver during sleep, the frog increases body transparency up to three-fold, dissolving its outline into leaf light.',
        metric: 'RBC liver sequestration: 89% while resting',
      },
      {
        id: 'adhesive-pads',
        label: 'Capillary-Grip Toe Discs',
        x: 48,
        y: 61,
        summary:
          'Hexagonal nano-pillars channel away excess rainwater while maintaining wet capillary suction on slick, vertically dripping tropical leaves.',
        metric: 'Adhesion force: 14× own body weight',
      },
    ],
  },
  {
    id: 'biolum-fungi',
    commonName: 'Green Pepe Ghost Fungi',
    scientificName: 'Mycena chlorophos',
    catalogId: 'FLORA-FAUNA 03 · FOREST FLOOR & MYCELIUM',
    zoneId: 'floor',
    depthRange: '1m – 0m humus floor',
    nominalDepthM: 0.4,
    image: '/images/rainforest/biolum-fungi.jpg',
    accentColor: '#2dd4bf',
    wavelengthNm: 525,
    lengthLabel: '1.5–3.0 cm cap',
    pressureTolerance: '98% RH Humus',
    narrative:
      'When tropical night seals the forest floor in total darkness, these ephemeral mushrooms ignite at 525 nm using hispidin luciferin—luring nocturnal fungus gnats and beetles to carry their spores deeper into the windless rainforest.',
    hotspots: [
      {
        id: 'luminous-cap',
        label: '525 nm Bioluminescent Pileus',
        x: 42,
        y: 31,
        wavelengthNm: 525,
        summary:
          'Peaks in brightness at 27°C roughly 24 hours after opening, governed by an internal circadian clock so energy is spent glowing strictly after sunset.',
        metric: 'Emission peak: 525 nm · Circadian gated',
      },
      {
        id: 'spore-gills',
        label: 'Radiating Spore Lamellae',
        x: 60,
        y: 34,
        wavelengthNm: 515,
        summary:
          'Because wind velocity on the rainforest floor drops near zero, glowing gills recruit nocturnal insects as winged spore couriers across fallen logs.',
        metric: 'Spore dispersion lift: 6× via insect attraction',
      },
      {
        id: 'mycelial-base',
        label: 'Saprotrophic Mycelial Rootlet',
        x: 49,
        y: 65,
        summary:
          'Enzymatic hyphae dissolve tough lignin inside fallen hardwood within months, returning locked phosphorus and nitrogen straight back to living canopy roots.',
        metric: 'Lignin breakdown: 12× faster than temperate woods',
      },
    ],
  },
];

export const CANOPY_CATHEDRAL_HOTSPOTS: AnatomyHotspot[] = [
  {
    id: 'emergent-crown',
    label: 'Emergent Ceiba Sky Crown',
    x: 32,
    y: 22,
    summary:
      'Towering 65-meter umbrellas absorb full equatorial solar flux and release colossal vertical plumes of transpired moisture—seeding "Flying Rivers" of rain clouds across the continent.',
    metric: 'Transpiration: ~1,000 L/day per giant tree',
  },
  {
    id: 'epiphyte-gardens',
    label: 'Aerial Bromeliad Sky-Ponds',
    x: 39,
    y: 17,
    summary:
      'Thousands of air plants cling to high branches without touching soil. Their watertight leaf rosettes collect up to 4 liters of rainwater each—becoming elevated aquatic nurseries for tadpoles and crabs.',
    metric: 'Suspended canopy water: ~50,000 L / hectare',
  },
  {
    id: 'sunfleck-shafts',
    label: 'Volumetric Sunfleck Beams',
    x: 68,
    y: 32,
    summary:
      'Brief 2-to-8 minute beams of direct sunlight punch through shifting canopy gaps. Shade plants rely on these transient sunflecks for up to 60% of their daily carbon fixation.',
    metric: 'Instant light spike: 40× ambient shade flux',
  },
  {
    id: 'buttress-roots',
    label: 'Buttress Root Architecture',
    x: 29,
    y: 80,
    summary:
      'Because rainforest topsoil is only centimeters deep, giant trees flare into massive 6-meter wooden fins that anchor them against storms while absorbing fresh leaf-litter nutrients at the surface.',
    metric: 'Root mat depth: 90% in top 30 cm of soil',
  },
];

export const CANOPY_LIGHT_BANDS: CanopyLightBand[] = [
  {
    id: 'uv-blue',
    name: 'Blue Chlorophyll-a',
    wavelengthLabel: '440 nm',
    colorHex: '#38bdf8',
    canopyTransmission: 0.56,
    biologicalRole: 'Rapidly absorbed by upper-canopy leaves to drive peak photosynthetic electron transport.',
  },
  {
    id: 'red-par',
    name: 'Red Chlorophyll-b',
    wavelengthLabel: '660 nm',
    colorHex: '#fb7185',
    canopyTransmission: 0.61,
    biologicalRole: 'Stripped out almost completely by the first two leaf layers; triggers shade-avoidance elongation below.',
  },
  {
    id: 'green-dapple',
    name: 'Filtered Emerald',
    wavelengthLabel: '545 nm',
    colorHex: '#4ade80',
    canopyTransmission: 0.34,
    biologicalRole: 'Partially transmitted and reflected through leaves, bathing the understory in its signature emerald twilight.',
  },
  {
    id: 'far-red',
    name: 'Far-Red Canopy Signal',
    wavelengthLabel: '730 nm',
    colorHex: '#f59e0b',
    canopyTransmission: 0.24,
    biologicalRole: 'Penetrates deepest through chlorophyll; seeds detect the Red:Far-Red ratio to stay dormant until a tree falls and opens a sky gap.',
  },
];

// Microclimate physics functions (Altitude: 70m -> 0m -> -2m)

export function altitudeToHumidityPct(altM: number): number {
  const clamped = Math.max(-2, Math.min(MAX_ALTITUDE_M, altM));
  if (clamped <= 0) return 99.2;
  const norm = clamped / MAX_ALTITUDE_M; // 0 at floor, 1 at 70m crown
  return 98.4 - Math.pow(norm, 1.35) * 34.0;
}

export function altitudeToTempC(altM: number): number {
  const clamped = Math.max(-2, Math.min(MAX_ALTITUDE_M, altM));
  if (clamped <= 0) return 22.8;
  const norm = clamped / MAX_ALTITUDE_M;
  return 23.4 + Math.pow(norm, 1.45) * 8.6;
}

export function altitudeToSunlightPct(altM: number): number {
  if (altM <= 0) return 0;
  const depthIntoCanopy = Math.max(0, MAX_ALTITUDE_M - altM);
  // Beer-Lambert foliar leaf-area-index attenuation
  const pct = 100 * Math.exp(-depthIntoCanopy / 16.5);
  return pct < 0.05 ? 0.05 : pct;
}

export function altitudeToCo2Ppm(altM: number): number {
  const clamped = Math.max(-2, Math.min(MAX_ALTITUDE_M, altM));
  // Soil respiration enriches floor CO2; sunlit canopy draws it down during daylight
  const norm = Math.max(0, clamped / MAX_ALTITUDE_M);
  return Math.round(495 - norm * 102);
}

export function getStratumForAltitude(altM: number): ForestStratum {
  for (const s of FOREST_STRATA) {
    if (altM >= s.bottomAltitudeM) {
      return s;
    }
  }
  return FOREST_STRATA[FOREST_STRATA.length - 1];
}

// Map scroll progress [0..1] smoothly from 70m Crown -> 0m Forest Floor -> -2m Mycelial Web
export function progressToAltitude(p: number): number {
  const clamped = Math.max(0, Math.min(1, p));
  const stops: [number, number][] = [
    [0.0, 70],
    [0.18, 45],
    [0.42, 25],
    [0.68, 5],
    [0.86, 0],
    [1.0, -2],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [p0, a0] = stops[i];
    const [p1, a1] = stops[i + 1];
    if (clamped <= p1) {
      const t = (clamped - p0) / (p1 - p0);
      return a0 + t * (a1 - a0);
    }
  }
  return -2;
}
