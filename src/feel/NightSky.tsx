/**
 * The living night sky (Bob, 2026-12-08): stars that twinkle one at a time now and then (never all at once), a rare
 * soft falling star with a gentle trail, a few drifting sparkles and big pastel glows — calm, low contrast, brand
 * tokens only. Used by DuskMeadow for every night stage of the evening and, taller and dreamier, for the goodnight sky.
 *
 * Performance: the stars are two static paths (halos and cores); a single "twinkle slot" moves to whichever star
 * twinkles now, so a frame costs a couple of derived values however many stars there are. The falling star is one
 * precomputed wedge, moved by a transform. Timings come from the seeded PRNG, never Math.random.
 */
import { BlurMask, Circle, Group, LinearGradient, Path, RadialGradient, Skia, vec } from 'react-native-skia';
import { useMemo } from 'react';
import { useAnimatedReaction, useDerivedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { ACCENTS, CREAM } from '@/constants/ui';
import { rand, smooth, worldBreath } from '@/engine';

import { rgba } from './color';
import { slotOf, type Slots } from './slots';

const TAU = Math.PI * 2;

/** a 4-point sparkle of radius 1 (scaled by a transform) */
const SPARKLE = (() => {
  const p = Skia.PathBuilder.Make().moveTo(0, -1);
  const k = 0.22;
  p.quadTo(k * 0.3, -k * 0.3, 1, 0).quadTo(k * 0.3, k * 0.3, 0, 1).quadTo(-k * 0.3, k * 0.3, -1, 0).quadTo(-k * 0.3, -k * 0.3, 0, -1).close();
  return p.build();
})();

/** A long soft wedge of light from a sun or the moon (moved here from DuskMeadow so the moon can carry its beams). */
export function Ray({ i, n, from, len, spread, color, vis, t, breathId, flip }: {
  i: number; n: number; from: { x: number; y: number }; len: number; spread: number; color: string;
  vis: SharedValue<number>; t: SharedValue<number>; breathId: string; flip?: boolean;
}) {
  const path = useMemo(() => {
    const base = (flip ? 0.62 : 0.9) * Math.PI + ((i - (n - 1) / 2) / n) * spread * (flip ? -1 : 1);
    const w = 0.06 + 0.05 * rand(11, i, 1);
    const a = base - w, b = base + w;
    const p = Skia.PathBuilder.Make()
      .moveTo(from.x, from.y)
      .lineTo(from.x + Math.cos(a) * len, from.y + Math.sin(a) * len)
      .lineTo(from.x + Math.cos(b) * len, from.y + Math.sin(b) * len)
      .close()
      .build();
    return { p, end: vec(from.x + Math.cos(base) * len, from.y + Math.sin(base) * len) };
  }, [i, n, from.x, from.y, len, spread, flip]);
  const opacity = useDerivedValue(() => vis.get() * (0.55 + 0.3 * Math.sin((TAU * t.get()) / 7.5 + i * 1.9)) * (0.85 + 0.15 * worldBreath(breathId, t.get())));
  return (
    <Path path={path.p} opacity={opacity}>
      <LinearGradient start={vec(from.x, from.y)} end={path.end} colors={[rgba(color, 0.95), rgba(color, 0.4), rgba(color, 0)]} />
      <BlurMask blur={len * 0.012} style="normal" />
    </Path>
  );
}

type Star = { x: number; y: number; r: number };

/** which star twinkles in slot k (or −1: a quiet slot), when it starts, and whether it is a bright one */
function twinkleSlot(seed: number, k: number, n: number, slot: number) {
  'worklet';
  if (rand(seed, k, 7) < 0.3) return { i: -1, at: 0, bright: false };
  return { i: Math.floor(rand(seed, k, 8) * n), at: 0.4 * rand(seed, k, 9) * slot, bright: rand(seed, k, 10) < 0.3 };
}

/**
 * Soft stars over a band of the sky. Each one is a quiet dot with a halo; every `slot` seconds (most slots) one of
 * them twinkles: a small soft sparkle opens and closes over ≈ 1.6 s. A bright twinkle calls `onTwinkle` (a sound).
 */
export function TwinkleStars({ W, band, n, seed, t, vis, short, slot = 2.4, onTwinkle }: {
  W: number; band: [number, number]; n: number; seed: number; t: SharedValue<number>; vis: SharedValue<number>; short: number;
  slot?: number; onTwinkle?: () => void;
}) {
  const stars = useMemo<Star[]>(
    () => Array.from({ length: n }, (_, i) => ({ x: rand(seed, i, 1) * W, y: band[0] + rand(seed, i, 2) * (band[1] - band[0]), r: short * (0.003 + 0.0035 * rand(seed, i, 3)) })),
    [n, seed, W, band, short],
  );
  const paths = useMemo(() => {
    const halo = Skia.PathBuilder.Make();
    const core = Skia.PathBuilder.Make();
    for (const s of stars) {
      halo.addCircle(s.x, s.y, s.r * 3.2);
      core.addCircle(s.x, s.y, s.r);
    }
    return { halo: halo.build(), core: core.build() };
  }, [stars]);
  const xs = useMemo(() => stars.map((s) => s.x), [stars]);
  const ys = useMemo(() => stars.map((s) => s.y), [stars]);
  const rs = useMemo(() => stars.map((s) => s.r), [stars]);

  const tw = useDerivedValue(() => {
    const tt = t.get();
    const k = Math.floor(tt / slot);
    const s = twinkleSlot(seed, k, xs.length, slot);
    const u = tt - k * slot - s.at;
    const dur = 1.6;
    const env = s.i < 0 || u < 0 || u > dur ? 0 : Math.sin((Math.PI * u) / dur) ** 2;
    return { i: s.i, env, bright: s.bright, id: s.i >= 0 && s.bright && u >= 0 ? k : -1 };
  });
  const twT = useDerivedValue(() => {
    const { i, env, bright } = tw.get();
    if (i < 0) return [{ translateX: -999 }];
    const r = rs[i]! * (bright ? 7 : 4.5) * (0.4 + 0.6 * env);
    return [{ translateX: xs[i]! }, { translateY: ys[i]! }, { rotate: 0.25 * env }, { scale: r }];
  });
  const twOpacity = useDerivedValue(() => tw.get().env * vis.get());
  useAnimatedReaction(
    () => tw.get().id,
    (cur, prev) => {
      if (onTwinkle && cur >= 0 && cur !== prev && vis.get() > 0.6) scheduleOnRN(onTwinkle);
    },
  );
  return (
    <Group opacity={vis}>
      <Path path={paths.halo} color={rgba(ACCENTS.sun.tint, 0.2)} />
      <Path path={paths.core} color={ACCENTS.sun.tint} />
      <Group transform={twT} opacity={twOpacity}>
        <Circle cx={0} cy={0} r={0.8} color={rgba(ACCENTS.sun.tint, 0.35)} />
        <Path path={SPARKLE} color={CREAM[200]} />
        <Circle cx={0} cy={0} r={0.18} color={CREAM[50]} />
      </Group>
    </Group>
  );
}

const FALL_EVERY = 14;
const FALL_DUR = 1.9;

/** the falling star of window k: does one fall, when, from where, which way */
function fallOf(seed: number, k: number, first: number) {
  'worklet';
  const yes = k === first || (k > first && rand(seed, k, 0) < 0.38);
  return {
    yes,
    at: 1.5 + (FALL_EVERY - FALL_DUR - 3) * rand(seed, k, 1),
    x: 0.2 + 0.6 * rand(seed, k, 2),
    y: 0.08 + 0.22 * rand(seed, k, 3),
    dir: rand(seed, k, 4) < 0.5 ? -1 : 1,
    angle: 0.35 + 0.3 * rand(seed, k, 5),
  };
}

/**
 * A rare, soft falling star: a warm head and a fading trail gliding down a short way over ≈ 2 s. One per 14-second
 * window at most, roughly every third window, and always one in window `first` (so the goodnight sky shows one).
 * `t` is local time (seconds); `active` (0 … 1) gates it.
 */
export function ShootingStar({ W, H, t, active, seed = 23, first = 1, onFall }: {
  W: number; H: number; t: SharedValue<number>; active: SharedValue<number>; seed?: number; first?: number; onFall?: () => void;
}) {
  const short = Math.min(W, H);
  const trail = short * 0.24;
  const head = short * 0.008;
  const wedge = useMemo(
    () => Skia.PathBuilder.Make().moveTo(0, -head * 0.9).lineTo(0, head * 0.9).lineTo(-trail, head * 0.12).lineTo(-trail, -head * 0.12).close().build(),
    [trail, head],
  );
  const st = useDerivedValue(() => {
    const tt = t.get();
    const k = Math.floor(tt / FALL_EVERY);
    const f = fallOf(seed, k, first);
    const u = (tt - k * FALL_EVERY - f.at) / FALL_DUR;
    if (!f.yes || u < 0 || u > 1) return { on: 0, x: 0, y: 0, rot: 0, len: 0, id: -1 };
    const travel = short * 0.42 * (1 - (1 - u) ** 2);
    const ang = f.dir > 0 ? f.angle : Math.PI - f.angle;
    return {
      on: Math.sin(Math.PI * u) ** 1.5 * active.get(),
      x: W * f.x + Math.cos(ang) * travel,
      y: H * f.y + Math.sin(ang) * travel,
      rot: ang,
      len: smooth(0, 0.35, u),
      id: k,
    };
  });
  const transform = useDerivedValue(() => {
    const s = st.get();
    return [{ translateX: s.x }, { translateY: s.y }, { rotate: s.rot }, { scaleX: Math.max(0.01, s.len) }];
  });
  const opacity = useDerivedValue(() => st.get().on);
  useAnimatedReaction(
    () => (st.get().on > 0 && active.get() > 0.5 ? st.get().id : -1),
    (cur, prev) => {
      if (onFall && cur >= 0 && cur !== prev) scheduleOnRN(onFall);
    },
  );
  return (
    <Group transform={transform} opacity={opacity}>
      <Path path={wedge}>
        <LinearGradient start={vec(0, 0)} end={vec(-trail, 0)} colors={[rgba(ACCENTS.sun.tint, 0.9), rgba(ACCENTS.rose.tint, 0.35), rgba(ACCENTS.plum.tint, 0)]} />
        <BlurMask blur={head * 0.8} style="normal" />
      </Path>
      <Circle cx={0} cy={0} r={head * 3} color={rgba(ACCENTS.sun.tint, 0.3)} />
      <Circle cx={0} cy={0} r={head} color={CREAM[50]} />
    </Group>
  );
}

function Sparkle({ i, W, H, t, vis, seed, short }: { i: number; W: number; H: number; t: SharedValue<number>; vis: SharedValue<number>; seed: number; short: number }) {
  const x0 = rand(seed, i, 1) * W;
  const y0 = rand(seed, i, 2) * H;
  const rise = short * (0.008 + 0.01 * rand(seed, i, 3));
  const per = 6 + 5 * rand(seed, i, 4);
  const r = short * (0.008 + 0.006 * rand(seed, i, 5));
  const transform = useDerivedValue(() => {
    const tt = t.get();
    const y = ((((y0 - tt * rise) % H) + H) % H);
    return [{ translateX: x0 + short * 0.03 * Math.sin(tt / 4.1 + i) }, { translateY: y }, { rotate: tt * 0.12 + i }, { scale: r }];
  });
  const opacity = useDerivedValue(() => vis.get() * 0.7 * Math.max(0, Math.sin((TAU * t.get()) / per + i * 2.3)) ** 2);
  return (
    <Group transform={transform} opacity={opacity}>
      <Circle cx={0} cy={0} r={1.4} color={rgba(ACCENTS.rose.tint, 0.25)} />
      <Path path={SPARKLE} color={ACCENTS.sun.tint} />
    </Group>
  );
}

/** a few tiny sparkles drifting slowly upwards, each fading in and out on its own long breath */
export function Sparkles({ W, H, t, vis, n = 7, seed = 41, slots }: { W: number; H: number; t: SharedValue<number>; vis: SharedValue<number>; n?: number; seed?: number; slots?: Slots }) {
  const short = Math.min(W, H);
  return (
    <Group>
      {Array.from({ length: n }, (_, i) => (
        <Sparkle key={i} i={i} W={W} H={H} t={slotOf(slots, t, i)} vis={vis} seed={seed} short={short} />
      ))}
    </Group>
  );
}

/** big, very soft pastel glows (rose, lavender, sky) that breathe in turn: the "inside a cloud" light */
export function SkyGlow({ W, H, t, vis, breathId, slots }: { W: number; H: number; t: SharedValue<number>; vis: SharedValue<number>; breathId: string; slots?: Slots }) {
  const short = Math.min(W, H);
  const glows = [
    { c: vec(W * 0.15, H * 0.34), r: short * 0.85, color: ACCENTS.rose.tint, ph: 0 },
    { c: vec(W * 0.9, H * 0.55), r: short * 0.8, color: ACCENTS.plum.tint, ph: 2.1 },
    { c: vec(W * 0.5, H * 0.95), r: short * 1.0, color: ACCENTS.peach.tint, ph: 4.2 },
  ];
  return (
    <Group>
      {glows.map((g, i) => (
        <Glow key={i} {...g} t={slotOf(slots, t, i)} vis={vis} breathId={breathId} />
      ))}
    </Group>
  );
}

function Glow({ c, r, color, ph, t, vis, breathId }: { c: ReturnType<typeof vec>; r: number; color: string; ph: number; t: SharedValue<number>; vis: SharedValue<number>; breathId: string }) {
  const opacity = useDerivedValue(() => vis.get() * (0.5 + 0.18 * worldBreath(breathId, t.get() + ph)));
  return (
    <Circle c={c} r={r} opacity={opacity}>
      <RadialGradient c={c} r={r} colors={[rgba(color, 0.55), rgba(color, 0.18), rgba(color, 0)]} />
    </Circle>
  );
}

/**
 * Magic dust that answers the phone's movement (Bob, 2026-12-09): tiny star glints spread over the sky that sit almost
 * unseen while the phone is still and flare up and slide (the deepest parallax) when it is tilted or rocked.
 */
export function TiltGlints({ W, H, t, tilt, vis, n = 16, seed = 71, px = 30, slots }: { W: number; H: number; t: SharedValue<number>; tilt: SharedValue<{ x: number; y: number; m?: number }>; vis: SharedValue<number>; n?: number; seed?: number; px?: number; slots?: Slots }) {
  const short = Math.min(W, H);
  return (
    <Group>
      {Array.from({ length: n }, (_, i) => (
        <Glint key={i} i={i} W={W} H={H} t={slotOf(slots, t, i)} tilt={tilt} vis={vis} seed={seed} short={short} px={px} />
      ))}
    </Group>
  );
}

function Glint({ i, W, H, t, tilt, vis, seed, short, px }: { i: number; W: number; H: number; t: SharedValue<number>; tilt: SharedValue<{ x: number; y: number; m?: number }>; vis: SharedValue<number>; seed: number; short: number; px: number }) {
  const x0 = rand(seed, i, 1) * W;
  const y0 = rand(seed, i, 2) * H * 0.62;
  const depth = 0.5 + rand(seed, i, 3);
  const per = 2.4 + 2.6 * rand(seed, i, 4);
  const r = short * (0.006 + 0.007 * rand(seed, i, 5));
  const transform = useDerivedValue(() => {
    const k = tilt.get();
    return [{ translateX: x0 - k.x * px * depth }, { translateY: y0 + k.y * px * depth }, { rotate: t.get() * 0.4 + i }, { scale: r * (1 + 0.6 * (k.m ?? 0)) }];
  });
  const opacity = useDerivedValue(() => {
    const tw = Math.max(0, Math.sin((TAU * t.get()) / per + i * 1.7)) ** 3;
    return vis.get() * Math.min(1, 0.12 * tw + (tilt.get().m ?? 0) * (0.35 + 0.65 * tw) * 1.4);
  });
  return (
    <Group transform={transform} opacity={opacity}>
      <Circle cx={0} cy={0} r={2.2} color={rgba(ACCENTS.plum.tint, 0.3)} />
      <Path path={SPARKLE} color={i % 3 ? ACCENTS.sun.tint : ACCENTS.rose.tint} />
    </Group>
  );
}

/**
 * Soft floating lights (Bob, 2026-12-09: the stories' sky must be "very, very inviting"): fireflies over the meadow
 * and big out-of-focus bokeh discs in the dusk air. Each light wanders on a slow Lissajous path and glows up and down
 * on its own long breath (5–9 s) — never a blink. A light is one unit circle with a radial gradient, moved and scaled
 * by a transform, so a frame costs one transform and one opacity per light.
 */
export function Floaters({ W, t, vis, n, seed, band, size, colors, positions, wander, pulse = [5, 9], blend, slots }: {
  slots?: Slots;
  W: number; t: SharedValue<number>; vis: SharedValue<number>; n: number; seed: number;
  /** the band of the lights' centres (y, px) */
  band: [number, number];
  /** radius range, px */
  size: [number, number];
  colors: string[]; positions?: number[];
  /** how far a light wanders, px */
  wander: number;
  pulse?: [number, number];
  blend?: 'plus' | 'screen';
}) {
  return (
    <Group blendMode={blend}>
      {Array.from({ length: n }, (_, i) => (
        <Floater key={i} i={i} W={W} t={slotOf(slots, t, i)} vis={vis} seed={seed} band={band} size={size} colors={colors} positions={positions} wander={wander} pulse={pulse} />
      ))}
    </Group>
  );
}

function Floater({ i, W, t, vis, seed, band, size, colors, positions, wander, pulse }: {
  i: number; W: number; t: SharedValue<number>; vis: SharedValue<number>; seed: number; band: [number, number]; size: [number, number];
  colors: string[]; positions?: number[]; wander: number; pulse: [number, number];
}) {
  // spread evenly (golden-ratio steps) with a little jitter, so the lights never bunch up
  const x = (((i * 0.618 + rand(seed, i, 1) * 0.3) % 1) * 0.92 + 0.04) * W;
  const y = band[0] + rand(seed, i, 2) * (band[1] - band[0]);
  const r = size[0] + (size[1] - size[0]) * rand(seed, i, 3);
  const ax = wander * (0.6 + 0.8 * rand(seed, i, 4));
  const ay = wander * (0.3 + 0.4 * rand(seed, i, 5));
  const fx = 1 / (11 + 9 * rand(seed, i, 6));
  const fy = 1 / (8 + 7 * rand(seed, i, 7));
  const per = pulse[0] + (pulse[1] - pulse[0]) * rand(seed, i, 8);
  const transform = useDerivedValue(() => {
    const tt = t.get();
    return [{ translateX: x + ax * Math.sin(TAU * tt * fx + i * 1.3) }, { translateY: y + ay * Math.sin(TAU * tt * fy + i * 2.7) }, { scale: r }];
  });
  const opacity = useDerivedValue(() => {
    const s = 0.5 + 0.5 * Math.sin((TAU * t.get()) / per + i * 2.1);
    return vis.get() * (0.2 + 0.8 * s * s);
  });
  return (
    <Group transform={transform} opacity={opacity}>
      <Circle cx={0} cy={0} r={1}>
        <RadialGradient c={vec(0, 0)} r={1} colors={colors} positions={positions} />
      </Circle>
    </Group>
  );
}

/**
 * The first stars of the evening: a few bright, soft four-point stars already out in the golden dusk (the evening
 * star and her friends), each slowly swelling and settling on its own 5–8 s breath. They stay as the night's
 * brightest stars.
 */
const FIRST_STARS = [
  { x: 0.1, y: 0.17, s: 1 },
  { x: 0.56, y: 0.065, s: 1.25 },
  { x: 0.72, y: 0.2, s: 0.8 },
  { x: 0.43, y: 0.25, s: 0.7 },
  { x: 0.88, y: 0.1, s: 0.75 },
];
export function FirstStars({ W, H, t, vis, n = FIRST_STARS.length, slots }: { W: number; H: number; t: SharedValue<number>; vis: SharedValue<number>; n?: number; slots?: Slots }) {
  const short = Math.min(W, H);
  return (
    <Group>
      {FIRST_STARS.slice(0, n).map((s, i) => (
        <FirstStar key={i} i={i} x={s.x * W} y={s.y * H} r={short * 0.02 * s.s} t={slotOf(slots, t, i)} vis={vis} />
      ))}
    </Group>
  );
}

function FirstStar({ i, x, y, r, t, vis }: { i: number; x: number; y: number; r: number; t: SharedValue<number>; vis: SharedValue<number> }) {
  const per = 5 + 3 * rand(61, i, 1);
  const s = useDerivedValue(() => 0.5 + 0.5 * Math.sin((TAU * t.get()) / per + i * 2.4));
  const transform = useDerivedValue(() => [{ translateX: x }, { translateY: y }, { rotate: 0.12 * Math.sin((TAU * t.get()) / (per * 2) + i) }, { scale: r * (0.82 + 0.28 * s.get()) }]);
  const opacity = useDerivedValue(() => vis.get() * (0.6 + 0.4 * s.get()));
  return (
    <Group transform={transform} opacity={opacity}>
      <Circle cx={0} cy={0} r={3.2}>
        <RadialGradient c={vec(0, 0)} r={3.2} colors={[rgba(ACCENTS.sun.tint, 0.55), rgba(ACCENTS.rose.tint, 0.18), rgba(ACCENTS.rose.tint, 0)]} />
      </Circle>
      <Path path={SPARKLE} color={rgba(CREAM[50], 0.95)} />
      <Circle cx={0} cy={0} r={0.22} color={CREAM[50]} />
    </Group>
  );
}
