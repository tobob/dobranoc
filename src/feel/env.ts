/**
 * Where a story happens (Bob, 2026-12-09): on land (the evening meadow of its region, DuskMeadow) or underwater (the
 * sea's swimmers, Underwater.tsx). The stage reads `envOf` to pick the background and, underwater, lets the animal
 * float with a slow bob (`useFloat`) instead of standing on the ground; a soft shadow lies on the sand below it.
 * The pictures themselves are never changed — only moved.
 */
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

export type Env = 'land' | 'underwater';

/** sea animals that live on the shore or the ice and keep the beach */
const SHORE = new Set(['crab', 'walrus', 'harbor-seal', 'penguin']);

export function envOf(land: string | undefined, animal: string): Env {
  return land === 'sea' && !SHORE.has(animal) ? 'underwater' : 'land';
}

const TAU = Math.PI * 2;

/**
 * The float transform for a picture whose feet are at (x, feet) and box is `size`: underwater it lifts a little off
 * the sand and bobs slowly (≈ 6.5 s) with a gentle sway (≈ 9 s) around its centre; on land it is the identity.
 */
export function useFloat(t: SharedValue<number>, x: number, feet: number, size: number, on: boolean) {
  return useDerivedValue(() => {
    if (!on) return [];
    const tt = t.get();
    const cy = feet - size * 0.5;
    return [
      { translateX: x },
      { translateY: cy - size * 0.07 + size * 0.03 * Math.sin((TAU * tt) / 6.5) },
      { rotate: 0.035 * Math.sin((TAU * tt) / 9.1) },
      { translateX: -x },
      { translateY: -cy },
    ];
  });
}

/** how big the float's shadow on the sand is (0.85 … 1; smaller when the animal is higher) */
export function floatShadow(t: number): number {
  'worklet';
  return 0.92 - 0.07 * Math.sin((TAU * t) / 6.5);
}
