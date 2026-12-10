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
/** how far the lower half of a beak opens (degrees) at a fully open mouth, and the upper half's share of it */
export const BEAK_OPEN = 22;
export const BEAK_TOP = 0.3;
/** a front-view beak: how far the lower half drops (share of its height) */
const BEAK_DROP = 0.6;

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
    // a beak seen from the front (an owl's, pointing down) opens by the lower half dropping: dir 0
    return [x, y, horizontal ? (cx > x ? 1 : -1) : 0];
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

/**
 * A wing with a shoulder (anchors `wing`, app 2026-12-10, Bob: Pan Sowa's wing must wave clearly and open bigger
 * when he spreads it): the wing turns at its anchored joint up to `turn` degrees and grows from that joint as it
 * rises, up to 1 + `grow` times its size when fully raised (a folded wing opening out).
 */
export interface WingK {
  turn: number;
  grow: number;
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
  /**
   * app: a hinge [x, y, dir] for beaks (the base of the beak, dir 1 = it points right/down, −1 left) and ears; for
   * arms, legs and tails the joint they turn round [x, y, 1], for the head [x, y, share of the turn] (anchors.ts)
   */
  pivot?: [number, number, number],
  /** app: a wing that turns at its shoulder (`pivot`) and opens bigger as it rises */
  wingK?: WingK,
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
      if (pivot[2] === 0) return part === 'beakBottom' ? [{ translateY: open * b.height * BEAK_DROP }] : [];
      // the lower half does most of the opening, the upper one lifts a little (a jaw, not a clothes peg)
      const deg = BEAK_OPEN * open * pivot[2];
      return rotateAt(part === 'beakTop' ? -deg * BEAK_TOP : deg, pivot[0], pivot[1]);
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
      if (winged && wingK && pivot && (part === 'armL' || part === 'armR')) {
        // in flight the wing is held wide open (spread) and beats from there; a flutter (flap) opens it a little
        // instead of folding it
        const out = part === 'armL' ? 1 : -1;
        const open = 75 * Math.max(0, v.spread ?? 0) + 60 * Math.max(0, v.flap);
        const turn = Math.max(-wingK.turn, Math.min(wingK.turn, a + out * open));
        if (turn) {
          const g = 1 + wingK.grow * Math.min(1, (1.6 * Math.abs(turn)) / wingK.turn);
          t = rotateAt(turn, pivot[0], pivot[1]).concat(scaleAt(pivot[0], pivot[1], g, g));
        }
        return t;
      } else if (winged && (part === 'armL' || part === 'armR')) {
        const w = wing ?? b;
        const rx = Math.min(w.x + w.width, Math.max(w.x, WING_BODY[0]));
        const ry = Math.min(w.y + w.height, Math.max(w.y, WING_BODY[1]));
        if (a) t = rotateAt(Math.max(-WING_TURN, Math.min(WING_TURN, a)), rx, ry);
      } else if (a) t = pivot ? rotateAt(a, pivot[0], pivot[1]) : rotateAt(a, cx, b.y);
      if (v.flap > 0.002 && (part === 'armL' || part === 'armR')) t = [...t, ...wingBeat(wing ?? b, v.flap)];
      return t;
    }
    case 'head':
      if (!v.head) return [];
      // pivot[2] = how much of the turn this picture takes (anchors headK)
      return pivot ? rotateAt(v.head * pivot[2], pivot[0], pivot[1]) : rotateAt(v.head, cx, b.y + b.height);
    case 'tail': {
      if (!v.tail) return [];
      if (pivot) return rotateAt(v.tail, pivot[0], pivot[1]);
      const px = Math.abs(b.x - 50) < Math.abs(b.x + b.width - 50) ? b.x : b.x + b.width;
      return rotateAt(v.tail, px, cy);
    }
  }
  return [];
}

/**
 * The inside of an open beak (app addition, 2026-12-10): a dark wedge drawn under the two halves, from the hinge to
 * just inside both tips, so an open beak reads as a mouth and never as two loose pieces. Picture units; '' when shut.
 */
export function beakGap(top: Box, bottom: Box, pt: [number, number, number], pb: [number, number, number], open: number): string {
  'worklet';
  const o = Math.min(1, Math.max(0, open));
  if (o < 0.04) return '';
  const r = (n: number) => Math.round(n * 100) / 100;
  if (pt[2] === 0 || pb[2] === 0) {
    const drop = o * bottom.height * BEAK_DROP;
    const y = bottom.y + 0.2;
    const l = bottom.x + bottom.width * 0.08;
    const rr = bottom.x + bottom.width * 0.92;
    const inset = bottom.width * 0.22;
    return `M${r(l)} ${r(y)} L${r(rr)} ${r(y)} L${r(rr - inset)} ${r(y + drop + bottom.height * 0.35)} L${r(l + inset)} ${r(y + drop + bottom.height * 0.35)} Z`;
  }
  const dir = pt[2];
  const seam = (top.y + top.height + bottom.y) / 2;
  const far = dir > 0 ? Math.max(top.x + top.width, bottom.x + bottom.width) : Math.min(top.x, bottom.x);
  const hinge = pt[0];
  const tipX = hinge + (far - hinge) * 0.86;
  const turn = (x: number, y: number, deg: number, p: [number, number, number]) => {
    const a = (deg * Math.PI) / 180;
    const c = Math.cos(a);
    const s = Math.sin(a);
    return [p[0] + (x - p[0]) * c - (y - p[1]) * s, p[1] + (x - p[0]) * s + (y - p[1]) * c];
  };
  const deg = BEAK_OPEN * o * dir;
  const a = turn(tipX, seam, -deg * BEAK_TOP, pt);
  const b = turn(tipX, seam, deg, pb);
  const hx = hinge + (far - hinge) * 0.04;
  return `M${r(hx)} ${r(seam - 0.6)} L${r(a[0]!)} ${r(a[1]!)} L${r(b[0]!)} ${r(b[1]!)} L${r(hx)} ${r(seam + 0.6)} Z`;
}

/** joints a part turns round: [x, y, 1] for arms, legs and the tail; [x, y, share of the turn] for the head */
export type Joints = Partial<Record<PartName, [number, number, number]>>;

/**
 * The joints of a rig (once per rig, JS thread): one per part, shared by every node of the part (so hooves move with
 * their legs and a head in two nodes turns as one). From the picture's anchors (src/art/anchors.ts) or the rules of
 * thumb: arms and legs at the top middle of the part, the head at the bottom middle of its biggest node, a tail at
 * its end nearest the picture's middle.
 */
export function rigJoints(rig: Rig, anchors?: { pivots?: Partial<Record<PartName, [number, number]>>; headK?: number }): Joints {
  const out: Joints = {};
  for (const part of ['armL', 'armR', 'legL', 'legR', 'tail', 'head'] as const) {
    const nodes = partNodes(rig, part).filter((n) => n.box);
    if (!nodes.length) continue;
    const k = part === 'head' ? (anchors?.headK ?? 1) : 1;
    const a = anchors?.pivots?.[part];
    if (a) {
      out[part] = [a[0], a[1], k];
      continue;
    }
    const u = unionBox(nodes.map((n) => n.box!))!;
    if (part === 'head') {
      const big = nodes.reduce((m, n) => (n.box!.width * n.box!.height > m.box!.width * m.box!.height ? n : m));
      out.head = [big.box!.x + big.box!.width / 2, big.box!.y + big.box!.height, k];
    } else if (part === 'tail') {
      const px = Math.abs(u.x - 50) < Math.abs(u.x + u.width - 50) ? u.x : u.x + u.width;
      out.tail = [px, u.y + u.height / 2, 1];
    } else out[part] = [u.x + u.width / 2, u.y, 1];
  }
  return out;
}
