/**
 * Each land's signature in the background of the animal scenes (Bob, 2026-12-08): soft shapes only, never library
 * characters, and calm motion only — the sea's waves and moon shimmer, snowfall on the winter hill, falling leaves and
 * a tree line in the forest, acacias and heat haze far away, a pond in the meadow, a fence on the farm; flowers that
 * sway with the grass and fireflies at night. Colours come from brand tokens and follow the evening (`night`).
 *
 * Performance: every shape is a path built once per window size; per frame only transforms and opacities change,
 * one derived value per moving thing (≤ 30 per land).
 */
import { BlurMask, Circle, Group, LinearGradient, Oval, Path, Rect, Skia, vec } from 'react-native-skia';
import { useMemo } from 'react';
import { interpolateColor, useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { ACCENTS, CREAM, INK } from '@/constants/ui';
import { flutterAt, GUST, gustAt, rand, smooth } from '@/engine';

import { mix, rgba } from './color';
import type { MeadowLayout } from './DuskMeadow';

const TAU = Math.PI * 2;
export type Land = 'meadow' | 'farm' | 'forest' | 'winter' | 'sea' | 'faraway';

/** the night tint that land colours sink into: plum-ink, never grey */
export const NIGHT_TINT = mix(INK.DEFAULT, ACCENTS.plum.DEFAULT, 0.35);
/** a land colour at night: leaned towards plum first (keeps it coloured), then darkened with ink */
export function nightOf(c: string, k: number): string {
  'worklet';
  return mix(mix(c, ACCENTS.plum.DEFAULT, 0.3), INK.DEFAULT, k);
}
/** halfway: still the land's own hue, a little cooler */
export function eveningOf(c: string): string {
  'worklet';
  return mix(c, ACCENTS.plum.DEFAULT, 0.16);
}

type S = { layout: MeadowLayout; t: SharedValue<number>; night: SharedValue<number> };

/** grass colour per land (day), drawn at 55 % */
export const GRASS: Record<Land, string> = {
  meadow: ACCENTS.leaf.DEFAULT,
  farm: ACCENTS.leaf.DEFAULT,
  forest: ACCENTS.leaf.deep,
  winter: ACCENTS.sky.soft,
  sea: mix(ACCENTS.leaf.DEFAULT, ACCENTS.peach.soft, 0.45),
  faraway: mix(ACCENTS.sun.deep, ACCENTS.peach.DEFAULT, 0.5),
};

// ── behind the back hill (on the far horizon) ────────────────────────────────────────────────────────────

/** soft rounded conifers along the far hill (forest, winter) */
function TreeLine({ layout, night, snowy }: Omit<S, 't'> & { snowy?: boolean }) {
  const { width: W, height: H, horizon } = layout;
  const short = Math.min(W, H);
  const path = useMemo(() => {
    const p = Skia.PathBuilder.Make();
    const n = Math.round(W / 34);
    for (let i = 0; i < n; i++) {
      const x = (i + 0.3 * rand(31, i, 1)) * (W / n);
      const h = short * (0.07 + 0.06 * rand(31, i, 2));
      const w = h * 0.42;
      const base = horizon + H * 0.012 - H * 0.025 * Math.sin((x / W) * Math.PI);
      p.moveTo(x - w, base).quadTo(x - w * 0.5, base - h * 0.45, x, base - h).quadTo(x + w * 0.5, base - h * 0.45, x + w, base).close();
    }
    return p.build();
  }, [W, H, horizon, short]);
  const day = snowy ? mix(ACCENTS.sky.soft, ACCENTS.plum.soft, 0.3) : mix(ACCENTS.leaf.deep, ACCENTS.leaf.DEFAULT, 0.4);
  const color = useDerivedValue(() => interpolateColor(night.get(), [0, 0.5, 1], [rgba(day, 0.75), rgba(eveningOf(day), 0.75), rgba(nightOf(day, 0.4), 0.8)]));
  return (
    <Path path={path} color={color}>
      <BlurMask blur={1.5} style="normal" />
    </Path>
  );
}

/** flat-topped acacias, far away on the savanna */
function Acacias({ layout, night }: Omit<S, 't'>) {
  const { width: W, height: H, horizon } = layout;
  const short = Math.min(W, H);
  const path = useMemo(() => {
    const p = Skia.PathBuilder.Make();
    const trees = [
      { x: 0.16, s: 1 },
      { x: 0.7, s: 0.75 },
      { x: 0.9, s: 0.55 },
    ];
    for (const tr of trees) {
      const x = tr.x * W;
      const h = short * 0.16 * tr.s;
      const base = horizon + H * 0.005;
      // trunk, forking
      p.moveTo(x - h * 0.03, base).lineTo(x - h * 0.02, base - h * 0.55).lineTo(x - h * 0.22, base - h * 0.82).lineTo(x - h * 0.17, base - h * 0.84).lineTo(x + h * 0.01, base - h * 0.62).lineTo(x + h * 0.2, base - h * 0.86).lineTo(x + h * 0.25, base - h * 0.84).lineTo(x + h * 0.04, base - h * 0.5).lineTo(x + h * 0.04, base).close();
      // the flat, layered canopy
      p.addOval({ x: x - h * 0.62, y: base - h * 1.0, width: h * 1.24, height: h * 0.2 });
      p.addOval({ x: x - h * 0.42, y: base - h * 1.07, width: h * 0.9, height: h * 0.16 });
    }
    return p.build();
  }, [W, H, horizon, short]);
  const day = mix(ACCENTS.peach.deep, ACCENTS.rose.deep, 0.35);
  const color = useDerivedValue(() => interpolateColor(night.get(), [0, 0.5, 1], [rgba(day, 0.55), rgba(eveningOf(day), 0.6), rgba(nightOf(day, 0.35), 0.75)]));
  return (
    <Path path={path} color={color}>
      <BlurMask blur={1.2} style="normal" />
    </Path>
  );
}

/** heat haze over the savanna: a few translucent bands that wobble very slowly and fade as the evening cools */
function Haze({ layout, t, night }: S) {
  const { width: W, height: H, horizon } = layout;
  return (
    <Group>
      {[0, 1, 2].map((k) => (
        <HazeBand key={k} k={k} W={W} y={horizon - H * (0.005 + 0.018 * k)} h={H * 0.012} t={t} night={night} />
      ))}
    </Group>
  );
}
function HazeBand({ k, W, y, h, t, night }: { k: number; W: number; y: number; h: number; t: SharedValue<number>; night: SharedValue<number> }) {
  const transform = useDerivedValue(() => {
    const tt = t.get();
    return [{ translateX: W * 0.03 * Math.sin((TAU * tt) / (13 + 4 * k)) }, { translateY: y }, { scaleY: 1 + 0.6 * Math.sin((TAU * tt) / (7 + 2 * k) + k) }];
  });
  const opacity = useDerivedValue(() => (1 - smooth(0.2, 0.6, night.get())) * (0.35 + 0.15 * Math.sin((TAU * t.get()) / (9 + k))));
  return (
    <Group transform={transform} opacity={opacity}>
      <Rect x={-W * 0.1} y={-h / 2} width={W * 1.2} height={h}>
        <LinearGradient start={vec(0, -h / 2)} end={vec(0, h / 2)} colors={[rgba(ACCENTS.sun.tint, 0), rgba(ACCENTS.sun.tint, 0.7), rgba(ACCENTS.sun.tint, 0)]} />
      </Rect>
    </Group>
  );
}

/** a fence of soft posts and rails along the back hill (farm) */
function Fence({ layout, night }: Omit<S, 't'>) {
  const { width: W, height: H, horizon } = layout;
  const short = Math.min(W, H);
  const path = useMemo(() => {
    const p = Skia.PathBuilder.Make();
    const n = 9;
    const h = short * 0.045;
    const yAt = (x: number) => horizon + H * 0.03 - H * 0.02 * Math.sin((x / W) * Math.PI * 0.9);
    for (let i = 0; i < n; i++) {
      const x = W * (0.04 + (i / (n - 1)) * 0.6);
      p.addRRect({ rect: { x: x - h * 0.08, y: yAt(x) - h, width: h * 0.16, height: h }, rx: h * 0.06, ry: h * 0.06 });
    }
    for (const r of [0.35, 0.7]) {
      const x0 = W * 0.04, x1 = W * 0.64;
      p.moveTo(x0, yAt(x0) - h * r).lineTo(x1, yAt(x1) - h * r).lineTo(x1, yAt(x1) - h * r + h * 0.09).lineTo(x0, yAt(x0) - h * r + h * 0.09).close();
    }
    return p.build();
  }, [W, H, horizon, short]);
  const day = mix(ACCENTS.peach.deep, CREAM[300], 0.45);
  const color = useDerivedValue(() => interpolateColor(night.get(), [0, 0.5, 1], [rgba(day, 0.6), rgba(eveningOf(day), 0.6), rgba(nightOf(day, 0.4), 0.7)]));
  return <Path path={path} color={color} />;
}

/** the pond in the meadow: a soft oval mirror of the sky with slow glints */
function Pond({ layout, t, night }: S) {
  const { width: W, height: H, horizon } = layout;
  const x = W * 0.06, y = horizon + H * 0.035, w = W * 0.42, h = H * 0.03;
  const colors = useDerivedValue(() => [
    interpolateColor(night.get(), [0, 1], [rgba(ACCENTS.sky.tint, 0.85), rgba(mix(ACCENTS.plum.DEFAULT, INK.DEFAULT, 0.3), 0.85)]),
    interpolateColor(night.get(), [0, 1], [rgba(ACCENTS.sky.soft, 0.85), rgba(mix(ACCENTS.sky.DEFAULT, INK.DEFAULT, 0.45), 0.85)]),
  ]);
  return (
    <Group>
      <Oval x={x} y={y} width={w} height={h}>
        <LinearGradient start={vec(0, y)} end={vec(0, y + h)} colors={colors} />
        <BlurMask blur={1.5} style="normal" />
      </Oval>
      {[0, 1, 2, 3].map((k) => (
        <Glint key={k} k={k} x={x + w * (0.2 + 0.18 * k)} y={y + h * (0.35 + 0.12 * (k % 2))} len={w * 0.08} t={t} night={night} />
      ))}
    </Group>
  );
}

/** a short soft line of light on water that breathes in and out */
function Glint({ k, x, y, len, t, night, warm }: { k: number; x: number; y: number; len: number; t: SharedValue<number>; night: SharedValue<number>; warm?: boolean }) {
  const transform = useDerivedValue(() => [{ translateX: x + len * 0.3 * Math.sin((TAU * t.get()) / (6 + (k % 3))) }, { translateY: y }]);
  const opacity = useDerivedValue(() => (0.25 + 0.5 * night.get()) * (0.5 + 0.5 * Math.sin((TAU * t.get()) / (3.5 + 0.7 * (k % 4)) + k * 1.7)) ** 2);
  return (
    <Group transform={transform} opacity={opacity}>
      <Rect x={-len / 2} y={-len * 0.06} width={len} height={len * 0.12} color={warm ? ACCENTS.sun.tint : CREAM[50]}>
        <BlurMask blur={len * 0.06} style="normal" />
      </Rect>
    </Group>
  );
}

/** the sea from the horizon to the beach: a gradient of water, slow waves, and a shimmer road under the sun/moon */
function Sea({ layout, t, night }: S) {
  const { width: W, height: H, horizon, ground } = layout;
  const top = horizon - H * 0.004;
  const bottom = ground + H * 0.04;
  const colors = useDerivedValue(() => {
    const n = night.get();
    return [
      interpolateColor(n, [0, 0.5, 1], [mix(ACCENTS.sky.soft, ACCENTS.rose.tint, 0.3), eveningOf(ACCENTS.sky.soft), nightOf(ACCENTS.sky.DEFAULT, 0.45)]),
      interpolateColor(n, [0, 0.5, 1], [ACCENTS.sky.DEFAULT, eveningOf(ACCENTS.sky.DEFAULT), nightOf(TEAL_DEEP, 0.5)]),
    ];
  });
  const waves = useMemo(
    () =>
      Array.from({ length: 6 }, (_, k) => {
        const y = top + (bottom - top) * (0.12 + 0.15 * k);
        const amp = H * (0.002 + 0.0012 * k);
        const p = Skia.PathBuilder.Make().moveTo(-W * 0.2, y);
        const seg = 8;
        for (let i = 0; i < seg; i++) {
          const x0 = -W * 0.2 + (i / seg) * W * 1.4;
          const x1 = -W * 0.2 + ((i + 1) / seg) * W * 1.4;
          p.quadTo((x0 + x1) / 2, y - amp * (i % 2 ? -1 : 1), x1, y);
        }
        return { path: p.build(), w: Math.max(1, H * (0.0015 + 0.0006 * k)) };
      }),
    [W, H, top, bottom],
  );
  const sunRoad = useDerivedValue(() => 1 - smooth(0.2, 0.6, night.get()));
  const moonRoad = useDerivedValue(() => smooth(0.45, 0.9, night.get()));
  return (
    <Group>
      <Rect x={-16} y={top} width={W + 32} height={H - top + 16}>
        <LinearGradient start={vec(0, top)} end={vec(0, bottom)} colors={colors} />
      </Rect>
      {waves.map((wv, k) => (
        <Wave key={k} k={k} {...wv} W={W} t={t} night={night} />
      ))}
      <Group opacity={sunRoad}>
        {Array.from({ length: 9 }, (_, k) => (
          <Glint key={k} k={k} warm x={W * 0.84 + W * 0.03 * Math.sin(k * 2.3)} y={top + (bottom - top) * (0.06 + 0.1 * k)} len={W * (0.05 + 0.015 * k)} t={t} night={night} />
        ))}
      </Group>
      <Group opacity={moonRoad}>
        {Array.from({ length: 9 }, (_, k) => (
          <Glint key={k} k={k + 3} x={W * 0.32 + W * 0.03 * Math.sin(k * 1.7)} y={top + (bottom - top) * (0.06 + 0.1 * k)} len={W * (0.05 + 0.015 * k)} t={t} night={night} />
        ))}
      </Group>
    </Group>
  );
}
const TEAL_DEEP = mix(ACCENTS.sky.deep, ACCENTS.leaf.deep, 0.4);

function Wave({ k, path, w, W, t, night }: { k: number; path: ReturnType<typeof Skia.Path.Make>; w: number; W: number; t: SharedValue<number>; night: SharedValue<number> }) {
  const transform = useDerivedValue(() => [{ translateX: W * 0.06 * Math.sin((TAU * t.get()) / (11 + 3 * k) + k) }, { translateY: Math.sin((TAU * t.get()) / (5 + k)) * w }]);
  const color = useDerivedValue(() => interpolateColor(night.get(), [0, 1], [rgba(CREAM[50], 0.5), rgba(ACCENTS.sky.tint, 0.3)]));
  return (
    <Group transform={transform}>
      <Path path={path} color={color} style="stroke" strokeWidth={w} strokeCap="round">
        <BlurMask blur={w * 0.6} style="normal" />
      </Path>
    </Group>
  );
}

/** what stands on the far/back hill of a land (drawn behind the back hill's own fill where it sits on the horizon) */
export function LandFar({ land, layout, t, night }: S & { land: Land }) {
  if (land === 'forest') return <TreeLine layout={layout} night={night} />;
  if (land === 'winter') return <TreeLine layout={layout} night={night} snowy />;
  if (land === 'faraway')
    return (
      <Group>
        <Acacias layout={layout} night={night} />
        <Haze layout={layout} t={t} night={night} />
      </Group>
    );
  return null;
}

/** what lies on the back hill (in front of its fill) */
export function LandMid({ land, layout, t, night }: S & { land: Land }) {
  if (land === 'sea') return <Sea layout={layout} t={t} night={night} />;
  if (land === 'meadow') return <Pond layout={layout} t={t} night={night} />;
  if (land === 'farm') return <Fence layout={layout} night={night} />;
  return null;
}

// ── on the front hill and in the air ─────────────────────────────────────────────────────────────────────

/** a little flower on a stem, swaying with the grass */
function Flower({ x, y, h, color, i, t, night }: { x: number; y: number; h: number; color: string; i: number; t: SharedValue<number>; night: SharedValue<number> }) {
  const stem = useMemo(() => `M0 0 Q${h * 0.08} ${-h * 0.5} 0 ${-h}`, [h]);
  const transform = useDerivedValue(() => {
    const g = gustAt(t.get() + i * 0.29, GUST);
    const deg = 6 * g + 1.5 * flutterAt(t.get() + i * 0.41, GUST) * g;
    return [{ translateX: x }, { translateY: y }, { rotate: (deg * Math.PI) / 180 }];
  });
  const stemColor = useDerivedValue(() => interpolateColor(night.get(), [0, 0.5, 1], [rgba(ACCENTS.leaf.DEFAULT, 0.6), rgba(eveningOf(ACCENTS.leaf.DEFAULT), 0.6), rgba(nightOf(ACCENTS.leaf.DEFAULT, 0.3), 0.6)]));
  const head = useDerivedValue(() => interpolateColor(night.get(), [0, 0.5, 1], [color, eveningOf(color), nightOf(color, 0.25)]));
  const r = h * 0.16;
  return (
    <Group transform={transform}>
      <Path path={stem} color={stemColor} style="stroke" strokeWidth={Math.max(1.5, h * 0.06)} strokeCap="round" />
      {[0, 1, 2, 3, 4].map((k) => (
        <Circle key={k} cx={Math.cos((k / 5) * TAU) * r} cy={-h + Math.sin((k / 5) * TAU) * r} r={r * 0.75} color={head} />
      ))}
      <Circle cx={0} cy={-h} r={r * 0.55} color={ACCENTS.sun.soft} />
    </Group>
  );
}

const FLOWER_COLORS: Partial<Record<Land, string[]>> = {
  meadow: [ACCENTS.rose.soft, ACCENTS.sun.soft, ACCENTS.plum.soft, CREAM[50]],
  farm: [ACCENTS.sun.soft, ACCENTS.rose.soft, CREAM[50]],
  forest: [ACCENTS.plum.soft, ACCENTS.rose.soft],
  faraway: [ACCENTS.peach.soft, ACCENTS.rose.soft],
};

export function LandFlowers({ land, layout, t, night }: S & { land: Land }) {
  const { width: W, height: H, ground } = layout;
  const short = Math.min(W, H);
  const colors = FLOWER_COLORS[land];
  const list = useMemo(() => {
    if (!colors) return [];
    const n = land === 'meadow' ? 7 : 5;
    return Array.from({ length: n }, (_, i) => ({
      x: W * (0.04 + 0.92 * ((i + 0.5 * rand(43, i, 1)) / n)),
      y: ground + H * (0.07 + 0.05 * rand(43, i, 2)),
      h: short * (0.045 + 0.025 * rand(43, i, 3)),
      color: colors[i % colors.length]!,
    }));
  }, [colors, land, W, H, ground, short]);
  return (
    <Group>
      {list.map((f, i) => (
        <Flower key={i} i={i} t={t} night={night} {...f} />
      ))}
    </Group>
  );
}

/** one drifting thing in the air: a snowflake, a leaf or a firefly — all pure functions of time */
function Drifter({ kind, i, W, H, y0, y1, t, vis }: { kind: 'snow' | 'leaf' | 'firefly'; i: number; W: number; H: number; y0: number; y1: number; t: SharedValue<number>; vis: SharedValue<number> }) {
  const short = Math.min(W, H);
  const seed = kind === 'snow' ? 51 : kind === 'leaf' ? 53 : 57;
  const x0 = rand(seed, i, 1) * W;
  const span = y1 - y0;
  const speed = kind === 'snow' ? short * (0.018 + 0.016 * rand(seed, i, 2)) : kind === 'leaf' ? short * (0.03 + 0.02 * rand(seed, i, 2)) : short * 0.004;
  const phase = rand(seed, i, 3) * span;
  const size = kind === 'snow' ? short * (0.006 + 0.007 * rand(seed, i, 4)) : kind === 'leaf' ? short * (0.02 + 0.01 * rand(seed, i, 4)) : short * (0.012 + 0.006 * rand(seed, i, 4));
  const transform = useDerivedValue(() => {
    const tt = t.get();
    if (kind === 'firefly') {
      const x = x0 + short * 0.08 * Math.sin((TAU * tt) / (17 + 5 * (i % 3)) + i);
      const y = y0 + phase + short * 0.05 * Math.sin((TAU * tt) / (13 + 3 * (i % 4)) + i * 2);
      return [{ translateX: x }, { translateY: y }];
    }
    const y = y0 + ((phase + tt * speed) % span);
    const sway = (kind === 'leaf' ? short * 0.06 : short * 0.02) * Math.sin((TAU * tt) / (kind === 'leaf' ? 6 + (i % 3) : 8 + (i % 4)) + i);
    const rot = kind === 'leaf' ? 0.9 * Math.sin((TAU * tt) / (5 + (i % 3)) + i) : 0;
    return [{ translateX: x0 + sway }, { translateY: y }, { rotate: rot }];
  });
  const opacity = useDerivedValue(() => {
    if (kind !== 'firefly') return vis.get();
    return vis.get() * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin((TAU * t.get()) / (3.3 + 0.4 * (i % 5)) + i * 1.3)) ** 2);
  });
  if (kind === 'snow')
    return (
      <Group transform={transform} opacity={opacity}>
        <Circle cx={0} cy={0} r={size} color={rgba(CREAM[50], 0.85)}>
          <BlurMask blur={size * 0.4} style="normal" />
        </Circle>
      </Group>
    );
  if (kind === 'leaf') {
    const c = [ACCENTS.peach.soft, ACCENTS.sun.soft, ACCENTS.rose.soft, ACCENTS.peach.DEFAULT][i % 4]!;
    return (
      <Group transform={transform} opacity={opacity}>
        <Path path={`M0 ${-size} Q${size * 0.7} 0 0 ${size} Q${-size * 0.7} 0 0 ${-size} Z`} color={rgba(c, 0.85)} />
      </Group>
    );
  }
  return (
    <Group transform={transform} opacity={opacity}>
      <Circle cx={0} cy={0} r={size * 2.4} color={rgba(ACCENTS.sun.soft, 0.18)} />
      <Circle cx={0} cy={0} r={size * 0.45} color={ACCENTS.sun.tint} />
    </Group>
  );
}

/** the land's air: snowfall (winter), falling leaves (forest), fireflies at night (meadow, farm, forest, sea) */
export function LandAir({ land, layout, t, night }: S & { land: Land }) {
  const { width: W, height: H, horizon } = layout;
  const snowVis = useDerivedValue(() => 0.85);
  const leafVis = useDerivedValue(() => 0.9 - 0.3 * night.get());
  const ffVis = useDerivedValue(() => smooth(0.35, 0.8, night.get()));
  return (
    <Group>
      {land === 'winter'
        ? Array.from({ length: 28 }, (_, i) => <Drifter key={`s${i}`} kind="snow" i={i} W={W} H={H} y0={-H * 0.05} y1={H * 1.02} t={t} vis={snowVis} />)
        : null}
      {land === 'forest'
        ? Array.from({ length: 8 }, (_, i) => <Drifter key={`l${i}`} kind="leaf" i={i} W={W} H={H} y0={-H * 0.05} y1={H * 1.02} t={t} vis={leafVis} />)
        : null}
      {land === 'meadow' || land === 'farm' || land === 'forest' || land === 'sea'
        ? Array.from({ length: 7 }, (_, i) => <Drifter key={`f${i}`} kind="firefly" i={i} W={W} H={H} y0={horizon - H * 0.08} y1={H * 0.95} t={t} vis={ffVis} />)
        : null}
    </Group>
  );
}
