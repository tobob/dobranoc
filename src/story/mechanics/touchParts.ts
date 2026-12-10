/**
 * Where a part of the animal on the stage is (`touch`: "touch my nose / ear / tail / wing / paw…"), read from its
 * library rig (src/art/rigs, `pk-*` parts with their boxes in the picture's 100 units) and turned into screen spots.
 * The nose has no rig part: it is guessed from the face — between the eyes above the mouth for a face drawn from the
 * front, the tip of the snout (the head's far side, at the mouth) for one drawn from the side. A scenario can name
 * the spot itself (`params.at`, picture units) when a guess is off; a nose measured by hand in src/art/anchors.ts wins
 * over the guess. Read-only: the rigs belong to the art pipeline.
 */
import { anchorsOf } from '@/art/anchors';
import { partNodes, unionBox, type Box, type PartName, type Rig } from '@/engine';

import type { TouchPart } from '../types';

/** a touchable spot in the picture's 100 units: centre and radius */
export interface Spot {
  x: number;
  y: number;
  r: number;
}

const boxesOf = (rig: Rig, parts: PartName[], idRe?: RegExp): Box[] =>
  parts.flatMap((p) => partNodes(rig, p).filter((n) => n.box && (!idRe || (n.id && idRe.test(n.id)))).map((n) => n.box!));

const spotOf = (b: Box, grow = 0.5): Spot => ({ x: b.x + b.width / 2, y: b.y + b.height / 2, r: Math.max(b.width, b.height) * grow });

/** the eyes themselves (`pk-eye-l`, `pk-eye-r`), not the pupils and shines inside them (`pk-eye-l-2` …) */
const eyeBoxes = (rig: Rig) => boxesOf(rig, ['eyes'], /^pk-eye-[lr]$/);

/** the nose: from the front between the eyes above the mouth, from the side the snout's tip */
function noseOf(rig: Rig): Spot | null {
  const head = unionBox(boxesOf(rig, ['head']));
  const eyes = eyeBoxes(rig);
  const mouth = unionBox(boxesOf(rig, ['mouth']));
  if (!head && !eyes.length) return null;
  if (eyes.length >= 2) {
    const [a, b] = eyes;
    const x = (a!.x + a!.width / 2 + b!.x + b!.width / 2) / 2;
    const eyeBottom = Math.max(a!.y + a!.height, b!.y + b!.height);
    const y = mouth ? (eyeBottom + mouth.y) / 2 : eyeBottom + a!.height * 0.6;
    return { x, y, r: Math.max(5, Math.abs(b!.x - a!.x) * 0.45) };
  }
  // drawn from the side: the snout points away from the body (the head's side further from the picture's middle)
  const h = head ?? eyes[0]!;
  const body = rig.root.box;
  const mid = body ? body.x + body.width / 2 : 50;
  const right = h.x + h.width / 2 >= mid;
  const tip = right ? h.x + h.width - h.width * 0.07 : h.x + h.width * 0.07;
  const eye = eyes[0];
  const y = mouth ? mouth.y : eye ? eye.y + eye.height * 1.4 : h.y + h.height * 0.6;
  return { x: tip, y, r: Math.max(6, h.width * 0.12) };
}

/**
 * Every spot that counts as the part (both ears, both wings, every paw…), the first one is where the hint points.
 * `body` is the whole picture. Empty when the rig has no such part (the content validator refuses that).
 */
export function partSpots(rig: Rig | null, part: TouchPart, at?: [number, number]): Spot[] {
  if (at) return [{ x: at[0], y: at[1], r: 7 }];
  if (!rig) return part === 'body' ? [{ x: 50, y: 55, r: 40 }] : [];
  const each = (ps: PartName[], grow?: number) => boxesOf(rig, ps).map((b) => spotOf(b, grow));
  switch (part) {
    case 'nose': {
      // the hand-measured nose (src/art/anchors.ts) first, the guess from the face otherwise
      const m = anchorsOf(rig.slug).nose;
      if (m) return [{ x: m[0], y: m[1], r: Math.max(6, noseOf(rig)?.r ?? 6) }];
      const n = noseOf(rig);
      return n ? [n] : [];
    }
    case 'ear':
      return each(['earL', 'earR']);
    case 'tail':
      return each(['tail']);
    case 'wing':
      return each(['armL', 'armR']);
    case 'paw':
      return [...each(['armL', 'armR']), ...each(['legL', 'legR'])];
    case 'beak': {
      const b = unionBox(boxesOf(rig, ['beakTop', 'beakBottom', 'beak']));
      return b ? [spotOf(b, 0.6)] : [];
    }
    case 'head': {
      const b = unionBox(boxesOf(rig, ['head']));
      return b ? [spotOf(b, 0.45)] : [];
    }
    case 'body': {
      const b = rig.root.box;
      return b ? [{ x: b.x + b.width / 2, y: b.y + b.height / 2, r: Math.max(b.width, b.height) * 0.5 }] : [{ x: 50, y: 55, r: 40 }];
    }
  }
}

/** a picture spot on the screen, for the animal standing with its feet at (x, feet) in a `size` box */
export function toScreen(s: Spot, a: { x: number; feet: number; size: number }): Spot {
  const k = a.size / 100;
  return { x: a.x + (s.x - 50) * k, y: a.feet + (s.y - 100) * k, r: s.r * k };
}

/** the animal's drawn box on the screen (its rig's outline box; the whole picture box without a rig) */
export function bodyRect(rig: Rig | null, a: { x: number; feet: number; size: number }): { x: number; y: number; w: number; h: number } {
  const k = a.size / 100;
  const b = rig?.root.box ?? { x: 0, y: 0, width: 100, height: 100 };
  return { x: a.x + (b.x - 50) * k, y: a.feet + (b.y - 100) * k, w: b.width * k, h: b.height * k };
}
