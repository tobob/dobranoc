/**
 * The evening meadow every animal scene stands on — "like being inside a cloud" (Bob, 2026-12-08; docs/CONCEPT.md →
 * Nastrój): milky, soft-edged layers with no outlines, pastel gradients that drift, radial glows, sun rays at the start
 * of the evening and moonlight later, all breathing slowly with the character (engine `worldBreath`, ≈ 5–7 s).
 *
 * `night` (shared value 0 … 1) moves the whole picture from golden dusk to a soft lavender night: the sun sinks behind
 * the hill and its rays fade, the sky's gradient slides from plum/rose/peach to ink-soft/plum/sky, stars and the
 * channel's sleepy moon (pastelki bobSenZimowy MOON, Moon.tsx: it peeks now and then) comes out with gentle moonbeams,
 * stars twinkle one at a time (NightSky.tsx) and puffy clouds drift at two depths (Clouds.tsx), so every step of the
 * evening darkens the same living sky. The layers sit at depths: a very gentle tilt parallax (tilt.tsx) and, for the
 * goodnight ending, a camera `lift` that rises into the sky (`dream`: glows, sparkles, a falling star, a cloud bank).
 *
 * Only brand tokens (src/constants/ui.ts) and mixes of them. Performance: one BlurMask per soft shape (cheap mask
 * filter, no backdrop blur), static paths built once per window size, every frame only moves gradients and opacities.
 */
import { BlurMask, Circle, Group, LinearGradient, Path, RadialGradient, Rect, Skia, vec } from 'react-native-skia';
import { useMemo } from 'react';
import { interpolateColor, useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { ACCENTS, CREAM, INK, MEADOW } from '@/constants/ui';
import { flutterAt, GUST, gustAt, smooth, worldBreath } from '@/engine';

import { CloudBank, CloudLayer } from './Clouds';
import { Aurora, FarStars, Galaxies, MilkyWay, Nebula, SpikeStars } from './Cosmos';
import { mix, rgba } from './color';
import { SleepyMoon } from './Moon';
import { Ray, ShootingStar, SkyGlow, Sparkles, TwinkleStars } from './NightSky';
import { TiltSensor, TILT_PX, tiltShift, useTilt, type Tilt } from './tilt';

const TAU = Math.PI * 2;

export interface MeadowLayout {
  width: number;
  height: number;
  horizon: number;
  ground: number;
}

/** a land's evening light (src/story/regions.ts): the dusk sky top → horizon and the two hills */
export interface MeadowPalette {
  sky: [string, string, string];
  hillBack: string;
  hillFront: string;
}
/** the channel banner's meadow at dusk (the prototype's look) */
export const DEFAULT_PALETTE: MeadowPalette = {
  sky: [ACCENTS.plum.soft, ACCENTS.rose.soft, ACCENTS.peach.soft],
  hillBack: MEADOW.hillBack,
  hillFront: MEADOW.hillFront,
};

type P = { layout: MeadowLayout; t: SharedValue<number>; night: SharedValue<number>; breathId: string };

function Tuft({ x, y, h, t, i, night }: { x: number; y: number; h: number; t: SharedValue<number>; i: number; night: SharedValue<number> }) {
  const d = useMemo(() => `M${-h * 0.35} 0 Q${-h * 0.3} ${-h * 0.6} ${-h * 0.5} ${-h} M0 0 Q0 ${-h * 0.7} ${h * 0.05} ${-h * 1.15} M${h * 0.35} 0 Q${h * 0.3} ${-h * 0.6} ${h * 0.55} ${-h * 0.9}`, [h]);
  const transform = useDerivedValue(() => {
    const g = gustAt(t.value + i * 0.21, GUST);
    const deg = 5 * g + 1.2 * flutterAt(t.value + i * 0.37, GUST) * g;
    return [{ translateX: x }, { translateY: y }, { rotate: (deg * Math.PI) / 180 }];
  });
  const color = useDerivedValue(() => interpolateColor(night.value, [0, 1], [rgba(ACCENTS.leaf.DEFAULT, 0.55), rgba(INK.soft, 0.5)]));
  return (
    <Group transform={transform}>
      <Path path={d} color={color} style="stroke" strokeWidth={Math.max(2, h * 0.12)} strokeCap="round" />
    </Group>
  );
}

/** how far each layer travels when the camera rises into the sky (`lift` 0 → 1), as a fraction of the height */
export const LIFT = { cosmos: 0.18, stars: 0.25, aurora: 0.32, moon: 0.18, farClouds: 0.38, nearClouds: 0.62, ground: 0.82 } as const;

// the goodnight sky, high above the meadow: lavender on top, rosy low (tokens and their mixes only)
const DREAM = [mix(INK.soft, INK.DEFAULT, 0.35), mix(INK.soft, ACCENTS.plum.soft, 0.4), mix(ACCENTS.plum.soft, ACCENTS.rose.soft, 0.45)] as const;
const DEEP = [mix(INK.soft, INK.DEFAULT, 0.3), mix(INK.soft, ACCENTS.plum.soft, 0.45), mix(ACCENTS.plum.soft, ACCENTS.sky.soft, 0.5)] as const;
const CLOUD = {
  dusk: [rgba(CREAM[50], 0.62), rgba(ACCENTS.rose.tint, 0.5)],
  night: [rgba(ACCENTS.plum.tint, 0.5), rgba(mix(ACCENTS.plum.soft, ACCENTS.sky.soft, 0.5), 0.36)],
  dream: [rgba(mix(ACCENTS.rose.tint, CREAM[50], 0.5), 0.8), rgba(mix(ACCENTS.plum.soft, ACCENTS.rose.soft, 0.35), 0.55)],
} as const;
const BANK = [rgba(mix(ACCENTS.rose.tint, ACCENTS.plum.tint, 0.4), 0.7), rgba(mix(ACCENTS.plum.tint, ACCENTS.rose.soft, 0.35), 0.72)];

/** a layer's offset: the camera lift (fraction of H) and the tilt parallax (px) */
function useShift(H: number, lift: SharedValue<number> | undefined, range: number, tilt: SharedValue<Tilt>, px: number) {
  return useDerivedValue(() => {
    const s = tiltShift(tilt.get(), px);
    return [{ translateX: s.x }, { translateY: s.y + (lift ? lift.get() : 0) * range * H }];
  });
}

type MeadowProps = P & {
  palette?: MeadowPalette;
  /** the camera rising into the sky (0 meadow … 1 high sky): the goodnight ending */
  lift?: SharedValue<number>;
  /** the goodnight sky: a taller sky with more stars and clouds, glows, sparkles, a falling star and a cloud bank */
  dream?: boolean;
  /** local time for the falling star's schedule (dream) */
  skyT?: SharedValue<number>;
  onTwinkle?: () => void;
  onFall?: () => void;
};

export function DuskMeadow({ layout, t, night, breathId, palette = DEFAULT_PALETTE, lift, dream, skyT, onTwinkle, onFall }: MeadowProps) {
  const pal = palette;
  const backLow = pal === DEFAULT_PALETTE ? ACCENTS.leaf.soft : mix(pal.hillBack, ACCENTS.leaf.soft, 0.5);
  const { width: W, height: H, horizon, ground } = layout;
  const short = Math.min(W, H);
  const sun = { x: W * 0.84, y: Math.min(horizon - H * 0.1, H * 0.24) };
  const moonSize = short * 0.22;
  const moon = { x: W * 0.32, y: H * 0.11 };
  const { tilt, on: tiltOn } = useTilt();

  const hills = useMemo(() => {
    const back = Skia.Path.MakeFromSVGString(
      `M${-W * 0.05} ${horizon + H * 0.02} C${W * 0.25} ${horizon - H * 0.05} ${W * 0.55} ${horizon - H * 0.035} ${W * 1.05} ${horizon + H * 0.01} L${W * 1.05} ${H} L${-W * 0.05} ${H} Z`,
    )!;
    const front = Skia.Path.MakeFromSVGString(
      `M${-W * 0.05} ${ground + H * 0.03} C${W * 0.3} ${ground - H * 0.025} ${W * 0.7} ${ground - H * 0.02} ${W * 1.05} ${ground + H * 0.035} L${W * 1.05} ${H} L${-W * 0.05} ${H} Z`,
    )!;
    return { back, front };
  }, [W, H, horizon, ground]);

  const tufts = useMemo(() => {
    const n = Math.max(5, Math.round(W / 90));
    return Array.from({ length: n }, (_, i) => ({
      x: ((i + 0.5) / n) * W + ((i * 37) % 23) - 11,
      y: ground + H * 0.06 + ((i * 53) % 5) * H * 0.012,
      h: short * (0.03 + ((i * 29) % 3) * 0.007),
    }));
  }, [W, H, ground, short]);
  const starBand = useMemo<[number, number]>(() => (dream ? [-H * LIFT.stars, horizon * 0.85] : [0, horizon * 0.8]), [dream, H, horizon]);
  const farBand = useMemo<[number, number]>(() => (dream ? [-H * LIFT.farClouds, horizon * 0.6] : [horizon * 0.15, horizon * 0.6]), [dream, H, horizon]);
  const nearBand = useMemo<[number, number]>(() => (dream ? [-H * LIFT.nearClouds, horizon * 0.5] : [horizon * 0.22, horizon * 0.55]), [dream, H, horizon]);

  const p = useDerivedValue(() => (lift ? lift.get() : 0));
  const tall = dream ? LIFT.stars : 0;

  // ── the sky: a three-stop gradient that slides from dusk to night (and up into the dream sky) and drifts slowly ──
  const breath = useDerivedValue(() => worldBreath(breathId, t.get()));
  const skyColors = useDerivedValue(() => {
    const n = night.get();
    const b = breath.get();
    const q = p.get();
    // dusk → night → deep night (the deep sky needs a deeper ground to glow on; still only token mixes, no black)
    const top = interpolateColor(n, [0, 0.6, 1], [pal.sky[0], INK.soft, DEEP[0]]);
    const mid = interpolateColor(n, [0, 0.6, 1], [pal.sky[1], ACCENTS.plum.soft, DEEP[1]]);
    const low = interpolateColor(n, [0, 0.6, 1], [pal.sky[2], ACCENTS.sky.soft, DEEP[2]]);
    // the hue drifts a little with the breath: the middle leans towards rose tint and back
    const midB = interpolateColor(0.5 + 0.5 * b, [0, 1], [mid, interpolateColor(n, [0, 1], [ACCENTS.rose.tint, ACCENTS.plum.tint])]);
    if (q <= 0) return [top, midB, low];
    return [interpolateColor(q, [0, 1], [top, DREAM[0]]), interpolateColor(q, [0, 1], [midB, DREAM[1]]), interpolateColor(q, [0, 1], [low, DREAM[2]])];
  });
  const skyStart = useDerivedValue(() => vec(W * (0.5 + 0.12 * Math.sin((TAU * t.get()) / 23)), 0));
  const skyEnd = useDerivedValue(() => vec(W * (0.5 - 0.12 * Math.sin((TAU * t.get()) / 23)), horizon + H * 0.05 * breath.get() + p.get() * (H - horizon)));

  // ── lights ───────────────────────────────────────────────────────────────────────────────────────────────
  const sunVis = useDerivedValue(() => 1 - smooth(0.25, 0.75, night.get()));
  const sunGlow = useDerivedValue(() => sunVis.get() * (0.85 + 0.15 * breath.get()));
  const sunY = useDerivedValue(() => sun.y + smooth(0, 0.7, night.get()) * (horizon - sun.y + short * 0.12));
  const sunC = useDerivedValue(() => vec(sun.x, sunY.get()));
  const moonVis = useDerivedValue(() => smooth(0.45, 0.95, night.get()));
  const moonGlow = useDerivedValue(() => moonVis.get() * (0.8 + 0.2 * breath.get()));
  const beams = useDerivedValue(() => moonGlow.get() * (1 - 0.6 * p.get()));
  const moonRise = useDerivedValue(() => (1 - night.get()) * short * 0.08);
  const moonY = useDerivedValue(() => moon.y + moonRise.get());
  const moonC = useDerivedValue(() => vec(moon.x, moonY.get()));
  const starsOpacity = useDerivedValue(() => smooth(0.4, 0.9, night.get()) * (0.85 + 0.15 * breath.get()));
  const mistOpacity = useDerivedValue(() => (0.55 + 0.25 * breath.get()) * (1 - 0.5 * smooth(0.5, 1, night.get())));
  const dreamVis = useDerivedValue(() => smooth(0.15, 0.9, p.get()));
  // the deep sky comes out step by step as the animals fall asleep (night ≈ 0.33 → 0.59 → 0.86 → 1)
  const farStarsVis = useDerivedValue(() => smooth(0.4, 0.85, night.get()));
  const nebulaVis = useDerivedValue(() => smooth(0.45, 1, night.get()) * (0.88 + 0.12 * p.get()));
  const milkyVis = useDerivedValue(() => smooth(0.55, 1, night.get()));
  const spikeVis = useDerivedValue(() => smooth(0.62, 1, night.get()));
  const galaxyVis = useDerivedValue(() => smooth(0.7, 1, night.get()) * 0.9);
  const auroraVis = useDerivedValue(() => smooth(0.78, 1, night.get()) * 0.8);
  const fallOn = useDerivedValue(() => smooth(0.85, 1, p.get()) * night.get());
  const cloudColors = useDerivedValue(() => {
    const n = night.get();
    const q = p.get();
    return [0, 1].map((k) => interpolateColor(q, [0, 1], [interpolateColor(n, [0, 1], [CLOUD.dusk[k]!, CLOUD.night[k]!]), CLOUD.dream[k]!]));
  });
  const bankColors = useDerivedValue(() => BANK);

  const backColors = useDerivedValue(() => [
    interpolateColor(night.get(), [0, 1], [pal.hillBack, '#A49BB4']),
    interpolateColor(night.get(), [0, 1], [backLow, INK.soft]),
  ]);
  const frontColors = useDerivedValue(() => [
    interpolateColor(night.get(), [0, 1], [pal.hillFront, ACCENTS.plum.soft]),
    interpolateColor(night.get(), [0, 1], [pal.hillBack, '#9A91AB']),
  ]);

  // ── depth: the camera lift and the tilt parallax per layer ──────────────────────────────────────────────
  const cosmosT = useShift(H, lift, LIFT.cosmos, tilt, TILT_PX.cosmos);
  const auroraT = useShift(H, lift, LIFT.aurora, tilt, TILT_PX.farClouds);
  const starsT = useShift(H, lift, LIFT.stars, tilt, TILT_PX.stars);
  // the moon also grows a little as we rise towards it
  const moonT = useDerivedValue(() => {
    const s = tiltShift(tilt.get(), TILT_PX.moon);
    const q = p.get();
    const cy = moonY.get() + q * LIFT.moon * H;
    return [{ translateX: s.x + moon.x }, { translateY: s.y + cy }, { scale: 1 + 0.3 * smooth(0, 1, q) }, { translateX: -moon.x }, { translateY: -moonY.get() }];
  });
  const farT = useShift(H, lift, LIFT.farClouds, tilt, TILT_PX.farClouds);
  const nearT = useShift(H, lift, LIFT.nearClouds, tilt, TILT_PX.nearClouds);
  const glowT = useShift(H, undefined, 0, tilt, TILT_PX.glow);
  const backT = useShift(H, lift, LIFT.ground, tilt, TILT_PX.backHill);
  const mistT = useShift(H, lift, LIFT.ground, tilt, TILT_PX.mist);
  const groundT = useShift(H, lift, LIFT.ground, tilt, 0);

  return (
    <Group>
      {tiltOn ? <TiltSensor tilt={tilt} /> : null}
      <Rect x={-16} y={-16} width={W + 32} height={H + 32}>
        <LinearGradient start={skyStart} end={skyEnd} colors={skyColors} />
      </Rect>
      {dream ? (
        <Group transform={glowT}>
          <SkyGlow W={W} H={H} t={t} vis={dreamVis} breathId={breathId} />
        </Group>
      ) : null}

      {/* the deep sky: nebulae and the Milky Way (baked shader textures), far galaxies */}
      <Group transform={cosmosT}>
        <Nebula W={W} H={H} tall={tall} t={t} vis={nebulaVis} />
        <MilkyWay W={W} H={H} tall={tall} t={t} vis={milkyVis} />
      </Group>

      {/* stars in depth: a faint far field, soft dots that twinkle one at a time, a few bright spiked stars */}
      <Group transform={starsT}>
        <FarStars W={W} H={H} tall={tall} vis={farStarsVis} />
        <Galaxies W={W} H={H} tall={tall} t={t} vis={galaxyVis} />
        <SpikeStars W={W} H={H} tall={tall} t={t} vis={spikeVis} />
        <TwinkleStars W={W} band={starBand} n={dream ? 36 : 18} seed={3} t={t} vis={starsOpacity} short={short} slot={dream ? 2.2 : 2.8} onTwinkle={onTwinkle} />
      </Group>

      {/* the sun: a warm radial glow and a soft disc, sinking behind the hill */}
      <Circle c={sunC} r={short * 0.62} opacity={sunGlow}>
        <RadialGradient c={sunC} r={short * 0.62} colors={[rgba(ACCENTS.sun.tint, 0.95), rgba(ACCENTS.peach.soft, 0.45), rgba(ACCENTS.rose.soft, 0)]} />
      </Circle>
      <Circle c={sunC} r={short * 0.085} color={ACCENTS.sun.soft} opacity={sunVis}>
        <BlurMask blur={short * 0.012} style="normal" />
      </Circle>
      {[0, 1, 2, 3, 4].map((i) => (
        <Ray key={i} i={i} n={5} from={sun} len={Math.hypot(W, H) * 0.95} spread={1.3} color={CREAM[50]} vis={sunVis} t={t} breathId={breathId} />
      ))}

      {/* the moon: the channel's sleepy crescent in a cool glow, with moonbeams; it peeks now and then */}
      <Group transform={moonT}>
        <Circle c={moonC} r={moonSize * 1.6} opacity={moonGlow}>
          <RadialGradient c={moonC} r={moonSize * 1.6} colors={[rgba(ACCENTS.sun.tint, 0.55), rgba(ACCENTS.plum.tint, 0.18), rgba(ACCENTS.plum.tint, 0)]} />
        </Circle>
        {[0, 1, 2].map((i) => (
          <Ray key={i} i={i} n={3} from={moon} len={Math.hypot(W, H) * 0.8} spread={0.5} color={ACCENTS.plum.tint} vis={beams} t={t} breathId={breathId} flip />
        ))}
        <SleepyMoon x={moon.x} y={moonY} size={moonSize} t={t} vis={moonVis} />
      </Group>

      {/* a slow aurora over the far horizon, behind the clouds and the hills */}
      <Group transform={auroraT}>
        <Aurora W={W} H={H} y={horizon - H * 0.02} t={t} vis={auroraVis} />
      </Group>

      {/* clouds: two depths drifting at their own pace */}
      <Group transform={farT}>
        <CloudLayer W={W} H={H} t={t} seed={7} n={dream ? 6 : 3} band={farBand} size={[0.32, 0.48]} speed={0.006} colors={cloudColors} breathId={breathId} />
      </Group>
      {dream ? <Sparkles W={W} H={H} t={t} vis={dreamVis} /> : null}
      <Group transform={nearT} opacity={0.85}>
        <CloudLayer W={W} H={H} t={t} seed={13} n={dream ? 4 : 2} band={nearBand} size={[0.55, 0.8]} speed={0.011} colors={cloudColors} breathId={breathId} />
      </Group>
      {dream ? <ShootingStar W={W} H={H} t={skyT ?? t} active={fallOn} onFall={onFall} /> : null}

      {/* hills: soft gradient fills, no outlines, a slightly blurred edge */}
      <Group transform={backT}>
        <Path path={hills.back}>
          <LinearGradient start={vec(0, horizon - H * 0.05)} end={vec(0, H)} colors={backColors} />
          <BlurMask blur={2.5} style="normal" />
        </Path>
      </Group>
      <Group transform={mistT}>
        <Rect x={-16} y={horizon - H * 0.07} width={W + 32} height={H * 0.16} opacity={mistOpacity}>
          <LinearGradient
            start={vec(0, horizon - H * 0.07)}
            end={vec(0, horizon + H * 0.09)}
            colors={[rgba(CREAM[50], 0), rgba(CREAM[50], 0.5), rgba(CREAM[50], 0)]}
          />
        </Rect>
      </Group>
      <Group transform={groundT}>
        <Path path={hills.front}>
          <LinearGradient start={vec(0, ground - H * 0.03)} end={vec(0, H)} colors={frontColors} />
          <BlurMask blur={2} style="normal" />
        </Path>
        {tufts.map((tf, i) => (
          <Tuft key={i} i={i} t={t} night={night} {...tf} />
        ))}
      </Group>
      {dream ? <CloudBank W={W} H={H} t={t} opacity={dreamVis} colors={bankColors} /> : null}
    </Group>
  );
}

/** A soft vignette over everything (drawn last): the edges sink into ink, more as the night deepens. */
export function Vignette({ layout, night }: { layout: MeadowLayout; night: SharedValue<number> }) {
  const { width: W, height: H } = layout;
  const opacity = useDerivedValue(() => 0.45 + 0.55 * night.value);
  return (
    <Rect x={0} y={0} width={W} height={H} opacity={opacity}>
      <RadialGradient
        c={vec(W / 2, H * 0.48)}
        r={Math.hypot(W, H) * 0.62}
        colors={[rgba(INK.deep, 0), rgba(INK.deep, 0.08), rgba(INK.deep, 0.5)]}
        positions={[0, 0.55, 1]}
      />
    </Rect>
  );
}
