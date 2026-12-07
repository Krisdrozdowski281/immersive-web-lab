import { Specimen } from '../data/oceanData';

export type WorldTab = 'ocean' | 'rainforest' | 'space' | 'glacier' | 'volcano';

export type AnimatedSpecimenId = 'sea-angel' | 'volcano-snail' | 'pyrolobus-mat';

export interface ExtensibleSpecimen extends Specimen {
  /** Optional 60fps procedural dark-field canvas renderer for animated organisms */
  animatedVisual?: AnimatedSpecimenId;
  /** Optional taxonomic or classification tag for future catalog filtering */
  taxonomyGroup?: string;
}

export interface WorldStratum {
  id: string;
  name: string;
  rootLabel: string;
  subtitle: string;
  horizonLabel: string;
  railLabel: string;
  accentHex: string;
  secondaryHex: string;
  rgbTop: [number, number, number];
  rgbBottom: [number, number, number];
  description: string;
  keyFact: string;
}

export interface WorldMilestone {
  marker: string;
  title: string;
  detail: string;
}

export interface WorldRegistryEntry {
  id: WorldTab;
  name: string;
  shortLabel: string;
  tagline: string;
  rangeLabel: string;
  accentHex: string;
  pulseLabel: string;
  audioLabel: string;
  hash: string;
  status: 'active';
}

export const WORLD_REGISTRY: WorldRegistryEntry[] = [
  {
    id: 'ocean',
    name: 'ABYSSALIS',
    shortLabel: 'Ocean',
    tagline: 'The Vertical Sea',
    rangeLabel: '0 m → 10,935 m',
    accentHex: '#22d3ee',
    pulseLabel: 'Sonar',
    audioLabel: 'Hydrophone',
    hash: '#ocean',
    status: 'active',
  },
  {
    id: 'rainforest',
    name: 'SYLVANIS',
    shortLabel: 'Rainforest',
    tagline: 'The Vertical Rainforest',
    rangeLabel: '70 m → -2 m',
    accentHex: '#34d399',
    pulseLabel: 'Call',
    audioLabel: 'Bioacoustics',
    hash: '#rainforest',
    status: 'active',
  },
  {
    id: 'space',
    name: 'ASTRALIS',
    shortLabel: 'Cosmos',
    tagline: 'Deep-Space & Exoplanet Observatory',
    rangeLabel: '100 km → 1,200 ly',
    accentHex: '#f5b942',
    pulseLabel: 'Radio Ping',
    audioLabel: 'Observatory',
    hash: '#space',
    status: 'active',
  },
  {
    id: 'glacier',
    name: 'GLACIALIS',
    shortLabel: 'Glacier',
    tagline: 'Polar & Sub-Glacial Abyss',
    rangeLabel: '0 m → -4,000 m',
    accentHex: '#7dd3fc',
    pulseLabel: 'Ice Echo',
    audioLabel: 'Cryo-Audio',
    hash: '#glacier',
    status: 'active',
  },
  {
    id: 'volcano',
    name: 'VULCANIS',
    shortLabel: 'Volcano',
    tagline: 'Volcanic & Tectonic Descent',
    rangeLabel: '+3,200 m → -12 km',
    accentHex: '#f97316',
    pulseLabel: 'Seismic',
    audioLabel: 'Geophone',
    hash: '#volcano',
    status: 'active',
  },
];

export const PLANNED_CHAPTER_IV = {
  code: 'CHAPTER IV · PLANNED',
  name: 'SANCTUM',
  subtitle: 'Atmospheric Architectural Sanctuary',
  description:
    'Future fourth-wave expansion exploring procedural daylight heliostats, acoustic stone reverberation chambers, rain pavilions, and material weathering.',
};

/** Helper to dynamically retrieve all specimens belonging to a given zone/stratum.
 *  Adding more animals/specimens to any world only requires appending to its data array. */
export function getSpecimensForZone<T extends Specimen>(specimens: T[], zoneId: string): T[] {
  return specimens.filter((s) => s.zoneId === zoneId);
}

/** Resolves public asset paths cleanly for both localhost (/) and GitHub Pages subpaths (./). */
export function resolveAssetUrl(path: string): string {
  if (!path || /^(https?:|data:|blob:)/.test(path)) return path;
  const base = import.meta.env.BASE_URL || './';
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}
