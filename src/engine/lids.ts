/**
 * Eyelids (app addition, Bob 2026-12-08: a blink must not squash the eye). For every eye of a rig we find:
 *   - the eye's shape (the first `pk-eye-*` part of that side: the white of an owl's eye, a sheep's dark eye), used
 *     as a Skia clip so the lid never leaves the eye;
 *   - the lid's colour: the face or fur the eye sits on (the last filled shape drawn under the eye's middle), so
 *     a lid looks like part of the same flat picture;
 *   - the line: the library ink, as thick as the eye's own outline (or a little thinner for small eyes).
 * Character.tsx draws the lid sliding down over the eye with a curved lower edge (eyelidPath) and an ink line on
 * that edge — flat fill, ink outline, no shading, exactly the library style. Worked out once per rig (JS thread).
 */
import { PathOp, Skia, type SkPath } from 'react-native-skia';

import { isNode, type Box, type Rig, type RigNode, type RigShape } from './rig';

const INK = '#4B4453';

export interface Lid {
  side: 'l' | 'r';
  /** the eye node the lid belongs to (the lid is drawn in its own units, under its matrix) */
  eye: RigNode;
  clip: SkPath;
  /** the eye's bounds in its own units */
  box: Box;
  color: string;
  /** ink line width (picture units) */
  sw: number;
  /** the eye's outline drawn again over the lid (an owl's white eye keeps its ring) */
  ring: { path: SkPath; sw: number } | null;
  /** a white eyeball (ringed or big and light): the lid is its own white, joy shuts it under the arcs */
  eyeball: boolean;
}

/** a light colour (#rgb or #rrggbb, luminance over 0.8) */
function light(c: string): boolean {
  const h = c.replace('#', '');
  const f = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
  if (f.length !== 6) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) / 255);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.8;
}

type M = number[];
const I: M = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const mul = (a: M, b: M): M => [
  a[0]! * b[0]! + a[1]! * b[3]!, a[0]! * b[1]! + a[1]! * b[4]!, a[0]! * b[2]! + a[1]! * b[5]! + a[2]!,
  a[3]! * b[0]! + a[4]! * b[3]!, a[3]! * b[1]! + a[4]! * b[4]!, a[3]! * b[2]! + a[4]! * b[5]! + a[5]!,
  0, 0, 1,
];
const apply = (m: M, x: number, y: number) => ({ x: m[0]! * x + m[1]! * y + m[2]!, y: m[3]! * x + m[4]! * y + m[5]! });
function invert(m: M): M {
  const det = m[0]! * m[4]! - m[1]! * m[3]!;
  if (!det) return I;
  const a = m[4]! / det, b = -m[1]! / det, c = -m[3]! / det, d = m[0]! / det;
  return [a, b, -(a * m[2]! + b * m[5]!), c, d, -(c * m[2]! + d * m[5]!), 0, 0, 1];
}

const paths = new Map<string, SkPath>();
const pathOf = (d: string) => {
  let p = paths.get(d);
  if (!p) {
    p = Skia.Path.MakeFromSVGString(d) ?? Skia.Path.Make();
    paths.set(d, p);
  }
  return p;
};

const cache = new WeakMap<Rig, Map<RigNode, Lid[]> | null>();

/** The lids of a rig, by the node that holds the eyes (null: no eye could get a lid, the eyes squash as before). */
export function rigLids(rig: Rig): Map<RigNode, Lid[]> | null {
  if (cache.has(rig)) return cache.get(rig)!;
  const fills: { path: SkPath; inv: M; color: string }[] = [];
  const out = new Map<RigNode, Lid[]>();
  let all = true;
  const walk = (n: RigNode, parentM: M) => {
    const m = n.m ? mul(parentM, n.m) : parentM;
    const seen = new Set<string>();
    for (const it of n.items) {
      if (!isNode(it)) {
        if (it.fill && it.fill !== 'none' && it.fill.toUpperCase() !== INK && (it.op ?? 1) > 0.5) fills.push({ path: pathOf(it.d), inv: invert(m), color: it.fill });
        continue;
      }
      if (it.part === 'eyes' && it.side && !seen.has(it.side)) {
        seen.add(it.side);
        const lid = lidFor(it, m, fills);
        if (lid) {
          const list = out.get(n) ?? [];
          list.push(lid);
          out.set(n, list);
        } else all = false;
        continue;
      }
      if (it.part === 'eyes') continue;
      walk(it, m);
    }
  };
  walk(rig.root, I);
  const res = out.size && all ? out : null;
  cache.set(rig, res);
  return res;
}

function lidFor(eye: RigNode, parentM: M, fills: { path: SkPath; inv: M; color: string }[]): Lid | null {
  const shapes = eye.items.filter((x): x is RigShape => !isNode(x));
  if (!shapes.length) return null;
  let clip: SkPath | null = null;
  let sw = 0;
  let ring: Lid['ring'] = null;
  for (const s of shapes) {
    const p = pathOf(s.d);
    clip = clip ? (Skia.Path.MakeFromOp(clip, p, PathOp.Union) ?? clip) : p;
    if (s.stroke && s.stroke.toUpperCase() === INK && (s.sw ?? 0) > sw) {
      sw = s.sw ?? 0;
      ring = { path: p, sw };
    }
  }
  if (!clip) return null;
  // a hair wider than the eye: the lid also covers the eye's soft (antialiased) edge, no faint ring shows through
  const halo = Skia.Path.Stroke(clip, { width: 0.9 });
  if (halo) clip = Skia.Path.MakeFromOp(clip, halo, PathOp.Union) ?? clip;
  const b = clip.getBounds();
  if (b.width <= 0 || b.height <= 0) return null;
  // the eye's middle in picture units, then the last face/fur shape drawn under it
  const local = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  const em = eye.m ? mul(parentM, eye.m) : parentM;
  const c = apply(em, local.x, local.y);
  let color: string | null = null;
  for (let i = fills.length - 1; i >= 0; i--) {
    const f = fills[i]!;
    const q = apply(f.inv, c.x, c.y);
    if (f.path.contains(q.x, q.y)) {
      color = f.color;
      break;
    }
  }
  if (!color) return null;
  // an eye with its own ink ring (an owl's, a firefly's white eyes): the lid is the eye's own white, so a shut eye
  // stays a round eye with a closed curve in it — face-coloured lids there read as dark goggles
  // (the eye's base shape — its first — is light; a dark dot's white catch-light drawn on top does not count, or
  // a fox's lid would close white over its brown fur)
  const base = shapes[0]!;
  const white = base.fill && base.fill !== 'none' && base.fill.toUpperCase() !== INK ? base : undefined;
  // a big light eyeball without a ring (a firefly's white eyes) counts the same
  const eyeball = !!white?.fill && light(white.fill) && b.width > 5;
  if ((ring || eyeball) && white?.fill) color = white.fill;
  const line = sw ? sw * 0.85 : Math.min(2.2, Math.max(1.3, b.height * 0.21));
  return { side: eye.side as 'l' | 'r', eye, clip, box: { x: b.x, y: b.y, width: b.width, height: b.height }, color, sw: line, ring, eyeball: !!ring || eyeball };
}

/**
 * The lids for a closure 0 (open) … 1 (shut), in the eye's units. The upper lid comes down from above the eye; past
 * half-way the lower lid rises to meet it, so a shut eye is fully covered by the face colour with one soft closed
 * curve ‿ just below the eye's middle (ends at the outline, the middle half-way down the lower half) — the same
 * closed eye at every stage of falling asleep, nothing switches or pops. `fill` (both lids) is drawn clipped to the
 * eye, `edge` (the ink line on the upper lid's edge) unclipped.
 */
export function eyelidPath(b: Box, closure: number, pad: number): { fill: string; edge: string } | null {
  'worklet';
  const c = Math.min(1, Math.max(0, closure));
  if (c < 0.03) return null;
  const cx = b.x + b.width / 2;
  const cy = b.y + b.height / 2;
  const rx = b.width / 2;
  const ry = b.height / 2;
  const x0 = b.x - pad * 2;
  const x1 = b.x + b.width + pad * 2;
  const top = b.y - pad * 2;
  const bottom = b.y + b.height + pad * 2;
  // the closed eye: ends a hair below the middle, the curve's middle half-way down the lower half
  const yE = cy + ry * 0.05;
  const yC = cy + ry * 0.5;
  const half = (y: number) => {
    const u = (y - cy) / ry;
    return u <= -1 || u >= 1 ? 0 : rx * Math.sqrt(1 - u * u) * 0.98;
  };
  const r = (n: number) => Math.round(n * 100) / 100;
  const smoothstep = (x: number) => {
    const u = Math.min(1, Math.max(0, x));
    return u * u * (3 - 2 * u);
  };
  // upper lid: its edge goes from above the eye to the closed curve
  const ue = top + (yE - top) * c;
  // while closing, the lid's edge follows the eye (a flat, slightly raised line: sleepy, never a frown); only at the
  // end it bends into the closed curve ‿
  const bend = smoothstep((c - 0.6) / 0.4);
  const uc = ue + ry * 0.26 * (1 - bend) + (yC - yE) * bend;
  const hu = half(ue);
  // lower lid: rises over the second half
  const q = smoothstep((c - 0.45) / 0.55);
  const le = bottom + (yE - bottom) * q;
  const lc = bottom + (yC - bottom) * q;
  const hl = q > 0 ? half(le) : 0;
  let fill = `M${r(x0)} ${r(top)} L${r(x1)} ${r(top)} L${r(x1)} ${r(ue)} L${r(cx + hu)} ${r(ue)} Q${r(cx)} ${r(uc + (uc - ue))} ${r(cx - hu)} ${r(ue)} L${r(x0)} ${r(ue)} Z`;
  if (q > 0) fill += ` M${r(x0)} ${r(bottom)} L${r(x1)} ${r(bottom)} L${r(x1)} ${r(le)} L${r(cx + hl)} ${r(le)} Q${r(cx)} ${r(lc + (lc - le))} ${r(cx - hl)} ${r(le)} L${r(x0)} ${r(le)} Z`;
  const edge = hu > 0.4 ? `M${r(cx - hu)} ${r(ue)} Q${r(cx)} ${r(uc + (uc - ue))} ${r(cx + hu)} ${r(ue)}` : '';
  return { fill, edge };
}
