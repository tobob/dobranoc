/**
 * Where things are on each main character's picture (Bob, 2026-12-10: every main character animation-ready, props
 * that fit exactly). Hand-measured on the library drawing, in its 100-unit box, checked by rendering the poses
 * (`node tools/art/pose.mjs <slug>`). A picture without an entry falls back to the engine's rules of thumb.
 *
 *   - pivots: where a part turns (the joint), shared by every node of that part (two hooves move with their legs):
 *     a tail at its root on the body, an arm at the shoulder, the head at the neck. Default: arms and legs at the
 *     top middle of the part, the head at the bottom middle of its biggest node, a tail at its end nearest the middle.
 *   - headK: how much of a head turn a picture takes (a whale's "head" is only its face on the body: a small turn).
 *   - wave: the part that waves hello and how far it lifts (degrees; the direction is worked out from the part).
 *   - body: the box a blanket covers (over the body, under the face); neck: the scarf's band (centre, width,
 *     thickness, tilt, sag, which side the end hangs); lap: where a small thing (a leaf, a cloud) lies, its size and tilt.
 *   - hide: node ids of the drawing that a tucked prop replaces (the snowman's own scarf under the new one).
 */
import type { PartName } from '@/engine/life';

export interface NeckAnchor {
  x: number;
  y: number;
  /** band length and thickness */
  w: number;
  h: number;
  /** degrees, + clockwise */
  rot?: number;
  /** how much the band's middle hangs lower than its ends */
  sag?: number;
  /** drawn over the head's lower edge (a bird's round head on its body) instead of under the head */
  over?: boolean;
  /** the hanging end: 1 = on the right, −1 = left; its length */
  end?: 1 | -1;
  endLen?: number;
}

export interface BoxAnchor {
  x: number;
  y: number;
  w: number;
  h: number;
  rot?: number;
}

export interface RigAnchors {
  pivots?: Partial<Record<PartName, [number, number]>>;
  headK?: number;
  /** the nose (or beak tip / snout) to touch, picture units (`touch` reads it) */
  nose?: [number, number];
  /** tucked hay becomes a heap it settles into, only the head above it (story/art/hayPile.tsx), not a bale on its lap */
  nest?: boolean;
  /** the widest the mouth opens (0 … 1; a small chin keeps a yawn inside the face) */
  mouthMax?: number;
  wave?: { part: PartName | 'body'; lift: number };
  body?: BoxAnchor;
  neck?: NeckAnchor;
  /** `under`: drawn under the whole picture (lying on the ground); `flat`: squashed to this height (0..1), lying flat */
  lap?: { x: number; y: number; size: number; rot?: number; top?: boolean; under?: boolean; flat?: number };
  hide?: Partial<Record<'scarf' | 'blanket', string[]>>;
  /** a bird's wing that turns at its shoulder (pivots armL/armR) up to `turn` degrees and opens bigger as it rises
   * (1 + `grow` times when fully raised): waves and flight show a big open wing, not a flap against the body */
  wing?: { turn: number; grow: number };
}

/** the blanket box every picture had before (the sheep prototype): centre (50, 74), 86 × 40 */
export const DEFAULT_BODY: BoxAnchor = { x: 50, y: 74, w: 86, h: 40 };

/** the arctic fox v3 (2026-12-10), winter white and summer brown: the same drawing, only the coat differs —
 * round sitting fox, 3/4 head, short front legs; the near front paw waves from the shoulder */
const ARCTIC_FOX: RigAnchors = {
  nose: [88.5, 41.5],
  pivots: { tail: [38, 84], legL: [55, 74], legR: [65, 74], head: [62, 54] },
  mouthMax: 0.75,
  wave: { part: 'legR', lift: 40 },
  body: { x: 52, y: 76, w: 46, h: 28 },
  lap: { x: 62, y: 84, size: 30 },
};

export const ANCHORS: Record<string, RigAnchors> = {
  sheep: { nose: [51, 60], wave: { part: 'legR', lift: 26 }, body: { x: 50, y: 76, w: 86, h: 46 } },
  cat: { nose: [50, 50], pivots: { tail: [70, 82] }, wave: { part: 'tail', lift: 30 }, body: { x: 50, y: 82, w: 60, h: 36 }, lap: { x: 50, y: 82, size: 40 } },
  horse: { nose: [81, 44], pivots: { tail: [21, 58] }, wave: { part: 'tail', lift: 26 }, body: { x: 44, y: 68, w: 56, h: 26 } },
  hedgehog: { nose: [14, 66], wave: { part: 'legL', lift: 32 }, lap: { x: 50, y: 95, size: 78, rot: -12, under: true, flat: 0.45 }, body: { x: 62, y: 62, w: 56, h: 30 } },
  squirrel: { nose: [40, 46], pivots: { tail: [62, 80] }, wave: { part: 'tail', lift: 26 }, body: { x: 44, y: 78, w: 44, h: 26 }, lap: { x: 44, y: 78, size: 34 } },
  bee: { nose: [32, 67], wave: { part: 'armR', lift: 26 }, body: { x: 56, y: 86, w: 74, h: 17 } },
  bazant: { nose: [12, 44], pivots: { tail: [60, 62] }, wave: { part: 'tail', lift: 18 }, body: { x: 45, y: 74, w: 58, h: 44 } },
  snail: { nose: [25, 57], pivots: { head: [25, 64] }, headK: 0.45, wave: { part: 'body', lift: 1 }, lap: { x: 50, y: 72, size: 52, rot: 70, top: true } },
  swietlik: { nose: [50, 44], pivots: { armL: [39, 40], armR: [61, 40] }, wave: { part: 'armR', lift: 40 } },
  gil: { nose: [86, 41],
    pivots: { tail: [32, 65], armR: [55, 58] },
    wave: { part: 'armR', lift: 28 },
    neck: { x: 64, y: 58, w: 31, h: 9, rot: 14, sag: 3.5, end: 1, endLen: 14, over: true },
  },
  snowman: { nose: [57, 39],
    // the sticks turn where they come out of the body (they are drawn behind it), so a raised arm stays in sight
    pivots: { armL: [27, 65], armR: [73, 65], head: [50, 55] },
    wave: { part: 'armR', lift: 25 },
    mouthMax: 0.72,
    neck: { x: 50, y: 56.5, w: 42, h: 13, sag: 2.5, end: 1, endLen: 17 },
    hide: { scarf: ['scarf'] },
  },
  'lis-polarny-zima': ARCTIC_FOX,
  'lis-polarny-latem': ARCTIC_FOX,
  osiolek: { body: { x: 54, y: 73, w: 66, h: 40 } },
  mors: { body: { x: 50, y: 85, w: 70, h: 22 } },
  whale: { nose: [31, 60], headK: 0.3, wave: { part: 'body', lift: 1 } },
  // the great spotted woodpecker clings to its trunk (the trunk is part of the drawing): it says hello with a sway of
  // the whole body, not by lifting its wing off the bark; the eye closes in sleep since the rig reads its clipped head
  // the blanket tucks the giraffe's body only (body ellipse 52/70, 26 × 12.5, and the tops of the legs), under the
  // neck, and stops before the calf standing at its side (2026-12-17 review: the default box covered both)
  giraffe: { body: { x: 53, y: 76, w: 54, h: 24 } },
  // the marmot (swistak v1, 2026-12-17): round sitting body (43/69, r 17), paws held in front, tail on the right
  swistak: {
    nest: true,
    nose: [43, 41.5],
    pivots: { armL: [32, 55], armR: [54, 55], tail: [67, 79] },
    wave: { part: 'armR', lift: 60 },
    body: { x: 45, y: 75, w: 50, h: 24 },
    lap: { x: 43, y: 78, size: 34 },
  },
  // the stand-ins' own drawings (Pastelki v1, approved 2026-12-17), measured on the SVGs and checked with pose.mjs
  gronostaj: { nose: [28, 41.5], pivots: { tail: [71, 67] }, body: { x: 50, y: 68, w: 56, h: 20 } },
  // the mum lies with the cub at her belly: the blanket covers her back half and the cub's paws, under the cub's face
  'niedzwiedzica-polarna-z-maluszkiem': { nose: [30, 51.5], pivots: { armL: [38, 72], tail: [86, 53] }, wave: { part: 'armL', lift: 18 }, body: { x: 62, y: 75, w: 62, h: 15 } },
  'sowa-sniezna': { nose: [50, 45], pivots: { armL: [30, 51], armR: [70, 51] }, wave: { part: 'armR', lift: 100 }, wing: { turn: 130, grow: 0.4 }, body: { x: 50, y: 72, w: 46, h: 22 } },
  nietoperz: { nose: [50, 48], pivots: { armL: [42, 58], armR: [58, 58] }, wave: { part: 'armR', lift: 25 }, body: { x: 50, y: 72, w: 32, h: 20 } },
  borsuk: { nose: [33, 60], pivots: { tail: [81, 54] }, body: { x: 58, y: 62, w: 56, h: 20 } },
  'dzieciol-duzy': { nose: [67, 29], wave: { part: 'body', lift: 1 } },
  // the swan (labedz v1, 2026-12-19): its folded wing lies on its back and joins the body at the shoulder, by the base
  // of the neck. The default pivot (the wing's top middle) and the default 90° lift swung the whole wing up behind the
  // neck like a sail; turning at the shoulder, only the back of the wing rises a little, as a swan lifts its wing
  labedz: { nose: [93, 26], pivots: { armR: [62, 57] }, wave: { part: 'armR', lift: 16 } },
  octopus: { nose: [50, 54], wave: { part: 'body', lift: 1 }, lap: { x: 50, y: 80, size: 62 } },
  'konik-morski': { nose: [23, 33], pivots: { tail: [53, 70], armR: [64, 55] }, wave: { part: 'armR', lift: 30 } },
  koala: { nose: [50, 51], pivots: { armL: [25, 64], armR: [75, 64] }, wave: { part: 'armR', lift: 100 } },
  kangur: { nose: [50, 35], pivots: { tail: [64, 70], armL: [34, 56], armR: [66, 56] }, wave: { part: 'armR', lift: 100 } },
  // Bob 2026-12-10: touching his wing makes him wave (StoryAnimal: a `wing` wiggle is the wave), clearly, from the
  // shoulder, and an open wing is bigger than the folded one
  owl: { nose: [50, 56], pivots: { armL: [22, 52], armR: [78, 52] }, wave: { part: 'armR', lift: 100 }, wing: { turn: 130, grow: 0.4 } },
};

/**
 * Home pictures drawn bigger than the default (0.42 of the animal's box) because they are a place the animal lives
 * in, not a small thing: a den has to read as the fox's den, not a hill smaller than its nose. The home grows to the
 * left from its usual right edge, so it stays on screen and tucks in behind the animal.
 */
export const HOME_SCALE: Record<string, number> = {
  'zaspa-z-norka': 1.45,
  // the squirrel's drey on its branch: big enough to read as the nest it says goodnight to
  'gajno-wiewiorki': 1.35,
};

/** homes moved further out to the side (a fraction of the animal's box), so a big tail does not hide them */
export const HOME_SHIFT: Record<string, number> = {
  'gajno-wiewiorki': 0.1,
};

/** the home picture's box next to an animal at centre x with box `size`: left edge and size */
export function homeBox(slug: string, x: number, size: number): { x: number; size: number } {
  const s = size * 0.42 * (HOME_SCALE[slug] ?? 1);
  return { x: x + size * (0.72 + (HOME_SHIFT[slug] ?? 0)) - s, size: s };
}

export const anchorsOf = (slug: string | undefined): RigAnchors => (slug ? ANCHORS[slug] : undefined) ?? {};
