/**
 * The two calm endings (WORLD.md §2 step 6), alternating from evening to evening, built from the same mechanics:
 *   sheep — the lambs hop over a little fence one by one while Edyta and the child count them (`count` with
 *           `mode: "fence"`, the lambs, 3–9 so that every evening comes out about as long — evening.ts lambsFor); each falls asleep on the far side, then Edyta sleeps;
 *   stars — Mr Owl asks to touch the stars (`lights`, 5 stars light up one by one in the sky over him), then to
 *           touch his wing (`touch`, he waves goodnight) and stays awake to watch.
 * Short on purpose (Bob, 2026-12-09): the ending must not drag, the evening is 8–10 minutes in all.
 * The stars sing the lullaby's opening in its own rhythm, however they are touched, and the sky answers A G F
 * after the last one (src/story/starSong.ts; CONCEPT §6).
 */
import { ENGINE_LINES } from './text';
import { LINES } from './engine-i18n';
import type { CanonLine, CanonVariant } from './types';
import type { Ending } from './evening';

export interface EndingPlan {
  who: { id: string; pic: string };
  opening: CanonLine[];
  variant: Pick<CanonVariant, 'steps' | 'sleep' | 'learning'>;
  awake: boolean;
}

/** `lambs`: tonight's flock (evening.ts lambsFor, 3…9); without it 4 short / 5 long */
export function endingPlan(which: Ending, long: boolean, lambs?: number): EndingPlan {
  if (which === 'sheep')
    return {
      who: { id: 'edyta', pic: 'sheep' },
      opening: [ENGINE_LINES.sheep],
      awake: false,
      variant: {
        learning: ['counting'],
        // the lambs hop one by one over a little fence beside Edyta and fall asleep on the far side (mechanics/FenceCount)
        steps: [{ mechanic: 'count', mode: 'fence', intro: [], item: { key: 'lamb', slug: 'lamb' }, n: lambs ?? (long ? 5 : 4), gender: 'f' }],
        sleep: [{ ...LINES['edyta.goodnight'], id: 'edyta.goodnight', who: 'edyta', pl: 'Dobranoc…', en: 'Goodnight…' }],
      },
    };
  return {
    who: { id: 'owl', pic: 'owl' },
    opening: [ENGINE_LINES.stars],
    awake: true,
    variant: {
      learning: ['counting'],
      steps: [
        { mechanic: 'lights', intro: [], item: { key: 'star', prop: 'star' }, n: 5, mode: 'on', gender: 'f', ordered: true },
        { mechanic: 'touch', intro: [ENGINE_LINES.wing], part: 'wing', right: [ENGINE_LINES.wave], hint: ENGINE_LINES.wingWhere },
      ],
      sleep: [ENGINE_LINES.watch],
    },
  };
}
