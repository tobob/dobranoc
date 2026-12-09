/**
 * A very gentle tilt parallax for the sky and the background (Bob, 2026-12-08): when the phone tilts a little, the
 * layers behind the characters slide a few points, the far ones more than the near ones (stars ≈ 8 pt, the back hill
 * ≈ 2 pt; the characters' plane and the front hill stay put). Translation only, no rotation or zoom.
 *
 * Gravity from Reanimated's `useAnimatedSensor` (no extra native module), heavily low-passed (≈ 0.6 s) and measured
 * against a slowly re-centring rest pose (≈ 10 s), so any way of holding the phone feels neutral. Off with iOS Reduce
 * Motion, with the grown-ups' switch „Ruch przy przechylaniu”, and while the app is in the background (the sensor
 * component unmounts).
 *
 * DEV: `-dobranocTilt sweep` fakes a slow tilt sweep (the simulator has no accelerometer).
 */
import { useEffect, useState } from 'react';
import { AppState, Platform, Settings } from 'react-native';
import { makeMutable, SensorType, useAnimatedSensor, useFrameCallback, useReducedMotion, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { useMemory } from '@/story/memory';

/** x, y: the tilt (−1 … 1); m: how much the phone is moving right now (0 … 1, the magic dust glints with it) */
export type Tilt = { x: number; y: number; m?: number };

/** how far each depth slides at full tilt, in points */
// Bob 2026-12-09: the first values (stars 8 pt) were too subtle to notice — about 2.5× now
// Bob 2026-12-09 (b): "a pane of glass into another world" — both axes, and the front hill moves the OTHER way (negative),
// so the scene pivots round the characters' plane instead of only the sky sliding
export const TILT_PX = { cosmos: 24, stars: 22, moon: 18, farClouds: 15, glow: 12, nearClouds: 10, mist: 6, backHill: 4, frontHill: -7, dust: 30 } as const;
/** vertical parallax reads weaker than horizontal on a tall screen: a little more of it */
const Y_GAIN = 1.35;

const SMOOTH = 0.6; // s, low-pass of the reading
const RECENTER = 10; // s, how slowly the rest pose follows
const FULL = 0.15; // ≈ 9° of roll (sideways) or pitch (forwards/back) = full tilt

const fakeSweep = __DEV__ && Platform.OS === 'ios' && Settings.get('dobranocTilt') === 'sweep';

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
  const on = !reduced && mem.settings.tilt !== false && active;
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

/** a translate for a layer at depth `px` (moves against the tilt) */
export function tiltShift(t: Tilt, px: number): { x: number; y: number } {
  'worklet';
  return { x: -t.x * px, y: t.y * px * Y_GAIN };
}
