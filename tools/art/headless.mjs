/**
 * Headless Skia for the render tools (pose.mjs, scene.mjs): CanvasKit + tiny shims for Reanimated / React Native /
 * Expo, the TypeScript sources transpiled on the fly. Importing this module installs the shims; then `require` the
 * app's own drawing code and draw it with `headless.drawOffscreen`.
 */
import { createRequire, Module } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const require = createRequire(join(ROOT, 'package.json'));
const ts = require('typescript');

/** a fake shared value (get/set/modify) */
export const sv = (v) => {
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
/** colour interpolation for the scenery's evening (Reanimated's interpolateColor on #hex / rgba() strings) */
function parse(c) {
  if (c.startsWith('#')) {
    const h = c.slice(1);
    const n = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
    return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16), n.length === 8 ? parseInt(n.slice(6, 8), 16) / 255 : 1];
  }
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const p = m[1].split(',').map((x) => Number(x.trim()));
    return [p[0], p[1], p[2], p[3] ?? 1];
  }
  return [0, 0, 0, 1];
}
function interpolateColor(v, input, output) {
  let i = 0;
  while (i < input.length - 2 && v > input[i + 1]) i++;
  const k = Math.max(0, Math.min(1, (v - input[i]) / (input[i + 1] - input[i] || 1)));
  const a = parse(output[i]);
  const b = parse(output[i + 1]);
  const m = a.map((x, j) => x + (b[j] - x) * k);
  return `rgba(${Math.round(m[0])}, ${Math.round(m[1])}, ${Math.round(m[2])}, ${m[3].toFixed(3)})`;
}
const REANIMATED = {
  useSharedValue: sv,
  useDerivedValue: (f) => sv(f()),
  useAnimatedReaction: () => {},
  useReducedMotion: () => false,
  useFrameCallback: () => {},
  useAnimatedSensor: () => ({ sensor: sv({ x: 0, y: 0, z: 0 }) }),
  SensorType: {},
  interpolateColor,
  interpolate: (v, i, o) => {
    let j = 0;
    while (j < i.length - 2 && v > i[j + 1]) j++;
    const k = Math.max(0, Math.min(1, (v - i[j]) / (i[j + 1] - i[j] || 1)));
    return o[j] + (o[j + 1] - o[j]) * k;
  },
  Extrapolation: { CLAMP: 'clamp' },
  withTiming: (v) => v,
  ReduceMotion: { System: 'system', Always: 'always', Never: 'never' },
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
  StyleSheet: { create: (s) => s, absoluteFill: {} },
};
const SHIMS = {
  'react-native-reanimated': REANIMATED,
  'react-native-worklets': { scheduleOnRN: (f, ...a) => f(...a), scheduleOnUI: (f, ...a) => f(...a), runOnJS: (f) => f },
  'react-native': RN,
  'expo-haptics': { impactAsync: () => {}, ImpactFeedbackStyle: {} },
  'expo-audio': { createAudioPlayer: () => ({}), setAudioModeAsync: async () => {} },
  '@/audio': { sfx: () => {}, music: () => {} },
  'expo-sqlite/kv-store': { default: { getItemSync: () => null, setItemSync: () => {} } },
  '@/story/memory': { useMemory: () => ({ settings: {}, met: {} }) },
  'expo-router': { router: {}, useLocalSearchParams: () => ({}) },
  'expo-localization': { useLocales: () => [{ languageCode: 'en' }], getLocales: () => [{ languageCode: 'en' }] },
  'react-native-safe-area-context': { useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }), SafeAreaView: () => null },
};

// headless Skia: CanvasKit first, then the headless entry plus the `Skia` object the app imports
const CanvasKitInit = require('canvaskit-wasm/bin/full/canvaskit');
globalThis.CanvasKit = await CanvasKitInit();
export const headless = require('react-native-skia/lib/commonjs/headless');
const { Skia } = headless.getSkiaExports();
globalThis.__DEV__ = false;
SHIMS['react-native-skia'] = { vec: (x = 0, y) => Skia.Point(x, y ?? x), ...headless, Skia };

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
