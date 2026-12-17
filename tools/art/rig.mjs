#!/usr/bin/env node
/**
 * Pastelki library picture (SVG, 100×100, `pk-*` parts) → a rig module for the Skia engine (src/engine/rig.ts).
 *
 *   node tools/art/rig.mjs                 # every tools/art/src/<slug>.svg → src/art/rigs/<slug>.ts
 *   node tools/art/rig.mjs --content       # first copy the pictures the scenarios use (src/story/generated/pictures.json,
 *                                          # written by tools/scenarios/build-index.mjs) into tools/art/src
 *
 * Where --content takes a picture from (never a crawl of pastelki.club — the Mac shares Bob's IP and nginx rate
 * limits lock him out): a local copy of the library's published files, PASTELKI_LIBRARY or ~/.cache/pastelki-library
 * (only the .svg files of janusz:/srv/pastelki/data/public/, rsync'ed read-only — see README "Art"), then ~/.openclaw/workspace/pastelki/seed/svg. The version is the one in docs/scenarios/LIBRARY.md.
 *
 * A picture the converter cannot flatten keeps its SVG text in src/art/svgs (drawn whole by Skia's SVG renderer,
 * without moving parts); src/art/rigs/index.ts maps every slug to a lazy loader of either.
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
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(ROOT, 'tools/art/src');
const OUT = join(ROOT, 'src/art/rigs');

const SVG_OUT = join(ROOT, 'src/art/svgs');
const VERSIONS = join(SRC, 'versions.json');
/** library slug → version of the file in tools/art/src (pastelki.club/files/<slug>/<slug>-v<n>.svg) */
const SOURCES = existsSync(VERSIONS) ? JSON.parse(readFileSync(VERSIONS, 'utf8')) : { sheep: 2 };

const PARTS = [
  // wing tips (primaries) inside a `pk-arm-*` wing: they follow the wing beat a moment later (before `pk-arm-*`)
  [/^pk-arm-l-tip/, 'tipL'], [/^pk-arm-r-tip/, 'tipR'],
  [/^pk-mouth/, 'mouth'], [/^pk-eye/, 'eyes'], [/^pk-leg-l/, 'legL'], [/^pk-leg-r/, 'legR'],
  [/^pk-arm-l/, 'armL'], [/^pk-arm-r/, 'armR'], [/^pk-head/, 'head'], [/^pk-tail/, 'tail'],
  // 2026-12-08 (Bob): ears that move on their own, beaks that open in two halves
  [/^pk-ear-l/, 'earL'], [/^pk-ear-r/, 'earR'],
  [/^pk-beak-top/, 'beakTop'], [/^pk-beak-bottom/, 'beakBottom'], [/^pk-beak(?![\w-])|^pk-beak-\d/, 'beak'],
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

/** presentation attributes a <g> passes down to its shapes (SVG inheritance; `opacity` is not inherited) */
const INHERITED = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-opacity', 'fill-opacity'];
const inheritable = (a) => Object.fromEntries(INHERITED.filter((k) => a[k] != null).map((k) => [k, a[k]]));

const union = (a, b) => (!a ? b : !b ? a : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
const asBox = (b) => ({ x: r(b[0]), y: r(b[1]), width: r(b[2] - b[0]), height: r(b[3] - b[1]) });

/** an SVG transform list → a 2D matrix [a, b, c, d, e, f] (x' = a x + c y + e, y' = b x + d y + f) */
function matrixOf(t) {
  let M = [1, 0, 0, 1, 0, 0];
  const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
  for (const m of t.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const v = m[2].trim().split(/[\s,]+/).map(Number);
    let T;
    switch (m[1]) {
      case 'translate': T = [1, 0, 0, 1, v[0], v[1] ?? 0]; break;
      case 'scale': T = [v[0], 0, 0, v[1] ?? v[0], 0, 0]; break;
      case 'rotate': {
        const a = (v[0] * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), cx = v[1] ?? 0, cy = v[2] ?? 0;
        T = [c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy];
        break;
      }
      case 'matrix': T = v.slice(0, 6); break;
      case 'skewX': T = [1, 0, Math.tan((v[0] * Math.PI) / 180), 1, 0, 0]; break;
      case 'skewY': T = [1, Math.tan((v[0] * Math.PI) / 180), 0, 1, 0, 0]; break;
      default: throw new Error(`unsupported transform ${m[1]}`);
    }
    M = mul(M, T);
  }
  return M;
}
const applyBox = (b, M) => {
  if (!b) return b;
  const pts = [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(([x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]]);
  return [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
};
/** Skia's 3 × 3 row-major matrix for the rig */
const m9 = (M) => [r(M[0]), r(M[2]), r(M[4]), r(M[1]), r(M[3]), r(M[5]), 0, 0, 1];

/** clip paths in <defs>: id → one path (the union of its shapes) */
function clipPaths(svg) {
  const out = {};
  for (const m of svg.matchAll(/<clipPath\b([^>]*)>([\s\S]*?)<\/clipPath>/g)) {
    const id = attrs(m[1]).id;
    const ds = [];
    for (const e of m[2].matchAll(/<(\w+)([^>]*?)\/?>/g)) {
      if (e[1] === 'g') continue;
      const a = attrs(e[2]);
      // a rotated ellipse or circle bakes its rotation into the arcs (shape → ellipse); anything else transformed is not supported
      if (a.transform && e[1] !== 'ellipse' && e[1] !== 'circle') throw new Error('transformed clip shapes are not supported');
      const { s } = shape(e[1], a);
      ds.push(s.d);
    }
    out[id] = ds.join(' ');
  }
  return out;
}

function convert(svg) {
  const clips = clipPaths(svg);
  const body = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<defs>[\s\S]*?<\/defs>/g, '');
  if (/<(defs|use|clipPath|mask|linearGradient|radialGradient|text|image|style|pattern|filter)\b/.test(body)) throw new Error('unsupported content');
  const clipOf = (a) => {
    const cp = a['clip-path'];
    if (!cp) return undefined;
    const id = /url\(#([^)]+)\)/.exec(cp)?.[1];
    if (!id || clips[id] == null) throw new Error(`clip ${cp} not found`);
    return clips[id];
  };
  const root = { items: [], b: null, inh: {} };
  const stack = [root];
  for (const m of body.matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>/g)) {
    const [, close, tag, rest, self] = m;
    const top = stack[stack.length - 1];
    if (tag === 'g') {
      if (close) {
        const g = stack.pop();
        const b = g.M ? applyBox(g.b, g.M) : g.b;
        g.outer = b;
        stack[stack.length - 1].b = union(stack[stack.length - 1].b, b);
        continue;
      }
      const a = attrs(rest);
      const node = { items: [], b: null, inh: { ...top.inh, ...inheritable(a) } };
      if (a.transform) node.M = matrixOf(a.transform);
      const clip = clipOf(a);
      if (clip) node.clip = clip;
      if (a.opacity && Number(a.opacity) !== 1) node.op = Number(a.opacity);
      const id = a.id ?? '';
      const part = PARTS.find(([re]) => re.test(id));
      if (part) {
        node.part = part[1];
        const side = /^pk-(?:eye|leg|arm|ear)-([lr])/.exec(id);
        if (side) node.side = side[1];
      }
      if (id) node.id = id;
      top.items.push(node);
      if (!self) stack.push(node);
      else node.outer = null;
      continue;
    }
    if (close) continue;
    const a = { ...top.inh, ...attrs(rest) };
    const clip = clipOf(a);
    delete a['clip-path'];
    let wrapM = null;
    // circles and ellipses bake a plain rotation in; anything else gets a matrix node round the shape
    if (a.transform && !((tag === 'circle' || tag === 'ellipse') && /^rotate\([^)]*\)$/.test(a.transform.trim()))) {
      wrapM = matrixOf(a.transform);
      delete a.transform;
    }
    const { s, box } = shape(tag, a);
    if (wrapM || clip) {
      const node = { items: [s], b: box };
      if (wrapM) node.M = wrapM;
      if (clip) node.clip = clip;
      node.outer = wrapM ? applyBox(box, wrapM) : box;
      top.items.push(node);
      top.b = union(top.b, node.outer);
    } else {
      top.items.push(s);
      top.b = union(top.b, box);
    }
  }
  const finish = (n) => {
    const out = {};
    if (n.id) out.id = n.id;
    if (n.part) out.part = n.part;
    if (n.side) out.side = n.side;
    const b = n.outer !== undefined ? n.outer : n.b;
    if (b) out.box = asBox(b);
    if (n.M) out.m = m9(n.M);
    if (n.clip) out.clip = n.clip;
    if (n.op != null) out.op = n.op;
    out.items = n.items.map((it) => (it.items ? finish(it) : it));
    return out;
  };
  return finish(root);
}

if (process.argv.includes('--content')) {
  const md = readFileSync(join(ROOT, 'docs/scenarios/LIBRARY.md'), 'utf8');
  const lib = new Map([...md.matchAll(/^- ([a-z0-9][a-z0-9-]*) \(.*\) v(\d+)\s*$/gm)].map((m) => [m[1], Number(m[2])]));
  const want = JSON.parse(readFileSync(join(ROOT, 'src/story/generated/pictures.json'), 'utf8'));
  const cache = process.env.PASTELKI_LIBRARY ?? join(homedir(), '.cache/pastelki-library');
  const seed = join(homedir(), '.openclaw/workspace/pastelki/seed/svg');
  const missing = [];
  for (const slug of want) {
    const v = lib.get(slug);
    if (!v) continue;
    // never downgrade: a newer local copy (e.g. a revision waiting for Bob in the library queue) wins
    if (existsSync(join(SRC, `${slug}.svg`)) && (SOURCES[slug] ?? -1) >= v) continue;
    const from = [join(cache, slug, `${slug}-v${v}.svg`), join(seed, `${slug}.svg`)].find(existsSync);
    if (!from) {
      missing.push(slug);
      continue;
    }
    copyFileSync(from, join(SRC, `${slug}.svg`));
    SOURCES[slug] = from.startsWith(seed) ? SOURCES[slug] ?? 0 : v;
  }
  writeFileSync(VERSIONS, JSON.stringify(Object.fromEntries(Object.entries(SOURCES).sort()), null, 1) + '\n');
  if (missing.length) console.log(`! no local copy of: ${missing.join(', ')} (rsync the library cache first)`);
}

rmSync(SVG_OUT, { recursive: true, force: true });
mkdirSync(SVG_OUT, { recursive: true });
const rigs = [];
const svgs = [];
const constName = (slug) => slug.replace(/-(\w)/g, (_, c) => c.toUpperCase()).toUpperCase().replace(/^(\d)/, '_$1');
for (const f of readdirSync(SRC).filter((x) => x.endsWith('.svg')).sort()) {
  const slug = basename(f, '.svg');
  const svg = readFileSync(join(SRC, f), 'utf8');
  let rig;
  try {
    rig = convert(svg);
  } catch (e) {
    writeFileSync(join(SVG_OUT, `${slug}.ts`), `// Pastelki library picture "${slug}" v${SOURCES[slug] ?? '?'} (https://pastelki.club, MIT), kept as SVG: ${e.message}.\n// Generated by tools/art/rig.mjs — do not edit.\nexport default ${JSON.stringify(svg.trim())};\n`);
    rmSync(join(OUT, `${slug}.ts`), { force: true });
    svgs.push(slug);
    console.log(`~ src/art/svgs/${slug}.ts (${e.message})`);
    continue;
  }
  const name = constName(slug);
  const ts = `// Generated by tools/art/rig.mjs from tools/art/src/${f} — do not edit.\n`
    + `// Pastelki library picture "${slug}" v${SOURCES[slug] ?? '?'} (https://pastelki.club, MIT).\n`
    + `import type { Rig } from '@/engine/rig';\n\n`
    + `export const ${name}: Rig = ${JSON.stringify({ slug, version: SOURCES[slug] ?? 0, root: rig })};\n`;
  writeFileSync(join(OUT, `${slug}.ts`), ts);
  rigs.push([slug, name]);
}
writeFileSync(
  join(OUT, 'index.ts'),
  `// Generated by tools/art/rig.mjs — do not edit. Every picture loads on first use (Metro inlines the require).\n/* eslint-disable */\nimport type { Rig } from '@/engine/rig';\n\n` +
    `export const RIGS: Record<string, () => Rig> = {\n${rigs.map(([s, n]) => `  ${JSON.stringify(s)}: () => require('./${s}').${n},`).join('\n')}\n};\n\n` +
    `/** pictures kept as SVG text (no moving parts) */\nexport const SVGS: Record<string, () => string> = {\n${svgs.map((s) => `  ${JSON.stringify(s)}: () => require('../svgs/${s}').default,`).join('\n')}\n};\n`,
);
console.log(`✓ ${rigs.length} rigs, ${svgs.length} SVG-only pictures → src/art/rigs/index.ts`);
