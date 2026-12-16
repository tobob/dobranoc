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
