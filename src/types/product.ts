export type FinishId = 'lavender' | 'obsidian' | 'pearl';

export interface ProductFinish {
  id: FinishId;
  name: string;
  tagline: string;
  swatchHex: string;
  shellHex: string;
  cradleHex: string;
  tipHex: string;
  metalHex: string;
  emissiveHex: string;
  price: number;
}

export const PRODUCT_FINISHES: Record<FinishId, ProductFinish> = {
  lavender: {
    id: 'lavender',
    name: 'Cosmic Lavender',
    tagline: 'Signature anodized violet pearl finish',
    swatchHex: '#A78BFA',
    shellHex: '#B69BE8',
    cradleHex: '#8E6FD4',
    tipHex: '#C5B1EF',
    metalHex: '#E5E0F5',
    emissiveHex: '#9333EA',
    price: 249,
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Midnight',
    tagline: 'Deep graphite satin with stealth chrome',
    swatchHex: '#2E2640',
    shellHex: '#1F1A2C',
    cradleHex: '#14101D',
    tipHex: '#2D273D',
    metalHex: '#A1A1AA',
    emissiveHex: '#7E22CE',
    price: 249,
  },
  pearl: {
    id: 'pearl',
    name: 'Titanium Pearl',
    tagline: 'Luminous ceramic white with silver trim',
    swatchHex: '#EDE9FE',
    shellHex: '#F3F0FA',
    cradleHex: '#DCD6EE',
    tipHex: '#EBE7F5',
    metalHex: '#D4D4D8',
    emissiveHex: '#A855F7',
    price: 249,
  },
};

export interface FeatureSpec {
  id: string;
  title: string;
  metric: string;
  description: string;
  iconName: 'audio' | 'anc' | 'spatial' | 'usbc' | 'battery' | 'lightweight';
}

export const HERO_HIGHLIGHTS = [
  { label: 'Premium Sound', detail: 'Custom High-Excursion Driver' },
  { label: 'Long Lasting Battery', detail: 'Up to 30 Hours Listening' },
  { label: 'Bluetooth 5.3', detail: 'Ultra-Low Latency Link' },
  { label: 'Lightweight Design', detail: '5.3g Contoured Fit' },
] as const;

export const TECH_FEATURES: FeatureSpec[] = [
  {
    id: 'hifi-audio',
    title: 'Hi-Fi Audio',
    metric: '20 Hz – 20 kHz',
    description:
      'Custom-built low-distortion driver and high dynamic range amplifier deliver deep, articulated bass and crystalline highs.',
    iconName: 'audio',
  },
  {
    id: 'anc',
    title: 'Active Noise Cancellation',
    metric: '48,000 samples/sec',
    description:
      'Dual beamforming and inward-facing microphones continuously neutralize ambient rumble before it reaches your ear.',
    iconName: 'anc',
  },
  {
    id: 'spatial-audio',
    title: 'Spatial Audio',
    metric: '360° Head Tracking',
    description:
      'Dynamic gyroscopic tracking anchors multi-dimensional soundscapes around you for theater-grade acoustic immersion.',
    iconName: 'spatial',
  },
  {
    id: 'usb-c',
    title: 'USB-C Charging',
    metric: 'MagSafe + Wired',
    description:
      'Universal USB-C connector with fast-charge circuitry and precision magnetic alignment for effortless power.',
    iconName: 'usbc',
  },
  {
    id: 'battery',
    title: 'Long Lasting Battery',
    metric: '30 hrs Total',
    description:
      '6 hours of continuous Active Noise Cancellation playback per charge and 24 additional hours stored in the case.',
    iconName: 'battery',
  },
  {
    id: 'lightweight',
    title: 'Lightweight Design',
    metric: '5.3g Per Earbud',
    description:
      'Vented ergonomic architecture equalizes ear pressure while four silicone tip sizes ensure an effortless seal.',
    iconName: 'lightweight',
  },
];
