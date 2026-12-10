/**
 * Tonight's goodnight sky (Bob, 2026-12-09: "jaw-dropping, still calming, and a bit different every evening").
 *
 * A night picks one designed "sky mood" — a coherent art direction, never random chaos — and varies it within the
 * brand tokens: the palette variant, the moon's pose, the camera's drift on the rise, the reveal order and, now and
 * then, a rare special (a soft comet, or constellations in the shapes of tonight's animals).
 *
 * How a night picks: the mood comes from the date — the moods are dealt like cards, one per day in a shuffled order
 * per round (snow joins in December–February), so two evenings in a row never get the same mood; everything else is
 * seeded by the date plus the animals met tonight, so a different set of friends makes a different sky. Pure: the
 * same date and animals always give the same sky.
 *
 * DEV: `-dobranocSky <mood>` forces a mood, `-dobranocSkySpecial comet|constellations|none` a special,
 * `-dobranocSkyVariant 0|1|2` a palette variant.
 */
import { Platform, Settings } from 'react-native';

import { ACCENTS, CREAM, INK } from '@/constants/ui';
import { rand, seedOf } from '@/engine';

import { mix } from './color';
import { hasConstellation } from './constellations';

export type MoodId = 'nebula' | 'aurora' | 'meteors' | 'moonrise' | 'cloudsea' | 'milkyway' | 'snow';
export type Special = 'none' | 'comet' | 'constellations';
export const MOODS: MoodId[] = ['nebula', 'aurora', 'meteors', 'moonrise', 'cloudsea', 'milkyway', 'snow'];

export const TEAL = mix(ACCENTS.sky.DEFAULT, ACCENTS.leaf.DEFAULT, 0.45);
export const TEAL_SOFT = mix(ACCENTS.sky.soft, ACCENTS.leaf.soft, 0.45);

/** a mood's colours: the sky (zenith → horizon), the horizon glow, two light accents and the cloud/hill tones */
export interface SkyPalette {
  sky: [string, string, string];
  glow: string;
  a: string;
  b: string;
  cloudTop: string;
  cloudLow: string;
}

export interface SkyPlan {
  mood: MoodId;
  special: Special;
  /** the palette variant index (0…2) */
  variant: number;
  palette: SkyPalette;
  /** the seed of every seeded detail (star field, cloud shapes, meteors) */
  seed: number;
  /** the moon's pose in the final sky: centre (fractions of W, H), size (fraction of the short side), tilt (rad) */
  moon: { x: number; y: number; size: number; rot: number };
  /** the camera's sideways drift on the rise (−1 … 1) */
  drift: number;
  /** the stars fill in before the mood's big layer, or the other way round */
  starsFirst: boolean;
  /** where the first star lights up (fractions of W, H) */
  first: { x: number; y: number };
  /** tonight's animals (for the constellations) */
  animals: string[];
}

const deepBlue = mix(INK.deep, ACCENTS.sky.deep, 0.32);
const deepPlum = mix(INK.deep, ACCENTS.plum.deep, 0.3);
const deepTeal = mix(INK.deep, TEAL, 0.28);

/** palette variants per mood (tokens and their mixes only; darkest = ink-tinted, lightest = tints — never black or white) */
const PALETTES: Record<MoodId, SkyPalette[]> = {
  nebula: [
    { sky: [deepBlue, mix(INK.DEFAULT, ACCENTS.plum.deep, 0.3), mix(ACCENTS.plum.deep, ACCENTS.rose.deep, 0.5)], glow: ACCENTS.rose.soft, a: TEAL_SOFT, b: ACCENTS.rose.soft, cloudTop: mix(ACCENTS.rose.soft, ACCENTS.plum.soft, 0.4), cloudLow: mix(ACCENTS.plum.DEFAULT, INK.DEFAULT, 0.45) },
    { sky: [deepPlum, mix(INK.DEFAULT, ACCENTS.rose.deep, 0.3), mix(ACCENTS.rose.deep, ACCENTS.peach.deep, 0.4)], glow: ACCENTS.peach.soft, a: ACCENTS.rose.soft, b: ACCENTS.peach.soft, cloudTop: mix(ACCENTS.peach.soft, ACCENTS.rose.soft, 0.5), cloudLow: mix(ACCENTS.rose.deep, INK.DEFAULT, 0.5) },
    { sky: [deepTeal, mix(INK.DEFAULT, ACCENTS.sky.deep, 0.35), mix(ACCENTS.plum.deep, ACCENTS.sky.deep, 0.4)], glow: ACCENTS.plum.soft, a: TEAL_SOFT, b: ACCENTS.plum.soft, cloudTop: mix(ACCENTS.plum.soft, ACCENTS.sky.soft, 0.4), cloudLow: mix(ACCENTS.plum.deep, INK.DEFAULT, 0.5) },
  ],
  aurora: [
    { sky: [deepBlue, mix(INK.deep, ACCENTS.sky.deep, 0.42), mix(INK.deep, TEAL, 0.4)], glow: TEAL_SOFT, a: mix(ACCENTS.leaf.DEFAULT, ACCENTS.leaf.soft, 0.55), b: ACCENTS.plum.soft, cloudTop: mix(TEAL_SOFT, ACCENTS.plum.soft, 0.5), cloudLow: mix(INK.deep, TEAL, 0.3) },
    { sky: [deepPlum, mix(INK.deep, ACCENTS.leaf.deep, 0.3), mix(INK.DEFAULT, ACCENTS.sky.deep, 0.35)], glow: ACCENTS.leaf.soft, a: ACCENTS.leaf.soft, b: ACCENTS.rose.soft, cloudTop: mix(ACCENTS.leaf.soft, ACCENTS.rose.soft, 0.4), cloudLow: mix(INK.deep, ACCENTS.leaf.deep, 0.35) },
    { sky: [deepBlue, mix(INK.deep, ACCENTS.plum.deep, 0.4), mix(INK.DEFAULT, TEAL, 0.35)], glow: ACCENTS.plum.soft, a: TEAL_SOFT, b: mix(ACCENTS.plum.soft, ACCENTS.rose.soft, 0.4), cloudTop: mix(ACCENTS.plum.soft, TEAL_SOFT, 0.4), cloudLow: mix(INK.deep, ACCENTS.plum.deep, 0.35) },
  ],
  meteors: [
    { sky: [deepBlue, mix(INK.DEFAULT, ACCENTS.plum.deep, 0.3), mix(ACCENTS.plum.DEFAULT, ACCENTS.peach.deep, 0.35)], glow: ACCENTS.peach.soft, a: ACCENTS.sun.tint, b: ACCENTS.rose.soft, cloudTop: mix(ACCENTS.peach.soft, ACCENTS.plum.soft, 0.5), cloudLow: mix(ACCENTS.plum.deep, INK.DEFAULT, 0.5) },
    { sky: [deepPlum, mix(INK.DEFAULT, ACCENTS.sky.deep, 0.3), mix(ACCENTS.sky.deep, ACCENTS.plum.DEFAULT, 0.5)], glow: ACCENTS.sky.soft, a: ACCENTS.sky.tint, b: ACCENTS.plum.soft, cloudTop: mix(ACCENTS.sky.soft, ACCENTS.plum.soft, 0.5), cloudLow: mix(ACCENTS.sky.deep, INK.DEFAULT, 0.55) },
    { sky: [deepTeal, mix(INK.DEFAULT, ACCENTS.plum.deep, 0.35), mix(ACCENTS.rose.deep, ACCENTS.plum.DEFAULT, 0.45)], glow: ACCENTS.rose.soft, a: ACCENTS.sun.tint, b: TEAL_SOFT, cloudTop: mix(ACCENTS.rose.soft, ACCENTS.plum.soft, 0.5), cloudLow: mix(ACCENTS.rose.deep, INK.DEFAULT, 0.55) },
  ],
  moonrise: [
    { sky: [deepPlum, mix(INK.DEFAULT, ACCENTS.sky.deep, 0.35), mix(ACCENTS.sky.DEFAULT, ACCENTS.plum.DEFAULT, 0.55)], glow: ACCENTS.sun.soft, a: ACCENTS.sun.tint, b: ACCENTS.rose.soft, cloudTop: mix(ACCENTS.sun.tint, ACCENTS.rose.soft, 0.5), cloudLow: mix(ACCENTS.plum.deep, INK.DEFAULT, 0.45) },
    { sky: [deepBlue, mix(INK.DEFAULT, ACCENTS.plum.deep, 0.35), mix(ACCENTS.rose.DEFAULT, ACCENTS.plum.DEFAULT, 0.5)], glow: ACCENTS.rose.soft, a: ACCENTS.sun.tint, b: ACCENTS.peach.soft, cloudTop: mix(ACCENTS.peach.soft, ACCENTS.rose.soft, 0.5), cloudLow: mix(ACCENTS.rose.deep, INK.DEFAULT, 0.5) },
    { sky: [deepTeal, mix(INK.DEFAULT, TEAL, 0.3), mix(TEAL, ACCENTS.sky.soft, 0.4)], glow: ACCENTS.sky.tint, a: ACCENTS.sun.tint, b: TEAL_SOFT, cloudTop: mix(ACCENTS.sky.tint, TEAL_SOFT, 0.4), cloudLow: mix(INK.deep, TEAL, 0.4) },
  ],
  cloudsea: [
    { sky: [deepBlue, mix(INK.soft, ACCENTS.sky.deep, 0.4), mix(ACCENTS.plum.soft, ACCENTS.sky.DEFAULT, 0.45)], glow: ACCENTS.sky.tint, a: ACCENTS.sun.tint, b: ACCENTS.plum.soft, cloudTop: mix(ACCENTS.plum.tint, ACCENTS.sky.soft, 0.4), cloudLow: mix(ACCENTS.plum.DEFAULT, ACCENTS.sky.deep, 0.5) },
    { sky: [deepPlum, mix(INK.soft, ACCENTS.plum.deep, 0.4), mix(ACCENTS.rose.soft, ACCENTS.plum.DEFAULT, 0.5)], glow: ACCENTS.rose.tint, a: ACCENTS.sun.tint, b: ACCENTS.rose.soft, cloudTop: mix(ACCENTS.rose.tint, ACCENTS.plum.soft, 0.4), cloudLow: mix(ACCENTS.plum.deep, ACCENTS.rose.deep, 0.4) },
    { sky: [deepTeal, mix(INK.soft, TEAL, 0.35), mix(TEAL_SOFT, ACCENTS.plum.soft, 0.5)], glow: ACCENTS.leaf.tint, a: ACCENTS.sun.tint, b: TEAL_SOFT, cloudTop: mix(ACCENTS.sky.tint, TEAL_SOFT, 0.4), cloudLow: mix(TEAL, ACCENTS.plum.deep, 0.55) },
  ],
  milkyway: [
    { sky: [deepPlum, mix(INK.DEFAULT, ACCENTS.plum.deep, 0.28), mix(ACCENTS.plum.deep, ACCENTS.peach.deep, 0.4)], glow: ACCENTS.peach.soft, a: ACCENTS.rose.soft, b: TEAL_SOFT, cloudTop: mix(ACCENTS.peach.soft, ACCENTS.plum.soft, 0.5), cloudLow: mix(INK.deep, ACCENTS.plum.deep, 0.4) },
    { sky: [deepBlue, mix(INK.DEFAULT, ACCENTS.sky.deep, 0.3), mix(ACCENTS.plum.DEFAULT, ACCENTS.rose.deep, 0.45)], glow: ACCENTS.rose.soft, a: ACCENTS.plum.soft, b: ACCENTS.sun.soft, cloudTop: mix(ACCENTS.rose.soft, ACCENTS.plum.soft, 0.5), cloudLow: mix(INK.deep, ACCENTS.sky.deep, 0.4) },
    { sky: [deepTeal, mix(INK.DEFAULT, ACCENTS.plum.deep, 0.3), mix(TEAL, ACCENTS.plum.DEFAULT, 0.5)], glow: TEAL_SOFT, a: ACCENTS.rose.soft, b: TEAL_SOFT, cloudTop: mix(TEAL_SOFT, ACCENTS.plum.soft, 0.5), cloudLow: mix(INK.deep, TEAL, 0.35) },
  ],
  snow: [
    { sky: [deepBlue, mix(INK.soft, ACCENTS.sky.deep, 0.35), mix(ACCENTS.sky.soft, ACCENTS.plum.soft, 0.5)], glow: ACCENTS.sky.tint, a: CREAM[200], b: ACCENTS.plum.soft, cloudTop: mix(CREAM[200], ACCENTS.sky.tint, 0.5), cloudLow: mix(ACCENTS.sky.DEFAULT, ACCENTS.plum.DEFAULT, 0.5) },
    { sky: [deepPlum, mix(INK.soft, ACCENTS.plum.deep, 0.35), mix(ACCENTS.rose.soft, ACCENTS.sky.soft, 0.5)], glow: ACCENTS.rose.tint, a: CREAM[200], b: ACCENTS.rose.soft, cloudTop: mix(CREAM[200], ACCENTS.rose.tint, 0.5), cloudLow: mix(ACCENTS.plum.DEFAULT, ACCENTS.sky.deep, 0.5) },
    { sky: [deepTeal, mix(INK.soft, TEAL, 0.3), mix(ACCENTS.sky.soft, TEAL_SOFT, 0.5)], glow: ACCENTS.leaf.tint, a: CREAM[200], b: TEAL_SOFT, cloudTop: mix(CREAM[200], ACCENTS.sky.tint, 0.4), cloudLow: mix(TEAL, ACCENTS.sky.deep, 0.5) },
  ],
};

/** the moon's poses per mood (final sky): a few designed spots, never under the speech bubble's centre */
const MOON_POSES: Record<MoodId, { x: number; y: number; size: number }[]> = {
  nebula: [{ x: 0.3, y: 0.17, size: 0.24 }, { x: 0.74, y: 0.2, size: 0.22 }, { x: 0.5, y: 0.14, size: 0.2 }],
  aurora: [{ x: 0.74, y: 0.16, size: 0.2 }, { x: 0.26, y: 0.18, size: 0.2 }],
  meteors: [{ x: 0.28, y: 0.2, size: 0.22 }, { x: 0.76, y: 0.62, size: 0.2 }],
  moonrise: [{ x: 0.5, y: 0.5, size: 0.52 }, { x: 0.42, y: 0.52, size: 0.48 }, { x: 0.58, y: 0.5, size: 0.5 }],
  cloudsea: [{ x: 0.5, y: 0.22, size: 0.26 }, { x: 0.36, y: 0.24, size: 0.26 }, { x: 0.64, y: 0.24, size: 0.26 }],
  milkyway: [{ x: 0.78, y: 0.66, size: 0.2 }, { x: 0.22, y: 0.64, size: 0.2 }],
  snow: [{ x: 0.7, y: 0.18, size: 0.24 }, { x: 0.3, y: 0.18, size: 0.24 }],
};

const DAY = 86400000;
/** days since 1970 of an evening date `YYYY-MM-DD` */
function dayOf(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return Math.floor(Date.UTC(y || 2026, (m || 1) - 1, d || 1) / DAY);
}

/** the moods of the round that holds `day`, shuffled by the round's number */
function roundOf(day: number, winter: boolean): { order: MoodId[]; i: number } {
  const set = MOODS.filter((m) => m !== 'snow' || winter);
  const n = set.length;
  const r = Math.floor(day / n);
  const order = [...set];
  for (let k = n - 1; k > 0; k--) {
    const j = Math.floor(rand(4111, r, k) * (k + 1));
    [order[k], order[j]] = [order[j]!, order[k]!];
  }
  return { order, i: day - r * n };
}
function rawMood(day: number, winter: boolean): MoodId {
  const { order, i } = roundOf(day, winter);
  return order[i]!;
}
const winterDay = (day: number) => [12, 1, 2].includes(new Date(day * DAY).getUTCMonth() + 1);
/** the first evening of the deal (2024-01-01); the chain of evenings is walked from here */
const DEAL_START = 19723;
/** the moods dealt so far, from DEAL_START on (index = day − DEAL_START) */
const chain: MoodId[] = [];
/**
 * The mood of an evening: dealt from the round, and never the same as the evening before. The evening before may
 * itself have been moved on (or sit in another month, where snow joins or leaves the deck), so the chain of evenings is
 * walked from the start of the deal (and kept): a dealt mood that repeats yesterday's takes the next card of its round.
 */
export function moodOf(date: string): MoodId {
  const day = dayOf(date);
  if (day <= DEAL_START) return rawMood(day, winterDay(day));
  if (!chain.length) chain.push(rawMood(DEAL_START, winterDay(DEAL_START)));
  for (let d = DEAL_START + chain.length; d <= day; d++) {
    const prev = chain[chain.length - 1];
    const winter = winterDay(d);
    let m = rawMood(d, winter);
    if (m === prev) {
      const { order, i } = roundOf(d, winter);
      m = order[(i + 1) % order.length]!;
    }
    chain.push(m);
  }
  return chain[day - DEAL_START]!;
}

const devArg = (k: string) => (__DEV__ && Platform.OS === 'ios' ? (Settings.get(k) as string | undefined) : undefined);

/** tonight's sky from the evening date and the animals met tonight (DEV launch args can force any part) */
export function pickSky(date: string, animals: string[]): SkyPlan {
  const forced = devArg('dobranocSky') as MoodId | undefined;
  const mood = forced && MOODS.includes(forced) ? forced : moodOf(date);
  const met = [...new Set(animals)].sort();
  const seed = (seedOf(date) ^ seedOf(met.join(','))) >>> 0;
  const r = (j: number) => rand(seed, 0, j);
  const pals = PALETTES[mood];
  const vArg = Number(devArg('dobranocSkyVariant'));
  const variant = vArg >= 0 && vArg < pals.length && devArg('dobranocSkyVariant') != null ? vArg : Math.floor(r(1) * pals.length);
  const poses = MOON_POSES[mood];
  const pose = poses[Math.floor(r(2) * poses.length)]!;
  const shapes = met.filter(hasConstellation);
  const sp = r(3);
  let special: Special = shapes.length > 0 && sp < 0.3 ? 'constellations' : sp > 0.88 && mood !== 'moonrise' && mood !== 'snow' ? 'comet' : 'none';
  const sArg = devArg('dobranocSkySpecial');
  if (sArg === 'comet' || sArg === 'constellations' || sArg === 'none') special = sArg;
  // the first star lights up away from the moon, in the upper half
  const left = pose.x > 0.5;
  const first = { x: left ? 0.2 + 0.15 * r(4) : 0.65 + 0.15 * r(4), y: 0.1 + 0.2 * r(5) };
  return {
    mood,
    special,
    variant,
    palette: pals[variant]!,
    seed,
    moon: { ...pose, rot: (r(6) - 0.5) * 0.4 },
    drift: (r(7) - 0.5) * 2,
    starsFirst: r(8) < 0.5,
    first,
    animals: special === 'constellations' && shapes.length === 0 ? ['edyta', 'owl', 'cat'] : shapes,
  };
}
