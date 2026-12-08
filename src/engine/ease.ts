/**
 * Easing curves — ported from the channel's video engine (pastelki frontend/src/video/anims.ts, `ease`,
 * `springEase`), so a move in the app has the same feel as the same move in a video.
 */
export type Ease = 'linear' | 'inOut' | 'out' | 'in' | 'back' | 'sine' | 'spring' | 'anticipate';

/**
 * Damped spring step response (a mass on a spring let go towards 1): `zeta` = damping ratio (< 1 bounces),
 * `cycles` = wobbles over the whole move. Corrected so it lands exactly on 1 at x = 1.
 */
export function springEase(x: number, zeta = 0.42, cycles = 2.2): number {
  'worklet';
  const t = Math.min(1, Math.max(0, x));
  const w = 2 * Math.PI * cycles;
  const z = Math.min(0.99, Math.max(0.05, zeta));
  const wd = w * Math.sqrt(1 - z * z);
  const raw = (u: number) => 1 - Math.exp(-z * w * u) * (Math.cos(wd * u) + ((z * w) / wd) * Math.sin(wd * u));
  return raw(t) + (1 - raw(1)) * t;
}

const ANT = 1.2;

export function ease(e: Ease, x: number): number {
  'worklet';
  const t = Math.min(1, Math.max(0, x));
  switch (e) {
    case 'linear':
      return t;
    case 'in':
      return t * t * t;
    case 'out':
      return 1 - (1 - t) ** 3;
    case 'inOut':
      return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    case 'back': {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
    }
    case 'sine':
      return 0.5 - 0.5 * Math.cos(Math.PI * t);
    case 'spring':
      return springEase(t);
    case 'anticipate': {
      if (t < 0.5) {
        const u = 2 * t;
        return 0.5 * ((ANT + 1) * u * u * u - ANT * u * u);
      }
      return 0.5 + 0.5 * (1 - (1 - (2 * t - 1)) ** (ANT + 3));
    }
    default:
      return t;
  }
}

/** 0 … 1 smoothstep of x between a and b (the engine's `smooth`). */
export function smooth(a: number, b: number, x: number): number {
  'worklet';
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

export function clamp(x: number, a: number, b: number): number {
  'worklet';
  return Math.min(b, Math.max(a, x));
}
