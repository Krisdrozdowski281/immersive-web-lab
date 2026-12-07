import { ExtensibleSpecimen, WorldMilestone, WorldStratum } from '../worlds/types';

export interface MagmaPreset {
  id: string;
  name: string;
  archetype: string;
  silicaPct: number; // 45..75
  gasPct: number; // 0.5..6.5
  tempC: number; // 720..1220
  eruptionStyle: string;
  summary: string;
}

export const MAX_VOLCANO_ELEV_M = 3200;
export const MIN_VOLCANO_ELEV_M = -12000;

export const VOLCANO_STRATA: WorldStratum[] = [
  {
    id: 'ash-plume',
    name: 'Tephra Plume',
    rootLabel: 'PLINIAN · VOLCANIC LIGHTNING COLUMN',
    subtitle: 'Stratospheric Ash & Incandescent Bombs',
    horizonLabel: '— +3,200 METERS · SUMMIT ERUPTION COLUMN',
    railLabel: '+3.2 km',
    accentHex: '#fbbf24',
    secondaryHex: '#f97316',
    rgbTop: [28, 16, 13],
    rgbBottom: [18, 10, 9],
    description:
      'Superheated gas and pulverized silicate glass surge skyward above the summit crater. Colliding tephra particles strip electrons in midair, igniting branching arcs of volcanic lightning.',
    keyFact: 'Large explosive columns inject sulfur aerosols 25 km into the stratosphere, cooling global climate for years.',
  },
  {
    id: 'caldera-rim',
    name: 'Caldera Rim',
    rootLabel: 'CALDERA · FUMAROLES & BASALT CLIFFS',
    subtitle: 'Sulfur Vents & Glassy Obsidian Slopes',
    horizonLabel: '— +1,400 METERS · CRATER RIM',
    railLabel: '+1.4 km',
    accentHex: '#f97316',
    secondaryHex: '#fbbf24',
    rgbTop: [22, 11, 8],
    rgbBottom: [15, 8, 6],
    description:
      'Along the fractured rim, crystalline yellow sulfur coats steaming fumaroles while cooling pāhoehoe lava twists into ropy metallic obsidian skin.',
    keyFact: 'Volcanic soils derived from weathered basalt are among the most mineral-fertile substrates on Earth.',
  },
  {
    id: 'lava-tubes',
    name: 'Pyroduct Lava Tubes',
    rootLabel: 'PYRODUCT · SUBTERRANEAN BASALT CAVERNS',
    subtitle: 'Insulated Rivers & Extremophile Life',
    horizonLabel: '— 0 METERS · SUBSURFACE BASALT CONDUITS',
    railLabel: '0 m',
    accentHex: '#fb7185',
    secondaryHex: '#f97316',
    rgbTop: [17, 7, 7],
    rgbBottom: [11, 5, 5],
    description:
      'When surface lava crusts over into solid stone, molten rivers keep racing underground for tens of kilometers—leaving hollow basalt cathedrals later colonized by mineral-eating microbes and vent fauna.',
    keyFact: 'Similar ancient volcanic lava tubes on the Moon and Mars are leading candidates for future human shelters.',
  },
  {
    id: 'crustal-conduit',
    name: 'Hydrothermal Conduit',
    rootLabel: 'LITHOSPHERE · SUPERCRITICAL FLUIDS',
    subtitle: 'Sulfide Chimneys & Iron-Armored Fauna',
    horizonLabel: '— -2,500 METERS · CRUSTAL FEEDER DYKES',
    railLabel: '-2.5 km',
    accentHex: '#ea580c',
    secondaryHex: '#fbbf24',
    rgbTop: [14, 5, 5],
    rgbBottom: [10, 4, 4],
    description:
      'Seawater and groundwater percolating miles down into fractured hot rock flash into mineral-rich supercritical plumes—precipitating towering sulfide chimneys that fuel chemosynthetic life.',
    keyFact: 'Hydrothermal vents on Earth’s volcanic ocean ridges are a primary candidate for the origin of life.',
  },
  {
    id: 'magma-chamber',
    name: 'Magma Chamber',
    rootLabel: 'ASTHENOSPHERE · SILICATE MELT RESERVOIR',
    subtitle: '1,200 °C Convective Crystal Mush',
    horizonLabel: '— -8,000 METERS → -12 KM · CRUSTAL RESERVOIR',
    railLabel: '-12 km',
    accentHex: '#f59e0b',
    secondaryHex: '#ef4444',
    rgbTop: [19, 6, 4],
    rgbBottom: [12, 3, 2],
    description:
      'Twelve kilometers beneath the cone lies a pressurized crystal mush of partially molten olivine, plagioclase, and dissolved volatiles—slowly inflating the volcano’s flanks before eruption.',
    keyFact: 'Seismic tomography tracks rising magma batches via swarms of harmonic “long-period” earthquakes.',
  },
];

// Expandable volcanic & extremophile catalog — append more creatures/formations anytime!
export const VOLCANO_SPECIMENS: ExtensibleSpecimen[] = [
  {
    id: 'scaly-foot-snail',
    commonName: 'Scaly-Foot Volcano Snail',
    scientificName: 'Chrysomallon squamiferum',
    catalogId: 'THERMO-FAUNA 01 · LIVE ANIMATED SPECIMEN',
    zoneId: 'lava-tubes',
    depthRange: 'Volcanic Vent Aprons · 2,400–2,900 m',
    nominalDepthM: 2500,
    image: '',
    animatedVisual: 'volcano-snail',
    accentColor: '#f59e0b',
    wavelengthNm: 592,
    lengthLabel: '4.5 cm armored shell',
    pressureTolerance: 'Iron-Sulfide Armor · 300 ATM',
    taxonomyGroup: 'Volcanic Gastropoda',
    narrative:
      'Also called the Sea Pangolin, this extraordinary mollusk lives exclusively along scalding volcanic vents in the Indian Ocean. It is the only known animal on Earth to incorporate genuine metallic iron sulfides (pyrite and greigite) directly into its living skeleton and overlapping foot scales.',
    hotspots: [
      {
        id: 'sf-shell',
        label: 'Tri-Layered Iron-Sulfide Shell',
        x: 46,
        y: 34,
        wavelengthNm: 598,
        summary:
          'Its outer shell layer is fused with magnetic greigite and pyrite nanoparticles—engineered like natural composite body armor.',
        metric: 'Magnetic Fe₃S₄ biomineral exterior',
      },
      {
        id: 'sf-scales',
        label: 'Overlapping Metallic Foot Scales',
        x: 56,
        y: 66,
        wavelengthNm: 580,
        summary:
          'Hundreds of mineralized sclerites shield soft tissue while also detoxifying excess sulfur emitted by symbiotic bacteria.',
        metric: 'Detoxifies toxic H₂S vent gas',
      },
      {
        id: 'sf-heart',
        label: 'Enlarged Chemosynthetic Heart',
        x: 34,
        y: 52,
        wavelengthNm: 620,
        summary:
          'Occupies 4% of its entire body volume to pump oxygen to internal endosymbiotic bacteria—it never eats solid food.',
        metric: '100% chemosynthetic nutrition',
      },
    ],
  },
  {
    id: 'black-smoker-conduit',
    commonName: 'Volcanic Sulfide Chimney',
    scientificName: 'Active Basalt-Hosted Hydrothermal Vent',
    catalogId: 'GEO-THERMAL 02 · CRUSTAL CONDUIT',
    zoneId: 'crustal-conduit',
    depthRange: 'Magma-Driven Vent · 380 °C Plume',
    nominalDepthM: 3800,
    image: '/images/hydrothermal-vent.jpg',
    accentColor: '#f97316',
    wavelengthNm: 612,
    lengthLabel: 'Up to 45 m chimney height',
    pressureTolerance: '400 °C Superheated Fluid',
    taxonomyGroup: 'Volcanic Hydrothermal',
    narrative:
      'Where subterranean magma chambers heat circulating fluids above 380 °C, dissolved copper, iron, and zinc sulfides erupt into frigid darkness—crystallizing instantly into towering volcanic chimneys swarming with extremophile life.',
    hotspots: [
      {
        id: 'vc-throat',
        label: 'Superheated Magmatic Vent Throat',
        x: 50,
        y: 26,
        wavelengthNm: 625,
        summary:
          'Fluid exits at 350–407 °C yet never boils thanks to immense hydrostatic pressure along the volcanic rift.',
        metric: 'Thermal gradient: 380 °C → 2 °C in 5 cm',
      },
      {
        id: 'vc-wall',
        label: 'Chalcopyrite & Pyrite Wall',
        x: 48,
        y: 58,
        wavelengthNm: 590,
        summary:
          'Mineral chimneys grow up to 30 cm per day as hot acidic vent fluid collides with alkaline surrounding water.',
        metric: 'pH 2.8 acidic mineral discharge',
      },
      {
        id: 'vc-apron',
        label: 'Chemolithotrophic Bio-Halo',
        x: 68,
        y: 74,
        wavelengthNm: 560,
        summary:
          'Dense mats of sulfide-oxidizing microbes form the base of an ecosystem completely decoupled from the Sun.',
        metric: 'Primary productivity without photons',
      },
    ],
  },
  {
    id: 'pyrolobus-fumarii',
    commonName: 'Fire-Lobe Extremophile Colony',
    scientificName: 'Pyrolobus fumarii',
    catalogId: 'THERMO-BIO 03 · LIVE ANIMATED SPECIMEN',
    zoneId: 'magma-chamber',
    depthRange: 'Volcanic Conduit Walls · 90–113 °C',
    nominalDepthM: 6000,
    image: '',
    animatedVisual: 'pyrolobus-mat',
    accentColor: '#fb7185',
    wavelengthNm: 632,
    lengthLabel: '0.7 – 2.5 μm hyperthermophile',
    pressureTolerance: '113 °C Growth · 121 °C Survival',
    taxonomyGroup: 'Hyperthermophile Archaea',
    narrative:
      'An ancient volcanic archaeon so adapted to molten-rock heat that it literally freezes into dormancy if temperatures drop below 90 °C. It thrives above the normal boiling point of water by respiring hydrogen and nitrate inside volcanic walls.',
    hotspots: [
      {
        id: 'pf-membrane',
        label: 'Ether-Linked Monolayer Lipid Shield',
        x: 50,
        y: 44,
        wavelengthNm: 618,
        summary:
          'Instead of standard bilayer membranes that melt at boiling temperatures, fused tetraether lipids lock cells tightly intact.',
        metric: 'Optimal growth: 106 °C',
      },
      {
        id: 'pf-enzymes',
        label: 'Thermostable Chaperonin Proteins',
        x: 34,
        y: 62,
        wavelengthNm: 592,
        summary:
          'Dense internal ionic salt bridges prevent DNA and catalytic enzymes from unraveling under autoclave-grade heat.',
        metric: 'Survives 1 hour at 121 °C',
      },
      {
        id: 'pf-filament',
        label: 'Hydrogen-Respiring Filament Matrix',
        x: 68,
        y: 52,
        wavelengthNm: 635,
        summary:
          'Harvests volcanic H₂ gas seeping through porous basalt fissures to synthesize organic carbon in total darkness.',
        metric: 'Minimum growth threshold: 90 °C',
      },
    ],
  },
];

export const MAGMA_PRESETS: MagmaPreset[] = [
  {
    id: 'basalt',
    name: 'Basalt (Kīlauea)',
    archetype: 'Effusive Shield Flow',
    silicaPct: 49,
    gasPct: 1.0,
    tempC: 1180,
    eruptionStyle: 'Fluid lava fountains & pāhoehoe rivers (VEI 0–2)',
    summary: 'Low-silica, fluid magma lets volcanic gases escape easily, producing incandescent glowing lava rivers.',
  },
  {
    id: 'andesite',
    name: 'Andesite (Mt. Fuji)',
    archetype: 'Subduction Stratovolcano',
    silicaPct: 59,
    gasPct: 3.2,
    tempC: 980,
    eruptionStyle: 'Vulcanian explosions & glowing pyroclastic flows (VEI 3–4)',
    summary: 'Intermediate silica chains thicken the melt, trapping pressurized steam until episodic explosive blasts.',
  },
  {
    id: 'dacite',
    name: 'Dacite (Mt. St. Helens)',
    archetype: 'Dome-Building Plinian',
    silicaPct: 65,
    gasPct: 4.6,
    tempC: 880,
    eruptionStyle: 'Lateral blast & towering Plinian ash column (VEI 5)',
    summary: 'Sticky crystal-rich magma plugs the conduit like a cork, building colossal gas overpressure.',
  },
  {
    id: 'rhyolite',
    name: 'Rhyolite (Yellowstone)',
    archetype: 'Caldera Super-System',
    silicaPct: 73,
    gasPct: 5.8,
    tempC: 760,
    eruptionStyle: 'Catastrophic caldera-forming ignimbrite eruption (VEI 7–8)',
    summary: 'Ultra-viscous silica framework locks enormous volatile reserves until explosive decompression.',
  },
];

export const VOLCANO_MILESTONES: WorldMilestone[] = [
  {
    marker: '1980 · ST. HELENS',
    title: 'Modern Volcano Seismology Born',
    detail: 'Harmonic tremor monitoring and flank tiltmeters revolutionized real-time eruption forecasting.',
  },
  {
    marker: '2001 · KAIREI VENT',
    title: 'Iron-Armored Snail Discovered',
    detail: 'First animal documented using metallic iron sulfides as structural armor along volcanic ocean rifts.',
  },
  {
    marker: '2021 · FAGRADALSFJALL',
    title: 'Direct Mantle Magma Sampling',
    detail: 'Icelandic fissure eruptions revealed magma rising directly from 15–20 km deep near the Moho boundary.',
  },
];

export function progressToVolcanoElev(progress: number): number {
  const clamped = Math.max(0, Math.min(1, progress));
  // Smooth curve from +3,200m down to -12,000m
  return Math.round(MAX_VOLCANO_ELEV_M - Math.pow(clamped, 1.18) * (MAX_VOLCANO_ELEV_M - MIN_VOLCANO_ELEV_M));
}

export function getVolcanoStratum(elevM: number): WorldStratum {
  if (elevM > 1400) return VOLCANO_STRATA[0];
  if (elevM > 0) return VOLCANO_STRATA[1];
  if (elevM > -2200) return VOLCANO_STRATA[2];
  if (elevM > -7200) return VOLCANO_STRATA[3];
  return VOLCANO_STRATA[4];
}

export function volcanoElevToTempC(elevM: number): number {
  const norm = (MAX_VOLCANO_ELEV_M - elevM) / (MAX_VOLCANO_ELEV_M - MIN_VOLCANO_ELEV_M);
  return Math.round(42 + Math.pow(Math.max(0, Math.min(1, norm)), 1.35) * 1190);
}

export function volcanoElevToPressureMpa(elevM: number): number {
  if (elevM >= 0) return 0.1;
  // Lithostatic gradient ~27 MPa per km depth
  return +(0.1 + (-elevM / 1000) * 27).toFixed(1);
}

export function volcanoElevToSo2Ppm(elevM: number): number {
  if (elevM > 1000) return Math.round(18 + (3200 - elevM) * 0.04);
  if (elevM > -1000) return Math.round(110 + (1000 - elevM) * 0.12);
  return Math.round(350 + (-elevM / 12000) * 1800);
}

export function volcanoElevToTremorHz(elevM: number): number {
  const norm = Math.max(0, Math.min(1, (MAX_VOLCANO_ELEV_M - elevM) / (MAX_VOLCANO_ELEV_M - MIN_VOLCANO_ELEV_M)));
  return +(0.8 + norm * 3.8).toFixed(1);
}
