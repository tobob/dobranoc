#!/usr/bin/env node
/**
 * Google Play graphics from the app icon family (tools/brand/brand.mjs, applied candidate C "Sowa na księżycu"):
 *   store/play/graphics/icon-512.png         512×512, opaque (from assets/images/icon.png)
 *   store/play/graphics/feature-graphic.png  1024×500, opaque, no text: the icon's night sky + the sleeping owl
 *                                            on the moon (the splash mark), stars spread over the wide format
 *   node tools/store/play-graphics.mjs
 * Needs @resvg/resvg-js (devDependency) and ImageMagick (`magick`).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const out = path.join(root, 'store/play/graphics');
fs.mkdirSync(out, { recursive: true });
const magick = (...a) => execFileSync('magick', a, { stdio: ['ignore', 'ignore', 'inherit'] });

// icon: the 1024 store icon, downscaled; Play wants 512×512 32-bit PNG, we keep it opaque like the iOS icon
const icon = path.join(out, 'icon-512.png');
magick(path.join(root, 'assets/images/icon.png'), '-filter', 'Lanczos', '-resize', '512x512', '-alpha', 'off', icon);

// feature graphic
const mark = fs.readFileSync(path.join(root, 'docs/art/icons/C/splash-icon.svg'), 'utf8')
  .replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const W = 1024, H = 500, M = 460; // mark size (its 1024 box incl. halo and cloud); a <g>, not a nested <svg>, so the halo is not clipped,
// and the cloud runs off the bottom edge as in the icon
const cream = '#FEF6D8';
const twinkle = (x, y, r) => `<path d="M${x} ${y - r} Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y} Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r} Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y} Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r} Z" fill="${cream}"/>`;
const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cream}" opacity="0.85"/>`;
const libStar = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M50.0 10.0 L62.3 37.0 L91.8 40.4 L70.0 60.5 L75.9 89.6 L50.0 75.0 L24.1 89.6 L30.0 60.5 L8.2 40.4 L37.7 37.0 Z" fill="#F6C945" stroke="#4B4453" stroke-width="7" stroke-linejoin="round"/><path d="M44 26 L40 36" stroke="#FBE4A2" stroke-width="5" stroke-linecap="round"/></g>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><linearGradient id="fgsky" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#524167"/><stop offset="0.5" stop-color="#415275"/><stop offset="1" stop-color="#6B4B92"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#fgsky)"/>
${libStar(120, 70, 0.8)}
${[twinkle(860, 90, 24), twinkle(905, 330, 18), twinkle(250, 330, 16), twinkle(700, 430, 12)].join('')}
${[dot(70, 400, 7), dot(330, 60, 6), dot(690, 55, 7), dot(980, 200, 6), dot(820, 450, 7), dot(180, 240, 5), dot(380, 450, 6)].join('')}
<g transform="translate(${(W - M) / 2} ${H - M + 40}) scale(${M / 1024})">${mark}</g>
</svg>`;
const fg = path.join(out, 'feature-graphic.png');
fs.writeFileSync(fg, new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng());
magick(fg, '-background', '#3F3946', '-alpha', 'remove', '-alpha', 'off', fg);
console.log(`wrote ${path.relative(root, icon)}, ${path.relative(root, fg)}`);
