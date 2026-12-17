/**
 * What a mechanic gets from the stage. Mechanics are driven only by their step's params (normalised, CanonStep);
 * everything else — speaking, the animal's face, haptics, the hint rule, DEV autoplay — comes through here.
 */
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import type { Lang } from '@/i18n';

import type { CanonLine, CanonStep, Pic } from '../types';
import type { StageLayout } from './layout';
import type { AnimalVerbs, Look } from './StoryAnimal';

export interface StageApi {
  L: StageLayout;
  lang: Lang;
  clock: SharedValue<number>;
  /** DEV: the mechanic plays itself (simulator screenshots; there is no automated tapping) */
  auto: boolean;
  animal: { id: string; pic: string };
  /** the animal's home on the stage (its picture's centre and size on screen), when it has one */
  home?: { slug: string; x: number; y: number; size: number };
  /** "who is hiding behind the stone?": the animal hides behind its home picture on the stage (on) and comes out (off) */
  hideBehind: (on: boolean) => void;
  /** the animal's head, on screen (things fly there) */
  head: { x: number; y: number };
  verbs: AnimalVerbs;
  /** the animal's eyes follow this while a card is dragged (cards write it on the UI thread) */
  follow: SharedValue<Look>;
  say: (lines: CanonLine[]) => Promise<void>;
  hush: () => void;
  /** a soft touch glow at a screen point (autoplay shows its "taps" with it) */
  glow: (x: number, y: number) => void;
  sparkle: (x: number, y: number) => void;
  /** a timer that dies with the stage */
  later: (ms: number, f: () => void) => void;
  /** the pick of the last `choose` (a chosen blanket colour feeds the next `tuck`) */
  chosen: () => Pic | null;
  choose: (p: Pic) => void;
  setCover: (c: { pic: Pic; chosen?: string } | null) => void;
}

export interface MechanicProps {
  step: CanonStep;
  api: StageApi;
  onDone: () => void;
}

export function tapHaptic() {
  if (Platform.OS === 'android') Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Context_Click).catch(() => {});
  else Haptics.selectionAsync().catch(() => {});
}
export function softHaptic() {
  if (Platform.OS === 'android') Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm).catch(() => {});
  else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => {});
}

/** is a screen point over the animal? (a generous box round its picture) */
export function overAnimal(L: StageLayout, x: number, y: number): boolean {
  const a = L.animal;
  return Math.abs(x - a.x) < a.size * 0.55 && y < a.feet + 20 && y > a.feet - a.size * 0.95;
}
