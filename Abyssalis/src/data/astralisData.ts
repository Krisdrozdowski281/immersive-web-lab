import { ExtensibleSpecimen, WorldMilestone, WorldStratum } from '../worlds/types';

export interface ExoplanetPreset {
  id: string;
  name: string;
  system: string;
  distanceLy: number;
  stellarMassSolar: number; // M_sun
  semiMajorAxisAu: number; // AU
  eccentricity: number; // 0..0.65
  albedo: number; // 0..1
  planetColor: string;
  starColor: string;
  summary: string;
}

export interface SpectralBand {
  id: string;
  molecule: string;
  formula: string;
  wavelengthUm: number; // micrometers (0.4 -> 5.0)
  wavelengthNmEquivalent: number;
  colorHex: string;
  absorptionDepth: number; // 0..1
  biosignatureSignificance: string;
}

export const SPACE_STRATA: WorldStratum[] = [
  {
    id: 'karman',
    name: 'Kármán Line',
    rootLabel: 'THERMOSPHERE · EDGE OF ATMOSPHERE',
    subtitle: 'Low Earth Orbit & Airglow Limb',
    horizonLabel: '— 100 KM ALTITUDE · ORBITAL THRESHOLD',
    railLabel: '100 km',
    accentHex: '#5ec4d4',
    secondaryHex: '#f5b942',
    rgbTop: [8, 22, 38],
    rgbBottom: [5, 13, 25],
    description:
      'At one hundred kilometers above sea level, aerodynamic lift yields to orbital mechanics. Oxygen atoms glow emerald and gold along Earth’s limb while satellites circle the globe every ninety minutes.',
    keyFact: 'Orbital velocity at 400 km is 7.66 km/s—completing 16 sunrises and sunsets every 24 hours.',
  },
  {
    id: 'heliosphere',
    name: 'Heliospheric Drift',
    rootLabel: 'HELIOS · SOLAR WIND CORRIDOR',
    subtitle: 'Magnetosphere & Interplanetary Dust',
    horizonLabel: '— 0.01 AU → 1.5 AU · INNER HELIOSPHERE',
    railLabel: '1.0 AU',
    accentHex: '#f5b942',
    secondaryHex: '#fb923c',
    rgbTop: [7, 13, 22],
    rgbBottom: [5, 9, 16],
    description:
      'Beyond Earth’s magnetic cocoon streams a supersonic plasma wind blown outward from the Sun at 450 km/s—sculpting comet tails and testing the radiation limits of biology in vacuum.',
    keyFact: 'Sunlight crosses the 149.6 million km distance to Earth in exactly 8 minutes and 20 seconds.',
  },
  {
    id: 'cryomoons',
    name: 'Cryo-Moon Frontier',
    rootLabel: 'KRYOS · OCEAN WORLDS BEYOND THE FROST LINE',
    subtitle: 'Europa, Enceladus & Subsurface Seas',
    horizonLabel: '— 5.2 AU → 9.5 AU · OUTER GIANT MOONS',
    railLabel: '9.5 AU',
    accentHex: '#7dd3fc',
    secondaryHex: '#38bdf8',
    rgbTop: [5, 10, 18],
    rgbBottom: [4, 7, 13],
    description:
      'Far beyond the solar frost line, tidal flexing from Jupiter and Saturn warms global saltwater oceans beneath kilometers of ice—venting hydrothermal chemistry directly into space.',
    keyFact: 'Enceladus ejects roughly 200 kilograms of water vapor and organic ice grains every second.',
  },
  {
    id: 'exoplanets',
    name: 'Exoplanet Belts',
    rootLabel: 'EXO-PLANETES · NEARBY HABITABLE WORLDS',
    subtitle: 'Red-Dwarf Terminators & Super-Earths',
    horizonLabel: '— 4.2 LY → 40 LY · SOLAR NEIGHBORHOOD',
    railLabel: '40 ly',
    accentHex: '#fbbf24',
    secondaryHex: '#5ec4d4',
    rgbTop: [6, 9, 14],
    rgbBottom: [4, 6, 10],
    description:
      'Around cool M-dwarf stars forty light-years away, compact chains of rocky planets lock one hemisphere in eternal twilight—where temperate oceans may ring the golden terminator.',
    keyFact: 'Over 5,700 exoplanets have been confirmed, with rocky worlds outnumbering stars in the Milky Way.',
  },
  {
    id: 'deep-field',
    name: 'Relativistic Horizon',
    rootLabel: 'APHELION · STELLAR NURSERIES & LENSING',
    subtitle: 'Nebular Clouds & Gravitational Arcs',
    horizonLabel: '— 40 LY → 1,200 LY · DEEP OBSERVATORY FIELD',
    railLabel: '1,200 ly',
    accentHex: '#e2c275',
    secondaryHex: '#67e8f9',
    rgbTop: [4, 6, 11],
    rgbBottom: [2, 3, 7],
    description:
      'Across thousand-light-year molecular clouds, shockwaves compress primordial hydrogen into newborn stars while massive compact remnants bend background starlight into Einstein rings.',
    keyFact: 'Infrared spectroscopy penetrates cosmic dust ten times deeper than visible optical telescopes.',
  },
];

// Add more cosmic extremophiles, moons, or exoplanets here—App renders them dynamically per zone!
export const SPACE_SPECIMENS: ExtensibleSpecimen[] = [
  {
    id: 'tardigrade-leo',
    commonName: 'Space-Exposed Tardigrade',
    scientificName: 'Hypsibius exemplaris',
    catalogId: 'ASTRO-BIO 01 · KÁRMÁN & VACUUM',
    zoneId: 'heliosphere',
    depthRange: '400 km LEO · Vacuum Exposure',
    nominalDepthM: 400,
    image: '/images/space/tardigrade.jpg',
    accentColor: '#f5b942',
    wavelengthNm: 578,
    lengthLabel: '0.3 – 0.5 mm body',
    pressureTolerance: '0.000 ATM Vacuum',
    taxonomyGroup: 'Extremophile Animalia',
    narrative:
      'In ESA’s FOTON-M3 orbital experiment, dehydrated tardigrades endured ten days directly exposed to outer-space vacuum and unfiltered solar ultraviolet radiation—then revived and reproduced back on Earth.',
    hotspots: [
      {
        id: 'td-tun',
        label: 'Anhydrobiotic Tun Cuticle',
        x: 52,
        y: 34,
        wavelengthNm: 585,
        summary:
          'Expels 97% of internal water and synthesizes intrinsically disordered proteins that vitrify cells into a stable biological glass.',
        metric: 'Survives -272 °C to +151 °C',
      },
      {
        id: 'td-dsup',
        label: 'Dsup DNA-Shielding Protein',
        x: 34,
        y: 50,
        wavelengthNm: 540,
        summary:
          'A unique damage-suppressor cloud coats nuclear chromatin, reducing X-ray and cosmic-ray double-strand DNA breaks by up to 40%.',
        metric: '5,000 Gy radiation tolerance',
      },
      {
        id: 'td-claws',
        label: 'Chitinous Lobopod Claws',
        x: 68,
        y: 69,
        wavelengthNm: 495,
        summary:
          'Four pairs of fluid-inflated stubby legs tipped with curved claws allow deliberate locomotion across microscopic films of moss and ice.',
        metric: '8 segmented lobopods',
      },
      {
        id: 'td-stylet',
        label: 'Buccal Tube & Piercing Stylets',
        x: 78,
        y: 31,
        wavelengthNm: 510,
        summary:
          'Retractable mineralized spears puncture algal cells and moss walls to pump nutrients into a muscular sucking pharynx.',
        metric: 'Active metabolism drops < 0.01%',
      },
    ],
  },
  {
    id: 'enceladus-plumes',
    commonName: 'Enceladus Cryovolcanic Plumes',
    scientificName: 'Saturn VI · South Polar Terrain',
    catalogId: 'PLANETARY 02 · CRYO-MOON',
    zoneId: 'cryomoons',
    depthRange: '9.5 AU · Subsurface Ocean Venting',
    nominalDepthM: 9500,
    image: '/images/space/enceladus.jpg',
    accentColor: '#7dd3fc',
    wavelengthNm: 482,
    lengthLabel: '504 km diameter moon',
    pressureTolerance: '100+ km Plume Jets',
    taxonomyGroup: 'Ocean World',
    narrative:
      'Though barely wide enough to span Arizona, Enceladus conceals a warm global ocean beneath 20 kilometers of ice. Supersonic geysers erupt from its south-polar “tiger stripes,” spraying molecular hydrogen and complex organics directly into Saturn’s E-ring.',
    hotspots: [
      {
        id: 'enc-stripes',
        label: 'Tiger-Stripe Sulci Fissures',
        x: 56,
        y: 52,
        wavelengthNm: 472,
        summary:
          'Four parallel 130 km tectonic fractures flexed open and shut every 33 hours by Saturn’s gravitational tides.',
        metric: 'Surface temp spikes +115 K along vents',
      },
      {
        id: 'enc-plume',
        label: 'Supersonic Cryo-Geyser Curtains',
        x: 49,
        y: 78,
        wavelengthNm: 492,
        summary:
          'Over 100 individual jets blast salty ice grains at 400 m/s—allowing spacecraft to sample an alien ocean without landing.',
        metric: 'H₂, CH₄, CO₂ & silica nanograins detected',
      },
      {
        id: 'enc-crust',
        label: 'High-Albedo Water-Ice Shell',
        x: 82,
        y: 32,
        wavelengthNm: 460,
        summary:
          'Freshly fallen plume snow coats the moon in the most reflective surface in the Solar System, bouncing 99% of sunlight back to space.',
        metric: 'Bond albedo: 0.81 · 75 K mean',
      },
    ],
  },
  {
    id: 'trappist-1e',
    commonName: 'TRAPPIST-1e Terminator Ocean',
    scientificName: '2MASS J23062928-0502285 e',
    catalogId: 'EXOPLANET 03 · HABITABLE ZONE',
    zoneId: 'exoplanets',
    depthRange: '40.66 ly · Aquarius Constellation',
    nominalDepthM: 40660,
    image: '/images/space/trappist-1e.jpg',
    accentColor: '#fbbf24',
    wavelengthNm: 590,
    lengthLabel: '0.92 R⊕ · 0.69 M⊕',
    pressureTolerance: '6.1-Day Tidal Orbit',
    taxonomyGroup: 'Temperate Exoplanet',
    narrative:
      'Orbiting an ultra-cool red dwarf star barely larger than Jupiter, TRAPPIST-1e sits squarely inside the liquid-water habitable zone. Tidally locked, its perpetual twilight ring could cradle temperate oceans warmed by deep atmospheric circulation.',
    hotspots: [
      {
        id: 'tr-limb',
        label: 'Refracted Red-Dwarf Airglow',
        x: 24,
        y: 50,
        wavelengthNm: 615,
        summary:
          'Peak stellar output sits in the near-infrared, bathing cloud decks in perpetual golden-amber sunset hues.',
        metric: 'Insolation: 0.66 × Earth solar flux',
      },
      {
        id: 'tr-term',
        label: 'Perpetual Twilight Terminator',
        x: 54,
        y: 54,
        wavelengthNm: 498,
        summary:
          'Along the boundary between permanent day and night, fierce zonal jets balance temperatures around 275–290 K.',
        metric: 'Equilibrium temp: ~251 K (bare rock)',
      },
      {
        id: 'tr-ocean',
        label: 'Substellar Convection Gyre',
        x: 41,
        y: 34,
        wavelengthNm: 478,
        summary:
          'High-altitude water-vapor clouds stabilize climate by reflecting excess infrared energy while trapping warmth on the nightside.',
        metric: 'Dense iron-core terrestrial profile',
      },
    ],
  },
];

export const EXOPLANET_PRESETS: ExoplanetPreset[] = [
  {
    id: 'trappist-1e',
    name: 'TRAPPIST-1e',
    system: 'TRAPPIST-1 (M8V)',
    distanceLy: 40.7,
    stellarMassSolar: 0.09,
    semiMajorAxisAu: 0.029,
    eccentricity: 0.01,
    albedo: 0.3,
    planetColor: '#5ec4d4',
    starColor: '#f59e0b',
    summary: 'Earth-sized rocky world inside an ultra-compact red-dwarf habitable zone.',
  },
  {
    id: 'earth',
    name: 'Earth (Reference)',
    system: 'Sol (G2V)',
    distanceLy: 0,
    stellarMassSolar: 1.0,
    semiMajorAxisAu: 1.0,
    eccentricity: 0.017,
    albedo: 0.31,
    planetColor: '#38bdf8',
    starColor: '#fde68a',
    summary: 'Baseline liquid-water biosphere receiving 1,361 W/m² of G-type solar radiation.',
  },
  {
    id: 'kepler-186f',
    name: 'Kepler-186f',
    system: 'Kepler-186 (M1V)',
    distanceLy: 582,
    stellarMassSolar: 0.54,
    semiMajorAxisAu: 0.43,
    eccentricity: 0.04,
    albedo: 0.28,
    planetColor: '#34d399',
    starColor: '#fb923c',
    summary: 'First confirmed Earth-radius planet discovered in the outer habitable belt of another star.',
  },
  {
    id: 'proxima-b',
    name: 'Proxima Centauri b',
    system: 'Proxima Cen (M5.5V)',
    distanceLy: 4.24,
    stellarMassSolar: 0.12,
    semiMajorAxisAu: 0.049,
    eccentricity: 0.08,
    albedo: 0.32,
    planetColor: '#fbbf24',
    starColor: '#f97316',
    summary: 'Our closest known exoplanet neighbor, completing one orbit every 11.2 Earth days.',
  },
  {
    id: 'eccentric-giant',
    name: 'HD 80606 b (Extreme)',
    system: 'HD 80606 (G5V)',
    distanceLy: 217,
    stellarMassSolar: 1.01,
    semiMajorAxisAu: 0.46,
    eccentricity: 0.62,
    albedo: 0.2,
    planetColor: '#fb7185',
    starColor: '#fef08a',
    summary: 'Comet-like eccentric orbit swinging from temperate apastron into blistering periastron shockwaves.',
  },
];

export const SPECTRAL_BANDS: SpectralBand[] = [
  {
    id: 'o2',
    molecule: 'Molecular Oxygen',
    formula: 'O₂ (A-Band)',
    wavelengthUm: 0.76,
    wavelengthNmEquivalent: 635,
    colorHex: '#67e8f9',
    absorptionDepth: 0.64,
    biosignatureSignificance:
      'Strong oxygenic photosynthesis indicator when paired with reducing gases like methane in thermodynamic disequilibrium.',
  },
  {
    id: 'h2o',
    molecule: 'Water Vapor',
    formula: 'H₂O',
    wavelengthUm: 1.4,
    wavelengthNmEquivalent: 515,
    colorHex: '#38bdf8',
    absorptionDepth: 0.88,
    biosignatureSignificance:
      'Primary prerequisite for terrestrial biochemistry and key tracer of hydrological cloud cycles.',
  },
  {
    id: 'ch4',
    molecule: 'Methane',
    formula: 'CH₄',
    wavelengthUm: 3.3,
    wavelengthNmEquivalent: 560,
    colorHex: '#34d399',
    absorptionDepth: 0.72,
    biosignatureSignificance:
      'Rapidly photolyzed by starlight; sustained atmospheric abundance implies active methanogenesis or volcanism.',
  },
  {
    id: 'co2',
    molecule: 'Carbon Dioxide',
    formula: 'CO₂',
    wavelengthUm: 4.3,
    wavelengthNmEquivalent: 600,
    colorHex: '#f5b942',
    absorptionDepth: 0.94,
    biosignatureSignificance:
      'Dominant infrared greenhouse regulator—determines whether outer habitable-zone worlds stay liquid or freeze.',
  },
  {
    id: 'na',
    molecule: 'Sodium Doublet',
    formula: 'Na I',
    wavelengthUm: 0.59,
    wavelengthNmEquivalent: 589,
    colorHex: '#fbbf24',
    absorptionDepth: 0.52,
    biosignatureSignificance:
      'Sharp optical absorption line revealing upper-atmosphere wind velocities and cloud-deck altitude.',
  },
];

export const SPACE_MILESTONES: WorldMilestone[] = [
  {
    marker: '1977 · VOYAGER 1',
    title: 'Pale Blue Dot & Heliopause',
    detail: 'Crossed into interstellar space at 121 AU; still transmitting telemetry from 24 billion km away.',
  },
  {
    marker: '2005 · CASSINI-HUYGENS',
    title: 'Enceladus Plume Discovery',
    detail: 'Flew directly through south-polar water geysers, detecting molecular hydrogen from seafloor vents.',
  },
  {
    marker: '2022 · JWST',
    title: 'Infrared Exoplanet Spectroscopy',
    detail: 'Resolved atmospheric CO₂, H₂O, and SO₂ signatures across transiting worlds hundreds of light-years away.',
  },
];

/** Non-linear scroll progress (0..1) -> normalized cosmic index (0..1000) */
export function progressToCosmicIndex(progress: number): number {
  return Math.max(0, Math.min(1000, progress * 1000));
}

export function getSpaceStratum(cosmicIndex: number): WorldStratum {
  if (cosmicIndex < 160) return SPACE_STRATA[0];
  if (cosmicIndex < 360) return SPACE_STRATA[1];
  if (cosmicIndex < 580) return SPACE_STRATA[2];
  if (cosmicIndex < 800) return SPACE_STRATA[3];
  return SPACE_STRATA[4];
}

export function formatCosmicDistance(cosmicIndex: number): { value: string; unit: string } {
  if (cosmicIndex < 180) {
    const km = Math.round(100 + (cosmicIndex / 180) * 35700);
    return { value: km.toLocaleString(), unit: 'km' };
  }
  if (cosmicIndex < 580) {
    const t = (cosmicIndex - 180) / 400;
    const au = 0.01 * Math.pow(3000, t);
    return { value: au < 10 ? au.toFixed(2) : au.toFixed(1), unit: 'AU' };
  }
  const t = (cosmicIndex - 580) / 420;
  const ly = 4.2 * Math.pow(285, t);
  return { value: ly < 50 ? ly.toFixed(1) : Math.round(ly).toLocaleString(), unit: 'ly' };
}

export function cosmicToTempK(cosmicIndex: number): number {
  const t = cosmicIndex / 1000;
  return Math.max(2.7, 255 * Math.pow(0.011, t));
}

export function cosmicToLightDelay(cosmicIndex: number): string {
  if (cosmicIndex < 180) return `${(0.0003 + (cosmicIndex / 180) * 0.12).toFixed(3)} s`;
  if (cosmicIndex < 580) {
    const t = (cosmicIndex - 180) / 400;
    const mins = 0.1 * Math.pow(2400, t);
    return mins < 60 ? `${mins.toFixed(1)} min` : `${(mins / 60).toFixed(1)} hr`;
  }
  const { value } = formatCosmicDistance(cosmicIndex);
  return `${value} yr`;
}

export function cosmicToRadiationMsv(cosmicIndex: number): number {
  // Effective unshielded cosmic radiation rate (mSv/day)
  if (cosmicIndex < 180) return 0.5 + (cosmicIndex / 180) * 1.1;
  return 1.6 + Math.sin(cosmicIndex * 0.012) * 0.3 + (cosmicIndex / 1000) * 0.9;
}
