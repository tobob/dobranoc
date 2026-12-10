/**
 * The goodnight sky (Bob, 2026-12-09: "jaw-dropping, still calming, a bit different every evening").
 *
 * Tonight's plan (skyMood.ts) picks one designed mood — a nebula garden, an aurora night, a meteor shower, a big
 * moonrise, a cloud sea under the moon, a Milky Way arch, or snow drifting into the stars — and every mood shares
 * the same calm story, timed to the camera's rise:
 *   1. the night meadow with a sparse sky and the sleeping moon;
 *   2. as the camera rises, the FIRST STAR lights up (a soft bloom), then the sky fills with stars outward from it;
 *   3. the mood's big layer blooms in (before or after the stars, per night);
 *   4. the moon slowly opens one eye, smiles, and goes back to sleep;
 *   5. the mood's own moment: falling stars, a comet, or tonight's animals drawn as constellations, then fading.
 * Every motion has a period of 20–70 s; nothing flashes; no pure black or white (brand tokens and their mixes).
 *
 * Layers are authored where they sit in the FINAL sky (after the rise); `useLayer` slides each one by its depth
 * (far layers less, near more), adds the tilt parallax and the night's sideways camera drift.
 *
 * Performance: the big soft layers are textures baked once (Cosmos.tsx `useBaked`); bloom = the same texture baked
 * tiny and stretched, drawn with `plus`. Per frame only transforms, opacities and path trims change. Normal mode
 * keeps ≤ 5 baked textures per mood; `lite` (low power) drops bloom, second curtains, near snow and extra stars.
 * Reduce Motion: no tilt, every drift 40 % slower.
 *
 * Bob 2026-12-10 ("8/10 → make it 10/10"): a far dust of tiny stars behind the field and the bright stars a little
 * nearer, so the tilt shows real depth between them; the star field shimmers slowly bucket by bucket; every moon has
 * a luminous halo whose light leans with the tilt; the low clouds catch the moonlight along their edges; motes of
 * light rise slowly from the clouds; one or two slow falling stars on the nights without a meteor shower; tonight's
 * animals form their constellations on every night without the comet (their stars stay); and at the end the night
 * closes softly round the moon (src/story/Goodnight.tsx). The tilt: each layer answers roll and pitch its own way
 * (`GN` below, tilt.tsx `tiltLayer`): the deep sky slides most and turns like a dome, the clouds slide with the roll,
 * the moon's light with the pitch, the ridges and the cloud bank the other way.
 */
import { BlurMask, Circle, Group, Image, LinearGradient, Oval, Path, RadialGradient, Rect, Skia, vec } from 'react-native-skia';
import { useMemo } from 'react';
import { useAnimatedReaction, useDerivedValue, useReducedMotion, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { ACCENTS, CREAM, INK } from '@/constants/ui';
import { rand, smooth } from '@/engine';

import { CloudBank, CloudLayer } from './Clouds';
import { GodRays, LINEAR, MilkyWay, useBaked, type Ramp } from './Cosmos';
import { mix, rgba } from './color';
import { CONSTELLATIONS } from './constellations';
import { SleepyMoon } from './Moon';
import { TEAL, TEAL_SOFT, type SkyPlan } from './skyMood';
import { tiltLayer, type Tilt, type TiltDepth } from './tilt';

const TAU = Math.PI * 2;
type V = SharedValue<number>;

export interface SkyProps {
  W: number;
  H: number;
  plan: SkyPlan;
  /** the world clock (s) — drifts and breaths */
  t: V;
  /** local time since the goodnight began (s) — the reveal beats */
  tau: V;
  /** the camera rise, 0 meadow … 1 high sky */
  lift: V;
  tilt: SharedValue<Tilt>;
  lite: boolean;
  /** when the rise starts and how long it takes (s, local) */
  rise: { at: number; dur: number };
  onTwinkle?: () => void;
  onFall?: () => void;
}

/** the reveal beats (local seconds) */
function beatsOf(rise: { at: number; dur: number }, starsFirst: boolean) {
  const end = rise.at + rise.dur;
  const first = rise.at + rise.dur * 0.22;
  return {
    first,
    fill: starsFirst ? first + 0.8 : rise.at + rise.dur * 0.55,
    fillDur: 7,
    mood: starsFirst ? rise.at + rise.dur * 0.42 : first + 0.6,
    moodDur: 9,
    moon: end + 1.2,
    special: end + 2.4,
    end,
  };
}
type Beats = ReturnType<typeof beatsOf>;

/**
 * How each layer answers the tilt (points at full roll / pitch; tilt.tsx `TiltDepth`). Bob 2026-12-10: "it still
 * moves very little" → the far sky ≈ 2× the old 20 pt plus the dome's turn and lean; the near things move the other
 * way, so the sky pivots round the viewer instead of everything sliding together.
 */
const GN = {
  deep: { x: 54, y: 42, rot: 0.016, zoom: 0.05 },
  dome: { x: 46, y: 36, rot: 0.014, zoom: 0.045 },
  bright: { x: 38, y: 30, rot: 0.012, zoom: 0.04 },
  aurora: { x: 38, y: 12, rot: 0.01 },
  moon: { x: 30, y: 40 },
  moonLight: { x: 14, y: 18 },
  glow: { x: 20, y: 28 },
  clouds: { x: 30, y: 8 },
  motes: { x: 16, y: 10 },
  ridgeFar: { x: 8, y: 5 },
  ridgeNear: { x: -8, y: -5 },
  bank: { x: -14, y: -8 },
  snowFar: { x: 46, y: 36 },
  snowMid: { x: 24, y: 16 },
  snowNear: { x: -14, y: -8 },
} as const satisfies Record<string, TiltDepth>;
/** the cloud sea's rows, far → near: the far rows with the sky, the nearest the other way */
const SEA_TILT: TiltDepth[] = [{ x: 18, y: 8 }, { x: 9, y: 5 }, { x: 1, y: 2 }, { x: -10, y: -6 }];
/** star fields reach this far past the screen's sides (fraction of W), so no empty strip shows at full tilt */
const OVER = 0.24;

/** a layer's transform: its depth's share of the rise, the tilt parallax and the camera drift (which settles to 0) */
function useLayer(p: SkyProps, depth: number, d: TiltDepth) {
  const { W, H, lift, tilt, t, plan } = p;
  return useDerivedValue(() => {
    const q = lift.get();
    const e = q * q * (3 - 2 * q);
    const drift = plan.drift * W * 0.18 * depth * (1 - e);
    const float = depth * H * 0.02 * Math.sin((TAU * t.get()) / 67) * e;
    return tiltLayer(tilt.get(), d, W, H, drift, (q - 1) * depth * H + float);
  });
}

/** a 4-point sparkle of radius 1 */
const SPARKLE = (() => {
  const k = 0.07;
  return Skia.PathBuilder.Make().moveTo(0, -1).quadTo(k, -k, 1, 0).quadTo(k, k, 0, 1).quadTo(-k, k, -1, 0).quadTo(-k, -k, 0, -1).close().build();
})();

// ── stars ─────────────────────────────────────────────────────────────────────────────────────────────────────

const BUCKETS = 6;

/** the star field: a few faint stars from the start; the rest fill in outward from the first star, bucket by bucket */
function StarField({ p, b }: { p: SkyProps; b: Beats }) {
  const { W, H, plan, lite, tau } = p;
  const short = Math.min(W, H);
  const n = lite ? 100 : 215;
  const paths = useMemo(() => {
    const fx = plan.first.x * W, fy = plan.first.y * H;
    const span = H * 0.88;
    const stars = Array.from({ length: n }, (_, i) => {
      // denser towards the zenith; the field reaches past the sides and the top for the tilt
      const y = -H * 0.08 + span * rand(plan.seed, i, 2) ** 1.35;
      const x = (-OVER + (1 + 2 * OVER) * rand(plan.seed, i, 1)) * W;
      return { x, y, r: short * (0.0016 + 0.0028 * rand(plan.seed, i, 3) ** 2), d: Math.hypot(x - fx, y - fy) };
    });
    const maxD = Math.max(...stars.map((s) => s.d)) + 1;
    const buckets = Array.from({ length: BUCKETS }, () => Skia.PathBuilder.Make());
    const early = Skia.PathBuilder.Make();
    stars.forEach((s, i) => {
      if (i % 9 === 0) early.addCircle(s.x, s.y, s.r * 1.1);
      else buckets[Math.min(BUCKETS - 1, Math.floor((s.d / maxD) * BUCKETS * 1.15))]!.addCircle(s.x, s.y, s.r);
    });
    return { early: early.build(), buckets: buckets.map((x) => x.build()) };
  }, [W, H, short, n, plan.seed, plan.first.x, plan.first.y]);
  const t = useLayer(p, 0.25, GN.dome);
  const earlyO = useDerivedValue(() => 0.55 + 0.35 * smooth(b.fill, b.fill + 4, tau.get()));
  return (
    <Group transform={t}>
      <Path path={paths.early} color={rgba(CREAM[200], 0.85)} opacity={earlyO} />
      {paths.buckets.map((path, k) => (
        <Bucket key={k} path={path} k={k} tau={tau} t={p.t} b={b} />
      ))}
    </Group>
  );
}

/** the far dust: a veil of tiny faint stars behind the field, the deepest layer of the tilt (normal mode only) */
function DustStars({ p, b }: { p: SkyProps; b: Beats }) {
  const { W, H, plan, tau, t } = p;
  const short = Math.min(W, H);
  const path = useMemo(() => {
    const pb = Skia.PathBuilder.Make();
    for (let i = 0; i < 280; i++) {
      const x = (-OVER - 0.04 + (1 + 2 * OVER + 0.08) * rand(plan.seed, i, 11)) * W;
      const y = -H * 0.12 + H * 0.95 * rand(plan.seed, i, 12) ** 1.2;
      pb.addCircle(x, y, short * (0.0008 + 0.0009 * rand(plan.seed, i, 13)));
    }
    return pb.build();
  }, [W, H, short, plan.seed]);
  const layer = useLayer(p, 0.2, GN.deep);
  const o = useDerivedValue(() => smooth(b.fill - 1, b.fill + b.fillDur, tau.get()) * (0.6 + 0.15 * Math.sin((TAU * t.get()) / 19)));
  return (
    <Group transform={layer}>
      <Path path={path} color={rgba(mix(CREAM[200], ACCENTS.sky.tint, 0.4), 0.75)} opacity={o} />
    </Group>
  );
}

function Bucket({ path, k, tau, t, b }: { path: ReturnType<typeof Skia.Path.Make>; k: number; tau: V; t: V; b: Beats }) {
  // each bucket breathes on its own slow period (6–15 s): the field shimmers, it never blinks
  const opacity = useDerivedValue(() => {
    const a = b.fill + (k * b.fillDur) / BUCKETS;
    return smooth(a, a + 1.8, tau.get()) * (0.78 + 0.17 * Math.sin((TAU * t.get()) / (6 + 1.8 * k) + k * 1.9));
  });
  return <Path path={path} color={CREAM[200]} opacity={opacity} />;
}

/** a few bright tinted stars, each twinkling on its own slow breath (18–40 s) */
function BrightStars({ p, b }: { p: SkyProps; b: Beats }) {
  const { W, H, plan, lite } = p;
  const short = Math.min(W, H);
  const n = lite ? 4 : 8;
  const tints = [ACCENTS.sun.tint, ACCENTS.rose.tint, ACCENTS.sky.tint, ACCENTS.plum.tint, CREAM[50]];
  const list = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => ({
        x: W * (0.06 + 0.88 * rand(plan.seed, i, 21)),
        y: H * 0.62 * rand(plan.seed, i, 22) ** 1.2,
        r: short * (0.018 + 0.016 * rand(plan.seed, i, 23)),
        per: 18 + 22 * rand(plan.seed, i, 24),
        color: tints[i % tints.length]!,
        at: b.fill + b.fillDur * rand(plan.seed, i, 25),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [W, H, short, n, plan.seed, b.fill, b.fillDur],
  );
  const t = useLayer(p, 0.28, GN.bright);
  return (
    <Group transform={t}>
      {list.map((s, i) => (
        <Bright key={i} i={i} {...s} t={p.t} tau={p.tau} />
      ))}
    </Group>
  );
}

function Bright({ i, x, y, r, per, color, at, t, tau }: { i: number; x: number; y: number; r: number; per: number; color: string; at: number; t: V; tau: V }) {
  const transform = useDerivedValue(() => [{ translateX: x }, { translateY: y }, { rotate: 0.12 * Math.sin((TAU * t.get()) / (per * 1.7) + i) }, { scale: r * (0.85 + 0.2 * Math.sin((TAU * t.get()) / per + i * 1.3)) }]);
  const opacity = useDerivedValue(() => smooth(at, at + 2.5, tau.get()) * (0.7 + 0.3 * Math.sin((TAU * t.get()) / (per * 0.8) + i)));
  return (
    <Group transform={transform} opacity={opacity} blendMode="plus">
      <Circle cx={0} cy={0} r={1}>
        <RadialGradient c={vec(0, 0)} r={1} colors={[rgba(color, 0.5), rgba(color, 0.12), rgba(color, 0)]} />
      </Circle>
      <Path path={SPARKLE} color={rgba(color, 0.75)} />
      <Circle cx={0} cy={0} r={0.12} color={CREAM[50]} />
    </Group>
  );
}

/** the first star: it lights up with a soft bloom ring that widens and fades, then stays the brightest star */
function FirstStar({ p, b }: { p: SkyProps; b: Beats }) {
  const { W, H, plan, tau, t, onTwinkle } = p;
  const short = Math.min(W, H);
  const x = plan.first.x * W, y = plan.first.y * H;
  const r = short * 0.05;
  const env = useDerivedValue(() => smooth(b.first, b.first + 1.6, tau.get()));
  const starT = useDerivedValue(() => {
    const u = tau.get() - b.first;
    const swell = u > 0 ? 1 + 0.5 * Math.exp(-((u - 1.2) ** 2) / 0.8) : 1;
    return [{ translateX: x }, { translateY: y }, { rotate: 0.08 * Math.sin((TAU * t.get()) / 31) }, { scale: r * env.get() * swell * (0.92 + 0.08 * Math.sin((TAU * t.get()) / 23)) }];
  });
  const ringR = useDerivedValue(() => short * (0.04 + 0.22 * smooth(b.first + 0.3, b.first + 4.5, tau.get())));
  const ringO = useDerivedValue(() => {
    const u = tau.get() - b.first;
    return u < 0.3 ? 0 : 0.55 * smooth(0.3, 1.2, u) * (1 - smooth(1.2, 4.5, u));
  });
  const c = vec(x, y);
  const layer = useLayer(p, 0.28, GN.bright);
  useAnimatedReaction(
    () => tau.get() > b.first + 0.4,
    (on, was) => {
      if (on && !was && onTwinkle) scheduleOnRN(onTwinkle);
    },
  );
  return (
    <Group transform={layer}>
      <Group opacity={ringO} blendMode="plus">
        <Circle c={c} r={ringR} style="stroke" strokeWidth={short * 0.012} color={rgba(ACCENTS.sun.tint, 0.45)}>
          <BlurMask blur={short * 0.012} style="normal" />
        </Circle>
      </Group>
      <Group transform={starT} blendMode="plus">
        <Circle cx={0} cy={0} r={1.6}>
          <RadialGradient c={vec(0, 0)} r={1.6} colors={[rgba(ACCENTS.sun.tint, 0.55), rgba(ACCENTS.rose.tint, 0.14), rgba(ACCENTS.plum.tint, 0)]} />
        </Circle>
        <Path path={SPARKLE} color={rgba(CREAM[50], 0.9)} />
        <Path path={SPARKLE} color={rgba(ACCENTS.sun.tint, 0.5)} transform={[{ rotate: Math.PI / 4 }, { scale: 0.55 }]} />
        <Circle cx={0} cy={0} r={0.13} color={CREAM[50]} />
      </Group>
    </Group>
  );
}

// ── the moon ──────────────────────────────────────────────────────────────────────────────────────────────────

/** the channel's sleepy moon at tonight's pose, with its glow; it opens one eye, smiles, and sleeps again */
function HeroMoon({ p, b, big }: { p: SkyProps; b: Beats; big?: boolean }) {
  const { W, H, plan, tau, t } = p;
  const short = Math.min(W, H);
  const size = short * plan.moon.size;
  const mx = plan.moon.x * W;
  // the moonrise moon climbs slowly all through the ending
  const my = useDerivedValue(() => plan.moon.y * H + (big ? H * 0.1 * (1 - smooth(p.rise.at, p.rise.at + 36, tau.get())) : 0));
  const vis = useDerivedValue(() => 1);
  const eye = useDerivedValue(() => {
    const u = tau.get() - b.moon;
    if (u < 0) return 0;
    if (u < 1.8) return 0.9 * smooth(0, 1.8, u);
    if (u < 4.8) return 0.9;
    return 0.9 * (1 - smooth(4.8, 7, u));
  });
  const smile = useDerivedValue(() => {
    const u = tau.get() - b.moon;
    return smooth(1.0, 2.0, u) * (1 - smooth(4.4, 5.6, u));
  });
  const c = useDerivedValue(() => vec(mx, my.get()));
  // the moon's light leans with the tilt a little further than the moon itself (a glow on the glass)
  const light = useDerivedValue(() => {
    const k = p.tilt.get();
    return vec(mx - k.x * GN.moonLight.x, my.get() + k.y * GN.moonLight.y);
  });
  const glowO = useDerivedValue(() => 0.75 + 0.25 * Math.sin((TAU * t.get()) / 29));
  const layer = useLayer(p, big ? 0.32 : 0.18, GN.moon);
  const rot = plan.moon.rot;
  const poseT = useDerivedValue(() => [{ translateX: mx }, { translateY: my.get() }, { rotate: rot }, { translateX: -mx }, { translateY: -my.get() }]);
  return (
    <Group transform={layer}>
      <MoonHalo c={light} size={big ? size : size * 1.35} p={p} soft={!big && plan.mood !== 'snow'} />
      <Circle c={light} r={size * 1.9} opacity={glowO} blendMode="plus">
        <RadialGradient c={light} r={size * 1.9} colors={[rgba(ACCENTS.sun.tint, big ? 0.5 : 0.42), rgba(plan.palette.glow, 0.14), rgba(plan.palette.glow, 0)]} />
      </Circle>
      {/* a luminous rim right round the moon */}
      <Circle c={c} r={size * 0.72} opacity={glowO} blendMode="plus">
        <RadialGradient c={c} r={size * 0.72} colors={[rgba(CREAM[50], 0.16), rgba(ACCENTS.sun.tint, 0.08), rgba(ACCENTS.sun.tint, 0)]} positions={[0, 0.55, 1]} />
      </Circle>
      <Group transform={poseT}>
        <SleepyMoon x={mx} y={my} size={size} t={t} vis={vis} eye={eye} smile={smile} />
      </Group>
    </Group>
  );
}

/** the moonrise's halo: a soft corona and a faint pastel ring (like a 22° halo), breathing very slowly */
function MoonHalo({ c, size, p, soft }: { c: SharedValue<ReturnType<typeof vec>>; size: number; p: SkyProps; soft?: boolean }) {
  const { t, plan, tau } = p;
  const R = size * 1.55;
  const R2 = size * 2.8;
  // `soft`: the everyday halo (every mood but the moonrise and snow), a little fainter
  const o = useDerivedValue(() => (soft ? 0.5 : 1) * smooth(p.rise.at, p.rise.at + 10, tau.get()) * (0.8 + 0.2 * Math.sin((TAU * t.get()) / 37)));
  const ring = rgba(mix(plan.palette.b, ACCENTS.rose.soft, 0.4), 0.3);
  return (
    <Group opacity={o} blendMode="plus">
      <Circle c={c} r={R2}>
        <RadialGradient c={c} r={R2} colors={[rgba(plan.palette.glow, 0.3), rgba(plan.palette.glow, 0.1), rgba(plan.palette.glow, 0)]} positions={[0, 0.45, 1]} />
      </Circle>
      {soft ? null : (
      <Circle c={c} r={R}>
        <RadialGradient
          c={c}
          r={R}
          colors={[rgba(ACCENTS.sun.tint, 0), rgba(ACCENTS.sun.tint, 0), rgba(ACCENTS.peach.soft, 0.14), ring, rgba(TEAL_SOFT, 0.1), rgba(TEAL_SOFT, 0)]}
          positions={[0, 0.62, 0.78, 0.86, 0.93, 1]}
        />
      </Circle>
      )}
    </Group>
  );
}

// ── the moods' big layers ─────────────────────────────────────────────────────────────────────────────────────

const moodVis = (tau: V, b: Beats, k = 0) => {
  'worklet';
  return smooth(b.mood + k, b.mood + k + b.moodDur, tau.get());
};

/** one baked nebula with its bloom (the same gas baked tiny, stretched, added) */
function Nebula({ p, b, seed, ramp, hi, core, coreAmt, maskLo, depth, x, y, w, h, scale, bloom, k, amp = 8, alpha = 1, add = false }: {
  p: SkyProps; b: Beats; seed: number; ramp: Ramp; hi: string; core: [number, number]; coreAmt: number; maskLo: number; depth: number;
  x: number; y: number; w: number; h: number; scale: number; bloom: boolean; k: number; amp?: number; alpha?: number;
  /** glow (added) instead of painted gas: luminous, never greys the sky */
  add?: boolean;
}) {
  const { t, tau } = p;
  const bake = { kind: 0, seed, w, h, scale, thresh: 0.38, ramp, hi, core, coreAmt, gain: 0.42, maskLo };
  const tex = useBaked({ ...bake, res: 0.3 });
  const glow = useBaked({ ...bake, res: bloom ? 0.06 : 0.02 });
  const layer = useLayer(p, depth, GN.deep);
  const drift = useDerivedValue(() => {
    const tt = t.get();
    const s = 1 + 0.025 * Math.sin((TAU * tt) / (58 + 7 * k) + k);
    return [{ translateX: x + w / 2 + amp * Math.sin((TAU * tt) / (83 - 9 * k) + k) }, { translateY: y + h / 2 + amp * 0.6 * Math.sin((TAU * tt) / (67 + 5 * k)) }, { scale: s }, { translateX: -w / 2 }, { translateY: -h / 2 }];
  });
  const o = useDerivedValue(() => alpha * moodVis(tau, b, k * 1.5) * (0.85 + 0.15 * Math.sin((TAU * t.get()) / (41 + 6 * k))));
  const go = useDerivedValue(() => o.get() * (0.45 + 0.2 * Math.sin((TAU * t.get()) / 33 + k)));
  return (
    <Group transform={layer}>
      <Group transform={drift}>
        <Group opacity={o} blendMode={add ? 'plus' : undefined}>
          <Image image={tex} x={0} y={0} width={w} height={h} fit="fill" sampling={LINEAR} />
        </Group>
        {bloom ? (
          <Group opacity={go} blendMode="plus">
            <Image image={glow} x={-w * 0.04} y={-h * 0.04} width={w * 1.08} height={h * 1.08} fit="fill" sampling={LINEAR} />
          </Group>
        ) : null}
      </Group>
    </Group>
  );
}

/** the nebula garden: a teal cloud and a rose cloud with a luminous core, far apart, dark sky between them */
function NebulaGarden({ p, b }: { p: SkyProps; b: Beats }) {
  const { W, H, plan, lite } = p;
  const pal = plan.palette;
  const flip = plan.moon.x > 0.5;
  const w = W * 1.3, h = H * 1.15;
  const rampA: Ramp = [mix(INK.deep, TEAL, 0.45), mix(TEAL, pal.a, 0.3), mix(TEAL, pal.a, 0.65), pal.a];
  const rampB: Ramp = [mix(INK.deep, ACCENTS.rose.deep, 0.5), mix(pal.b, ACCENTS.rose.deep, 0.5), pal.b, mix(pal.b, CREAM[50], 0.45)];
  return (
    <Group>
      <Nebula p={p} b={b} k={0} seed={3.7 + (plan.seed % 7)} ramp={rampA} hi={mix(pal.a, ACCENTS.sky.tint, 0.4)} core={flip ? [0.3, 0.55] : [0.7, 0.55]} coreAmt={0.6} maskLo={0.44} depth={0.14} x={-W * 0.15} y={-H * 0.05} w={w} h={h} scale={1.05} bloom={!lite} alpha={0.62} add />
      {lite ? null : (
        <Nebula p={p} b={b} k={1} seed={9.1 + (plan.seed % 5)} ramp={rampB} hi={ACCENTS.rose.tint} core={flip ? [0.68, 0.35] : [0.32, 0.35]} coreAmt={1.1} maskLo={0.52} depth={0.2} x={-W * 0.15} y={-H * 0.1} w={w} h={h} scale={1.2} bloom amp={12} alpha={0.7} add />
      )}
    </Group>
  );
}

/** the aurora night: two tall curtains of rays (green → lavender, lavender → rose) swaying past each other */
function Aurora({ p, b }: { p: SkyProps; b: Beats }) {
  const { W, H, plan, lite, t, tau } = p;
  const pal = plan.palette;
  const w = W * 1.6, h = H * 0.78;
  // saturated tokens: added on the dark sky they glow (pastel tints would only grey it)
  const bakeA = { kind: 6, seed: 2.3 + (plan.seed % 9), w, h, ramp: [mix(ACCENTS.leaf.DEFAULT, TEAL, 0.35), mix(ACCENTS.leaf.DEFAULT, pal.a, 0.5), mix(TEAL, pal.b, 0.6), mix(pal.b, ACCENTS.plum.DEFAULT, 0.5)] as Ramp, hi: ACCENTS.leaf.tint };
  const A = useBaked({ ...bakeA, res: 0.45 });
  const glowA = useBaked({ ...bakeA, res: lite ? 0.02 : 0.05 });
  const B = useBaked({ kind: 6, seed: 7.9 + (plan.seed % 5), w, h, res: 0.45, ramp: [TEAL, mix(TEAL, ACCENTS.plum.DEFAULT, 0.5), ACCENTS.plum.DEFAULT, mix(ACCENTS.plum.DEFAULT, ACCENTS.rose.DEFAULT, 0.5)], hi: ACCENTS.plum.tint });
  const layer = useLayer(p, 0.3, GN.aurora);
  // the hem (0.78 of the texture) rises from behind the far hills (≈ 0.8 H in the final sky)
  const y0 = H * 0.8 - h * 0.78;
  const tA = useDerivedValue(() => {
    const tt = t.get();
    const sy = 1 + 0.1 * Math.sin((TAU * tt) / 29);
    return [{ translateX: -W * 0.3 + W * 0.09 * Math.sin((TAU * tt) / 47) }, { translateY: y0 + h * (1 - sy) }, { scaleY: sy }];
  });
  const tB = useDerivedValue(() => {
    const tt = t.get();
    const sy = 1 + 0.12 * Math.sin((TAU * tt) / 37 + 1.4);
    return [{ translateX: -W * 0.3 - W * 0.08 * Math.sin((TAU * tt) / 53 + 0.6) }, { translateY: y0 - H * 0.12 + h * (1 - sy) * 0.8 }, { scaleY: sy * 0.85 }, { scaleX: 1.05 }];
  });
  const oA = useDerivedValue(() => moodVis(tau, b) * (0.8 + 0.2 * Math.sin((TAU * t.get()) / 23) ** 2));
  const oB = useDerivedValue(() => moodVis(tau, b, 2) * (0.45 + 0.35 * Math.cos((TAU * t.get()) / 31) ** 2));
  return (
    <Group transform={layer} blendMode="plus">
      {lite ? null : (
        <Group transform={tB} opacity={oB}>
          <Image image={B} x={0} y={0} width={w} height={h} fit="fill" sampling={LINEAR} />
        </Group>
      )}
      <Group transform={tA} opacity={oA}>
        <Image image={A} x={0} y={0} width={w} height={h} fit="fill" sampling={LINEAR} />
        {lite ? null : <Image image={glowA} x={-w * 0.03} y={-h * 0.05} width={w * 1.06} height={h * 1.1} fit="fill" sampling={LINEAR} opacity={0.9} />}
      </Group>
    </Group>
  );
}

/** the Milky Way arch from horizon to horizon, its core warm, its ends tinted */
function MilkyArch({ p, b }: { p: SkyProps; b: Beats }) {
  const { W, H, plan, t, tau } = p;
  const pal = plan.palette;
  const w = W * 1.5, h = H * 1.05;
  const bake = { kind: 7, seed: 5.5 + (plan.seed % 11), w, h, scale: 0.78, core: [0.5, -0.04], ramp: [pal.a, mix(pal.a, ACCENTS.sun.tint, 0.5), mix(pal.b, ACCENTS.sun.tint, 0.4), pal.b] as Ramp, hi: CREAM[50] };
  const tex = useBaked({ ...bake, res: p.lite ? 0.5 : 0.8 });
  const glow = useBaked({ ...bake, res: 0.05 });
  const layer = useLayer(p, 0.2, GN.dome);
  const o = useDerivedValue(() => moodVis(tau, b) * (0.7 + 0.12 * Math.sin((TAU * t.get()) / 37)));
  const rot = (plan.moon.x > 0.5 ? -1 : 1) * 0.05;
  return (
    <Group transform={layer}>
      <Group opacity={o} blendMode="plus" transform={[{ translateX: W / 2 }, { translateY: H * 0.9 }, { rotate: rot }, { translateX: -W / 2 }, { translateY: -H * 0.9 }]}>
        <Image image={tex} x={-W * 0.25} y={-H * 0.05} width={w} height={h} fit="fill" sampling={LINEAR} />
        {p.lite ? null : <Image image={glow} x={-W * 0.25} y={-H * 0.05} width={w} height={h} fit="fill" sampling={LINEAR} opacity={0.8} />}
      </Group>
    </Group>
  );
}

/** a few slow, gentle falling stars from one radiant (two slots, so one can begin while another fades) */
function Meteors({ p, b }: { p: SkyProps; b: Beats }) {
  return (
    <Group>
      <Meteor p={p} b={b} slot={0} />
      <Meteor p={p} b={b} slot={1} />
    </Group>
  );
}

const METEOR_DUR = 2.8;
/** the lone falling star of the other nights: slower, one at a time, well apart */
const LONE_DUR = 3.8;
function meteorOf(seed: number, k: number, start: number, lone: boolean) {
  'worklet';
  if (lone) return { at: start + k * 22 + 4 * rand(seed, k, 34), x: 0.2 + 0.55 * rand(seed, k, 35), y: 0.08 + 0.25 * rand(seed, k, 36) };
  return { at: start + k * 3.4 + 1.4 * rand(seed, k, 31), x: 0.12 + 0.7 * rand(seed, k, 32), y: 0.06 + 0.4 * rand(seed, k, 33) };
}

/** one or two slow falling stars on the nights without a meteor shower (not during the comet) */
function LoneStar({ p, b }: { p: SkyProps; b: Beats }) {
  return <Meteor p={p} b={b} slot={0} lone />;
}

function Meteor({ p, b, slot, lone = false }: { p: SkyProps; b: Beats; slot: number; lone?: boolean }) {
  const { W, H, plan, tau, onFall } = p;
  const dur = lone ? LONE_DUR : METEOR_DUR;
  const short = Math.min(W, H);
  const trail = short * 0.3;
  const head = short * 0.008;
  const radiant = { x: plan.moon.x > 0.5 ? -0.1 * W : 1.1 * W, y: -0.15 * H };
  const start = lone ? b.special + 7 : b.mood + 3;
  const wedge = useMemo(() => Skia.PathBuilder.Make().moveTo(0, -head).lineTo(0, head).lineTo(-trail, head * 0.1).lineTo(-trail, -head * 0.1).close().build(), [trail, head]);
  const st = useDerivedValue(() => {
    const tt = tau.get();
    // which meteor of this slot is up now (slot 0: even ones, slot 1: odd ones)
    let found = -1;
    let u = 0;
    for (let j = 0; j < (lone ? 2 : 6); j++) {
      const k = lone ? j : j * 2 + slot;
      const m = meteorOf(plan.seed, k, start, lone);
      const v = (tt - m.at) / dur;
      if (v >= 0 && v <= 1) {
        found = k;
        u = v;
        break;
      }
    }
    if (found < 0) return { on: 0, x: -999, y: 0, rot: 0, len: 0, id: -1 };
    const m = meteorOf(plan.seed, found, start, lone);
    const sx = m.x * W, sy = m.y * H;
    const ang = Math.atan2(sy - radiant.y, sx - radiant.x);
    const travel = short * 0.36 * (1 - (1 - u) ** 2);
    return { on: Math.sin(Math.PI * u) ** 1.6, x: sx + Math.cos(ang) * travel, y: sy + Math.sin(ang) * travel, rot: ang, len: smooth(0, 0.4, u), id: found };
  });
  const transform = useDerivedValue(() => {
    const s = st.get();
    return [{ translateX: s.x }, { translateY: s.y }, { rotate: s.rot }, { scaleX: Math.max(0.01, s.len) }];
  });
  const opacity = useDerivedValue(() => st.get().on);
  useAnimatedReaction(
    () => st.get().id,
    (cur, prev) => {
      if (onFall && cur >= 0 && cur !== prev && cur < 4) scheduleOnRN(onFall);
    },
  );
  const layer = useLayer(p, 0.25, GN.dome);
  return (
    <Group transform={layer}>
      <Group transform={transform} opacity={opacity} blendMode="plus">
        <Path path={wedge}>
          <LinearGradient start={vec(0, 0)} end={vec(-trail, 0)} colors={[rgba(ACCENTS.sun.tint, 0.95), rgba(plan.palette.b, 0.35), rgba(plan.palette.b, 0)]} />
          <BlurMask blur={head * 0.7} style="normal" />
        </Path>
        <Circle cx={0} cy={0} r={head * 3.4} color={rgba(ACCENTS.sun.tint, 0.28)} />
        <Circle cx={0} cy={0} r={head * 0.9} color={CREAM[50]} />
      </Group>
    </Group>
  );
}

/** a soft comet: a curved dust tail and a thin teal ion tail, pointing away from the moon, gliding very slowly */
function Comet({ p, b }: { p: SkyProps; b: Beats }) {
  const { W, H, plan, t, tau } = p;
  const short = Math.min(W, H);
  const side = plan.moon.x > 0.5 ? -1 : 1;
  const hx = (0.5 + side * 0.12) * W;
  const hy = H * 0.42;
  // the tail sweeps up and outwards, away from the moon's side
  const away = side > 0 ? -0.75 : Math.PI + 0.75;
  const len = short * 1.0;
  const { dust, ion } = useMemo(() => {
    const d = Skia.PathBuilder.Make();
    // the dust tail fans out and bends a little
    d.moveTo(0, -short * 0.02).quadTo(len * 0.45, -short * 0.06, len, -short * 0.1).quadTo(len * 1.04, short * 0.05, len * 0.94, short * 0.24).quadTo(len * 0.45, short * 0.14, 0, short * 0.02).close();
    const i = Skia.PathBuilder.Make();
    i.moveTo(0, -short * 0.004).lineTo(len * 1.05, -short * 0.035).lineTo(len * 1.05, -short * 0.005).lineTo(0, short * 0.004).close();
    return { dust: d.build(), ion: i.build() };
  }, [len, short]);
  const transform = useDerivedValue(() => {
    const u = smooth(b.mood, b.mood + 50, tau.get());
    return [{ translateX: hx - Math.cos(away) * short * 0.06 * u }, { translateY: hy - Math.sin(away) * short * 0.06 * u }, { rotate: away }];
  });
  const o = useDerivedValue(() => smooth(b.special - 3, b.special + 3, tau.get()));
  const tailO = useDerivedValue(() => 0.8 + 0.2 * Math.sin((TAU * t.get()) / 26));
  const layer = useLayer(p, 0.24, GN.dome);
  return (
    <Group transform={layer}>
      <Group transform={transform} opacity={o} blendMode="plus">
        <Group opacity={tailO}>
          <Path path={dust}>
            <LinearGradient start={vec(0, 0)} end={vec(len, 0)} colors={[rgba(ACCENTS.sun.tint, 0.95), rgba(plan.palette.b, 0.5), rgba(plan.palette.b, 0)]} />
            <BlurMask blur={short * 0.035} style="normal" />
          </Path>
          <Path path={ion}>
            <LinearGradient start={vec(0, 0)} end={vec(len, 0)} colors={[rgba(TEAL_SOFT, 0.55), rgba(TEAL_SOFT, 0.15), rgba(TEAL_SOFT, 0)]} />
            <BlurMask blur={short * 0.012} style="normal" />
          </Path>
        </Group>
        <Circle cx={0} cy={0} r={short * 0.1}>
          <RadialGradient c={vec(0, 0)} r={short * 0.1} colors={[rgba(CREAM[50], 0.8), rgba(ACCENTS.sun.tint, 0.35), rgba(TEAL_SOFT, 0.08), rgba(TEAL_SOFT, 0)]} positions={[0, 0.25, 0.6, 1]} />
        </Circle>
        <Circle cx={0} cy={0} r={short * 0.008} color={CREAM[50]} />
      </Group>
    </Group>
  );
}

/** tonight's animals as constellations: stars light up one by one, lines draw between them, glow, then fade */
function Constellations({ p, b }: { p: SkyProps; b: Beats }) {
  const { W, H, plan } = p;
  const short = Math.min(W, H);
  const items = useMemo(() => {
    const mx = plan.moon.x, my = plan.moon.y;
    const slots = [
      { x: 0.27, y: 0.2 },
      { x: 0.73, y: 0.24 },
      { x: 0.5, y: 0.47 },
      { x: 0.25, y: 0.62 },
      { x: 0.75, y: 0.6 },
    ].filter((s) => Math.hypot((s.x - mx) * W, (s.y - my) * H) > short * (0.3 + plan.moon.size));
    return plan.animals.slice(0, 3).flatMap((id, i) => {
      const shape = CONSTELLATIONS[id];
      const slot = slots[i];
      return shape && slot ? [{ id, shape, cx: slot.x * W, cy: slot.y * H, i }] : [];
    });
  }, [plan, W, H, short]);
  const size = short * 0.4;
  const layer = useLayer(p, 0.25, GN.dome);
  return (
    <Group transform={layer}>
      {items.map((it) => (
        <Constellation key={it.id} p={p} b={b} shape={it.shape} cx={it.cx} cy={it.cy} size={size} i={it.i} />
      ))}
    </Group>
  );
}

function Constellation({ p, b, shape, cx, cy, size, i }: { p: SkyProps; b: Beats; shape: (typeof CONSTELLATIONS)[string]; cx: number; cy: number; size: number; i: number }) {
  const { tau, t, onTwinkle } = p;
  const short = Math.min(p.W, p.H);
  const s0 = b.special + i * 4.2;
  const pts = useMemo(() => shape.p.map(([x, y]) => ({ x: cx + (x - 0.5) * size, y: cy + (y - 0.5) * size })), [shape, cx, cy, size]);
  const lines = useMemo(() => {
    const pb = Skia.PathBuilder.Make();
    for (const line of shape.l) line.forEach((k, j) => (j === 0 ? pb.moveTo(pts[k]!.x, pts[k]!.y) : pb.lineTo(pts[k]!.x, pts[k]!.y)));
    return pb.build();
  }, [shape, pts]);
  const drawEnd = useDerivedValue(() => smooth(s0 + 1.4, s0 + 5, tau.get()));
  // the lines glow for a while and melt away; the animal's stars stay in the sky
  const lineO = useDerivedValue(() => (1 - smooth(s0 + 20, s0 + 27, tau.get())) * (0.85 + 0.15 * Math.sin((TAU * t.get()) / 9)));
  const glowO = useDerivedValue(() => {
    const u = tau.get() - (s0 + 5);
    return lineO.get() * (0.35 + 0.45 * Math.exp(-(u * u) / 2.5));
  });
  useAnimatedReaction(
    () => tau.get() > s0 + 5,
    (on, was) => {
      if (on && !was && onTwinkle) scheduleOnRN(onTwinkle);
    },
  );
  return (
    <Group blendMode="plus">
      <Group opacity={glowO}>
        <Path path={lines} style="stroke" strokeWidth={short * 0.014} strokeCap="round" strokeJoin="round" color={rgba(ACCENTS.sun.tint, 0.22)} start={0} end={drawEnd}>
          <BlurMask blur={short * 0.01} style="normal" />
        </Path>
      </Group>
      <Path path={lines} style="stroke" strokeWidth={short * 0.0035} strokeCap="round" strokeJoin="round" color={rgba(ACCENTS.sun.tint, 0.7)} start={0} end={drawEnd} opacity={lineO} />
      {pts.map((pt, k) => (
        <CStar key={k} x={pt.x} y={pt.y} at={s0 + k * 0.16} r={short * (0.0075 + 0.004 * ((k * 7) % 3) / 2)} tau={tau} t={t} k={k} />
      ))}
    </Group>
  );
}

function CStar({ x, y, at, r, tau, t, k }: { x: number; y: number; at: number; r: number; tau: V; t: V; k: number }) {
  const o = useDerivedValue(() => smooth(at, at + 0.9, tau.get()) * (0.8 + 0.2 * Math.sin((TAU * t.get()) / (17 + k) + k)));
  const c = vec(x, y);
  return (
    <Group opacity={o}>
      <Circle c={c} r={r * 3.5}>
        <RadialGradient c={c} r={r * 3.5} colors={[rgba(ACCENTS.sun.tint, 0.5), rgba(ACCENTS.sun.tint, 0.1), rgba(ACCENTS.sun.tint, 0)]} />
      </Circle>
      <Circle c={c} r={r} color={CREAM[50]} />
    </Group>
  );
}

/** snow drifting slowly through the star sky: three depths, each one static path tiled twice and moved */
function Snow({ p, depth, n, r, speed, blur, seed, tilt }: { p: SkyProps; depth: number; n: number; r: number; speed: number; blur: number; seed: number; tilt: TiltDepth }) {
  const { W, H, t, tau } = p;
  const short = Math.min(W, H);
  const path = useMemo(() => {
    const pb = Skia.PathBuilder.Make();
    // past the sides too, so the tilt never shows an empty strip
    for (let i = 0; i < n; i++) pb.addCircle((-0.12 + 1.24 * rand(seed, i, 1)) * W, rand(seed, i, 2) * H, short * r * (0.6 + 0.8 * rand(seed, i, 3)));
    return pb.build();
  }, [W, H, short, n, r, seed]);
  const layer = useLayer(p, 0, tilt);
  const fall = H / speed;
  const tA = useDerivedValue(() => {
    const tt = t.get();
    const y = (tt * fall) % H;
    return [{ translateX: short * 0.03 * depth * Math.sin((TAU * tt) / 23 + seed) }, { translateY: y }];
  });
  const tB = useDerivedValue(() => {
    const tt = t.get();
    const y = ((tt * fall) % H) - H;
    return [{ translateX: short * 0.03 * depth * Math.sin((TAU * tt) / 23 + seed) }, { translateY: y }];
  });
  const o = useDerivedValue(() => 0.35 + 0.65 * smooth(p.rise.at, p.rise.at + p.rise.dur, tau.get()));
  const color = rgba(CREAM[50], 0.55 + 0.35 * depth);
  const halo = rgba(ACCENTS.sky.tint, 0.22);
  return (
    <Group opacity={o} transform={layer}>
      {depth > 0.5 ? (
        <Group blendMode="plus">
          <Path path={path} color={halo} transform={tA} style="stroke" strokeWidth={short * r * 2.2}>
            <BlurMask blur={short * r * 1.6} style="normal" />
          </Path>
          <Path path={path} color={halo} transform={tB} style="stroke" strokeWidth={short * r * 2.2}>
            <BlurMask blur={short * r * 1.6} style="normal" />
          </Path>
        </Group>
      ) : null}
      <Path path={path} color={color} transform={tA}>
        {blur > 0 ? <BlurMask blur={short * blur} style="normal" /> : null}
      </Path>
      <Path path={path} color={color} transform={tB}>
        {blur > 0 ? <BlurMask blur={short * blur} style="normal" /> : null}
      </Path>
    </Group>
  );
}

/** a soft glow over the horizon in the mood's colour, rising with the camera */
function HorizonGlow({ p, b }: { p: SkyProps; b: Beats }) {
  const { W, H, plan, t, tau } = p;
  const c = vec(W * 0.5, H * 0.98);
  const R = Math.max(W, H) * 0.75;
  const layer = useLayer(p, 0.5, GN.glow);
  const o = useDerivedValue(() => (0.45 + 0.55 * moodVis(tau, b)) * (0.85 + 0.15 * Math.sin((TAU * t.get()) / 43)));
  return (
    <Group transform={layer} opacity={o}>
      <Group transform={[{ translateX: W / 2 }, { translateY: H * 0.98 }, { scaleX: 1.3 }, { scaleY: 0.75 }, { translateX: -W / 2 }, { translateY: -H * 0.98 }]}>
        <Circle c={c} r={R}>
          <RadialGradient c={c} r={R} colors={[rgba(plan.palette.glow, 0.5), rgba(plan.palette.glow, 0.16), rgba(plan.palette.glow, 0)]} positions={[0, 0.45, 1]} />
        </Circle>
      </Group>
    </Group>
  );
}

/** far hills as soft silhouettes on the horizon (aurora, Milky Way, snow), coming up from below on the rise */
function Ridge({ p, snowy }: { p: SkyProps; snowy?: boolean }) {
  const { W, H, plan } = p;
  const pal = plan.palette;
  const paths = useMemo(() => {
    // two or three long, uneven hills (mirrored on some nights)
    const flip = rand(plan.seed, 0, 39) < 0.5;
    const X = (u: number) => (flip ? W * (1 - u) : W * u);
    const ridge = (y: number, amp: number, k: number) => {
      const r = (j: number) => rand(plan.seed, k, 40 + j);
      const pb = Skia.PathBuilder.Make().moveTo(X(-0.15), H * 1.2).lineTo(X(-0.15), y + amp * 0.2);
      pb.cubicTo(X(0.1), y - amp * (0.9 + 0.4 * r(1)), X(0.3), y - amp * 0.9, X(0.48), y - amp * (0.2 + 0.2 * r(2)));
      pb.cubicTo(X(0.62), y + amp * 0.2, X(0.78), y - amp * (1.1 + 0.5 * r(3)), X(1.15), y - amp * (0.3 + 0.4 * r(4)));
      return pb.lineTo(X(1.15), H * 1.2).close().build();
    };
    return { far: ridge(H * 0.84, H * 0.08, 0), near: ridge(H * 0.93, H * 0.06, 1) };
  }, [W, H, plan.seed]);
  const far = useLayer(p, 0.62, GN.ridgeFar);
  const near = useLayer(p, 0.75, GN.ridgeNear);
  const farCols = snowy ? [rgba(mix(pal.cloudTop, pal.sky[2], 0.4), 1), rgba(mix(pal.cloudLow, pal.sky[2], 0.3), 1)] : [rgba(mix(pal.sky[2], pal.cloudLow, 0.55), 1), rgba(mix(pal.cloudLow, INK.deep, 0.2), 1)];
  const nearCols = snowy ? [rgba(mix(pal.cloudTop, CREAM[200], 0.3), 1), rgba(mix(pal.cloudLow, pal.cloudTop, 0.3), 1)] : [rgba(mix(pal.cloudLow, INK.deep, 0.25), 1), rgba(mix(pal.cloudLow, INK.deep, 0.45), 1)];
  return (
    <Group>
      <Group transform={far}>
        <Path path={paths.far}>
          <LinearGradient start={vec(0, H * 0.75)} end={vec(0, H)} colors={farCols} />
          <BlurMask blur={3} style="normal" />
        </Path>
      </Group>
      <Group transform={near}>
        <Path path={paths.near}>
          <LinearGradient start={vec(0, H * 0.84)} end={vec(0, H)} colors={nearCols} />
          <BlurMask blur={2} style="normal" />
        </Path>
      </Group>
    </Group>
  );
}

/** the cloud sea: three rows of billows, far → near, lit along their tops; the moon's light lies on it as a path */
function CloudSea({ p }: { p: SkyProps }) {
  const { W, H, plan, t } = p;
  const short = Math.min(W, H);
  const pal = plan.palette;
  const rows = useMemo(
    () =>
      [0, 1, 2, 3].map((k) => {
        const pb = Skia.PathBuilder.Make();
        const y = H * (0.63 + 0.085 * k);
        const n = 7 - k;
        for (let i = 0; i < n; i++) {
          // uneven billows: big and small, some higher, a small puff riding on some
          const r = short * (0.06 + 0.05 * k) * (0.6 + 0.9 * rand(plan.seed, i, 60 + k));
          const x = -W * 0.2 + ((i + 0.6 * rand(plan.seed, i, 70 + k)) / (n - 1)) * W * 1.4;
          const yy = y + r * (0.5 * rand(plan.seed, i, 80 + k) - 0.1);
          pb.addCircle(x, yy, r);
          if (rand(plan.seed, i, 90 + k) < 0.5) pb.addCircle(x + r * (rand(plan.seed, i, 91 + k) - 0.5), yy - r * 0.55, r * 0.55);
          pb.addCircle(x + r * 0.9, yy + r * 0.35, r * 0.7);
        }
        pb.addRect({ x: -W * 0.3, y: y + short * 0.05, width: W * 1.6, height: H });
        return { path: pb.build(), y };
      }),
    [W, H, short, plan.seed],
  );
  const air = [0.6, 0.38, 0.16, 0];
  // far rows melt into the sky; a thin mist lies between the rows; the moon's light lies on the far sea
  return (
    <Group>
      {rows.map((row, k) => (
        <Group key={k}>
          <SeaRow p={p} k={k} path={row.path} y={row.y} top={mix(pal.cloudTop, pal.sky[2], air[k]!)} low={mix(pal.cloudLow, pal.sky[2], air[k]! * 0.6)} />
          {k < 3 ? <SeaMist p={p} k={k} y={row.y + short * 0.08} /> : null}
          {k === 1 ? <MoonPath p={p} t={t} /> : null}
        </Group>
      ))}
    </Group>
  );
}

function SeaMist({ p, k, y }: { p: SkyProps; k: number; y: number }) {
  const { W, H, plan, t } = p;
  const layer = useLayer(p, 0.6 + 0.08 * k, SEA_TILT[k]!);
  const o = useDerivedValue(() => 0.5 + 0.2 * Math.sin((TAU * t.get()) / (37 + 9 * k) + k));
  const c = plan.palette.cloudTop;
  return (
    <Group transform={layer} opacity={o}>
      <Rect x={-W * 0.2} y={y - H * 0.05} width={W * 1.4} height={H * 0.1}>
        <LinearGradient start={vec(0, y - H * 0.05)} end={vec(0, y + H * 0.05)} colors={[rgba(c, 0), rgba(c, 0.45), rgba(c, 0)]} />
      </Rect>
    </Group>
  );
}

function SeaRow({ p, k, path, y, top, low }: { p: SkyProps; k: number; path: ReturnType<typeof Skia.Path.Make>; y: number; top: string; low: string }) {
  const { W, H, t } = p;
  const short = Math.min(W, H);
  const layer = useLayer(p, 0.6 + 0.08 * k, SEA_TILT[k]!);
  const sway = useDerivedValue(() => [{ translateX: W * (0.025 + 0.012 * k) * Math.sin((TAU * t.get()) / (64 - 10 * k) + k) }]);
  const drop = short * (0.012 + 0.006 * k);
  return (
    <Group transform={layer}>
      <Group transform={sway}>
        <Path path={path} color={rgba(mix(top, ACCENTS.sun.tint, 0.55), 0.92)}>
          <BlurMask blur={short * (0.008 + 0.004 * k)} style="normal" />
        </Path>
        <Path path={path} transform={[{ translateY: drop }]}>
          <LinearGradient start={vec(0, y - short * 0.1)} end={vec(0, y + short * 0.25)} colors={[rgba(top, 1), rgba(low, 1)]} />
          <BlurMask blur={short * (0.018 + 0.006 * k)} style="normal" />
        </Path>
      </Group>
    </Group>
  );
}

/** the moon's light on the cloud sea: a soft column of light under the moon, shimmering slowly */
function MoonPath({ p, t }: { p: SkyProps; t: V }) {
  const { W, H, plan } = p;
  const x = plan.moon.x * W;
  const layer = useLayer(p, 0.66, SEA_TILT[1]!);
  const o = useDerivedValue(() => 0.75 + 0.25 * Math.sin((TAU * t.get()) / 11));
  const sx = useDerivedValue(() => [{ translateX: x }, { translateY: H * 0.8 }, { scaleX: 0.24 + 0.02 * Math.sin((TAU * t.get()) / 17) }, { scaleY: 1 }, { translateX: -x }, { translateY: -H * 0.8 }]);
  const c = vec(x, H * 0.8);
  return (
    <Group transform={layer} opacity={o} blendMode="plus">
      <Group transform={sx}>
        <Oval x={x - H * 0.18} y={H * 0.62} width={H * 0.36} height={H * 0.36}>
          <RadialGradient c={c} r={H * 0.18} colors={[rgba(ACCENTS.sun.tint, 0.38), rgba(ACCENTS.sun.tint, 0.12), rgba(ACCENTS.sun.tint, 0)]} />
        </Oval>
      </Group>
    </Group>
  );
}

/** soft low clouds in the mood's colours (two depths) */
/** soft low clouds in the mood's colours, their edges catching the moonlight (normal mode) */
function LowClouds({ p, band, n, size = [0.4, 0.62] }: { p: SkyProps; band: [number, number]; n: number; size?: [number, number] }) {
  const { W, H, t, plan, lite } = p;
  const colors = useDerivedValue(() => [rgba(mix(plan.palette.cloudTop, ACCENTS.sun.tint, 0.18), 0.55), rgba(plan.palette.cloudLow, 0.42)]);
  const moonlit = rgba(mix(ACCENTS.sun.tint, plan.palette.glow, 0.35), 0.34);
  const glow = useDerivedValue(() => moonlit);
  const layer = useLayer(p, 0.42, GN.clouds);
  return (
    <Group transform={layer}>
      <CloudLayer W={W} H={H} t={t} seed={plan.seed % 97} n={n} band={band} size={size} speed={0.005} colors={colors} breathId="sky" glow={lite ? undefined : glow} />
    </Group>
  );
}

/** motes of light rising very slowly from the clouds into the sky, each on its own 22–34 s journey */
function Motes({ p, n }: { p: SkyProps; n: number }) {
  const layer = useLayer(p, 0, GN.motes);
  return (
    <Group transform={layer} blendMode="plus">
      {Array.from({ length: n }, (_, i) => (
        <Mote key={i} p={p} i={i} />
      ))}
    </Group>
  );
}

function Mote({ p, i }: { p: SkyProps; i: number }) {
  const { W, H, t, tau, plan, rise } = p;
  const short = Math.min(W, H);
  const seed = plan.seed + 7;
  const x0 = (-0.05 + 1.1 * rand(seed, i, 1)) * W;
  const per = 22 + 12 * rand(seed, i, 2);
  const ph = rand(seed, i, 3);
  const r = short * (0.006 + 0.007 * rand(seed, i, 4));
  const color = [ACCENTS.sun.tint, plan.palette.glow, ACCENTS.rose.tint][i % 3]!;
  const start = rise.at + rise.dur * 0.7;
  const st = useDerivedValue(() => {
    const u = (((t.get() / per + ph) % 1) + 1) % 1;
    return { u, x: x0 + short * 0.05 * Math.sin((TAU * t.get()) / (11 + 3 * (i % 4)) + i), y: H * (0.95 - 0.6 * u) };
  });
  const transform = useDerivedValue(() => {
    const s = st.get();
    return [{ translateX: s.x }, { translateY: s.y }, { scale: r * (1 - 0.35 * s.u) }];
  });
  const opacity = useDerivedValue(() => smooth(start, start + 8, tau.get()) * 0.75 * Math.sin(Math.PI * st.get().u) ** 1.5);
  return (
    <Group transform={transform} opacity={opacity}>
      <Circle cx={0} cy={0} r={4}>
        <RadialGradient c={vec(0, 0)} r={4} colors={[rgba(color, 0.4), rgba(color, 0.1), rgba(color, 0)]} />
      </Circle>
      <Circle cx={0} cy={0} r={1} color={rgba(CREAM[50], 0.85)} />
    </Group>
  );
}

/** a faint nebula wash for colour depth behind the clearer moods (normal mode only) */
function Wash({ p, b, alpha }: { p: SkyProps; b: Beats; alpha: number }) {
  const { W, H, plan } = p;
  const pal = plan.palette;
  return (
    <Nebula p={p} b={b} k={0} seed={4.4 + (plan.seed % 13)} ramp={[mix(INK.deep, pal.b, 0.3), mix(pal.b, INK.DEFAULT, 0.3), pal.b, mix(pal.a, pal.b, 0.5)]} hi={ACCENTS.plum.tint} core={[0.5, 0.5]} coreAmt={0} maskLo={0.5} depth={0.12} x={-W * 0.15} y={-H * 0.05} w={W * 1.3} h={H * 1.1} scale={0.9} bloom={false} alpha={alpha} />
  );
}

// ── the sky ───────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * `part="back"`: everything behind the land (drawn right after the sky gradient); `part="front"`: what comes up over
 * where the land was (the cloud sea, banks, near snow), drawn after the land.
 */
export function GoodnightSky(raw: SkyProps & { part: 'back' | 'front' }) {
  // Reduce Motion: no tilt (tilt.tsx) and every drift slower
  const reduced = useReducedMotion();
  const slowT = useDerivedValue(() => raw.t.get() * (reduced ? 0.6 : 1));
  const props = { ...raw, t: slowT };
  const { part, plan, lite, W, H, lift } = props;
  const b = useMemo(() => beatsOf(props.rise, plan.starsFirst), [props.rise, plan.starsFirst]);
  const bankVis = useDerivedValue(() => smooth(0.15, 0.9, lift.get()));
  const bankColors = useDerivedValue(() => [rgba(plan.palette.cloudTop, 0.95), rgba(plan.palette.cloudLow, 0.97)]);
  const m = plan.mood;
  if (part === 'front') {
    return (
      <Group>
        {m === 'cloudsea' ? <CloudSea p={props} /> : null}
        {m === 'nebula' || m === 'meteors' || m === 'moonrise' ? <BankTilt p={props}><CloudBank W={W} H={H} t={props.t} opacity={bankVis} colors={bankColors} /></BankTilt> : null}
        {m === 'aurora' || m === 'milkyway' || m === 'snow' ? <Ridge p={props} snowy={m === 'snow'} /> : null}
        {m === 'snow' && !lite ? <Snow p={props} depth={1} n={16} r={0.009} speed={26} blur={0.006} seed={5} tilt={GN.snowNear} /> : null}
        {m === 'snow' ? null : <Motes p={props} n={lite ? 5 : 12} />}
      </Group>
    );
  }
  return (
    <Group>
      <HorizonGlow p={props} b={b} />
      {m === 'nebula' ? <NebulaGarden p={props} b={b} /> : null}
      {!lite && (m === 'meteors' || m === 'snow' || m === 'cloudsea') ? <Wash p={props} b={b} alpha={m === 'meteors' ? 0.35 : 0.5} /> : null}
      {(m === 'meteors' || m === 'snow' || m === 'cloudsea') && !lite ? <FaintMilky p={props} b={b} /> : null}
      {lite ? null : <DustStars p={props} b={b} />}
      {m === 'milkyway' ? <MilkyArch p={props} b={b} /> : null}
      <StarField p={props} b={b} />
      {m === 'aurora' ? <Aurora p={props} b={b} /> : null}
      <BrightStars p={props} b={b} />
      <FirstStar p={props} b={b} />
      {m === 'moonrise' ? <MoonRays p={props} /> : null}
      <HeroMoon p={props} b={b} big={m === 'moonrise'} />
      {m === 'moonrise' ? <LowClouds p={props} band={[H * 0.56, H * 0.7]} n={lite ? 2 : 3} size={[0.45, 0.7]} /> : null}
      {m === 'nebula' || m === 'cloudsea' || m === 'meteors' ? <LowClouds p={props} band={[H * 0.42, H * 0.6]} n={lite ? 1 : 2} size={[0.32, 0.5]} /> : null}
      {m === 'meteors' ? <Meteors p={props} b={b} /> : plan.special === 'comet' ? null : <LoneStar p={props} b={b} />}
      {plan.special === 'comet' ? <Comet p={props} b={b} /> : null}
      {/* tonight's animals as constellations on every night without the comet (Bob 2026-12-10) */}
      {plan.special !== 'comet' ? <Constellations p={props} b={b} /> : null}
      {m === 'snow' ? (
        <>
          <Snow p={props} depth={0.2} n={lite ? 48 : 85} r={0.0028} speed={70} blur={0} seed={1} tilt={GN.snowFar} />
          <Snow p={props} depth={0.55} n={lite ? 20 : 36} r={0.005} speed={44} blur={0.002} seed={3} tilt={GN.snowMid} />
        </>
      ) : null}
    </Group>
  );
}

/** the meteor night's faint diagonal Milky Way (the classic band, low) */
function FaintMilky({ p, b }: { p: SkyProps; b: Beats }) {
  const { W, H, t, tau } = p;
  const vis = useDerivedValue(() => moodVis(tau, b) * 1.1);
  const layer = useLayer(p, 0.16, GN.dome);
  // drawn wider than the screen: its edge must never show at full tilt
  return (
    <Group transform={layer}>
      <Group transform={[{ translateX: -W * OVER }]}>
        <MilkyWay W={W * (1 + 2 * OVER)} H={H} tall={0.1} t={t} vis={vis} />
      </Group>
    </Group>
  );
}

/** god-rays from the rising moon */
function MoonRays({ p }: { p: SkyProps }) {
  const { W, H, plan, t, tau } = p;
  const cy = useDerivedValue(() => plan.moon.y * H + H * 0.1 * (1 - smooth(p.rise.at, p.rise.at + 36, tau.get())));
  const vis = useDerivedValue(() => 0.5 + 0.9 * smooth(p.rise.at + 4, p.rise.at + 16, tau.get()));
  const layer = useLayer(p, 0.32, GN.moon);
  return (
    <Group transform={layer}>
      <GodRays cx={plan.moon.x * W} cy={cy} size={Math.max(W, H) * 1.2} t={t} vis={vis} />
    </Group>
  );
}

/** the cloud bank follows the tilt too (the clouds slide when the phone is tilted, Bob 2026-12-09) */
function BankTilt({ p, children }: { p: SkyProps; children: React.ReactNode }) {
  // the nearest thing in the sky: it moves the other way (the sky pivots round the viewer)
  const tf = useDerivedValue(() => tiltLayer(p.tilt.get(), GN.bank, p.W, p.H));
  return <Group transform={tf}>{children}</Group>;
}
