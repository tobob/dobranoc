#!/usr/bin/env node
/**
 * Dobranoc app icon family + splash mark (Bob, 2026-12-09: "its own icon, a full moon, very cosmic, magical and
 * sleepy"). Pastelki style: ink outline, flat fills; only the night sky, halos and the nebula are soft gradients
 * (as in the app's goodnight sky). Colours are the brand tokens of src/constants/ui.ts and mixes of them only.
 * Library pictures used as-is: owl v6 (tools/art/src/owl.svg, eyes closed with the app's sleep arc ‿) and the
 * cloud (tools/art/src/cloud.svg, without its face); the moon face uses the library moon's cheek/smile/outline.
 *
 *   node tools/brand/brand.mjs                 # render all candidates + the comparison sheet into docs/art
 *   node tools/brand/brand.mjs --apply A       # also write candidate A into assets/images (what app.json uses)
 *
 * Per candidate (docs/art/icons/<id>/): icon (iOS light / all), ios-icon-dark, ios-icon-tinted,
 * android-icon-foreground / -background / -monochrome, splash-icon (+ -dark), each as .svg source and 1024 px .png,
 * and preview-60px / preview-29px. The sheet: docs/art/icon-candidates.png.
 * Needs @resvg/resvg-js (devDependency) and ImageMagick (`magick`).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const artSrc = path.join(root, 'tools/art/src');
const outDir = path.join(root, 'docs/art');
const assets = path.join(root, 'assets/images');

// ── tokens (src/constants/ui.ts) ────────────────────────────────────────────────────────────────────────────────
const INK = { DEFAULT: '#4B4453', soft: '#6E6677', deep: '#3F3946' };
const CREAM = { DEFAULT: '#FFF8EC', 50: '#FFFCF6', 200: '#FDEFD7' };
const A_ = {
  sun: { DEFAULT: '#F6C945', soft: '#FBE59E', tint: '#FEF6D8' },
  sky: { DEFAULT: '#4A90D9', deep: '#2F6DB3', soft: '#A9CDF1', tint: '#E3F0FC' },
  leaf: { DEFAULT: '#5BB36A', soft: '#AEDDB5' },
  plum: { DEFAULT: '#9B6BC9', deep: '#7E52B3', soft: '#D2BDE8', tint: '#F0E8F8' },
  rose: { DEFAULT: '#F29BB8', deep: '#B5446D', soft: '#F8CADA' },
  peach: { soft: '#F9C79A' },
};
const CHEEK = '#F4A3B4'; // the library pictures' cheek
function mix(a, b, k) {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(((A >> s) & 255) * (1 - k) + ((B >> s) & 255) * k);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1).toUpperCase()}`;
}
const TEAL = mix(A_.sky.DEFAULT, A_.leaf.DEFAULT, 0.45);
const TEAL_SOFT = mix(A_.sky.soft, A_.leaf.soft, 0.45);
const deepBlue = mix(INK.deep, A_.sky.deep, 0.32);
const deepPlum = mix(INK.deep, A_.plum.deep, 0.3);
/** the splash / root background: the app's root view and Stack contentStyle (src/app/_layout.tsx) */
const SPLASH_BG = INK.deep;
const NIGHT = mix(INK.deep, '#000000', 0.42); // the system-dark icon's sky (dark mode only)

// ── shapes ──────────────────────────────────────────────────────────────────────────────────────────────────────
const f = (n) => Math.round(n * 10) / 10;
let uid = 0;
const id = (p) => `${p}${++uid}`;

function sky(stops, defs) {
  const g = id('sky');
  defs.push(`<linearGradient id="${g}" x1="0" y1="0" x2="0.25" y2="1">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`);
  return `<rect width="1024" height="1024" fill="url(#${g})"/>`;
}
function halo(cx, cy, r, mr, defs, strength = 1) {
  const g = id('halo');
  const k = mr / r;
  defs.push(`<radialGradient id="${g}" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="${f(k * 0.9 * 100) / 100}" stop-color="${A_.sun.tint}" stop-opacity="${0.55 * strength}"/><stop offset="${f((k + (1 - k) * 0.3) * 100) / 100}" stop-color="${A_.sun.tint}" stop-opacity="${0.2 * strength}"/><stop offset="${f((k + (1 - k) * 0.62) * 100) / 100}" stop-color="${A_.plum.tint}" stop-opacity="${0.07 * strength}"/><stop offset="1" stop-color="${A_.plum.tint}" stop-opacity="0"/></radialGradient>`);
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${g})"/>`;
}
/** a four-point twinkle (soft star), flat */
function twinkle(x, y, s, fill = A_.sun.tint, op = 1) {
  const q = s * 0.16;
  return `<path d="M${f(x)} ${f(y - s)} Q${f(x + q)} ${f(y - q)} ${f(x + s)} ${f(y)} Q${f(x + q)} ${f(y + q)} ${f(x)} ${f(y + s)} Q${f(x - q)} ${f(y + q)} ${f(x - s)} ${f(y)} Q${f(x - q)} ${f(y - q)} ${f(x)} ${f(y - s)} Z" fill="${fill}" opacity="${op}"/>`;
}
/** the library star (tools/art/src/star.svg) without its face: five points, ink outline */
function libStar(x, y, s, mono) {
  const k = s / 100;
  const fill = mono ? '#fff' : A_.sun.DEFAULT;
  return `<g transform="translate(${f(x - 50 * k)} ${f(y - 50 * k)}) scale(${f(k * 1000) / 1000})"><path d="M50.0 10.0 L62.3 37.0 L91.8 40.4 L70.0 60.5 L75.9 89.6 L50.0 75.0 L24.1 89.6 L30.0 60.5 L8.2 40.4 L37.7 37.0 Z" fill="${fill}" ${mono ? '' : `stroke="${INK.DEFAULT}" stroke-width="7"`} stroke-linejoin="round"/>${mono ? '' : `<path d="M44 26 L40 36" stroke="#FBE4A2" stroke-width="5" stroke-linecap="round"/>`}</g>`;
}
const dot = (x, y, r, fill = A_.sun.tint, op = 0.85) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"/>`;

/** the app's closed sleeping eye ‿ (src/engine/face.ts sleepArc) for an eye box centred at (cx, cy), w wide */
function sleepArc(cx, cy, w) {
  const half = w * 0.6;
  return `M${f(cx - half)} ${f(cy - w * 0.05)} Q${f(cx)} ${f(cy + w * 0.5)} ${f(cx + half)} ${f(cy - w * 0.05)}`;
}

/**
 * The full moon: sun.soft disc, ink outline, flat craters, a shine stroke (library moon), and — with `face` — the
 * channel's sleepy face: closed eyes ‿, rosy cheeks, a small smile.
 */
function moon({ cx, cy, r, face = true, mono = false, dim = false }) {
  const out = [];
  const fill = mono ? '#fff' : dim ? mix(A_.sun.soft, A_.sun.DEFAULT, 0.18) : A_.sun.soft;
  const crater = mix(A_.sun.soft, A_.sun.DEFAULT, 0.55);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`);
  if (!mono) {
    out.push(`<circle cx="${f(cx + 0.46 * r)}" cy="${f(cy - 0.42 * r)}" r="${f(0.15 * r)}" fill="${crater}" opacity="0.75"/>`);
    out.push(`<circle cx="${f(cx + 0.15 * r)}" cy="${f(cy - 0.66 * r)}" r="${f(0.075 * r)}" fill="${crater}" opacity="0.7"/>`);
    out.push(`<circle cx="${f(cx + 0.72 * r)}" cy="${f(cy + 0.02 * r)}" r="${f(0.085 * r)}" fill="${crater}" opacity="0.7"/>`);
    if (!face) out.push(`<circle cx="${f(cx - 0.3 * r)}" cy="${f(cy + 0.3 * r)}" r="${f(0.12 * r)}" fill="${crater}" opacity="0.7"/>`, `<circle cx="${f(cx - 0.5 * r)}" cy="${f(cy - 0.1 * r)}" r="${f(0.07 * r)}" fill="${crater}" opacity="0.65"/>`);
    // the library shine: a short light stroke inside the top-left edge
    const a0 = (205 * Math.PI) / 180, a1 = (245 * Math.PI) / 180, rr = 0.76 * r;
    out.push(`<path d="M${f(cx + rr * Math.cos(a0))} ${f(cy + rr * Math.sin(a0))} A${f(rr)} ${f(rr)} 0 0 1 ${f(cx + rr * Math.cos(a1))} ${f(cy + rr * Math.sin(a1))}" fill="none" stroke="${A_.sun.tint}" stroke-width="${f(0.07 * r)}" stroke-linecap="round"/>`);
    out.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK.DEFAULT}" stroke-width="${f(0.075 * r)}"/>`);
  }
  if (face) {
    const ink = mono ? '#000' : INK.DEFAULT;
    const w = 0.25 * r;
    const sw = f(0.085 * r);
    out.push(`<path d="${sleepArc(cx - 0.34 * r, cy + 0.02 * r, w)} M${sleepArc(cx + 0.34 * r, cy + 0.02 * r, w).slice(1)}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>`);
    if (!mono) out.push(`<ellipse cx="${f(cx - 0.52 * r)}" cy="${f(cy + 0.27 * r)}" rx="${f(0.12 * r)}" ry="${f(0.084 * r)}" fill="${CHEEK}" opacity="0.75"/>`, `<ellipse cx="${f(cx + 0.52 * r)}" cy="${f(cy + 0.27 * r)}" rx="${f(0.12 * r)}" ry="${f(0.084 * r)}" fill="${CHEEK}" opacity="0.75"/>`);
    out.push(`<path d="M${f(cx - 0.1 * r)} ${f(cy + 0.27 * r)} Q${f(cx)} ${f(cy + 0.39 * r)} ${f(cx + 0.1 * r)} ${f(cy + 0.27 * r)}" fill="none" stroke="${ink}" stroke-width="${f(0.06 * r)}" stroke-linecap="round"/>`);
  }
  return out.join('');
}

/** owl v6 from the library, asleep: pupils and highlights replaced by the sleep arc ‿ over each pupil */
function sleepingOwl(x, y, k, mono) {
  let svg = fs.readFileSync(path.join(artSrc, 'owl.svg'), 'utf8');
  svg = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  svg = svg.replace(/<g id="pk-eye-[lr]-[23]">.*?<\/g>/g, '');
  const arcs = `<path d="${sleepArc(38, 43, 13)} M${sleepArc(62, 43, 13).slice(1)}" fill="none" stroke="#4B4453" stroke-width="3.4" stroke-linecap="round"/>`;
  svg = svg.replace('<ellipse cx="28" cy="58"', `${arcs}<ellipse cx="28" cy="58"`);
  if (mono) {
    // a cut-out silhouette: the body in black with a thick black edge (gap to the moon), the eye discs white
    return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M22 14 L36 24 C44 22 56 22 64 24 L78 14 C82 28 84 40 84 54 C84 76 70 92 50 92 C30 92 16 76 16 54 C16 40 18 28 22 14 Z" fill="#000" stroke="#000" stroke-width="10" stroke-linejoin="round"/><path d="M14 66 C9 74 13 82 23 84 C26 78 26 72 23 66 Z M21 48 C11 54 9 64 12 72 C17 75 23 70 24 63 C25 57 24 51 21 48 Z M86 66 C91 74 87 82 77 84 C74 78 74 72 77 66 Z M79 48 C89 54 91 64 88 72 C83 75 77 70 76 63 C75 57 76 51 79 48 Z" fill="#000" stroke="#000" stroke-width="10" stroke-linejoin="round"/><circle cx="37" cy="42" r="11" fill="#fff"/><circle cx="63" cy="42" r="11" fill="#fff"/><path d="${sleepArc(38, 43, 13)} M${sleepArc(62, 43, 13).slice(1)}" fill="none" stroke="#000" stroke-width="4.4" stroke-linecap="round"/><path d="M45 52 L55 52 L50 59 Z" fill="#fff"/></g>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${k})">${svg}</g>`;
}
/** the library cloud without its face (a soft blanket) */
function cloud(x, y, k, mono) {
  const d = 'M24 76 C12 76 6 68 6 60 C6 50 14 44 22 45 C22 32 32 24 44 26 C50 16 66 16 72 28 C84 28 94 38 92 52 C96 58 94 76 78 76 Z';
  if (mono) return `<g transform="translate(${x} ${y}) scale(${k})"><path d="${d}" fill="#fff" stroke="#000" stroke-width="6" stroke-linejoin="round"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="${d}" fill="${CREAM[50]}" stroke="${INK.DEFAULT}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 70 C40 74 64 74 82 70" fill="none" stroke="${A_.plum.soft}" stroke-width="4" stroke-linecap="round"/><path d="M30 36 C33 31 38 29 43 30" fill="none" stroke="${A_.plum.tint}" stroke-width="3.5" stroke-linecap="round"/></g>`;
}

/** a soft nebula swirl: three blurred spiral arms in plum, rose and teal (the goodnight sky's nebula mood) */
function nebula(cx, cy, defs, strength = 1) {
  const blur = id('blur');
  defs.push(`<filter id="${blur}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="38"/></filter>`);
  const arms = [
    [A_.plum.DEFAULT, 0, 150, 0.75],
    [A_.rose.DEFAULT, (2 * Math.PI) / 3, 110, 0.55],
    [TEAL, (4 * Math.PI) / 3, 120, 0.5],
  ];
  const paths = arms.map(([c, off, w, op]) => {
    const pts = [];
    for (let t = 0.2; t <= 4.2; t += 0.1) {
      const r = 30 + 78 * t;
      const a = off - t * 0.95;
      pts.push(`${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a) * 0.78)}`);
    }
    return `<path d="M${pts.join(' L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${op * strength}"/>`;
  });
  return `<g filter="url(#${blur})">${paths.join('')}<circle cx="${cx}" cy="${cy}" r="90" fill="${A_.rose.soft}" opacity="${0.55 * strength}"/></g>`;
}
/** a small comet: a cream head with an ink outline and a soft tapering tail */
function comet(hx, hy, ex, ey, r, defs, mono) {
  const dx = ex - hx, dy = ey - hy, L = Math.hypot(dx, dy);
  const px = -dy / L, py = dx / L;
  const tail = `M${f(hx + px * r * 0.95)} ${f(hy + py * r * 0.95)} Q${f(hx + dx * 0.5 + px * r * 0.5)} ${f(hy + dy * 0.5 + py * r * 0.5)} ${ex} ${ey} Q${f(hx + dx * 0.5 - px * r * 0.5)} ${f(hy + dy * 0.5 - py * r * 0.5)} ${f(hx - px * r * 0.95)} ${f(hy - py * r * 0.95)} Z`;
  if (mono) return `<path d="${tail}" fill="#fff" opacity="0.8"/><circle cx="${hx}" cy="${hy}" r="${r}" fill="#fff"/>`;
  const g = id('tail');
  defs.push(`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${hx}" y1="${hy}" x2="${ex}" y2="${ey}"><stop offset="0" stop-color="${A_.sun.tint}" stop-opacity="0.95"/><stop offset="0.45" stop-color="${A_.rose.soft}" stop-opacity="0.55"/><stop offset="1" stop-color="${A_.plum.soft}" stop-opacity="0"/></linearGradient>`);
  return `<path d="${tail}" fill="url(#${g})"/><circle cx="${hx}" cy="${hy}" r="${r}" fill="${A_.sun.tint}" stroke="${INK.DEFAULT}" stroke-width="${f(r * 0.32)}"/>`;
}

// ── the candidates ──────────────────────────────────────────────────────────────────────────────────────────────
// Each candidate draws in a 1024 box: `sky(dark, defs)` the full-bleed night, `mark(dark, defs)` the moon & co.,
// `mono()` the same mark in white/black (a mask: white shows) for the tinted and the Android monochrome icons.
const CANDIDATES = {
  A: {
    name: 'Księżyc śpioch',
    sky: (dark, defs) => sky(dark ? [NIGHT, mix(NIGHT, A_.plum.deep, 0.22), mix(INK.deep, A_.plum.deep, 0.3)] : [deepBlue, mix(INK.DEFAULT, A_.plum.deep, 0.32), mix(A_.plum.deep, INK.deep, 0.35)], defs)
      + [twinkle(170, 200, 34), twinkle(860, 250, 26), twinkle(820, 840, 30), dot(250, 820, 9), dot(120, 520, 7), dot(905, 560, 8), dot(700, 120, 7), dot(330, 110, 6)].join(''),
    mark: (dark, defs) => halo(512, 512, 470, 300, defs, dark ? 0.7 : 1) + moon({ cx: 512, cy: 512, r: 300, dim: dark }),
    mono: () => moon({ cx: 512, cy: 512, r: 300, mono: true }) + [twinkle(170, 200, 34, '#fff'), twinkle(860, 250, 26, '#fff'), twinkle(820, 840, 30, '#fff')].join(''),
    markR: 330,
  },
  B: {
    name: 'Kosmiczny księżyc',
    sky: (dark, defs) => sky(dark ? [NIGHT, mix(NIGHT, A_.plum.deep, 0.25), mix(INK.deep, A_.rose.deep, 0.25)] : [deepBlue, mix(INK.DEFAULT, A_.plum.deep, 0.3), mix(A_.plum.deep, A_.rose.deep, 0.5)], defs)
      + nebula(560, 470, defs, dark ? 0.75 : 1)
      + [twinkle(150, 170, 28), twinkle(880, 640, 24), twinkle(330, 300, 16, A_.rose.soft), twinkle(740, 470, 14, TEAL_SOFT), dot(200, 400, 7), dot(640, 330, 6), dot(860, 860, 8), dot(120, 760, 7), dot(450, 140, 6), dot(930, 430, 5)].join(''),
    mark: (dark, defs) => comet(745, 265, 965, 70, 42, defs) + halo(440, 590, 400, 245, defs, dark ? 0.7 : 1) + moon({ cx: 440, cy: 590, r: 245, dim: dark }),
    mono: () => comet(745, 265, 965, 70, 42, [], true) + moon({ cx: 440, cy: 590, r: 245, mono: true }) + [twinkle(150, 170, 28, '#fff'), twinkle(880, 640, 24, '#fff')].join(''),
    markR: 380,
  },
  C: {
    name: 'Sowa na księżycu',
    sky: (dark, defs) => sky(dark ? [NIGHT, mix(NIGHT, A_.sky.deep, 0.2), mix(INK.deep, A_.plum.deep, 0.3)] : [deepPlum, mix(INK.DEFAULT, A_.sky.deep, 0.35), mix(A_.plum.deep, INK.deep, 0.3)], defs)
      + [libStar(170, 190, 92), twinkle(860, 170, 28), twinkle(900, 520, 22), dot(130, 470, 8), dot(300, 90, 6), dot(700, 80, 7), dot(110, 680, 7), dot(930, 720, 7)].join(''),
    mark: (dark, defs) => halo(512, 400, 460, 300, defs, dark ? 0.7 : 1) + moon({ cx: 512, cy: 400, r: 300, face: false, dim: dark }) + sleepingOwl(512 - 50 * 5.2, 870 - 96 * 5.2, 5.2) + cloud(512 - 50 * 6.2, 800 - 20 * 6.2, 6.2),
    mono: () => moon({ cx: 512, cy: 400, r: 300, face: false, mono: true }) + sleepingOwl(512 - 50 * 5.2, 870 - 96 * 5.2, 5.2, true) + cloud(512 - 50 * 6.2, 800 - 20 * 6.2, 6.2, true) + libStar(170, 190, 92, true),
    markR: 440,
  },
};

// ── documents ───────────────────────────────────────────────────────────────────────────────────────────────────
const doc = (defs, body, size = 1024) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${size}" height="${size}" viewBox="0 0 1024 1024"><defs>${defs.join('')}</defs>${body}</svg>`;

function family(c) {
  const out = {};
  let defs = [];
  out.icon = doc(defs, c.sky(false, defs) + c.mark(false, defs));
  defs = [];
  out['ios-icon-dark'] = doc(defs, c.sky(true, defs) + c.mark(true, defs));
  // tinted (iOS 18+): an opaque grayscale picture; the system tints it by luminance
  defs = [`<mask id="m">${c.mono()}</mask>`, `<radialGradient id="tg" cx="0.5" cy="0.35" r="0.8"><stop offset="0" stop-color="#2A2A2A"/><stop offset="1" stop-color="#0B0B0B"/></radialGradient>`];
  out['ios-icon-tinted'] = doc(defs, `<rect width="1024" height="1024" fill="url(#tg)"/><rect width="1024" height="1024" fill="#EDEDED" mask="url(#m)"/>`);
  // Android adaptive: the sky as background, the mark scaled into the 66/108 safe circle as foreground
  defs = [];
  out['android-icon-background'] = doc(defs, c.sky(false, defs));
  const s = f(((1024 * 66) / 108 / 2 / c.markR) * 1000) / 1000;
  defs = [];
  out['android-icon-foreground'] = doc(defs, `<g transform="translate(512 512) scale(${s}) translate(-512 -512)">${c.mark(false, defs)}</g>`);
  defs = [`<mask id="m">${c.mono()}</mask>`];
  out['android-icon-monochrome'] = doc(defs, `<g transform="translate(512 512) scale(${s}) translate(-512 -512)"><rect width="1024" height="1024" fill="#fff" mask="url(#m)"/></g>`);
  // splash mark: the moon (and friends) with its halo, transparent around, on the root view colour
  defs = [];
  out['splash-icon'] = doc(defs, c.mark(false, defs));
  defs = [];
  out['splash-icon-dark'] = doc(defs, c.mark(true, defs));
  return out;
}

const OPAQUE = new Set(['icon', 'ios-icon-dark', 'ios-icon-tinted', 'android-icon-background']);
function png(svg, px) {
  return new Resvg(svg, { fitTo: { mode: 'width', value: px }, font: { loadSystemFonts: true, defaultFontFamily: 'Helvetica Neue' } }).render().asPng();
}
const magick = (...args) => execFileSync('magick', args, { stdio: ['ignore', 'ignore', 'inherit'] });
function writePng(file, svg, px, opaque) {
  fs.writeFileSync(file, png(svg, px));
  if (opaque) magick(file, '-background', SPLASH_BG, '-alpha', 'remove', '-alpha', 'off', file); // iOS: no transparency
}

// ── render ──────────────────────────────────────────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const apply = args.includes('--apply') ? args[args.indexOf('--apply') + 1] : null;
const iconsDir = path.join(outDir, 'icons');
const rendered = {};
for (const [key, c] of Object.entries(CANDIDATES)) {
  const dir = path.join(iconsDir, key);
  fs.mkdirSync(dir, { recursive: true });
  const fam = family(c);
  for (const [name, svg] of Object.entries(fam)) {
    fs.writeFileSync(path.join(dir, `${name}.svg`), svg);
    writePng(path.join(dir, `${name}.png`), svg, 1024, OPAQUE.has(name));
  }
  for (const px of [60, 29]) magick(path.join(dir, 'icon.png'), '-filter', 'Lanczos', '-resize', `${px}x${px}`, path.join(dir, `preview-${px}px.png`));
  for (const px of [60, 29]) magick(path.join(dir, 'ios-icon-dark.png'), '-filter', 'Lanczos', '-resize', `${px}x${px}`, path.join(dir, `preview-dark-${px}px.png`));
  for (const px of [60, 29]) magick(path.join(dir, 'ios-icon-tinted.png'), '-filter', 'Lanczos', '-resize', `${px}x${px}`, path.join(dir, `preview-tinted-${px}px.png`));
  rendered[key] = dir;
}

if (apply) {
  const dir = rendered[apply];
  if (!dir) throw new Error(`unknown candidate ${apply}`);
  for (const name of ['icon', 'ios-icon-dark', 'ios-icon-tinted', 'android-icon-foreground', 'android-icon-background', 'android-icon-monochrome', 'splash-icon', 'splash-icon-dark']) {
    fs.copyFileSync(path.join(dir, `${name}.png`), path.join(assets, `${name}.png`));
  }
  magick(path.join(dir, 'icon.png'), '-resize', '48x48', path.join(assets, 'favicon.png'));
  console.log(`applied candidate ${apply} → assets/images`);
}

// ── the comparison sheet ────────────────────────────────────────────────────────────────────────────────────────
const b64 = (file) => `data:image/png;base64,${fs.readFileSync(file).toString('base64')}`;
const img = (file, x, y, w, h = w, extra = '') => `<image x="${x}" y="${y}" width="${w}" height="${h}" xlink:href="${b64(file)}" ${extra}/>`;
const T = (x, y, s, text, { w = 400, c = INK.DEFAULT, a = 'start' } = {}) => `<text x="${x}" y="${y}" font-family="Helvetica Neue, Arial" font-size="${s}" font-weight="${w}" fill="${c}" text-anchor="${a}">${text}</text>`;
/** an iOS squircle-ish clip (continuous corners ≈ 22.4 % radius) */
const sq = (x, y, s) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${f(s * 0.224)}"/>`;

function sheet() {
  const W = 3080, H = 1600;
  const defs = [];
  const body = [`<rect width="${W}" height="${H}" fill="${CREAM.DEFAULT}"/>`, T(60, 86, 46, 'Dobranoc · kandydaci na ikonę i splash', { w: 700 }), T(60, 130, 24, 'Pastelki: obrys tuszem, płaskie wypełnienia, miękka poświata nocnego nieba. Każdy kandydat: iOS jasna / ciemna / tinted, Android adaptive + monochrome, 60 px i 29 px.', { c: INK.soft })];
  const keys = Object.keys(CANDIDATES);
  const colW = 600;
  keys.forEach((key, i) => {
    const c = CANDIDATES[key];
    const dir = rendered[key];
    const x0 = 60 + i * (colW + 30);
    let y = 180;
    body.push(`<rect x="${x0}" y="${y}" width="${colW}" height="1390" rx="28" fill="${CREAM[50]}" stroke="${CREAM[200]}" stroke-width="3"/>`);
    body.push(T(x0 + 30, y + 62, 40, `${key} · ${c.name}`, { w: 700 }));
    // big icon
    const cp = id('cp');
    defs.push(`<clipPath id="${cp}">${sq(x0 + 80, y + 100, 440)}</clipPath>`);
    body.push(img(path.join(dir, 'icon.png'), x0 + 80, y + 100, 440, 440, `clip-path="url(#${cp})"`));
    y += 580;
    // variants row
    const vs = [['ios-icon-dark', 'iOS ciemna'], ['ios-icon-tinted', 'iOS tinted']];
    vs.forEach(([n, label], j) => {
      const xx = x0 + 30 + j * 140;
      const cpv = id('cp');
      defs.push(`<clipPath id="${cpv}">${sq(xx, y, 120)}</clipPath>`);
      body.push(img(path.join(dir, `${n}.png`), xx, y, 120, 120, `clip-path="url(#${cpv})"`), T(xx + 60, y + 150, 18, label, { a: 'middle', c: INK.soft }));
    });
    // Android adaptive (circle mask) and themed monochrome
    const ax = x0 + 30 + 2 * 140;
    const ca = id('ca');
    defs.push(`<clipPath id="${ca}"><circle cx="${ax + 60}" cy="${y + 60}" r="60"/></clipPath>`);
    // the launcher shows the inner 72/108 of the layers
    const z = 120 * (108 / 72), off = (z - 120) / 2;
    body.push(`<g clip-path="url(#${ca})">${img(path.join(dir, 'android-icon-background.png'), ax - off, y - off, z)}${img(path.join(dir, 'android-icon-foreground.png'), ax - off, y - off, z)}</g>`, T(ax + 60, y + 150, 18, 'Android', { a: 'middle', c: INK.soft }));
    const mx = ax + 140;
    const cm = id('cm');
    const mk = id('mk');
    defs.push(`<clipPath id="${cm}"><circle cx="${mx + 60}" cy="${y + 60}" r="60"/></clipPath>`, `<mask id="${mk}" maskUnits="userSpaceOnUse" x="${mx - off}" y="${y - off}" width="${z}" height="${z}">${img(path.join(dir, 'android-icon-monochrome.png'), mx - off, y - off, z)}</mask>`);
    body.push(`<g clip-path="url(#${cm})"><rect x="${mx}" y="${y}" width="120" height="120" fill="${A_.plum.tint}"/><rect x="${mx - off}" y="${y - off}" width="${z}" height="${z}" fill="${A_.plum.deep}" mask="url(#${mk})"/></g>`, T(mx + 60, y + 150, 18, 'Android themed', { a: 'middle', c: INK.soft }));
    y += 200;
    // true-size previews on light and dark home screens
    body.push(T(x0 + 30, y, 22, 'Rzeczywisty rozmiar: 60 px i 29 px', { w: 600 }));
    y += 20;
    const strips = [['preview', '#E9E2F2', 'jasny ekran'], ['preview-dark', '#1E1B22', 'ciemny ekran'], ['preview-tinted', '#1E1B22', 'tinted']];
    strips.forEach(([p, bg, label], j) => {
      const sx = x0 + 30, sy = y + j * 110;
      body.push(`<rect x="${sx}" y="${sy}" width="540" height="96" rx="16" fill="${bg}"/>`);
      const c60 = id('c'), c29 = id('c');
      defs.push(`<clipPath id="${c60}">${sq(sx + 20, sy + 18, 60)}</clipPath>`, `<clipPath id="${c29}">${sq(sx + 110, sy + 33, 29)}</clipPath>`);
      const tint = p === 'preview-tinted' ? ` style="filter:none"` : '';
      body.push(img(path.join(dir, `${p}-60px.png`), sx + 20, sy + 18, 60, 60, `clip-path="url(#${c60})"${tint}`));
      body.push(img(path.join(dir, `${p}-29px.png`), sx + 110, sy + 33, 29, 29, `clip-path="url(#${c29})"`));
      body.push(T(sx + 160, sy + 54, 20, `Dobranoc · ${label}`, { c: bg === '#1E1B22' ? CREAM[200] : INK.DEFAULT }));
    });
    y += 360;
    // 29 px blown up ×3 (nearest neighbour): what the pixels really carry
    body.push(T(x0 + 30, y, 22, '29 px w powiększeniu ×3 (jasna / ciemna / tinted)', { w: 600 }));
    ['preview', 'preview-dark', 'preview-tinted'].forEach((p, j) => body.push(img(path.join(dir, `${p}-29px.png`), x0 + 30 + j * 110, y + 20, 87, 87, 'image-rendering="optimizeSpeed"')));
  });
  // phones: home screen (light) with the three icons at 60 pt, and the splash
  const px0 = 60 + 3 * (colW + 30) + 10;
  const phone = (x, y, inner, label) => {
    const pw = 390, ph = 844, k = 0.84;
    const cpp = id('ph');
    defs.push(`<clipPath id="${cpp}"><rect x="0" y="0" width="${pw}" height="${ph}" rx="56"/></clipPath>`);
    return `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-14" y="-14" width="${pw + 28}" height="${ph + 28}" rx="68" fill="${INK.DEFAULT}"/><g clip-path="url(#${cpp})">${inner}</g><rect x="${pw / 2 - 62}" y="12" width="124" height="36" rx="18" fill="#111"/></g>${T(x + (pw * k) / 2, y + ph * k + 50, 24, label, { a: 'middle', w: 600 })}`;
  };
  // home screen: wallpaper + placeholder app icons + our three
  const wall = id('wall');
  defs.push(`<linearGradient id="${wall}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${A_.sky.soft}"/><stop offset="0.55" stop-color="${A_.plum.soft}"/><stop offset="1" stop-color="${A_.rose.soft}"/></linearGradient>`);
  const home = [`<rect width="390" height="844" fill="url(#${wall})"/>`, T(40, 34, 17, '21:37', { w: 600, c: INK.DEFAULT })];
  const gx = (col) => 27 + col * 87, gy = (row) => 80 + row * 104;
  const placeholders = ['#F7B7B1', '#AEDDB5', '#FBE59E', '#A9CDF1', '#F9C79A', '#D2BDE8', '#F8CADA', '#E3F0FC', '#FDEFD7'];
  let pi = 0;
  for (let row = 0; row < 5; row++) for (let col = 0; col < 4; col++) {
    const slot = row === 1 ? col - 0 : -1;
    const x = gx(col), y = gy(row);
    if (row === 1 && col < 3) {
      const key = keys[col];
      const cc = id('hc');
      defs.push(`<clipPath id="${cc}">${sq(x, y, 60)}</clipPath>`);
      home.push(img(path.join(rendered[key], 'preview-60px.png'), x, y, 60, 60, `clip-path="url(#${cc})"`), T(x + 30, y + 78, 12, `Dobranoc ${key}`, { a: 'middle', c: INK.DEFAULT, w: 500 }));
    } else {
      void slot;
      home.push(`<rect x="${x}" y="${y}" width="60" height="60" rx="13.4" fill="${placeholders[pi++ % placeholders.length]}" opacity="0.9"/>`, `<rect x="${x + 16}" y="${y + 74}" width="28" height="6" rx="3" fill="${INK.DEFAULT}" opacity="0.25"/>`);
    }
  }
  home.push(`<rect x="14" y="730" width="362" height="96" rx="32" fill="#ffffff" opacity="0.35"/>`);
  for (let col = 0; col < 4; col++) home.push(`<rect x="${gx(col)}" y="748" width="60" height="60" rx="13.4" fill="${placeholders[(col + 3) % placeholders.length]}"/>`);
  // dark home screen with the dark icons
  const homeDark = [`<rect width="390" height="844" fill="#17151B"/>`, T(40, 34, 17, '21:37', { w: 600, c: CREAM[200] })];
  pi = 0;
  for (let row = 0; row < 5; row++) for (let col = 0; col < 4; col++) {
    const x = gx(col), y = gy(row);
    if (row === 1 && col < 3) {
      const key = keys[col];
      const cc = id('hc');
      defs.push(`<clipPath id="${cc}">${sq(x, y, 60)}</clipPath>`);
      homeDark.push(img(path.join(rendered[key], 'preview-dark-60px.png'), x, y, 60, 60, `clip-path="url(#${cc})"`), T(x + 30, y + 78, 12, `Dobranoc ${key}`, { a: 'middle', c: CREAM[200], w: 500 }));
    } else {
      homeDark.push(`<rect x="${x}" y="${y}" width="60" height="60" rx="13.4" fill="#2C2833"/>`, `<rect x="${x + 16}" y="${y + 74}" width="28" height="6" rx="3" fill="${CREAM[200]}" opacity="0.25"/>`);
    }
  }
  // splash: the root colour + candidate A's mark at imageWidth 200 pt, centred
  const splash = [`<rect width="390" height="844" fill="${SPLASH_BG}"/>`, img(path.join(rendered.A, 'splash-icon.png'), 95, 322, 200, 200)];
  body.push(phone(px0, 180, home.join(''), 'Ekran główny (60 pt)'));
  body.push(phone(px0 + 360, 180, homeDark.join(''), 'Tryb ciemny'));
  body.push(phone(px0 + 720, 180, splash.join(''), 'Splash (A, #3F3946)'));
  body.push(T(px0, 980, 22, 'Splash: tło #3F3946 = tło widoku aplikacji (INK.deep),', { c: INK.soft }), T(px0, 1012, 22, 'więc po splashu nie ma błysku; iOS wygasza go w 600 ms', { c: INK.soft }), T(px0, 1044, 22, 'prosto w pierwszą scenę (zmierzch na łące).', { c: INK.soft }));
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs.join('')}</defs>${body.join('')}</svg>`;
}
const sheetSvg = sheet();
const sheetFile = path.join(outDir, 'icon-candidates.png');
fs.writeFileSync(sheetFile, new Resvg(sheetSvg, { font: { loadSystemFonts: true, defaultFontFamily: 'Helvetica Neue' } }).render().asPng());
console.log(`sheet → ${path.relative(root, sheetFile)}`);
