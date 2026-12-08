/**
 * The two calm endings (WORLD.md §2 step 6), alternating from evening to evening, built from the same mechanics:
 *   sheep — Edyta counts the sheep with the child (`count`, owieczki, 5 short / 10 long), then sleeps;
 *   stars — Pan Sowa asks to touch the stars (`lights`, 7 stars light up one by one) and stays awake to watch.
 * The stars' lullaby notes (CONCEPT §6: one note per star) come with the music files; for now the stars only glow.
 */
import { ENGINE_LINES } from './text';
import type { CanonLine, CanonVariant } from './types';
import type { Ending } from './evening';

export interface EndingPlan {
  who: { id: string; pic: string };
  opening: CanonLine[];
  variant: Pick<CanonVariant, 'steps' | 'sleep' | 'learning'>;
  awake: boolean;
}

export function endingPlan(which: Ending, long: boolean): EndingPlan {
  if (which === 'sheep')
    return {
      who: { id: 'edyta', pic: 'sheep' },
      opening: [ENGINE_LINES.sheep],
      awake: false,
      variant: {
        learning: ['counting'],
        steps: [{ mechanic: 'count', intro: [], item: { key: 'lamb', slug: 'lamb' }, n: long ? 10 : 5, gender: 'f' }],
        sleep: [{ id: 'edyta.goodnight', who: 'edyta', pl: 'Dobranoc…', en: 'Goodnight…' }],
      },
    };
  return {
    who: { id: 'owl', pic: 'owl' },
    opening: [ENGINE_LINES.stars],
    awake: true,
    variant: {
      learning: ['counting'],
      steps: [{ mechanic: 'lights', intro: [], item: { key: 'star', prop: 'star' }, n: 7, mode: 'on', gender: 'f' }],
      sleep: [ENGINE_LINES.watch],
    },
  };
}
