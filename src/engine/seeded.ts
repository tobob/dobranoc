/**
 * Seeded pseudo-random numbers — ported verbatim from the channel's video engine
 * (pastelki frontend/src/video/seeded.ts). Never use Math.random in an animation: every frame is a pure function
 * of time, so two sheep never breathe in step, and a scene looks the same each time it is opened.
 * Every function is a worklet, so it runs on the UI thread inside Reanimated / Skia frame callbacks.
 */

/** A 32-bit hash of a string (FNV-1a), e.g. a character id → seed. */
export function seedOf(s: string): number {
  'worklet';
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

/** A number in [0, 1) that depends only on (seed, i, j) — the j-th property of the i-th thing. */
export function rand(seed: number, i: number, j = 0): number {
  'worklet';
  let h = (seed ^ Math.imul(i + 0x9e3779b9, 0x85ebca6b) ^ Math.imul(j + 0x7f4a7c15, 0xc2b2ae35)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** rand mapped to [a, b). */
export function randIn(seed: number, i: number, j: number, a: number, b: number): number {
  'worklet';
  return a + (b - a) * rand(seed, i, j);
}
