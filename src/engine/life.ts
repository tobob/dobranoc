/**
 * Poses and the "alive" idle — ported from the channel's video engine (pastelki frontend/src/video/anims.ts:
 * `Parts`, `Pose`, `blinkAt`, `lifeIdle`, `gustAt`; model.ts `WINGS`). Keep the numbers in sync with the channel so a
 * character breathes, blinks, glances and shifts its weight exactly as in the videos.
 *
 * Differences from the channel: there is no timeline here, so `stillness` (0 while a character moves, back to 1 within
 * 0.8 s) is a value the scene passes in (`calm`) instead of being read from the layer's animations; and the rig is a
 * set of part names from the generated rig module (src/art/rigs). Everything is a worklet.
 */
import { clamp, smooth } from './ease';
import { glanceAt } from './face';
import { rand, seedOf } from './seeded';

const TAU = Math.PI * 2;

export type PartName = 'mouth' | 'eyes' | 'legL' | 'legR' | 'armL' | 'armR' | 'head' | 'tail' | 'earL' | 'earR' | 'beakTop' | 'beakBottom' | 'beak' | 'tipL' | 'tipR';

export interface Parts {
  mouth: number; // 0 closed … 1 wide open
  blink: number; // 0 open … 1 closed
  legL: number; // degrees
  legR: number;
  armL: number;
  armR: number;
  head: number;
  tail: number;
  /** wing beat 0 (open, as drawn) … 1 (folded): the `pk-arm-*` parts as wings */
  flap: number;
  /** the open mouth's shape: 0 round (o, u) … 0.5 neutral … 1 wide (e, i, s) */
  mouthW: number;
  /** where the eyes look, −1 … 1 (right / down positive) */
  gazeX: number;
  gazeY: number;
  /** moods 0 … 1 (face.ts applyMood) */
  joy: number;
  wow: number;
  think: number;
  sleepy: number;
  sad: number;
  dizzy?: number;
  dizzyT?: number;
  /** app addition: wings held open in flight, 0 … 1 (a wing with a shoulder, anchors `wing`, spreads out and grows) */
  spread?: number;
  /** app addition: fast asleep — the eyes are drawn as closed arcs ‿ (face.ts sleepArc) instead of a squashed blink */
  asleep?: number;
  /** app addition (`pk-ear-*`): degrees, positive = drooping outwards, negative = perked up */
  earL?: number;
  earR?: number;
  /** app addition (`pk-arm-*-tip`): wing tips, degrees, following the wing a moment later */
  tipL?: number;
  tipR?: number;
}

export interface Pose {
  visible: boolean;
  /** where the character stands: the middle of its feet, in screen points */
  x: number;
  y: number;
  /** drawn size of the 100-unit picture box, in points */
  size: number;
  face: 1 | -1;
  sx: number;
  sy: number;
  rot: number;
  opacity: number;
  parts: Parts;
}

export function restParts(): Parts {
  'worklet';
  return {
    mouth: 0, blink: 0, legL: 0, legR: 0, armL: 0, armR: 0, head: 0, tail: 0, flap: 0, mouthW: 0.5,
    gazeX: 0, gazeY: 0, joy: 0, wow: 0, think: 0, sleepy: 0, sad: 0, dizzy: 0, dizzyT: 0, asleep: 0, earL: 0, earR: 0, tipL: 0, tipR: 0,
  };
}

export function restPose(x: number, y: number, size: number): Pose {
  'worklet';
  return { visible: true, x, y, size, face: 1, sx: 1, sy: 1, rot: 0, opacity: 1, parts: restParts() };
}

/** Wing kinds by library slug (pastelki frontend/src/video/model.ts WINGS, the ones this app uses). */
export const WINGS: Record<string, 'buzz' | 'flutter' | 'flap'> = { bee: 'buzz', butterfly: 'flutter', owl: 'flap' };

const BLINK_SLOT = 3.4;
/** app: a slower, softer blink for the eyelids — the lid comes down in 0.13 s (ease-in), rests 0.04 s, lifts in 0.2 s (ease-out) */
const BLINK_DOWN = 0.13;
const BLINK_HOLD = 0.04;
const BLINK_UP = 0.2;
const BLINK_LEN = BLINK_DOWN + BLINK_HOLD + BLINK_UP;

/** Natural blinks at seeded pseudo-random moments (one per 3.4 s slot, now and then a double blink): 0…1 closed. */
export function blinkAt(seed: number, t: number): number {
  'worklet';
  const bump = (x: number) => {
    if (x < 0 || x >= BLINK_LEN) return 0;
    if (x < BLINK_DOWN) {
      const u = x / BLINK_DOWN;
      return u * u * (3 - 2 * u);
    }
    if (x < BLINK_DOWN + BLINK_HOLD) return 1;
    const u = 1 - (x - BLINK_DOWN - BLINK_HOLD) / BLINK_UP;
    return u * u * (3 - 2 * u);
  };
  const n = Math.floor(t / BLINK_SLOT);
  let v = 0;
  for (let m = n - 1; m <= n; m++) {
    if (m < 0) continue;
    const t0 = m * BLINK_SLOT + 0.4 + 2.3 * rand(seed, m, 7);
    v = Math.max(v, bump(t - t0));
    if (rand(seed, m, 8) < 0.2) v = Math.max(v, bump(t - t0 - 0.46));
  }
  return v;
}

/** App addition: now and then one ear flicks (a soft 0.45 s twitch), −1 … 1 per ear. */
export function earTwitch(seed: number, t: number, side: number): number {
  'worklet';
  const SLOT = 4.7;
  const n = Math.floor(t / SLOT);
  let v = 0;
  for (let m = Math.max(0, n - 1); m <= n; m++) {
    if (rand(seed, m, 51 + side) > 0.32) continue;
    const u = t - (m * SLOT + 0.5 + 3.4 * rand(seed, m, 53 + side));
    if (u > 0 && u < 0.45) v = Math.sin((Math.PI * u) / 0.45) * (u < 0.15 ? 1 : 0.6 + 0.4 * Math.cos((Math.PI * (u - 0.15)) / 0.3));
  }
  return v;
}

export interface Life {
  /** the character's id: seeds its breathing and blinks (two sheep never breathe in step) */
  id: string;
  /** library slug (wings) */
  slug: string;
  /** 0 = still … 1 = normal life … 2 = lively */
  life: number;
  /** 1 = standing still (sway and weight shift on), 0 = moving (`stillness` in the channel engine) */
  calm: number;
  /** which parts the picture has */
  rig: Record<string, boolean>;
}

/** Options a scene passes to lifeIdle every frame (app addition; the channel reads them from its timeline). */
export interface LifeNow {
  /** overrides Life.calm: 1 standing still … 0 moving (walking in) */
  calm?: number;
  /** 0 awake … 1 fast asleep: slow, deep, uneven breathing; glances, sway and tail fade out */
  sleep?: number;
}

/** A slow sleeping breath, −1 … 1: a quicker breath in (40 %) and a long breath out, ≈ 4.6–5.4 s. */
export function sleepBreath(seed: number, t: number): number {
  'worklet';
  const period = 4.6 + 0.8 * rand(seed, 0, 21);
  const u = (((t / period + rand(seed, 0, 22)) % 1) + 1) % 1;
  return u < 0.4 ? -1 + 2 * smooth(0, 0.4, u) : 1 - 2 * smooth(0.4, 1, u);
}

/**
 * App addition: a slow weight shift every 7–11 s — the body moves its weight onto the other foot over 1.4 s
 * (a little sideways, a little lean), with a soft dip as it settles. −1 … 1, plus the dip 0 … 1.
 */
export function weightShift(seed: number, t: number): { w: number; dip: number } {
  'worklet';
  const SLOT = 9;
  const n = Math.floor(t / SLOT);
  const at = (m: number) => m * SLOT + 1 + 5 * rand(seed, m, 31);
  const val = (m: number) => (m < 0 ? 0 : (m % 2 ? 1 : -1) * (0.45 + 0.55 * rand(seed, m, 32)));
  // the shift of slot n starts at at(n); before that the body still holds slot n − 1's value
  let w: number;
  let dip = 0;
  if (t < at(n)) {
    const u = t - at(n - 1);
    w = val(n - 2) + (val(n - 1) - val(n - 2)) * smooth(0, 1.4, u);
    dip = u > 0 && u < 1.8 ? Math.sin((Math.PI * u) / 1.8) : 0;
  } else {
    const u = t - at(n);
    w = val(n - 1) + (val(n) - val(n - 1)) * smooth(0, 1.4, u);
    dip = u < 1.8 ? Math.sin((Math.PI * u) / 1.8) : 0;
  }
  return { w, dip };
}

/**
 * Life without effort: calm breathing, natural blinks (eyes as parts; otherwise a tiny squash), and when standing
 * still a slow weight shift and sway (head and tail too, when the picture has them). A pure function of t.
 * App additions (marked): the head follows the glances a little, a slow weight shift onto the other foot, an
 * uneven tail, a wing ruffle now and then, arms that breathe, a whole-body nod for pictures without a head, and
 * falling asleep (`now.sleep`): slow deep breaths, no glances, the sway almost gone.
 */
export function lifeIdle(s: Pose, l: Life, t: number, now?: LifeNow): void {
  'worklet';
  const life = clamp(l.life, 0, 2);
  if (!life || !s.visible) return;
  const sleep = clamp(now?.sleep ?? 0, 0, 1);
  const awake = 1 - sleep;
  const seed = seedOf(l.id);
  const ph = rand(seed, 0, 2) * TAU;
  const b = Math.sin((TAU * t) / (2.6 + 0.9 * rand(seed, 0, 1)) + ph);
  // app: asleep, the breath crossfades into a slow deep one (a blend, so the phase never jumps)
  const sb = sleep > 0 ? sleepBreath(seed, t) : 0;
  s.sy *= 1 + life * (0.016 * b * awake + 0.024 * sb * sleep);
  s.sx *= 1 - life * (0.007 * b * awake + 0.01 * sb * sleep);
  if (sleep > 0 && l.rig.head) s.parts.head += 1.6 * sb * sleep * life;
  const bl = awake > 0.5 ? blinkAt(seed, t) : 0;
  if (bl) {
    if (l.rig.eyes) s.parts.blink = Math.max(s.parts.blink, bl);
    else {
      s.sy *= 1 - 0.018 * life * bl;
      s.sx *= 1 + 0.01 * life * bl;
    }
  }
  // app: ears flick now and then and breathe a little; asleep they rest
  if (l.rig.earL || l.rig.earR) {
    s.parts.earL = (s.parts.earL ?? 0) - 9 * earTwitch(seed, t, 0) * awake * life + 1.2 * b * life;
    s.parts.earR = (s.parts.earR ?? 0) - 9 * earTwitch(seed, t, 1) * awake * life + 1.2 * b * life;
  }
  if (l.rig.eyes) {
    const gl = glanceAt(seed, t);
    const busy = s.parts.gazeX || s.parts.gazeY ? 0.4 : 1;
    const k = busy * Math.min(1, life) * awake;
    s.parts.gazeX += gl.x * k;
    s.parts.gazeY += gl.y * k;
    // app: the head follows a glance a little, a moment later (its own glance track, delayed 0.15 s)
    if (l.rig.head) {
      const lag = glanceAt(seed, t - 0.15);
      s.parts.head += (lag.x * 5 + lag.y * 3) * k;
    }
  }
  const calm = clamp(now?.calm ?? l.calm, 0, 1);
  const wings = WINGS[l.slug];
  if (wings && (l.rig.armL || l.rig.armR)) {
    const hz = wings === 'buzz' ? 6 : wings === 'flutter' ? 1.6 : 2.4;
    const sitting = wings === 'buzz' ? 0.5 : wings === 'flutter' ? 0.35 : 0;
    // a bird's flight (`flap`) is driven by the trip (acting.ts travel); insects buzz when moving
    const amt = (sitting * awake + (wings === 'flap' ? 0 : (1 - sitting) * (1 - calm))) * Math.min(1, life);
    if (amt > 0.01) s.parts.flap = Math.max(s.parts.flap, amt * (0.5 + 0.5 * Math.sin(TAU * hz * t + ph)));
    // app: a sitting bird ruffles its wings now and then (a slow half-beat, once per slot)
    if (wings === 'flap' && calm > 0.5) {
      const m = Math.floor(t / 7.5);
      const u = t - (m * 7.5 + 2 + 3 * rand(seed, m, 41));
      if (rand(seed, m, 42) < 0.6 && u > 0 && u < 1.1) s.parts.flap = Math.max(s.parts.flap, 0.35 * Math.sin((Math.PI * u) / 1.1) * awake);
    }
  } else if (l.rig.armL || l.rig.armR) {
    // app: arms breathe with the body (a degree or two, out on the breath in)
    s.parts.armL -= 1.8 * b * awake * life;
    s.parts.armR += 1.8 * b * awake * life;
  }
  const still = calm * life * (1 - 0.85 * sleep);
  if (still <= 0) return;
  s.rot += Math.sin((TAU * t) / (5.2 + 1.6 * rand(seed, 0, 3)) + ph * 1.7) * 1.1 * still;
  s.x += Math.sin((TAU * t) / (6.5 + 2 * rand(seed, 0, 4)) + ph) * s.size * 0.006 * still;
  // app: the weight goes onto the other foot now and then, with a soft dip
  const ws = weightShift(seed, t);
  s.x += ws.w * s.size * 0.007 * still;
  s.rot += ws.w * 0.8 * still;
  s.sy *= 1 - 0.008 * ws.dip * still;
  if (l.rig.head) s.parts.head += Math.sin((TAU * t) / (4.1 + rand(seed, 0, 5)) + ph) * 2.5 * still;
  // app: no head part — the whole body nods and tilts slowly instead
  else s.rot += Math.sin((TAU * t) / (4.4 + rand(seed, 0, 5)) + ph * 0.7) * 0.9 * still;
  if (l.rig.tail) {
    // app: an uneven, lazy tail (two slow waves; channel: one 1.9 s wave)
    const w = 0.75 * Math.sin((TAU * t) / 1.9 + ph) + 0.25 * Math.sin((TAU * t) / 3.3 + ph * 2.3);
    s.parts.tail += w * 7 * still;
  }
}

/**
 * Gusts of wind, the same for everything at a time (so the grass and the characters move together): 0 between gusts
 * … 1 at a gust's peak, one soft gust per `period` seconds (pastelki anims.ts `gustAt`; the meadow uses GUST = 2.6).
 */
export function gustAt(t: number, period: number): number {
  'worklet';
  const u = (((t / Math.max(0.3, period)) % 1) + 1) % 1;
  return u < 0.4 ? smooth(0, 1, u / 0.4) : 1 - smooth(0, 1, (u - 0.4) / 0.6);
}

/** a little flutter in the wind: whole cycles per gust period, never faster than 2 Hz (anims.ts `flutterAt`) */
export function flutterAt(t: number, period: number): number {
  'worklet';
  const n = Math.max(1, Math.floor(Math.max(0.3, period) * 1.8));
  return Math.sin((TAU * n * t) / Math.max(0.3, period));
}

/** one gust every GUST seconds on the meadow (pastelki render/scenes/wind.ts) */
export const GUST = 2.6;

/** The breathing period (seconds) and phase of a character — the same numbers `lifeIdle` uses. */
export function breathOf(id: string): { period: number; phase: number } {
  'worklet';
  const seed = seedOf(id);
  return { period: 2.6 + 0.9 * rand(seed, 0, 1), phase: rand(seed, 0, 2) * TAU };
}

/**
 * App addition (docs/CONCEPT.md → Nastrój): the environment breathes with a character, on a cycle twice as long as
 * its breath (≈ 5–7 s): every other in-breath of the character lands on the top of the environment's swell.
 * −1 … 1.
 */
export function worldBreath(id: string, t: number): number {
  'worklet';
  const { period, phase } = breathOf(id);
  return Math.sin(((TAU * t) / period + phase) / 2 + Math.PI / 4);
}
