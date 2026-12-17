#!/usr/bin/env node
/**
 * Renders an animal's evening scene (the land's background from src/feel/DuskMeadow + Scenery, with the animal standing
 * in it) to PNG without a simulator, through the same headless Skia as pose.mjs. One row per animal, three columns:
 * day (night 0), evening (0.5) and night (1). Tablet landscape, 1024 × 640 per cell (or --size WxH).
 *
 *   node tools/art/scene.mjs koala [out-dir]                 # <out-dir>/scene-koala.png
 *   node tools/art/scene.mjs koala,panda,flamingo out        # several animals, one sheet
 *   node tools/art/scene.mjs faraway out                     # every animal of a land
 *   node tools/art/scene.mjs valley out                      # the Valley of Dreams card of every land (met / not met)
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { headless, require, ROOT, sv } from './headless.mjs';

const React = require('react');
const { Group, Rect } = headless;
const { DuskMeadow } = require(join(ROOT, 'src/feel/DuskMeadow.tsx'));
const regions = require(join(ROOT, 'src/story/regions.ts'));
const { CATALOG } = require(join(ROOT, 'src/story/generated/index.ts'));
const { StoryAnimal, useAnimalCtl } = require(join(ROOT, 'src/story/stage/StoryAnimal.tsx'));

const argv = process.argv.slice(2);
const opt = (k, d) => {
  const i = argv.indexOf(k);
  return i >= 0 ? argv.splice(i, 2)[1] : d;
};
const [CW, CH] = opt('--size', '1024x640').split('x').map(Number);
const T = Number(opt('--t', 7.3));
const [arg = 'koala', out = join(ROOT, '.pose')] = argv;
const TAG = opt('--tag', '');

/** the palette the story gives DuskMeadow for this animal (the habitat when the app knows one) */
function paletteOf(entry) {
  if (regions.scenePalette) return regions.scenePalette(entry.region, entry.habitat);
  return regions.regionInfo(entry.region).palette;
}

function Scene({ entry, night, ox, oy }) {
  const ctl = useAnimalCtl();
  const horizon = CH * 0.5;
  const ground = CH * 0.68;
  const size = CH * 0.42;
  const layout = { width: CW, height: CH, horizon, ground };
  return React.createElement(
    Group,
    { transform: [{ translateX: ox }, { translateY: oy }], clip: { x: 0, y: 0, width: CW, height: CH } },
    React.createElement(DuskMeadow, { layout, t: sv(T), night: sv(night), breathId: entry.id, palette: paletteOf(entry) }),
    React.createElement(StoryAnimal, { id: `${entry.id}-scene`, pic: entry.pic, x: CW * 0.5, feet: ground + size * 0.1, size, clock: sv(0.3), ctl, cover: null }),
  );
}

async function scenes() {
  const ids = CATALOG.some((c) => c.region === arg) ? CATALOG.filter((c) => c.region === arg).map((c) => c.id) : arg.split(',');
  const entries = ids.map((id) => {
    const e = CATALOG.find((c) => c.id === id);
    if (!e) throw new Error(`no animal ${id}`);
    return e;
  });
  const nights = [0, 0.5, 1];
  const surface = headless.makeOffscreenSurface(nights.length * CW, entries.length * CH);
  const els = entries.flatMap((entry, r) => nights.map((n, c) => React.createElement(Scene, { key: `${r}-${c}`, entry, night: n, ox: c * CW, oy: r * CH })));
  const img = await headless.drawOffscreen(surface, React.createElement(Group, null, React.createElement(Rect, { x: 0, y: 0, width: nights.length * CW, height: entries.length * CH, color: '#000' }), ...els));
  mkdirSync(out, { recursive: true });
  const f = join(out, `scene-${arg.replace(/,/g, '-')}${TAG ? '-' + TAG : ''}.png`);
  writeFileSync(f, await img.encodeToBytes());
  console.log(f);
}

async function valley() {
  const { ValleyLandArt, valleyLandHeight } = require(join(ROOT, 'src/story/ValleyScreen.tsx'));
  const { REGIONS } = require(join(ROOT, 'src/story/types.ts'));
  const W = 420;
  const lands = REGIONS.filter((r) => CATALOG.some((c) => c.region === r));
  // every other animal met, so both looks show up
  const met = Object.fromEntries(CATALOG.filter((_, i) => i % 2 === 0).map((c) => [c.id, 1]));
  const hs = lands.map((r) => valleyLandHeight(r, W));
  const total = hs.reduce((a, b) => a + b + 18, 0);
  const SCALE = 2;
  const surface = headless.makeOffscreenSurface(W * SCALE, total * SCALE);
  let y = 0;
  const els = lands.map((r, i) => {
    const g = React.createElement(Group, { key: r, transform: [{ translateY: y }] }, React.createElement(ValleyLandArt, { region: r, width: W, clock: sv(0.4), met }));
    y += hs[i] + 18;
    return g;
  });
  const img = await headless.drawOffscreen(surface, React.createElement(Group, { transform: [{ scale: SCALE }] }, React.createElement(Rect, { x: 0, y: 0, width: W, height: total, color: '#4a4552' }), ...els));
  mkdirSync(out, { recursive: true });
  const f = join(out, `valley${TAG ? '-' + TAG : ''}.png`);
  writeFileSync(f, await img.encodeToBytes());
  console.log(f);
}

await (arg === 'valley' ? valley() : scenes());
