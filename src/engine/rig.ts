/**
 * The rig: a Pastelki library picture flattened by tools/art/rig.mjs into nested nodes (an SVG group each, `pk-*`
 * parts marked), and how each part moves for a pose — ported from the channel's video engine
 * (pastelki frontend/src/video/scene.ts `partTransform`, `wingBeat`, `eyeShift`). The channel writes SVG transform
 * strings; here the same steps become Skia transform arrays (same order, same pivots, same numbers).
 */
import type { Transforms3d } from 'react-native-skia';

import { sadSmile, wowEyes } from './face';
import type { PartName, Parts } from './life';

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** One drawn shape: a path with its paint (SVG attribute names shortened). */
export interface RigShape {
  d: string;
  fill?: string;
  stroke?: string;
  sw?: number;
  cap?: 'round' | 'butt' | 'square';
  join?: 'round' | 'miter' | 'bevel';
  /** opacity of the whole shape */
  op?: number;
  sop?: number;
}

export interface RigNode {
  id?: string;
  part?: PartName;
  /** `pk-eye-l*` / `pk-eye-r*` (also legs and arms) */
  side?: 'l' | 'r';
  /** geometry box like SVG getBBox() (no stroke), in the picture's 100 units */
  box?: Box;
  /** the group's SVG transform as Skia's 3 × 3 row-major matrix (the box above is already transformed) */
  m?: number[];
  /** a clip path (SVG `clip-path`, in the group's own units) */
  clip?: string;
  /** the group's opacity */
  op?: number;
  items: (RigNode | RigShape)[];
}

export interface Rig {
  slug: string;
  version: number;
  root: RigNode;
}

export const isNode = (x: RigNode | RigShape): x is RigNode => (x as RigNode).items !== undefined;

/** Which parts a picture has (the channel's `rig` set). */
export function rigParts(rig: Rig): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  const walk = (n: RigNode) => {
    if (n.part) out[n.part] = true;
    n.items.forEach((it) => isNode(it) && walk(it));
  };
  walk(rig.root);
  return out;
}

/** Every node with a part, in drawing order. */
export function partNodes(rig: Rig, part: PartName): RigNode[] {
  const out: RigNode[] = [];
  const walk = (n: RigNode) => {
    if (n.part === part) out.push(n);
    n.items.forEach((it) => isNode(it) && walk(it));
  };
  walk(rig.root);
  return out;
}

/** The box round several boxes. */
export function unionBox(boxes: Box[]): Box | null {
  if (!boxes.length) return null;
  const x0 = Math.min(...boxes.map((b) => b.x));
  const y0 = Math.min(...boxes.map((b) => b.y));
  const x1 = Math.max(...boxes.map((b) => b.x + b.width));
  const y1 = Math.max(...boxes.map((b) => b.y + b.height));
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}

/** How far the pupils move for a full gaze (picture units): a third of the biggest eye part, 0.7 … 2.4. */
export function eyeShift(rig: Rig): number {
  const w = Math.max(0, ...partNodes(rig, 'eyes').map((n) => n.box?.width ?? 0));
  return w ? Math.min(2.4, Math.max(0.7, w * 0.32)) : 0;
}

/** Where a wing joins the body, and how far a wing turns at most (scene.ts WING_BODY, WING_TURN). */
const WING_BODY: [number, number] = [50, 60];
const WING_TURN = 28;
/** how far each half of a beak opens (degrees) at a fully open mouth */
const BEAK_OPEN = 20;

/**
 * Where an ear, beak or wing tip turns (app addition), worked out once per part from the picture:
 *   - an ear: at its root — the end nearest the head's middle — and it droops outwards (dir ±1 by side);
 *   - a beak: at its base, the edge nearest the eyes; dir = which way it points (1 right or down, −1 left);
 *   - a wing tip: where it joins its wing (the end nearest the body's middle).
 */
export function partPivot(part: PartName, b: Box, face: { x: number; y: number }): [number, number, number] | undefined {
  const cx = b.x + b.width / 2;
  const cy = b.y + b.height / 2;
  const edge = (): [number, number] => {
    const dx = face.x - cx;
    const dy = face.y - cy;
    if (Math.abs(dx) * b.height > Math.abs(dy) * b.width) return [dx > 0 ? b.x + b.width : b.x, cy];
    return [cx, dy > 0 ? b.y + b.height : b.y];
  };
  if (part === 'earL' || part === 'earR') {
    const [x, y] = edge();
    return [x, y, cx < face.x ? -1 : 1];
  }
  if (part === 'beakTop' || part === 'beakBottom' || part === 'beak') {
    const [x, y] = edge();
    const horizontal = y === cy;
    return [x, y, horizontal ? (cx > x ? 1 : -1) : 1];
  }
  if (part === 'tipL' || part === 'tipR') {
    const [x, y] = edge();
    return [x, y, 1];
  }
  return undefined;
}

/** scale (sx, sy) round (cx, cy) */
function scaleAt(cx: number, cy: number, sx: number, sy: number): Transforms3d {
  'worklet';
  return [{ translateX: cx }, { translateY: cy }, { scaleX: sx }, { scaleY: sy }, { translateX: -cx }, { translateY: -cy }];
}

/** rotate by `deg` round (cx, cy) */
function rotateAt(deg: number, cx: number, cy: number): Transforms3d {
  'worklet';
  return [{ translateX: cx }, { translateY: cy }, { rotate: (deg * Math.PI) / 180 }, { translateX: -cx }, { translateY: -cy }];
}

/** A wing beat (Parts.flap 0…1): the wing folds towards its root along its own length and swings out a little. */
function wingBeat(b: Box, flap: number): Transforms3d {
  'worklet';
  const px = Math.min(b.x + b.width, Math.max(b.x, WING_BODY[0]));
  const py = Math.min(b.y + b.height, Math.max(b.y, WING_BODY[1]));
  const cx = b.x + b.width / 2;
  const cy = b.y + b.height / 2;
  const ang = Math.atan2(cy - py, cx - px);
  const out = cx < px ? -1 : 1;
  return [
    { translateX: px }, { translateY: py }, { rotate: ang + (out * 12 * flap * Math.PI) / 180 }, { scaleX: 1 - 0.5 * flap },
    { rotate: -ang }, { translateX: -px }, { translateY: -py },
  ];
}

/**
 * The transform of one part for the pose's part values (scene.ts partTransform). `face` = 1 or −1 (mirrored),
 * `eyeK` = eyeShift(rig), `smile` = the mouth is a stroked curve (it opens as a drawn mouth, see Character.tsx),
 * `wing` = the box of a whole wing side (several `pk-arm-l*` parts), `winged` = a picture in WINGS.
 */
export function partTransform(
  part: PartName,
  b: Box,
  v: Parts,
  face: number,
  eyeK: number,
  smile: boolean,
  wing?: Box,
  winged?: boolean,
  /** app: the eyes have lids (Character draws them), so a blink no longer squashes the eye */
  lids?: boolean,
  /** app: a hinge [x, y, dir] for beaks (the base of the beak, dir 1 = it points right/down, −1 left) and ears */
  pivot?: [number, number, number],
): Transforms3d {
  'worklet';
  const cx = b.x + b.width / 2;
  const cy = b.y + b.height / 2;
  switch (part) {
    case 'earL':
    case 'earR': {
      const a = v[part] ?? 0;
      if (!a || !pivot) return [];
      return rotateAt(a * pivot[2], pivot[0], pivot[1]);
    }
    case 'beakTop':
    case 'beakBottom':
    case 'beak': {
      const open = Math.min(1, Math.max(0, v.mouth));
      if (open < 0.01 || !pivot) return [];
      if (part === 'beak') return scaleAt(pivot[0], pivot[1], 1 + 0.1 * open, 1 + 0.22 * open);
      const deg = BEAK_OPEN * open * pivot[2];
      return rotateAt(part === 'beakTop' ? -deg : deg, pivot[0], pivot[1]);
    }
    case 'tipL':
    case 'tipR': {
      const a = v[part] ?? 0;
      if (!a || !pivot) return [];
      return rotateAt(a, pivot[0], pivot[1]);
    }
    case 'mouth':
      if (v.sad > 0 && smile) return scaleAt(cx, cy, 1, sadSmile(v.sad));
      return v.mouth && !smile ? scaleAt(cx, b.y, 1, 1 + 0.9 * v.mouth) : [];
    case 'eyes': {
      const t: Transforms3d = [];
      const gx = v.gazeX * eyeK * face;
      const gy = v.gazeY * eyeK * 0.6;
      if (gx || gy) t.push({ translateX: gx }, { translateY: gy });
      if (v.wow > 0) t.push(...scaleAt(cx, cy, wowEyes(v.wow), wowEyes(v.wow)));
      if (v.blink && !lids) t.push(...scaleAt(cx, cy, 1, Math.max(0.08, 1 - v.blink)));
      return t;
    }
    case 'legL':
    case 'legR':
    case 'armL':
    case 'armR': {
      const a = v[part];
      let t: Transforms3d = [];
      if (winged && (part === 'armL' || part === 'armR')) {
        const w = wing ?? b;
        const rx = Math.min(w.x + w.width, Math.max(w.x, WING_BODY[0]));
        const ry = Math.min(w.y + w.height, Math.max(w.y, WING_BODY[1]));
        if (a) t = rotateAt(Math.max(-WING_TURN, Math.min(WING_TURN, a)), rx, ry);
      } else if (a) t = rotateAt(a, cx, b.y);
      if (v.flap > 0.002 && (part === 'armL' || part === 'armR')) t = [...t, ...wingBeat(wing ?? b, v.flap)];
      return t;
    }
    case 'head':
      return v.head ? rotateAt(v.head, cx, b.y + b.height) : [];
    case 'tail': {
      const px = Math.abs(b.x - 50) < Math.abs(b.x + b.width - 50) ? b.x : b.x + b.width;
      return v.tail ? rotateAt(v.tail, px, cy) : [];
    }
  }
  return [];
}
