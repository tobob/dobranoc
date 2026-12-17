/**
 * The six lands of Dolina Snów (Valley of Dreams; docs/scenarios/WORLD.md §1) and their evening light. Every palette is brand tokens
 * (src/constants/ui.ts) or mixes of them, drawn by feel/DuskMeadow.
 */
import { ACCENTS, CREAM, MEADOW } from '@/constants/ui';
import { mix } from '@/feel/color';

import type { Region, Texts } from './types';

import { REGION_NAMES } from './engine-i18n';

export interface Palette {
  /** dusk sky, top → horizon */
  sky: [string, string, string];
  hillBack: string;
  hillFront: string;
  /** the valley map's tint for the land */
  tint: string;
  /** which land's scenery DuskMeadow draws (src/feel/Scenery.tsx) */
  land?: Region;
}

export const REGION_INFO: Record<Region, { name: Texts; palette: Palette }> = {
  farm: {
    name: { pl: 'Zagroda', en: 'The farm' },
    palette: { land: 'farm', sky: [ACCENTS.plum.soft, ACCENTS.rose.soft, ACCENTS.peach.soft], hillBack: MEADOW.hillBack, hillFront: MEADOW.hillFront, tint: ACCENTS.peach.soft },
  },
  forest: {
    name: { pl: 'Las', en: 'The forest' },
    palette: { land: 'forest', sky: [ACCENTS.plum.soft, ACCENTS.peach.soft, ACCENTS.sun.tint], hillBack: mix(ACCENTS.leaf.DEFAULT, ACCENTS.leaf.soft, 0.55), hillFront: ACCENTS.leaf.soft, tint: ACCENTS.leaf.soft },
  },
  meadow: {
    name: { pl: 'Łąka i staw', en: 'Meadow and pond' },
    palette: { land: 'meadow', sky: [ACCENTS.plum.soft, ACCENTS.rose.soft, ACCENTS.sun.soft], hillBack: ACCENTS.leaf.soft, hillFront: ACCENTS.leaf.tint, tint: ACCENTS.sun.soft },
  },
  winter: {
    name: { pl: 'Zimowe wzgórze', en: 'Winter hill' },
    palette: { land: 'winter', sky: [ACCENTS.sky.soft, ACCENTS.plum.tint, ACCENTS.rose.tint], hillBack: ACCENTS.sky.tint, hillFront: CREAM[50], tint: ACCENTS.sky.tint },
  },
  sea: {
    name: { pl: 'Morze', en: 'The sea' },
    palette: { land: 'sea', sky: [ACCENTS.plum.soft, ACCENTS.rose.soft, ACCENTS.sky.tint], hillBack: ACCENTS.sky.soft, hillFront: mix(ACCENTS.peach.tint, ACCENTS.sun.soft, 0.35), tint: ACCENTS.sky.soft },
  },
  faraway: {
    name: { pl: 'Daleka podróż', en: 'Far away' },
    palette: { land: 'faraway', sky: [ACCENTS.rose.soft, ACCENTS.peach.soft, ACCENTS.sun.tint], hillBack: ACCENTS.sun.soft, hillFront: ACCENTS.peach.tint, tint: ACCENTS.peach.tint },
  },
};

for (const [region, names] of Object.entries(REGION_NAMES)) Object.assign(REGION_INFO[region as Region].name, names);

export const regionInfo = (r: string) => REGION_INFO[(r in REGION_INFO ? r : 'farm') as Region];

/**
 * Far away is many places (Google Play test feedback, 2026-12-17): each habitat keeps the land's warm sky but tints
 * the hills its own way (src/feel/Scenery.tsx draws what stands on them). The animal's habitat comes from its
 * scenario file (`habitat`, content/scenarios/faraway/<id>.json).
 */
const HABITAT_PALETTE: Record<string, Partial<Palette>> = {
  eucalyptus: { hillBack: mix(ACCENTS.sun.soft, ACCENTS.leaf.soft, 0.3), hillFront: mix(ACCENTS.peach.tint, ACCENTS.leaf.tint, 0.4) },
  bamboo: { sky: [ACCENTS.plum.soft, ACCENTS.rose.soft, mix(ACCENTS.sun.tint, ACCENTS.leaf.tint, 0.5)], hillBack: mix(ACCENTS.leaf.soft, ACCENTS.sky.tint, 0.3), hillFront: ACCENTS.leaf.tint },
  rainforest: { sky: [ACCENTS.plum.soft, ACCENTS.peach.soft, ACCENTS.sun.tint], hillBack: mix(ACCENTS.leaf.DEFAULT, ACCENTS.leaf.soft, 0.6), hillFront: mix(ACCENTS.leaf.soft, ACCENTS.leaf.tint, 0.4) },
  lagoon: { sky: [ACCENTS.plum.soft, ACCENTS.rose.soft, ACCENTS.peach.tint], hillBack: mix(ACCENTS.rose.tint, ACCENTS.peach.soft, 0.45), hillFront: mix(ACCENTS.peach.tint, ACCENTS.rose.tint, 0.5) },
  prehistoric: { hillBack: mix(ACCENTS.leaf.soft, ACCENTS.sky.soft, 0.3), hillFront: mix(ACCENTS.leaf.tint, ACCENTS.sun.tint, 0.4) },
};
const scenePalettes = new Map<string, Palette & { habitat?: string }>();
/** the story's palette for an animal: its region's, with the habitat's hills far away (one object per pair, so memos hold) */
export function scenePalette(region: string, habitat?: string): Palette & { habitat?: string } {
  const base = regionInfo(region).palette;
  if (region !== 'faraway' || !habitat || habitat === 'savanna') return base;
  const key = `${region}/${habitat}`;
  let p = scenePalettes.get(key);
  if (!p) scenePalettes.set(key, (p = { ...base, ...HABITAT_PALETTE[habitat], habitat }));
  return p;
}
