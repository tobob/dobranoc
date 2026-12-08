/**
 * The evening meadow every animal scene stands on — "like being inside a cloud" (Bob, 2026-12-08; docs/CONCEPT.md →
 * Nastrój): milky, soft-edged layers with no outlines, pastel gradients that drift, radial glows, sun rays at the start
 * of the evening and moonlight later, all breathing slowly with the character (engine `worldBreath`, ≈ 5–7 s).
 *
 * `night` (shared value 0 … 1) moves the whole picture from golden dusk to a soft lavender night: the sun sinks behind
 * the hill and its rays fade, the sky's gradient slides from plum/rose/peach to ink-soft/plum/sky, stars and the
 * channel's sleepy moon (pastelki bobSenZimowy MOON) come out with gentle moonbeams.
 *
 * Only brand tokens (src/constants/ui.ts) and mixes of them. Performance: one BlurMask per soft shape (cheap mask
 * filter, no backdrop blur), static paths built once per window size, every frame only moves gradients and opacities.
 */
import { BlurMask, Circle, Group, LinearGradient, Path, RadialGradient, Rect, Skia, vec } from 'react-native-skia';
import { useMemo } from 'react';
import { interpolateColor, useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { ACCENTS, CREAM, INK, MEADOW } from '@/constants/ui';
import { flutterAt, GUST, gustAt, rand, smooth, worldBreath } from '@/engine';

import { mix, rgba } from './color';

const TAU = Math.PI * 2;
const MOON_BODY = 'M45.8 18 A34 34 0 1 0 76.5 61.9 A27 27 0 0 1 45.8 18 Z';
const MOON_SMILE = 'M22 50 Q26 54 30 50';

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

function cloudPath(w: number, h: number) {
  // a soft heap of overlapping puffs, its box w × h with the bottom flat-ish
  const p = Skia.PathBuilder.Make();
  const puffs: [number, number, number][] = [[0.18, 0.62, 0.3], [0.38, 0.42, 0.38], [0.6, 0.38, 0.34], [0.8, 0.6, 0.28], [0.5, 0.7, 0.32]];
  for (const [x, y, r] of puffs) p.addCircle(x * w, y * h, r * h);
  return p.build();
}

function Cloud({ i, layout, t, night, breathId }: P & { i: number }) {
  const { width: W, height: H, horizon } = layout;
  const short = Math.min(W, H);
  const cw = short * (0.42 + 0.18 * rand(7, i, 1));
  const ch = cw * 0.42;
  const y0 = horizon * (0.18 + 0.5 * rand(7, i, 2));
  const speed = short * (0.006 + 0.006 * rand(7, i, 3));
  const x0 = rand(7, i, 4) * (W + cw);
  const path = useMemo(() => cloudPath(cw, ch), [cw, ch]);
  const transform = useDerivedValue(() => {
    const b = worldBreath(breathId, t.value + i * 0.7);
    const s = 1 + 0.035 * b;
    const x = ((x0 + t.value * speed) % (W + cw * 2)) - cw;
    return [{ translateX: x + cw / 2 }, { translateY: y0 + ch / 2 }, { scale: s }, { translateX: -cw / 2 }, { translateY: -ch / 2 }];
  });
  const color = useDerivedValue(() =>
    interpolateColor(night.value, [0, 1], [rgba(CREAM[50], 0.62), rgba(ACCENTS.plum.tint, 0.32)]),
  );
  return (
    <Group transform={transform}>
      <Path path={path} color={color}>
        <BlurMask blur={short * 0.022} style="normal" />
      </Path>
    </Group>
  );
}

function Ray({ i, n, from, len, spread, color, vis, t, breathId, flip }: {
  i: number; n: number; from: { x: number; y: number }; len: number; spread: number; color: string;
  vis: SharedValue<number>; t: SharedValue<number>; breathId: string; flip?: boolean;
}) {
  const path = useMemo(() => {
    // a long soft wedge fanning out from the light, pointing left across the sky (sun) or down-right (moon)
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
  const opacity = useDerivedValue(() => vis.value * (0.55 + 0.3 * Math.sin((TAU * t.value) / 7.5 + i * 1.9)) * (0.85 + 0.15 * worldBreath(breathId, t.value)));
  return (
    <Path path={path.p} opacity={opacity}>
      <LinearGradient start={vec(from.x, from.y)} end={path.end} colors={[rgba(color, 0.95), rgba(color, 0.4), rgba(color, 0)]} />
      <BlurMask blur={len * 0.012} style="normal" />
    </Path>
  );
}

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

export function DuskMeadow({ layout, t, night, breathId, palette = DEFAULT_PALETTE }: P & { palette?: MeadowPalette }) {
  const pal = palette;
  const backLow = pal === DEFAULT_PALETTE ? ACCENTS.leaf.soft : mix(pal.hillBack, ACCENTS.leaf.soft, 0.5);
  const { width: W, height: H, horizon, ground } = layout;
  const short = Math.min(W, H);
  const sun = { x: W * 0.84, y: Math.min(horizon - H * 0.1, H * 0.24) };
  const moonSize = short * 0.22;
  const moon = { x: W * 0.32, y: H * 0.11 };

  const hills = useMemo(() => {
    const back = Skia.Path.MakeFromSVGString(
      `M${-W * 0.05} ${horizon + H * 0.02} C${W * 0.25} ${horizon - H * 0.05} ${W * 0.55} ${horizon - H * 0.035} ${W * 1.05} ${horizon + H * 0.01} L${W * 1.05} ${H} L${-W * 0.05} ${H} Z`,
    )!;
    const front = Skia.Path.MakeFromSVGString(
      `M${-W * 0.05} ${ground + H * 0.03} C${W * 0.3} ${ground - H * 0.025} ${W * 0.7} ${ground - H * 0.02} ${W * 1.05} ${ground + H * 0.035} L${W * 1.05} ${H} L${-W * 0.05} ${H} Z`,
    )!;
    return { back, front };
  }, [W, H, horizon, ground]);

  const stars = useMemo(
    () => Array.from({ length: 16 }, (_, i) => ({ x: rand(3, i, 1) * W, y: rand(3, i, 2) * horizon * 0.75, r: short * (0.0035 + 0.003 * rand(3, i, 3)) })),
    [W, horizon, short],
  );
  const tufts = useMemo(() => {
    const n = Math.max(5, Math.round(W / 90));
    return Array.from({ length: n }, (_, i) => ({
      x: ((i + 0.5) / n) * W + ((i * 37) % 23) - 11,
      y: ground + H * 0.06 + ((i * 53) % 5) * H * 0.012,
      h: short * (0.03 + ((i * 29) % 3) * 0.007),
    }));
  }, [W, H, ground, short]);

  // ── the sky: a three-stop gradient that slides from dusk to night and drifts slowly ─────────────────────────────
  const breath = useDerivedValue(() => worldBreath(breathId, t.value));
  const skyColors = useDerivedValue(() => {
    const n = night.value;
    const b = breath.value;
    const top = interpolateColor(n, [0, 1], [pal.sky[0], INK.soft]);
    const mid = interpolateColor(n, [0, 1], [pal.sky[1], ACCENTS.plum.soft]);
    const low = interpolateColor(n, [0, 1], [pal.sky[2], ACCENTS.sky.soft]);
    // the hue drifts a little with the breath: the middle leans towards rose tint and back
    return [top, interpolateColor(0.5 + 0.5 * b, [0, 1], [mid, interpolateColor(n, [0, 1], [ACCENTS.rose.tint, ACCENTS.plum.tint])]), low];
  });
  const skyStart = useDerivedValue(() => vec(W * (0.5 + 0.12 * Math.sin((TAU * t.value) / 23)), 0));
  const skyEnd = useDerivedValue(() => vec(W * (0.5 - 0.12 * Math.sin((TAU * t.value) / 23)), horizon + H * 0.05 * breath.value));

  // ── lights ───────────────────────────────────────────────────────────────────────────────────────────────
  const sunVis = useDerivedValue(() => 1 - smooth(0.25, 0.75, night.value));
  const sunGlow = useDerivedValue(() => sunVis.value * (0.85 + 0.15 * breath.value));
  const sunY = useDerivedValue(() => sun.y + smooth(0, 0.7, night.value) * (horizon - sun.y + short * 0.12));
  const sunC = useDerivedValue(() => vec(sun.x, sunY.value));
  const moonVis = useDerivedValue(() => smooth(0.45, 0.95, night.value));
  const moonGlow = useDerivedValue(() => moonVis.value * (0.8 + 0.2 * breath.value));
  const moonT = useDerivedValue(() => [
    { translateX: moon.x - moonSize / 2 },
    { translateY: moon.y - moonSize / 2 + (1 - night.value) * short * 0.08 },
    { scale: moonSize / 100 },
  ]);
  const moonC = useDerivedValue(() => vec(moon.x, moon.y + (1 - night.value) * short * 0.08));
  const starsOpacity = useDerivedValue(() => smooth(0.4, 0.9, night.value) * (0.85 + 0.15 * breath.value));
  const mistOpacity = useDerivedValue(() => 0.55 + 0.25 * breath.value);

  const backColors = useDerivedValue(() => [
    interpolateColor(night.value, [0, 1], [pal.hillBack, '#A49BB4']),
    interpolateColor(night.value, [0, 1], [backLow, INK.soft]),
  ]);
  const frontColors = useDerivedValue(() => [
    interpolateColor(night.value, [0, 1], [pal.hillFront, ACCENTS.plum.soft]),
    interpolateColor(night.value, [0, 1], [pal.hillBack, '#9A91AB']),
  ]);

  return (
    <Group>
      <Rect x={0} y={0} width={W} height={H}>
        <LinearGradient start={skyStart} end={skyEnd} colors={skyColors} />
      </Rect>

      {/* stars: soft dots of light, no points, no twinkle */}
      <Group opacity={starsOpacity}>
        {stars.map((s, i) => (
          <Group key={i}>
            <Circle cx={s.x} cy={s.y} r={s.r * 3.2} color={rgba(ACCENTS.sun.tint, 0.22)} />
            <Circle cx={s.x} cy={s.y} r={s.r} color={ACCENTS.sun.tint} />
          </Group>
        ))}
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

      {/* the moon: the channel's sleepy crescent in a cool glow, with moonbeams */}
      <Circle c={moonC} r={moonSize * 1.5} opacity={moonGlow}>
        <RadialGradient c={moonC} r={moonSize * 1.5} colors={[rgba(ACCENTS.sun.tint, 0.55), rgba(ACCENTS.plum.tint, 0.18), rgba(ACCENTS.plum.tint, 0)]} />
      </Circle>
      {[0, 1, 2].map((i) => (
        <Ray key={i} i={i} n={3} from={moon} len={Math.hypot(W, H) * 0.8} spread={0.5} color={ACCENTS.plum.tint} vis={moonGlow} t={t} breathId={breathId} flip />
      ))}
      <Group transform={moonT} opacity={moonVis}>
        <Path path={MOON_BODY} color={ACCENTS.sun.soft} />
        <Path path={MOON_BODY} color={rgba(INK.DEFAULT, 0.45)} style="stroke" strokeWidth={3} strokeJoin="round" />
        <Path path={MOON_SMILE} color={rgba(INK.DEFAULT, 0.7)} style="stroke" strokeWidth={2.6} strokeCap="round" />
        <Circle cx={25} cy={60} r={3} color="#F4A3B4" opacity={0.7} />
      </Group>

      {[0, 1, 2, 3].map((i) => (
        <Cloud key={i} i={i} layout={layout} t={t} night={night} breathId={breathId} />
      ))}

      {/* hills: soft gradient fills, no outlines, a slightly blurred edge */}
      <Path path={hills.back}>
        <LinearGradient start={vec(0, horizon - H * 0.05)} end={vec(0, H)} colors={backColors} />
        <BlurMask blur={2.5} style="normal" />
      </Path>
      <Rect x={0} y={horizon - H * 0.07} width={W} height={H * 0.16} opacity={mistOpacity}>
        <LinearGradient
          start={vec(0, horizon - H * 0.07)}
          end={vec(0, horizon + H * 0.09)}
          colors={[rgba(CREAM[50], 0), rgba(CREAM[50], 0.5), rgba(CREAM[50], 0)]}
        />
      </Rect>
      <Path path={hills.front}>
        <LinearGradient start={vec(0, ground - H * 0.03)} end={vec(0, H)} colors={frontColors} />
        <BlurMask blur={2} style="normal" />
      </Path>
      {tufts.map((tf, i) => (
        <Tuft key={i} i={i} t={t} night={night} {...tf} />
      ))}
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
