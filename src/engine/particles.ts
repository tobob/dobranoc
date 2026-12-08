/**
 * Gentle particles — ported from the channel's video engine (pastelki frontend/src/video/particles.ts).
 * An emitter lets out `rate` particles per second; particle i is born at start + i/rate and its whole look comes from
 * a seeded PRNG (seeded.ts), so every particle is a pure function of (emitter, index, t). Slow, softly fading in and
 * out, never flashing; capped per emitter (MAX_PER_EMITTER) and per frame (MAX_TOTAL), exactly like the channel.
 *
 * Ported kinds: `sparkles` and `notes` (same numbers as the channel). New for the app: `fireflies` — soft warm
 * dots that drift slowly and glow up and down at 0.3 Hz (far below anything that reads as flicker) — and `motes`,
 * tiny specks of light dust floating slowly in the sun and moon rays (docs/CONCEPT.md → Nastrój).
 * Drawing: ParticleLayer.tsx (a pool of soft discs).
 */
import { smooth } from './ease';
import { rand, randIn, seedOf } from './seeded';

export type ParticleType = 'sparkles' | 'notes' | 'fireflies' | 'motes';
export type Shape = 'sparkle' | 'note' | 'firefly' | 'mote';

export interface Particle {
  shape: Shape;
  x: number;
  y: number;
  /** drawn size in points (the shape's 100-unit box) */
  size: number;
  rot: number;
  o: number;
  color: string;
}

/** An emitter over a screen rectangle (where particles are born), from `start` for `dur` seconds. */
export interface Emitter {
  id: string;
  type: ParticleType;
  start: number;
  dur: number;
  /** particles per second */
  rate: number;
  /** size multiplier */
  size?: number;
  area: { x: number; y: number; w: number; h: number };
}

export const MAX_PER_EMITTER = 40;
export const MAX_TOTAL = 160;

// Pastelki palette (pastelki /api/library → palette)
const C = { yellow: '#F6C945', blue: '#4A90D9', green: '#5BB36A', purple: '#9B6BC9', pink: '#F29BB8', sunSoft: '#FBE59E', sunTint: '#FEF6D8' };

interface Spec {
  shape: Shape;
  /** base size in px for a 1080-px short side (channel numbers) */
  size: number;
  life: [number, number];
  colors: string[];
}

const SPECS: Record<ParticleType, Spec> = {
  sparkles: { shape: 'sparkle', size: 58, life: [1.3, 2.0], colors: [C.yellow, C.pink, C.yellow, C.blue, C.purple] },
  notes: { shape: 'note', size: 76, life: [2.4, 3.0], colors: [C.purple, C.blue, C.green, C.pink] },
  fireflies: { shape: 'firefly', size: 30, life: [4.5, 6.5], colors: [C.sunSoft, C.sunTint, C.yellow] },
  motes: { shape: 'mote', size: 14, life: [6, 9], colors: [C.sunTint, C.sunSoft, '#FFFCF6'] },
};

const TAU = Math.PI * 2;

/** One particle at age `age` (seconds) or null when it is not alive. */
function particle(type: ParticleType, seed: number, i: number, age: number, e: Emitter, scale: number): Particle | null {
  'worklet';
  const S = SPECS[type];
  const r = (j: number) => rand(seed, i, j);
  const life = randIn(seed, i, 1, S.life[0], S.life[1]);
  if (age < 0 || age >= life) return null;
  const u = age / life;
  let x = 0;
  let y = 0;
  let rot = 0;
  let k = randIn(seed, i, 2, 0.7, 1.2);
  let o = smooth(0, 0.15, u) * (1 - smooth(0.7, 1, u));
  const ph = r(3) * TAU;
  const x0 = e.area.x + r(4) * e.area.w;
  const y0 = e.area.y + r(5) * e.area.h;
  switch (type) {
    case 'sparkles':
      // swells and shrinks once (≈ 0.6 Hz — a twinkle, never a flicker)
      k *= Math.sin(Math.PI * u);
      o = Math.min(1, Math.sin(Math.PI * u) * 1.4);
      y = -22 * scale * age;
      rot = (r(6) - 0.5) * 80 * u;
      break;
    case 'notes':
      y = -randIn(seed, i, 6, 170, 270) * scale * (1 - (1 - u) ** 1.6);
      x = Math.sin(TAU * 0.45 * age + ph) * 22 * scale + (r(7) < 0.5 ? -1 : 1) * 60 * scale * u;
      rot = Math.sin(TAU * 0.4 * age + ph) * 16;
      k *= 0.55 + 0.45 * smooth(0, 0.3, u);
      break;
    case 'fireflies':
      // a slow wander up and aside, glowing softly up and down (0.3 Hz)
      x = Math.sin(TAU * 0.12 * age + ph) * 46 * scale;
      y = -14 * scale * age + Math.sin(TAU * 0.19 * age + ph * 1.3) * 18 * scale;
      o = smooth(0, 0.2, u) * (1 - smooth(0.75, 1, u)) * (0.6 + 0.4 * Math.sin(TAU * 0.3 * age + ph));
      break;
    case 'motes':
      // dust in a light shaft: drifts down-wind very slowly, sways, half transparent
      x = 9 * scale * age + Math.sin(TAU * 0.08 * age + ph) * 30 * scale;
      y = -5 * scale * age + Math.sin(TAU * 0.11 * age + ph * 1.7) * 16 * scale;
      o = 0.7 * smooth(0, 0.25, u) * (1 - smooth(0.7, 1, u));
      break;
  }
  const size = S.size * scale * k * (e.size ?? 1);
  if (size < 0.5 || o <= 0.01) return null;
  return { shape: S.shape, x: x0 + x, y: y0 + y, size, rot, o, color: S.colors[Math.floor(r(10) * S.colors.length)]! };
}

/** Every particle alive at `t`. `short` = the window's shorter side (sizes follow the channel's 1080-px numbers). */
export function particlesAt(emitters: Emitter[], t: number, short: number): Particle[] {
  'worklet';
  const out: Particle[] = [];
  const scale = short / 1080;
  for (const e of emitters) {
    if (t < e.start) continue;
    const L = SPECS[e.type].life[1];
    const rate = Math.max(0, Math.min(e.rate, (MAX_PER_EMITTER - 1) / L));
    if (rate <= 0) continue;
    const seed = seedOf(e.id);
    const end = e.start + Math.max(0.01, e.dur);
    const iMin = Math.max(0, Math.ceil((t - L - e.start) * rate));
    const iMax = Math.floor((Math.min(t, end - 1e-6) - e.start) * rate);
    for (let i = iMin; i <= iMax && out.length < MAX_TOTAL; i++) {
      const q = particle(e.type, seed, i, t - (e.start + i / rate), e, scale);
      if (q) out.push(q);
    }
  }
  return out;
}

/** The channel's sparkle and note outlines (SHAPES_SVG) in a 100-unit box — not drawn yet (ParticleLayer draws soft discs). */
export const SHAPE_PATHS = {
  sparkle: 'M0-50C5-14 14-5 50 0C14 5 5 14 0 50C-5 14-14 5-50 0C-14-5-5-14 0-50Z',
  note: 'M4 24V-44C20-38 32-28 28-6C24-20 16-24 4-26',
} as const;
