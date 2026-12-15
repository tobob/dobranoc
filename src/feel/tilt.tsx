/**
 * The tilt parallax of the sky and the background: the screen as a window into another world (Bob, 2026-12-08 → 10).
 *
 * Each layer has its own way of answering the tilt (`TiltDepth`): far layers slide the most and near ones less, the
 * front hill and the near clouds the OTHER way, so the scene pivots round the characters' plane. Roll (sideways) and
 * pitch (forwards/back) act differently per layer: clouds slide mostly with the roll, the mist and the moon's light
 * mostly with the pitch, and the far sky (stars, nebulae) turns a little round a point far below the screen and
 * leans in with the pitch, like a dome seen in perspective. Bob 2026-12-10: "when I tilt sideways it still moves very
 * little" → far layers ≈ 2× the old offsets (stars 22 → 44 pt + the dome's turn) and full effect at ≈ 10° (was ≈ 20°).
 *
 * Gravity from Reanimated's `useAnimatedSensor` (no extra native module), heavily low-passed (≈ 0.6 s) and measured
 * against a slowly re-centring rest pose (≈ 10 s), so any way of holding the phone feels neutral. Off with iOS Reduce
 * Motion until the grown-ups switch “Ruch przy przechylaniu” (“Move with tilt”) on themselves (the switch wins), and
 * while the app is in the background (the sensor component unmounts).
 *
 * DEV: `-dobranocTilt sweep` fakes a slow tilt sweep (the simulator has no accelerometer); `-dobranocTilt 1,0` holds a
 * fixed tilt (`t-1,0`: x, y in −1 … 1) for side-by-side screenshots.
 */
import { useEffect, useState } from 'react';
import { AppState, Platform, Settings } from 'react-native';
import { makeMutable, SensorType, useAnimatedSensor, useFrameCallback, useReducedMotion, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { useMemory } from '@/story/memory';

/** x, y: the tilt (−1 … 1); m: how much the phone is moving right now (0 … 1, the magic dust glints with it) */
export type Tilt = { x: number; y: number; m?: number };

/** how a layer answers the tilt: x, y = points at full roll / pitch (negative: the other way), rot = the dome's turn
 * (rad at full roll, round a point far below the screen), zoom = the dome leaning in with the pitch (scale at full) */
export type TiltDepth = { x: number; y: number; rot?: number; zoom?: number };

/** the meadow's and the sea's layers, far → near (Bob 2026-12-10: about 2× the 2026-12-09 values for the far ones) */
export const TILT = {
  cosmos: { x: 50, y: 40, rot: 0.015, zoom: 0.05 },
  stars: { x: 44, y: 36, rot: 0.013, zoom: 0.04 },
  // the moon and its light lean with the pitch more than the stars do
  moon: { x: 30, y: 40 },
  moonGlow: { x: 12, y: 16 },
  // the clouds slide with the roll, each depth at its own pace
  farClouds: { x: 36, y: 8 },
  glow: { x: 22, y: 26 },
  nearClouds: { x: 20, y: 5 },
  // the mist answers the pitch
  mist: { x: 8, y: 18 },
  farHill: { x: 11, y: 6 },
  backHill: { x: 8, y: 4 },
  frontHill: { x: -14, y: -8 },
  // the sea: the far water room, the near kelp, the bubbles at the animal's plane
  seaFar: { x: 18, y: 14 },
  seaMid: { x: 9, y: 6 },
  seaNear: { x: -8, y: -5 },
} as const satisfies Record<string, TiltDepth>;
/** the magic dust (TiltGlints): the deepest parallax, in points */
export const TILT_DUST = 56;
/** how far outside the screen the far layers are drawn, so no edge ever shows at full tilt (points) */
export const TILT_MARGIN = 80;

const SMOOTH = 0.6; // s, low-pass of the reading
const RECENTER = 10; // s, how slowly the rest pose follows
// ≈ 5° of roll or pitch reads 0.7, ≈ 10° 0.9 of the full effect (soft knee); was 0.15 (≈ 20° for 0.9)
const FULL = 0.09;

const devTilt = __DEV__ && Platform.OS === 'ios' ? (Settings.get('dobranocTilt') as string | undefined) : undefined;
const fakeSweep = devTilt === 'sweep';
/** DEV: `-dobranocTilt t1,0` holds a fixed tilt (x, y in −1 … 1, already filtered) for side-by-side screenshots
 * (the leading letter keeps a negative value like `t-1,0` from reading as another launch argument) */
const fakeHold = (() => {
  const m = devTilt?.match(/^t?(-?[\d.]+),(-?[\d.]+)$/);
  return m ? { x: Number(m[1]), y: Number(m[2]) } : null;
})();

function useAppActive() {
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setActive(s === 'active'));
    return () => sub.remove();
  }, []);
  return active;
}

/** one tilt for the whole app: the meadow writes it, the glass sheen over the characters (Vignette) reads it */
const SHARED_TILT = makeMutable<Tilt>({ x: 0, y: 0, m: 0 });
export function sharedTilt(): SharedValue<Tilt> {
  return SHARED_TILT;
}

/** the shared tilt (−1 … 1 per axis, already smoothed); stays at 0 when tilt is off */
export function useTilt(): { tilt: SharedValue<Tilt>; on: boolean } {
  const tilt = SHARED_TILT;
  const reduced = useReducedMotion();
  const mem = useMemory();
  const active = useAppActive();
  // the grown-ups' switch wins; until they touch it the phone's Reduce Motion decides (Bob 2026-12-15: a phone with
  // Reduce Motion on had no tilt and the switch said nothing about why)
  const on = (mem.settings.tilt ?? !reduced) && active;
  useEffect(() => {
    if (!on) tilt.set({ x: 0, y: 0, m: 0 });
  }, [on, tilt]);
  return { tilt, on };
}

type Filter = { fx: number; fy: number; bx: number; by: number; init: number; px: number; py: number; m: number };

/** gx: sideways gravity (≈ roll); pitch: the forwards/back angle in radians (unwrapped against the filter) */
function step(f: Filter, gx: number, pitch: number, dt: number): Tilt {
  'worklet';
  let gy = pitch;
  if (f.init) {
    while (gy - f.fy > Math.PI) gy -= 2 * Math.PI;
    while (gy - f.fy < -Math.PI) gy += 2 * Math.PI;
  }
  if (!f.init) {
    f.fx = f.bx = gx;
    f.fy = f.by = gy;
    f.init = 1;
  }
  const a = 1 - Math.exp(-dt / SMOOTH);
  const b = 1 - Math.exp(-dt / RECENTER);
  f.fx += (gx - f.fx) * a;
  f.fy += (gy - f.fy) * a;
  f.bx += (f.fx - f.bx) * b;
  f.by += (f.fy - f.by) * b;
  const soft = (v: number) => v / Math.sqrt(1 + v * v);
  const x = soft((f.fx - f.bx) / FULL);
  const y = soft((f.fy - f.by) / FULL);
  // motion: the speed of the tilt, rising quickly and fading over ≈ 1.2 s
  const speed = Math.min(1, (Math.hypot(x - f.px, y - f.py) / Math.max(dt, 0.001)) * 0.9);
  f.px = x;
  f.py = y;
  f.m = speed > f.m ? f.m + (speed - f.m) * (1 - Math.exp(-dt / 0.15)) : f.m * Math.exp(-dt / 1.2);
  return { x, y, m: f.m };
}

/** mounted only while tilt is on: reads gravity and writes the smoothed tilt */
export function TiltSensor({ tilt }: { tilt: SharedValue<Tilt> }) {
  if (fakeHold) return <HoldTilt tilt={tilt} />;
  return fakeSweep ? <FakeTilt tilt={tilt} /> : <RealTilt tilt={tilt} />;
}

function RealTilt({ tilt }: { tilt: SharedValue<Tilt> }) {
  const sensor = useAnimatedSensor(SensorType.GRAVITY, { interval: 33 });
  const f = useSharedValue<Filter>({ fx: 0, fy: 0, bx: 0, by: 0, init: 0, px: 0, py: 0, m: 0 });
  useFrameCallback((fr) => {
    const g = sensor.sensor.get();
    const m = Math.hypot(g.x, g.y, g.z);
    if (m < 0.01) return;
    const st = { ...f.get() };
    // pitch as an angle: held upright, tipping the phone forwards barely changes g.y (it changes g.z) — the first
    // version only felt the sideways tilt (Bob 2026-12-09)
    tilt.set(step(st, g.x / m, Math.atan2(g.y, g.z), Math.min(0.1, (fr.timeSincePreviousFrame ?? 16) / 1000)));
    f.set(st);
  });
  return null;
}

function HoldTilt({ tilt }: { tilt: SharedValue<Tilt> }) {
  useEffect(() => {
    if (fakeHold) tilt.set({ x: fakeHold.x, y: fakeHold.y, m: 0 });
  }, [tilt]);
  return null;
}

function FakeTilt({ tilt }: { tilt: SharedValue<Tilt> }) {
  const f = useSharedValue<Filter>({ fx: 0, fy: 0, bx: 0, by: 0, init: 0, px: 0, py: 0, m: 0 });
  useFrameCallback((fr) => {
    const s = fr.timeSinceFirstFrame / 1000;
    // a hand slowly rocking the phone ≈ ±15° left–right and ±10° forward–back
    const gx = 0.26 * Math.sin((2 * Math.PI * s) / 7);
    const gy = 0.17 * Math.sin((2 * Math.PI * s) / 11);
    const st = { ...f.get() };
    tilt.set(step(st, gx, gy, Math.min(0.1, (fr.timeSincePreviousFrame ?? 16) / 1000)));
    f.set(st);
  });
  return null;
}

/** a plain translate for a layer (moves against the tilt) */
export function tiltShift(t: Tilt, d: TiltDepth): { x: number; y: number } {
  'worklet';
  return { x: -t.x * d.x, y: t.y * d.y };
}

/**
 * The full transform of a layer: its translate, plus (far layers) the dome's turn round a point far below the screen
 * and its lean with the pitch. `extraY` adds the layer's own vertical offset (the camera lift).
 */
export function tiltLayer(t: Tilt, d: TiltDepth, W: number, H: number, extraX = 0, extraY = 0) {
  'worklet';
  const sx = -t.x * d.x + extraX;
  const sy = t.y * d.y + extraY;
  if (!d.rot && !d.zoom) return [{ translateX: sx }, { translateY: sy }];
  // the turn: round a point far below the screen; the lean: a scale round the middle of the sky
  const cx = W / 2;
  const py = H * 1.6;
  const cy = H * 0.42;
  const z = 1 + (d.zoom ?? 0) * t.y;
  return [
    { translateX: sx + cx }, { translateY: sy + py }, { rotate: -t.x * (d.rot ?? 0) }, { translateY: cy - py }, { scale: z }, { translateX: -cx }, { translateY: -cy },
  ];
}
