#!/usr/bin/env node
/**
 * Pastelki library picture (SVG, 100×100, `pk-*` parts) → a rig module for the Skia engine (src/engine/rig.ts).
 *
 *   node tools/art/rig.mjs                 # every tools/art/src/<slug>.svg → src/art/rigs/<slug>.ts
 *
 * The channel's video engine (pastelki frontend/src/video/scene.ts) mounts the SVG in the DOM and moves the `pk-*`
 * groups by rewriting their transforms. Skia has no DOM, so this script flattens the same picture into nested nodes
 * (a node = an SVG group, a `pk-*` part or not) holding path strings with their paint, plus each part's box measured
 * like SVG getBBox() (geometry only, no stroke). Document order and nesting are kept, so the picture draws exactly as
 * on the channel. Circles, ellipses (also rotated), rects and lines become paths. Only the plain shapes the library
 * allows (engine/STYLE.md) are supported; anything else fails loudly.
 *
 * Source pictures: https://pastelki.club/api/library (MIT). Keep the version in SOURCES below in sync with the file.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(ROOT, 'tools/art/src');
const OUT = join(ROOT, 'src/art/rigs');

/** library slug → version of the file in tools/art/src (pastelki.club/files/<slug>/<slug>-v<n>.svg) */
const SOURCES = { sheep: 2 };

const PARTS = [
  [/^pk-mouth/, 'mouth'], [/^pk-eye/, 'eyes'], [/^pk-leg-l/, 'legL'], [/^pk-leg-r/, 'legR'],
  [/^pk-arm-l/, 'armL'], [/^pk-arm-r/, 'armR'], [/^pk-head/, 'head'], [/^pk-tail/, 'tail'],
];

const r = (n) => Math.round(n * 1000) / 1000;
const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const num = (a, k, d = 0) => (a[k] == null ? d : Number(a[k]));

/** rotate(a cx cy) → [deg, cx, cy]; anything else is not supported */
function rotation(t) {
  if (!t) return null;
  const m = /^rotate\(\s*([-\d.]+)(?:[\s,]+([-\d.]+)[\s,]+([-\d.]+))?\s*\)$/.exec(t.trim());
  if (!m) throw new Error(`unsupported transform "${t}"`);
  return [Number(m[1]), Number(m[2] ?? 0), Number(m[3] ?? 0)];
}

function rotPt(x, y, rot) {
  if (!rot) return [x, y];
  const [deg, cx, cy] = rot;
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
}

/** an ellipse as two arcs (rotation baked into the end points and the arcs' x-axis rotation) + its unrotated box */
function ellipse(cx, cy, rx, ry, rot) {
  const [ax, ay] = rotPt(cx - rx, cy, rot), [bx, by] = rotPt(cx + rx, cy, rot);
  const phi = rot ? rot[0] : 0;
  const d = `M${r(ax)} ${r(ay)} A${r(rx)} ${r(ry)} ${r(phi)} 1 0 ${r(bx)} ${r(by)} A${r(rx)} ${r(ry)} ${r(phi)} 1 0 ${r(ax)} ${r(ay)} Z`;
  // box of a rotated ellipse
  const p = ((phi * Math.PI) / 180), hw = Math.hypot(rx * Math.cos(p), ry * Math.sin(p)), hh = Math.hypot(rx * Math.sin(p), ry * Math.cos(p));
  const [ccx, ccy] = rotPt(cx, cy, rot);
  return { d, box: [ccx - hw, ccy - hh, ccx + hw, ccy + hh] };
}

/** the box of a path's points and control points (absolute and relative M L H V Q T C S Z; A by its end points) */
function pathBox(d, rot) {
  const toks = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? [];
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0;
  const pts = [];
  const n = () => Number(toks[i++]);
  const add = (px, py) => pts.push(rotPt(px, py, rot));
  const counts = { m: 2, l: 2, h: 1, v: 1, q: 4, t: 2, c: 6, s: 4, a: 7, z: 0 };
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
    const lc = cmd.toLowerCase(), rel = cmd !== cmd.toUpperCase() || false;
    if (!(lc in counts)) throw new Error(`unsupported path command ${cmd}`);
    if (lc === 'z') { x = sx; y = sy; continue; }
    const v = Array.from({ length: counts[lc] }, n);
    const ox = rel ? x : 0, oy = rel ? y : 0;
    if (lc === 'h') { x = ox + v[0]; add(x, y); continue; }
    if (lc === 'v') { y = oy + v[0]; add(x, y); continue; }
    if (lc === 'a') { x = ox + v[5]; y = oy + v[6]; add(x, y); continue; }
    for (let k = 0; k < v.length; k += 2) add(ox + v[k], oy + v[k + 1]);
    x = ox + v[v.length - 2]; y = oy + v[v.length - 1];
    if (lc === 'm') { sx = x; sy = y; cmd = rel ? 'l' : 'L'; }
  }
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

function shape(tag, a) {
  const rot = rotation(a.transform);
  let d, box;
  switch (tag) {
    case 'circle': ({ d, box } = ellipse(num(a, 'cx'), num(a, 'cy'), num(a, 'r'), num(a, 'r'), rot)); break;
    case 'ellipse': ({ d, box } = ellipse(num(a, 'cx'), num(a, 'cy'), num(a, 'rx'), num(a, 'ry'), rot)); break;
    case 'rect': {
      const x = num(a, 'x'), y = num(a, 'y'), w = num(a, 'width'), h = num(a, 'height');
      const rx = Math.min(w / 2, num(a, 'rx', num(a, 'ry'))), ry = Math.min(h / 2, num(a, 'ry', rx));
      if (rot) throw new Error('rotated rect not supported');
      d = rx ? `M${r(x + rx)} ${r(y)} H${r(x + w - rx)} A${r(rx)} ${r(ry)} 0 0 1 ${r(x + w)} ${r(y + ry)} V${r(y + h - ry)} A${r(rx)} ${r(ry)} 0 0 1 ${r(x + w - rx)} ${r(y + h)} H${r(x + rx)} A${r(rx)} ${r(ry)} 0 0 1 ${r(x)} ${r(y + h - ry)} V${r(y + ry)} A${r(rx)} ${r(ry)} 0 0 1 ${r(x + rx)} ${r(y)} Z`
        : `M${r(x)} ${r(y)} H${r(x + w)} V${r(y + h)} H${r(x)} Z`;
      box = [x, y, x + w, y + h];
      break;
    }
    case 'line': d = `M${num(a, 'x1')} ${num(a, 'y1')} L${num(a, 'x2')} ${num(a, 'y2')}`; box = pathBox(d, rot); break;
    case 'polygon': case 'polyline': {
      const p = (a.points ?? '').trim().split(/[\s,]+/).map(Number);
      d = p.reduce((s, v, k) => (k % 2 ? s : s + `${k ? 'L' : 'M'}${v} ${p[k + 1]} `), '') + (tag === 'polygon' ? 'Z' : '');
      box = pathBox(d, rot);
      break;
    }
    case 'path': d = a.d; box = pathBox(d, rot); if (rot) throw new Error('rotated path not supported (bake it in the library)'); break;
    default: throw new Error(`unsupported element <${tag}>`);
  }
  const s = { d };
  // paint: SVG defaults (fill black, no stroke) — the library always sets them explicitly
  // (a single straight segment has no area: its default black fill draws nothing, so it is left out)
  const line = /^M[-\d.\s,]+[LVH][-\d.\s,]+$/.test(d.trim());
  if (a.fill !== 'none' && !(line && a.fill == null)) s.fill = a.fill ?? '#000000';
  if (a.stroke && a.stroke !== 'none') {
    s.stroke = a.stroke;
    s.sw = num(a, 'stroke-width', 1);
    if (a['stroke-linecap']) s.cap = a['stroke-linecap'];
    if (a['stroke-linejoin']) s.join = a['stroke-linejoin'];
  }
  const op = num(a, 'opacity', 1) * num(a, 'fill-opacity', 1);
  if (op !== 1) s.op = r(op);
  if (a['stroke-opacity'] && Number(a['stroke-opacity']) !== 1) s.sop = Number(a['stroke-opacity']);
  return { s, box };
}

const union = (a, b) => (!a ? b : !b ? a : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
const asBox = (b) => ({ x: r(b[0]), y: r(b[1]), width: r(b[2] - b[0]), height: r(b[3] - b[1]) });

function convert(svg) {
  const body = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  if (/<(defs|use|clipPath|mask|linearGradient|radialGradient|text|image|style)\b/.test(body)) throw new Error('unsupported content');
  const root = { items: [], b: null };
  const stack = [root];
  for (const m of body.matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>/g)) {
    const [, close, tag, rest, self] = m;
    const top = stack[stack.length - 1];
    if (tag === 'g') {
      if (close) {
        const g = stack.pop();
        stack[stack.length - 1].b = union(stack[stack.length - 1].b, g.b);
        continue;
      }
      const a = attrs(rest);
      if (a.transform) throw new Error('group transforms are not supported');
      const node = { items: [], b: null };
      const id = a.id ?? '';
      const part = PARTS.find(([re]) => re.test(id));
      if (part) {
        node.part = part[1];
        const side = /^pk-(?:eye|leg|arm)-([lr])/.exec(id);
        if (side) node.side = side[1];
      }
      if (id) node.id = id;
      top.items.push(node);
      if (!self) stack.push(node);
      continue;
    }
    if (close) continue;
    const { s, box } = shape(tag, attrs(rest));
    top.items.push(s);
    top.b = union(top.b, box);
  }
  const finish = (n) => {
    const out = {};
    if (n.id) out.id = n.id;
    if (n.part) out.part = n.part;
    if (n.side) out.side = n.side;
    if (n.b) out.box = asBox(n.b);
    out.items = n.items.map((it) => (it.items ? finish(it) : it));
    return out;
  };
  return finish(root);
}

for (const f of readdirSync(SRC).filter((x) => x.endsWith('.svg'))) {
  const slug = basename(f, '.svg');
  const rig = convert(readFileSync(join(SRC, f), 'utf8'));
  const name = slug.replace(/-(\w)/g, (_, c) => c.toUpperCase()).toUpperCase();
  const ts = `// Generated by tools/art/rig.mjs from tools/art/src/${f} — do not edit.\n`
    + `// Pastelki library picture "${slug}" v${SOURCES[slug] ?? '?'} (https://pastelki.club, MIT).\n`
    + `import type { Rig } from '@/engine/rig';\n\n`
    + `export const ${name}: Rig = ${JSON.stringify({ slug, version: SOURCES[slug] ?? 0, root: rig })};\n`;
  writeFileSync(join(OUT, `${slug}.ts`), ts);
  console.log(`✓ src/art/rigs/${slug}.ts`);
}
