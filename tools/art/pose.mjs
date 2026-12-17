#!/usr/bin/env node
/**
 * Renders the app's own drawing code (src/engine Character, src/story/stage/StoryAnimal, the tucked props) to PNG
 * without a simulator: headless Skia (CanvasKit) + tiny shims for Reanimated / React Native, the TypeScript sources
 * transpiled on the fly. What you see is what the app draws for that frame.
 *
 *   node tools/art/pose.mjs <pic> [out-dir]            # contact sheet <out-dir>/<pic>.png (default /tmp-ish dir)
 *   node tools/art/pose.mjs snowman out --cover cieply-szalik-w-paski
 *   node tools/art/pose.mjs all out                     # every main character of release 1.0
 *
 * Frames (left → right, top → bottom): rest, talking, yawn (rising), yawn peak, heavy lids, asleep, joy, wave up,
 * wave across, extremes (every part at the far end of its range, both ways), with the tucked prop (if any), asleep
 * under the prop. Each cell is 300 × 300 px with the animal 220 px tall.
 */
import { createRequire, Module } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(join(ROOT, 'package.json'));
const ts = require('typescript');

// ── shims ─────────────────────────────────────────────────────────────────────────────────────────────────────
const sv = (v) => {
  const o = { _isReanimatedSharedValue: true, value: v };
  o.get = () => o.value;
  o.set = (x) => {
    o.value = typeof x === 'function' ? x(o.value) : x;
  };
  o.modify = (f) => {
    o.value = f(o.value);
  };
  return o;
};
const ease = () => (t) => t;
const REANIMATED = {
  useSharedValue: sv,
  useDerivedValue: (f) => sv(f()),
  useAnimatedReaction: () => {},
  useReducedMotion: () => false,
  useFrameCallback: () => {},
  withTiming: (v) => v,
  ReduceMotion: { System: "system", Always: "always", Never: "never" },
  withSpring: (v) => v,
  withRepeat: (v) => v,
  withSequence: (...v) => v[v.length - 1],
  withDelay: (_d, v) => v,
  cancelAnimation: () => {},
  runOnJS: (f) => f,
  runOnUI: (f) => f,
  makeMutable: sv,
  Easing: { linear: (t) => t, quad: (t) => t * t, cubic: (t) => t * t * t, in: ease, out: ease, inOut: ease, bezier: ease, ease: (t) => t, sin: (t) => t, exp: (t) => t },
};
const RN = {
  Platform: { OS: 'ios', select: (o) => o.ios ?? o.native ?? o.default },
  AppState: { addEventListener: () => ({ remove() {} }), currentState: 'active' },
  Settings: { get: () => null, set: () => {} },
  Dimensions: { get: () => ({ width: 390, height: 844, scale: 3, fontScale: 1 }) },
  StyleSheet: { create: (s) => s },
};
const SHIMS = {
  'react-native-reanimated': REANIMATED,
  'react-native-worklets': { scheduleOnRN: (f, ...a) => f(...a), scheduleOnUI: (f, ...a) => f(...a), runOnJS: (f) => f },
  'react-native': RN,
  'expo-haptics': { impactAsync: () => {}, ImpactFeedbackStyle: {} },
  'expo-audio': { createAudioPlayer: () => ({}), setAudioModeAsync: async () => {} },
  '@/audio': { sfx: () => {}, music: () => {} },
  'expo-sqlite/kv-store': { default: { getItemSync: () => null, setItemSync: () => {} } },
};

// headless Skia: CanvasKit first, then the headless entry plus the `Skia` object the app imports
const CanvasKitInit = require('canvaskit-wasm/bin/full/canvaskit');
globalThis.CanvasKit = await CanvasKitInit();
const headless = require('react-native-skia/lib/commonjs/headless');
const { Skia } = headless.getSkiaExports();
globalThis.__DEV__ = false;
SHIMS['react-native-skia'] = { ...headless, Skia };

const origResolve = Module._resolveFilename;
Module._resolveFilename = function (req, parent, ...rest) {
  if (SHIMS[req]) return `shim:${req}`;
  if (req.startsWith('@/')) {
    const base = join(ROOT, 'src', req.slice(2));
    for (const c of [`${base}.ts`, `${base}.tsx`, join(base, 'index.ts'), join(base, 'index.tsx'), base]) if (existsSync(c) && /\.(ts|tsx|js|json)$/.test(c)) return c;
  }
  if ((req.startsWith('./') || req.startsWith('../')) && parent?.filename?.match(/\.tsx?$/)) {
    const base = resolve(dirname(parent.filename), req);
    for (const c of [`${base}.ts`, `${base}.tsx`, join(base, 'index.ts'), join(base, 'index.tsx'), base]) if (existsSync(c) && /\.(ts|tsx|js|json)$/.test(c)) return c;
  }
  return origResolve.call(this, req, parent, ...rest);
};
const origLoad = Module._load;
Module._load = function (req, parent, ...rest) {
  if (SHIMS[req]) return SHIMS[req];
  return origLoad.call(this, req, parent, ...rest);
};
for (const ext of ['.m4a', '.mp3', '.wav', '.png', '.jpg', '.ttf', '.otf']) Module._extensions[ext] = (m) => { m.exports = 1; };
for (const ext of ['.ts', '.tsx']) {
  Module._extensions[ext] = (m, filename) => {
    const src = readFileSync(filename, 'utf8');
    const out = ts.transpileModule(src, {
      fileName: filename,
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
    });
    m._compile(out.outputText, filename);
  };
}

const React = require('react');
const { Group, Rect, Path } = headless;
const { StoryAnimal, useAnimalCtl } = require(join(ROOT, 'src/story/stage/StoryAnimal.tsx'));
const { SLEEP_T } = require(join(ROOT, 'src/engine/acting.ts'));
const { restPose } = require(join(ROOT, 'src/engine/life.ts'));
const { Character } = require(join(ROOT, 'src/engine/Character.tsx'));
const { rigOf } = require(join(ROOT, 'src/story/art/Picture.tsx'));

/** every part at the far end of the range the animations reach (sum of the moves that can stack), both ways */
const EXTREME = { head: 16, tail: 24, earL: 26, earR: 26, armL: 26, armR: 26, legL: 22, legR: 22, tipL: 18, tipR: 18 };
function extremePose(k) {
  const p = restPose(CELL / 2, CELL - 30, SIZE);
  for (const [n, v] of Object.entries(EXTREME)) p.parts[n] = (n === 'armR' || n === 'legR' || n === 'earR' || n === 'tipR' ? -1 : 1) * v * k;
  if (k < 0) { p.parts.earL = -16; p.parts.earR = -16; }
  return p;
}

// ── frames ────────────────────────────────────────────────────────────────────────────────────────────────────
const CELL = 300;
const SIZE = 220;

/** release 1.0 main characters → picture + the props tucked on them in the stories */
export const CAST = {
  sheep: ['blanket'], cat: ['blanket'], horse: [], hedgehog: ['lisc-jesienny'], squirrel: [], bee: [], bazant: ['blanket'],
  snail: ['leaf'], swietlik: [], gil: ['cieply-szalik-w-paski'], snowman: ['cieply-szalik-w-paski'], 'lis-polarny-zima': [], whale: [],
  octopus: ['cloud'], 'konik-morski': [], koala: [], kangur: [], owl: [],
};

/** a frame: label + how to set the controller and the clock (clock t) */
function frames(cover) {
  const F = [
    ['rest', 0.3, () => {}],
    ['talk', 10.33, (c) => { c.talkFrom.value = 10; c.talkUntil.value = 12; }],
    ['yawn 1.0s', 21.0, (c) => { c.sleepAt.value = 20; }],
    ['yawn peak', 20 + SLEEP_T.peak + 0.15, (c) => { c.sleepAt.value = 20; }],
    ['yawn closing', 20 + SLEEP_T.peak + 0.9, (c) => { c.sleepAt.value = 20; }],
    ['heavy lids', 24.1, (c) => { c.sleepAt.value = 20; }],
    ['nearly shut', 20 + SLEEP_T.closed - 0.3, (c) => { c.sleepAt.value = 20; }],
    ['asleep', 40.2, (c) => { c.sleepAt.value = 20; }],
    ['joy', 50.75, (c) => { c.joyAt.value = 50.3; }],
  ];
  if (true) {
    F.push(['wave up', 60.9, (c) => { if (c.waveAt) c.waveAt.value = 60; }]);
    F.push(['wave across', 61.25, (c) => { if (c.waveAt) c.waveAt.value = 60; }]);
  }
  for (const [i, part] of ['tail', 'ear', 'nose', 'wing'].entries()) F.push([`touch ${part}`, 90 + i * 5 + 0.15, (c) => { c.wiggle.value = { at: 90 + i * 5, part }; }]);
  // a touched wing waves (StoryAnimal): mid-wave, a second in
  F.push(['touch wing 1s', 95 + 1.1, (c) => { c.wiggle.value = { at: 95, part: 'wing' }; }]);
  // flight (birds): wings down, up and the glide, landing from a short hop in the air
  for (const [label, dt] of [['fly beat', 0.9], ['fly beat 2', 1.1], ['fly glide', 1.6]]) F.push([label, 110 + dt, (c) => { c.trip.value = { at: 110, arrive: 1, left: 25, right: 25 }; }]);
  F.push(['extreme +', 70, (c) => { c.__extreme = 1; }]);
  F.push(['extreme −', 70, (c) => { c.__extreme = -1; }]);
  if (cover) {
    F.push([`+ ${cover}`, 80.4, (c) => { c.cover.value = 1; }]);
    F.push([`asleep + ${cover}`, 100.2, (c) => { c.cover.value = 1; c.sleepAt.value = 80; }]);
  }
  return F;
}

function Cell({ pic, t, setup, cover, ox, oy }) {
  const ctl = useAnimalCtl();
  setup(ctl);
  const clock = sv(t);
  const coverPic = cover ? (cover === 'blanket' ? { key: 'chosen', prop: 'blanket', color: '#A9CDE8' } : { key: cover, slug: cover }) : null;
  return React.createElement(
    Group,
    { transform: [{ translateX: ox }, { translateY: oy }] },
    React.createElement(Rect, { x: 2, y: 2, width: CELL - 4, height: CELL - 4, color: '#F3EEE4' }),
    React.createElement(Path, { path: `M0 ${CELL - 30} H${CELL}`, color: '#D9CFBF', style: 'stroke', strokeWidth: 1 }),
    ctl.__extreme
      ? React.createElement(Character, { rig: rigOf(pic), pose: sv(extremePose(ctl.__extreme)), winged: pic === 'owl' || pic === 'bee' })
      : React.createElement(StoryAnimal, { id: `${pic}-render`, pic, x: CELL / 2, feet: CELL - 30, size: SIZE, clock, ctl, cover: coverPic && ctl.cover.value ? { pic: coverPic } : null }),
  );
}

async function sheet(pic, outDir, coverArg) {
  const covers = coverArg ? [coverArg] : CAST[pic] ?? [];
  const all = [];
  for (const cover of covers.length ? covers : [null]) {
    for (const f of frames(cover)) if (!all.find((x) => x[0] === f[0])) all.push([...f, cover]);
  }
  if (ONLY) all.splice(0, all.length, ...all.filter((x) => ONLY.some((o) => x[0].startsWith(o))));
  const cols = Math.min(5, all.length);
  const rows = Math.ceil(all.length / cols);
  const surface = headless.makeOffscreenSurface(cols * CELL * ZOOM, rows * CELL * ZOOM);
  const els = all.map(([label, t, setup, cover], i) =>
    React.createElement(Cell, { key: i, pic, t, setup, cover, ox: (i % cols) * CELL, oy: Math.floor(i / cols) * CELL }),
  );
  const img = await headless.drawOffscreen(surface, React.createElement(Group, { transform: [{ scale: ZOOM }] }, React.createElement(Rect, { x: 0, y: 0, width: cols * CELL, height: rows * CELL, color: '#FFFFFF' }), ...els));
  const png = await img.encodeToBytes();
  mkdirSync(outDir, { recursive: true });
  const f = join(outDir, `${pic}${ONLY ? '-' + ONLY.join('-').replace(/\W+/g, '_') : ''}.png`);
  writeFileSync(f, png);
  console.log(`${f}  (${all.map((x) => x[0]).join(' | ')})`);
}

const [arg, out = join(ROOT, '.pose'), ...rest] = process.argv.slice(2);
const opt = (k) => (rest.indexOf(k) >= 0 ? rest[rest.indexOf(k) + 1] : undefined);
const coverArg = opt('--cover');
/** --only "yawn peak,asleep": just these frames; --zoom 2: bigger cells */
const ONLY = opt('--only')?.split(',');
const ZOOM = Number(opt('--zoom') ?? 1);
for (const pic of arg === 'all' ? Object.keys(CAST) : [arg]) await sheet(pic, out, coverArg);
