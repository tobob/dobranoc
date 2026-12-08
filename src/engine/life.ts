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

export type PartName = 'mouth' | 'eyes' | 'legL' | 'legR' | 'armL' | 'armR' | 'head' | 'tail';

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
  /** app addition: fast asleep — the eyes are drawn as closed arcs ‿ (face.ts sleepArc) instead of a squashed blink */
  asleep?: number;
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
    gazeX: 0, gazeY: 0, joy: 0, wow: 0, think: 0, sleepy: 0, sad: 0, dizzy: 0, dizzyT: 0, asleep: 0,
  };
}

export function restPose(x: number, y: number, size: number): Pose {
  'worklet';
  return { visible: true, x, y, size, face: 1, sx: 1, sy: 1, rot: 0, opacity: 1, parts: restParts() };
}

/** Wing kinds by library slug (pastelki frontend/src/video/model.ts WINGS, the ones this app uses). */
export const WINGS: Record<string, 'buzz' | 'flutter' | 'flap'> = { bee: 'buzz', butterfly: 'flutter', owl: 'flap' };

const BLINK_SLOT = 3.4;
const BLINK_LEN = 0.17;

/** Natural blinks at seeded pseudo-random moments (one per 3.4 s slot, now and then a double blink): 0…1 closed. */
export function blinkAt(seed: number, t: number): number {
  'worklet';
  const bump = (x: number) => (x >= 0 && x < BLINK_LEN ? Math.sin((Math.PI * x) / BLINK_LEN) : 0);
  const n = Math.floor(t / BLINK_SLOT);
  let v = 0;
  for (let m = n - 1; m <= n; m++) {
    if (m < 0) continue;
    const t0 = m * BLINK_SLOT + 0.4 + 2.3 * rand(seed, m, 7);
    v = Math.max(v, bump(t - t0));
    if (rand(seed, m, 8) < 0.2) v = Math.max(v, bump(t - t0 - 0.34));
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

/**
 * Life without effort: calm breathing, natural blinks (eyes as parts; otherwise a tiny squash), and when standing
 * still a slow weight shift and sway (head and tail too, when the picture has them). A pure function of t.
 */
export function lifeIdle(s: Pose, l: Life, t: number): void {
  'worklet';
  const life = clamp(l.life, 0, 2);
  if (!life || !s.visible) return;
  const seed = seedOf(l.id);
  const ph = rand(seed, 0, 2) * TAU;
  const b = Math.sin((TAU * t) / (2.6 + 0.9 * rand(seed, 0, 1)) + ph);
  s.sy *= 1 + 0.016 * life * b;
  s.sx *= 1 - 0.007 * life * b;
  const bl = blinkAt(seed, t);
  if (bl) {
    if (l.rig.eyes) s.parts.blink = Math.max(s.parts.blink, bl);
    else {
      s.sy *= 1 - 0.018 * life * bl;
      s.sx *= 1 + 0.01 * life * bl;
    }
  }
  if (l.rig.eyes) {
    const gl = glanceAt(seed, t);
    const busy = s.parts.gazeX || s.parts.gazeY ? 0.4 : 1;
    s.parts.gazeX += gl.x * busy * Math.min(1, life);
    s.parts.gazeY += gl.y * busy * Math.min(1, life);
  }
  const calm = clamp(l.calm, 0, 1);
  const wings = WINGS[l.slug];
  if (wings && (l.rig.armL || l.rig.armR)) {
    const hz = wings === 'buzz' ? 6 : wings === 'flutter' ? 1.6 : 2.4;
    const sitting = wings === 'buzz' ? 0.5 : wings === 'flutter' ? 0.35 : 0;
    const amt = (sitting + (1 - sitting) * (1 - calm)) * Math.min(1, life);
    if (amt > 0.01) s.parts.flap = Math.max(s.parts.flap, amt * (0.5 + 0.5 * Math.sin(TAU * hz * t + ph)));
  }
  const still = calm * life;
  if (still <= 0) return;
  s.rot += Math.sin((TAU * t) / (5.2 + 1.6 * rand(seed, 0, 3)) + ph * 1.7) * 1.1 * still;
  s.x += Math.sin((TAU * t) / (6.5 + 2 * rand(seed, 0, 4)) + ph) * s.size * 0.006 * still;
  if (l.rig.head) s.parts.head += Math.sin((TAU * t) / (4.1 + rand(seed, 0, 5)) + ph) * 2.5 * still;
  if (l.rig.tail) s.parts.tail += Math.sin((TAU * t) / 1.9 + ph) * 7 * still;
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
