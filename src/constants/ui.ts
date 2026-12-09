import { Platform } from 'react-native';
import { Easing } from 'react-native-reanimated';

/**
 * Pastelki brand tokens (pastelki docs/BRAND.md; values copied from pastelki frontend/src/brand/tokens.ts — change
 * them there first, never invent new ones). The evening look (src/feel, docs/CONCEPT.md → Nastrój) only mixes these:
 * dusk = plum/rose/peach soft tones, night = ink-soft/plum/sky soft tones, hills from the channel banner (BRAND §11).
 */
export const INK = { DEFAULT: '#4B4453', soft: '#6E6677', faint: '#6F6879', deep: '#3F3946' } as const;
export const CREAM = { DEFAULT: '#FFF8EC', 50: '#FFFCF6', 200: '#FDEFD7', 300: '#F8E2BE' } as const;

export const ACCENTS = {
  berry: { DEFAULT: '#E5534B', deep: '#C23A33', soft: '#F7B7B1', tint: '#FDE7E4' },
  sun: { DEFAULT: '#F6C945', deep: '#8A6400', soft: '#FBE59E', tint: '#FEF6D8' },
  sky: { DEFAULT: '#4A90D9', deep: '#2F6DB3', soft: '#A9CDF1', tint: '#E3F0FC' },
  leaf: { DEFAULT: '#5BB36A', deep: '#367842', soft: '#AEDDB5', tint: '#E3F4E5' },
  peach: { DEFAULT: '#F28C38', deep: '#A8560F', soft: '#F9C79A', tint: '#FDEBDB' },
  plum: { DEFAULT: '#9B6BC9', deep: '#7E52B3', soft: '#D2BDE8', tint: '#F0E8F8' },
  rose: { DEFAULT: '#F29BB8', deep: '#B5446D', soft: '#F8CADA', tint: '#FDEBF1' },
} as const;

/** The channel banner's meadow (BRAND §11): sky, hills. */
export const MEADOW = { sky: '#DCEEFA', blush: '#FDE6EE', hillBack: '#BADDAE', hillFront: '#CFE8C4', grass: '#5BB36A' } as const;

/**
 * The app is a night app (Bob, 2026-12-09): screens outside the story — the grown-ups' corner and its gate — are dark
 * too, the brand inverted: ink backgrounds, cream text, soft accents. Only existing tokens.
 */
export const NIGHT = {
  bg: INK.deep,
  card: INK.DEFAULT,
  raised: INK.soft,
  text: CREAM[50],
  soft: CREAM[300],
  faint: '#C9BFD3', // plum.soft over ink, readable (≥ 7:1 on INK.deep)
  line: 'rgba(255, 252, 246, 0.14)',
} as const;

export const RADIUS = { card: 28, tile: 28, pill: 999 } as const;

export const SHADOW = {
  soft: '0px 4px 14px rgba(75, 68, 83, 0.18)',
} as const;

/** Motion stays within 250–600 ms, ease-in-out (BRAND §12). */
export const MOTION = { fast: 250, base: 400, slow: 600, easing: Easing.inOut(Easing.quad) } as const;

/** Child touch targets: at least 2 × 2 cm (research report; NN/g). 2 cm ≈ 121 pt on a 460-ppi @3x iPhone. */
export const TOUCH_2CM = 122;

export const FONT = Platform.select({ ios: 'ui-rounded', default: undefined });
