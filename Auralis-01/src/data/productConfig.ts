// ============================================================================
// SINGLE SOURCE OF TRUTH FOR PRODUCT DATA & SWAPPABLE REAL PRODUCT IMAGES
// ----------------------------------------------------------------------------
// To swap in your own real product photography:
// 1. Place your real photos in:  public/images/product/
// 2. Replace the filenames below (or overwrite the existing files directly).
// 3. Toggle "Image Blueprint" in the site footer to inspect every slot live.
// ============================================================================

export interface ProductImageSlot {
  id: string;
  slotLabel: string;
  src: string;
  alt: string;
  recommendedRatio: string;
  recommendedSize: string;
  caption?: string;
}

export interface ProductColorway {
  id: string;
  name: string;
  finishNote: string;
  swatchHex: string;
  swatchRimHex: string;
  inStock: boolean;
  leadTime: string;
  image: ProductImageSlot;
}

export interface ProductEdition {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  compareAtPrice?: number;
  badge?: string;
  extras: string[];
}

export interface AcousticProfile {
  id: string;
  name: string;
  tagline: string;
  ancDb: string;
  description: string;
  // 12-band normalized dB curve from 20Hz to 20kHz (-6 to +6)
  curveDb: number[];
}

export interface CraftCallout {
  id: string;
  index: string;
  title: string;
  metric: string;
  description: string;
}

export interface SpecGroup {
  category: string;
  items: { label: string; value: string }[];
}

export interface ProductReview {
  id: string;
  author: string;
  role: string;
  location: string;
  rating: number;
  date: string;
  colorwayPurchased: string;
  title: string;
  body: string;
  verified: boolean;
}

export const PRODUCT_CONFIG = {
  brand: 'AURALIS',
  sku: 'AUR-01-REF',
  modelName: 'Auralis 01',
  category: 'Reference Wireless Headphones',
  tagline: 'Sculpted silence. Reference acoustics.',
  shortDescription:
    'CNC-milled from a single billet of Grade-5 titanium and tuned around custom 45mm Beryllium drivers. Engineered for effortless all-day listening with zero acoustic coloration.',
  ratingAverage: 4.9,
  reviewCount: 318,
  currency: '$',
  engravingMaxLength: 14,
  engravingPrice: 0, // Complimentary
  promoCodes: {
    STUDIO10: { discountPct: 10, label: '10% Studio Launch Privilege' },
    AURALIS15: { discountPct: 15, label: '15% Collector Privilege' },
  } as Record<string, { discountPct: number; label: string }>,

  // --------------------------------------------------------------------------
  // COLORWAY STUDIO SHOTS (Drop your real studio shots here — 1:1 square)
  // --------------------------------------------------------------------------
  colorways: [
    {
      id: 'natural-titanium',
      name: 'Natural Titanium',
      finishNote: 'Bead-blasted Ti-6Al-4V · Ivory Lambskin',
      swatchHex: '#D8D4CC',
      swatchRimHex: '#A7A298',
      inStock: true,
      leadTime: 'Ships within 24 hours',
      image: {
        id: 'slot-hero-titanium',
        slotLabel: 'Colorway 01 · Hero Studio Shot',
        src: '/images/product/hero-titanium.jpg',
        alt: 'Auralis 01 Reference Headphones in Natural Titanium and Ivory Lambskin',
        recommendedRatio: '1:1 Square',
        recommendedSize: '2000 × 2000 px',
        caption: 'Natural Titanium · Studio 3/4 Profile',
      },
    },
    {
      id: 'obsidian-black',
      name: 'Obsidian Carbon',
      finishNote: 'Anodized Matte Black · Charcoal Lambskin',
      swatchHex: '#232428',
      swatchRimHex: '#0F1012',
      inStock: true,
      leadTime: 'Ships within 24 hours',
      image: {
        id: 'slot-hero-obsidian',
        slotLabel: 'Colorway 02 · Studio Shot',
        src: '/images/product/colorway-obsidian.jpg',
        alt: 'Auralis 01 Reference Headphones in Obsidian Carbon Black',
        recommendedRatio: '1:1 Square',
        recommendedSize: '2000 × 2000 px',
        caption: 'Obsidian Carbon · Studio 3/4 Profile',
      },
    },
    {
      id: 'champagne-bronze',
      name: 'Warm Bronze',
      finishNote: 'Satin Champagne Anodized · Espresso Lambskin',
      swatchHex: '#B69574',
      swatchRimHex: '#7F6248',
      inStock: true,
      leadTime: 'Ships in 2–3 business days',
      image: {
        id: 'slot-hero-bronze',
        slotLabel: 'Colorway 03 · Studio Shot',
        src: '/images/product/colorway-bronze.jpg',
        alt: 'Auralis 01 Reference Headphones in Warm Champagne Bronze',
        recommendedRatio: '1:1 Square',
        recommendedSize: '2000 × 2000 px',
        caption: 'Warm Bronze · Studio 3/4 Profile',
      },
    },
  ] as ProductColorway[],

  // --------------------------------------------------------------------------
  // EDITORIAL & DETAIL PHOTO SLOTS (Swap with real macro & lifestyle photos)
  // --------------------------------------------------------------------------
  mediaSlots: {
    macroCraft: {
      id: 'slot-macro-craft',
      slotLabel: 'Engineering Macro Detail',
      src: '/images/product/detail-driver-macro.jpg',
      alt: 'Macro view of CNC-machined knurled titanium volume dial and lambskin stitching',
      recommendedRatio: '16:9 Widescreen',
      recommendedSize: '2400 × 1350 px',
      caption: '0.02mm tolerance knurled crown dial & perforated acoustic vent',
    } as ProductImageSlot,

    lifestyleEditorial: {
      id: 'slot-lifestyle-editorial',
      slotLabel: 'Editorial Lifestyle Feature',
      src: '/images/product/lifestyle-editorial.jpg',
      alt: 'Auralis 01 headphones resting on a honed travertine table in warm morning light',
      recommendedRatio: '16:9 Widescreen',
      recommendedSize: '2400 × 1350 px',
      caption: 'Designed to live naturally in architectural spaces',
    } as ProductImageSlot,
  },

  // --------------------------------------------------------------------------
  // EDITIONS & PRICING
  // --------------------------------------------------------------------------
  editions: [
    {
      id: 'standard',
      name: 'Reference Edition',
      subtitle: 'Headphones, braided USB-C & 3.5mm cables, magnetic folio',
      price: 649,
      extras: [
        'Auralis 01 Wireless Headphones',
        'Magnetic Merino-Lined Folio Case',
        'Braided USB-C Lossless DAC Cable (1.5m)',
        'Gold-Plated 3.5mm Studio Monitor Cable',
      ],
    },
    {
      id: 'collector-bundle',
      name: 'Studio Collector Bundle',
      subtitle: 'Adds milled aluminum desk stand + spare lambskin ear cushions',
      price: 749,
      compareAtPrice: 829,
      badge: 'SAVE $80',
      extras: [
        'Everything in Reference Edition',
        'Solid Anodized Aluminum Desk Stand ($95 value)',
        'Extra Pair Magnetic Lambskin Ear Cushions ($85 value)',
        'Priority 3-Year Auralis Care Coverage',
      ],
    },
  ] as ProductEdition[],

  // --------------------------------------------------------------------------
  // INTERACTIVE ACOUSTIC & ANC PROFILES
  // --------------------------------------------------------------------------
  acousticProfiles: [
    {
      id: 'studio-ref',
      name: 'Studio Reference',
      tagline: 'Harman-neutral mastering curve · Pure uncolored transient accuracy',
      ancDb: '-48 dB Adaptive',
      description:
        'Tuned in anechoic chambers in Copenhagen for pinpoint stereo imaging and razor-flat midrange reproduction from 5 Hz to 40,000 Hz.',
      curveDb: [0.6, 0.8, 0.5, 0.2, 0.0, 0.1, 0.4, 1.1, 1.5, 0.8, 0.2, -0.4],
    },
    {
      id: 'warm-vinyl',
      name: 'Warm Analog',
      tagline: 'Velvety sub-bass body & silky upper harmonics for late-night sessions',
      ancDb: '-42 dB Balanced',
      description:
        'Adds subtle +3 dB harmonic warmth below 140 Hz while gently rolling off brittle sibilance—evoking classic vacuum-tube studio monitors.',
      curveDb: [3.2, 3.6, 2.8, 1.5, 0.4, -0.2, -0.4, 0.0, -0.5, -1.2, -1.8, -2.5],
    },
    {
      id: 'spatial-hall',
      name: 'Acoustic Hall',
      tagline: 'Expanded head-tracked soundstage with natural micro-reverberation',
      ancDb: '-48 dB Adaptive',
      description:
        'Combines 6-axis IMU head tracking with phase-coherent crossfeed so orchestral strings and live vocals float effortlessly outside the earcups.',
      curveDb: [1.4, 1.8, 1.1, 0.3, -0.3, 0.5, 1.6, 2.4, 2.8, 2.2, 1.5, 0.6],
    },
    {
      id: 'transparency',
      name: 'Natural Transparency',
      tagline: 'Zero-latency 8-microphone acoustic passthrough',
      ancDb: '0 dB Open Air',
      description:
        'Dual beamforming external mics blend natural room ambience with sub-millisecond phase alignment so conversations feel completely unoccluded.',
      curveDb: [-0.8, -0.4, 0.0, 0.2, 0.4, 0.6, 0.8, 0.9, 0.6, 0.2, 0.0, -0.3],
    },
  ] as AcousticProfile[],

  // --------------------------------------------------------------------------
  // ENGINEERING & CRAFT HIGHLIGHTS
  // --------------------------------------------------------------------------
  craftCallouts: [
    {
      id: 'beryllium',
      index: '01',
      title: '45mm Pure Beryllium Drivers',
      metric: '0.08% THD @ 100 dB',
      description:
        'Ultra-rigid, featherweight Beryllium diaphragms accelerate and stop instantaneously—eliminating cone breakup for startling micro-detail.',
    },
    {
      id: 'crown',
      index: '02',
      title: 'Tactile Knurled Titanium Dial',
      metric: '360° Hall-Effect Detent',
      description:
        'No fussy capacitive swipes. A watchmaker-grade knurled crown gives weighted, millimeter-precise volume and ANC modulation even with gloves.',
    },
    {
      id: 'anc',
      index: '03',
      title: '8-Mic Hybrid Spatial ANC',
      metric: 'Up to -48 dB Isolation',
      description:
        'Samples cabin noise and ear-canal acoustics 96,000 times per second, erasing aircraft engines without introducing eardrum pressure.',
    },
    {
      id: 'battery',
      index: '04',
      title: '52-Hour Endurance + Lossless DAC',
      metric: '10 min = 8 hrs Play',
      description:
        'Built-in 24-bit/192kHz USB-C DAC for bit-perfect studio playback, paired with a user-serviceable battery engineered for a decade of use.',
    },
  ] as CraftCallout[],

  // --------------------------------------------------------------------------
  // KEY HERO STATS
  // --------------------------------------------------------------------------
  highlightMetrics: [
    { value: '45 mm', label: 'Beryllium Transducer' },
    { value: '52 hrs', label: 'Active ANC Battery' },
    { value: '284 g', label: 'Machined Titanium Weight' },
    { value: '24-bit', label: '192 kHz Lossless USB-C' },
  ],

  // --------------------------------------------------------------------------
  // TECHNICAL SPECIFICATIONS
  // --------------------------------------------------------------------------
  specifications: [
    {
      category: 'Acoustic Architecture',
      items: [
        { label: 'Driver Unit', value: 'Custom 45mm Pure Beryllium Dynamic' },
        { label: 'Frequency Response', value: '5 Hz – 40,000 Hz (Hi-Res Certified)' },
        { label: 'Total Harmonic Distortion', value: '< 0.08% at 1 kHz / 100 dB SPL' },
        { label: 'Active Noise Cancellation', value: '8-Mic Adaptive Hybrid ANC (-48 dB peak)' },
        { label: 'Internal Wired DAC', value: '24-bit / 192 kHz Lossless over USB-C' },
      ],
    },
    {
      category: 'Materials & Ergonomics',
      items: [
        { label: 'Chassis & Yokes', value: 'CNC-Milled Grade-5 Titanium & Anodized 6061 Aluminum' },
        { label: 'Ear Cushions', value: 'Magnetically Replaceable Perforated Lambskin + Memory Foam' },
        { label: 'Total Weight', value: '284 grams (without cable)' },
        { label: 'Clamping Force', value: '3.6 N balanced suspension geometry' },
      ],
    },
    {
      category: 'Connectivity & Power',
      items: [
        { label: 'Wireless Protocol', value: 'Bluetooth 5.4 Multipoint (up to 3 devices)' },
        { label: 'Audio Codecs', value: 'LDAC, aptX Lossless, aptX Adaptive, AAC, SBC' },
        { label: 'Battery Life', value: '52 hours (ANC On) · 68 hours (ANC Off)' },
        { label: 'Fast Charge', value: '10-minute USB-C charge yields 8 hours playback' },
      ],
    },
  ] as SpecGroup[],

  // --------------------------------------------------------------------------
  // VERIFIED CUSTOMER REVIEWS
  // --------------------------------------------------------------------------
  reviews: [
    {
      id: 'rev-1',
      author: 'Henrik Lindqvist',
      role: 'Mastering Engineer',
      location: 'Stockholm, SE',
      rating: 5,
      date: '2 weeks ago',
      colorwayPurchased: 'Natural Titanium',
      title: 'Finally, a wireless headphone I trust on flights and in the studio',
      body: 'Most luxury ANC headphones bloat the low end to hide thin drivers. Auralis 01 resolves cello bow texture and room decay like an open-back planar, yet shuts out an entire A350 cabin. Plugging in USB-C turns them into a legit travel mastering reference.',
      verified: true,
    },
    {
      id: 'rev-2',
      author: 'Claire Beaumont',
      role: 'Industrial Architect',
      location: 'Zurich, CH',
      rating: 5,
      date: '1 month ago',
      colorwayPurchased: 'Warm Bronze',
      title: 'The knurled titanium dial alone ruins every other headphone',
      body: 'Zero creaking plastic, zero accidental touch swipes when adjusting your hair. The machined bronze finish catches warm daylight like a vintage camera body, and the lambskin pads remain genuinely cool after a six-hour CAD session.',
      verified: true,
    },
    {
      id: 'rev-3',
      author: 'Kenji Takahashi',
      role: 'Film Composer',
      location: 'Tokyo, JP',
      rating: 5,
      date: '1 month ago',
      colorwayPurchased: 'Obsidian Carbon',
      title: 'Effortless weight balance and remarkable spatial depth',
      body: 'At 284g they feel noticeably lighter on the crown than competing metal flagships. Switching between my Mac Studio and phone over Multipoint is instantaneous, and the magnetic ear cushions snap off cleanly in seconds.',
      verified: true,
    },
  ] as ProductReview[],
};
