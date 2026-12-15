/**
 * The evening's wind-down level (Bob, 2026-12-09): 0 at sunset … 1 at the ending, one step per animal asleep. It is
 * one global value that everything calming reads:
 *   - a warm, low-brightness colour grade over the whole evening (<CalmGrade />);
 *   - fewer particles (`particleScale()`, also halved in low-power mode);
 *   - slower ambient motion: the sky, clouds, grass and breathing run on an ambient clock that slows down
 *     (`ambientSpeed`), while the characters' acting keeps real time (their timings are matched to the script);
 *   - softer, slower music (EveningScreen: `music.calm`, the calmer `night` piece for the later stories).
 * The big magical sky stays the ending's reward (the goodnight sky).
 */
import { Easing, makeMutable } from 'react-native-reanimated';
import { withTiming } from '@/engine/anim';

import { isLowPower } from '@/engine/power';

import type { Evening } from './evening';

/** the wind-down level, 0 … 1, eased (for drawing on the UI thread) */
export const CALM = makeMutable(0);
/** the level the evening is heading to, for plain JS (particle counts when a scene is built) */
let target = 0;
export const calmTarget = () => target;

/** move the wind-down to a level (EveningScreen, at every change of phase); 0 at once = a fresh evening */
export function setCalm(k: number, ms = 6000) {
  target = k;
  CALM.set(ms > 0 ? withTiming(k, { duration: ms, easing: Easing.inOut(Easing.quad) }) : k);
}

/** the level an evening is at: animals asleep / animals tonight; the ending and goodnight are fully calm */
export function calmOf(ev: Pick<Evening, 'done' | 'total' | 'phase'>): number {
  if (ev.phase.k === 'ending' || ev.phase.k === 'goodnight') return 1;
  return Math.min(1, ev.done.length / Math.max(1, ev.total));
}

/** how fast the ambient world moves at a wind-down level (1 at sunset, 0.6 at the ending) */
export function ambientSpeed(calm: number): number {
  'worklet';
  return 1 - 0.4 * calm;
}

/** particle emission rate multiplier: fewer motes and fireflies as the evening calms, halved in low-power mode */
export function particleScale(calm = target): number {
  return (1 - 0.5 * calm) * (isLowPower() ? 0.5 : 1);
}
