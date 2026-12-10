/**
 * The sea's stories happen underwater (Bob, 2026-12-09: a whale, an octopus or a seahorse standing on a beach looks
 * wrong). A calm water room instead of the meadow: soft light rays from the surface, a shimmering surface line,
 * swaying kelp and seaweed (soft background shapes, never characters), a sandy bottom with a few shells and pebbles,
 * a gentle caustic net on the sand and rising bubbles. As the evening darkens (`night` 0 → 1) the water goes from
 * deep teal to dusk plum and the rays turn into pale moonlight.
 *
 * Brand tokens and their mixes only; motion periods 7–40 s. Performance: one baked caustic texture (drawn twice,
 * drifting against itself; once in low-power mode), every other shape a static path moved by transforms.
 * `lite` (low power): fewer rays, kelp and bubbles, one caustic layer.
 */
import { BlurMask, Circle, Group, Image, LinearGradient, Path, Rect, Skia, vec } from 'react-native-skia';
import { useMemo } from 'react';
import { interpolateColor, useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { ACCENTS, CREAM, INK } from '@/constants/ui';
import { rand, smooth } from '@/engine';

import { LINEAR, useBaked } from './Cosmos';
import { mix, rgba } from './color';
import { TEAL, TEAL_SOFT } from './skyMood';
import { floatShadow } from './env';
import { TiltSensor, TILT, tiltShift, useTilt, type Tilt, type TiltDepth } from './tilt';

const TAU = Math.PI * 2;
type V = SharedValue<number>;
type Layout = { width: number; height: number; horizon: number; ground: number };

/** the water, top → bottom, at dusk, evening and night */
const WATER = {
  dusk: [mix(TEAL_SOFT, ACCENTS.sky.soft, 0.4), mix(TEAL, ACCENTS.sky.DEFAULT, 0.2), mix(TEAL, ACCENTS.sky.deep, 0.6)],
  eve: [mix(TEAL, ACCENTS.plum.soft, 0.4), mix(TEAL, ACCENTS.plum.DEFAULT, 0.45), mix(ACCENTS.sky.deep, ACCENTS.plum.deep, 0.55)],
  night: [mix(ACCENTS.plum.DEFAULT, TEAL, 0.35), mix(ACCENTS.plum.deep, INK.deep, 0.35), mix(INK.deep, ACCENTS.plum.deep, 0.3)],
} as const;
const SAND = { dusk: [mix(mix(ACCENTS.sun.soft, ACCENTS.peach.soft, 0.4), TEAL, 0.22), mix(mix(ACCENTS.peach.soft, ACCENTS.plum.soft, 0.4), TEAL, 0.3)], night: [mix(ACCENTS.plum.DEFAULT, ACCENTS.peach.soft, 0.3), mix(ACCENTS.plum.deep, INK.deep, 0.3)] };
const KELP = { dusk: [mix(ACCENTS.leaf.deep, TEAL, 0.35), mix(ACCENTS.leaf.DEFAULT, TEAL, 0.5)], night: [mix(INK.deep, ACCENTS.leaf.deep, 0.45), mix(TEAL, ACCENTS.plum.soft, 0.35)] };

function useShift(tilt: SharedValue<Tilt>, d: TiltDepth) {
  return useDerivedValue(() => {
    const s = tiltShift(tilt.get(), d);
    return [{ translateX: s.x }, { translateY: s.y }];
  });
}

/** `shadow`: where the floating animal's soft shadow lies on the sand (its feet x, y and its picture size) */
export function Underwater({ layout, t, night, lite = false, shadow }: { layout: Layout; t: V; night: V; lite?: boolean; shadow?: { x: number; y: number; size: number } }) {
  const { width: W, height: H, ground } = layout;
  const { tilt, on } = useTilt();
  const water = useDerivedValue(() => {
    const n = night.get();
    return [0, 1, 2].map((k) => interpolateColor(n, [0, 0.5, 1], [WATER.dusk[k]!, WATER.eve[k]!, WATER.night[k]!]));
  });
  // far water slides most, the near kelp less, the bubbles at the animal's plane the other way (tilt.tsx TILT)
  const far = useShift(tilt, TILT.seaFar);
  const mid = useShift(tilt, TILT.seaMid);
  const near = useShift(tilt, TILT.seaNear);
  const sandTop = ground - H * 0.015;
  return (
    <Group>
      {on ? <TiltSensor tilt={tilt} /> : null}
      <Rect x={-16} y={-16} width={W + 32} height={H + 32}>
        <LinearGradient start={vec(0, 0)} end={vec(0, H)} colors={water} positions={[0, 0.55, 1]} />
      </Rect>
      <Group transform={far}>
        <Rays W={W} H={H} t={t} night={night} n={lite ? 3 : 5} />
        <Surface W={W} H={H} t={t} night={night} />
        <Kelp W={W} H={H} base={sandTop + H * 0.01} t={t} night={night} n={lite ? 3 : 6} seed={11} scale={0.6} haze={0.55} />
      </Group>
      <Group transform={mid}>
        <Kelp W={W} H={H} base={sandTop + H * 0.03} t={t} night={night} n={lite ? 2 : 4} seed={29} scale={0.85} haze={0.25} edges />
      </Group>
      <Sand W={W} H={H} top={sandTop} t={t} night={night} lite={lite} />
      {shadow ? <Shadow {...shadow} t={t} /> : null}
      <Group transform={near}>
        <Bubbles W={W} H={H} bottom={sandTop} t={t} n={lite ? 5 : 11} />
      </Group>
    </Group>
  );
}

/** soft wedges of light from the surface, swaying and breathing; pale moonlight at night */
function Rays({ W, H, t, night, n }: { W: number; H: number; t: V; night: V; n: number }) {
  return (
    <Group blendMode="plus">
      {Array.from({ length: n }, (_, i) => (
        <WaterRay key={i} i={i} n={n} W={W} H={H} t={t} night={night} />
      ))}
    </Group>
  );
}

function WaterRay({ i, n, W, H, t, night }: { i: number; n: number; W: number; H: number; t: V; night: V }) {
  const x = W * (0.1 + (0.8 * (i + 0.3 * rand(5, i, 1))) / Math.max(1, n - 1));
  const len = H * (0.6 + 0.3 * rand(5, i, 2));
  const w0 = W * (0.03 + 0.03 * rand(5, i, 3));
  const w1 = W * (0.12 + 0.1 * rand(5, i, 4));
  const path = useMemo(() => Skia.PathBuilder.Make().moveTo(-w0, 0).lineTo(w0, 0).lineTo(w1, len).lineTo(-w1, len).close().build(), [w0, w1, len]);
  const per = 13 + 9 * rand(5, i, 5);
  const transform = useDerivedValue(() => [{ translateX: x }, { translateY: -H * 0.02 }, { rotate: 0.12 + 0.05 * Math.sin((TAU * t.get()) / (per * 1.6) + i) }]);
  const opacity = useDerivedValue(() => (1 - 0.55 * night.get()) * (0.2 + 0.2 * Math.sin((TAU * t.get()) / per + i * 1.9) ** 2));
  const color = useDerivedValue(() => interpolateColor(night.get(), [0, 1], [ACCENTS.sun.tint, ACCENTS.plum.tint]));
  const colors = useDerivedValue(() => {
    const c = color.get();
    return [c, interpolateColor(0.55, [0, 1], [c, 'rgba(255,255,255,0)']), 'rgba(255,255,255,0)'];
  });
  return (
    <Group transform={transform} opacity={opacity}>
      <Path path={path}>
        <LinearGradient start={vec(0, 0)} end={vec(0, len)} colors={colors} />
        <BlurMask blur={W * 0.025} style="normal" />
      </Path>
    </Group>
  );
}

/** the water's surface seen from below: a bright, gently waving band at the top */
function Surface({ W, H, t, night }: { W: number; H: number; t: V; night: V }) {
  const path = useMemo(() => {
    const p = Skia.PathBuilder.Make().moveTo(-W * 0.2, H * 0.03);
    for (let i = 0; i < 10; i++) {
      const x0 = -W * 0.2 + (i / 10) * W * 1.4;
      const x1 = -W * 0.2 + ((i + 1) / 10) * W * 1.4;
      p.quadTo((x0 + x1) / 2, H * (0.03 + (i % 2 ? 0.008 : -0.008)), x1, H * 0.03);
    }
    return p.build();
  }, [W, H]);
  const transform = useDerivedValue(() => [{ translateX: W * 0.05 * Math.sin((TAU * t.get()) / 17) }]);
  const o = useDerivedValue(() => 0.55 - 0.25 * night.get());
  return (
    <Group opacity={o}>
      <Rect x={-16} y={-16} width={W + 32} height={H * 0.09}>
        <LinearGradient start={vec(0, 0)} end={vec(0, H * 0.075)} colors={[rgba(ACCENTS.sky.tint, 0.7), rgba(ACCENTS.sky.tint, 0)]} />
      </Rect>
      <Group transform={transform}>
        <Path path={path} color={rgba(CREAM[50], 0.6)} style="stroke" strokeWidth={H * 0.004}>
          <BlurMask blur={H * 0.003} style="normal" />
        </Path>
      </Group>
    </Group>
  );
}

/** kelp and seaweed: soft ribbons rooted in the sand, swaying slowly; far ones melt into the water */
function Kelp({ W, H, base, t, night, n, seed, scale, haze, edges }: { W: number; H: number; base: number; t: V; night: V; n: number; seed: number; scale: number; haze: number; edges?: boolean }) {
  const list = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        // near kelp stands at the sides only, so the animal stays clear
        const u = edges ? (i % 2 ? 0.86 + 0.12 * rand(seed, i, 1) : 0.02 + 0.12 * rand(seed, i, 1)) : (i + 0.5 * rand(seed, i, 1)) / n;
        return { x: W * u, h: H * scale * (0.35 + 0.3 * rand(seed, i, 2)), w: W * (0.035 + 0.025 * rand(seed, i, 3)), i };
      }),
    [W, H, n, seed, scale, edges],
  );
  const colors = useDerivedValue(() => {
    const k = night.get();
    const w = interpolateColor(k, [0, 1], [WATER.dusk[1], WATER.night[1]]);
    return [0, 1].map((j) => interpolateColor(haze, [0, 1], [interpolateColor(k, [0, 1], [KELP.dusk[j]!, KELP.night[j]!]), w]));
  });
  return (
    <Group>
      {list.map((k) => (
        <Strand key={k.i} {...k} base={base} t={t} colors={colors} seed={seed} />
      ))}
    </Group>
  );
}

function Strand({ x, h, w, i, base, t, colors, seed }: { x: number; h: number; w: number; i: number; base: number; t: V; colors: SharedValue<string[]>; seed: number }) {
  const path = useMemo(() => {
    // a ribbon that waves gently along its length and tapers to a round tip
    const seg = 10;
    const left: [number, number][] = [];
    const right: [number, number][] = [];
    for (let k = 0; k <= seg; k++) {
      const u = k / seg;
      const cx = w * 0.8 * Math.sin(u * 3.2 + i + seed) * u;
      const half = (w / 2) * (1 - 0.75 * u) * (0.8 + 0.3 * Math.sin(u * 9 + i));
      left.push([cx - half, -u * h]);
      right.push([cx + half, -u * h]);
    }
    const p = Skia.PathBuilder.Make().moveTo(left[0]![0], left[0]![1]);
    for (let k = 1; k <= seg; k++) p.lineTo(left[k]![0], left[k]![1]);
    for (let k = seg; k >= 0; k--) p.lineTo(right[k]![0], right[k]![1]);
    return p.close().build();
  }, [w, h, i, seed]);
  const per = 8 + 5 * rand(seed, i, 7);
  const transform = useDerivedValue(() => [{ translateX: x }, { translateY: base }, { rotate: 0.07 * Math.sin((TAU * t.get()) / per + i * 1.3) }, { skewX: 0.12 * Math.sin((TAU * t.get()) / (per * 1.4) + i) }]);
  return (
    <Group transform={transform}>
      <Path path={path}>
        <LinearGradient start={vec(0, 0)} end={vec(0, -h)} colors={colors} />
        <BlurMask blur={w * 0.12} style="normal" />
      </Path>
    </Group>
  );
}

/** the sandy bottom: a soft dune, a caustic net drifting over it, a few shells and pebbles at the sides */
function Sand({ W, H, top, t, night, lite }: { W: number; H: number; top: number; t: V; night: V; lite: boolean }) {
  const short = Math.min(W, H);
  const dune = useMemo(
    () =>
      Skia.PathBuilder.Make()
        .moveTo(-W * 0.1, top + H * 0.02)
        .cubicTo(W * 0.25, top - H * 0.02, W * 0.6, top + H * 0.015, W * 1.1, top - H * 0.01)
        .lineTo(W * 1.1, H + 16)
        .lineTo(-W * 0.1, H + 16)
        .close()
        .build(),
    [W, H, top],
  );
  const colors = useDerivedValue(() => {
    const n = night.get();
    return [0, 1].map((k) => interpolateColor(n, [0, 1], [SAND.dusk[k]!, SAND.night[k]!]));
  });
  const ch = H - top + H * 0.15;
  const tex = useBaked({ kind: 8, seed: 3.3, w: W * 1.3, h: ch, res: 0.6, scale: 5.5, hi: ACCENTS.sun.tint });
  const cA = useDerivedValue(() => [{ translateX: -W * 0.15 + W * 0.05 * Math.sin((TAU * t.get()) / 23) }, { translateY: top - H * 0.12 + H * 0.01 * Math.sin((TAU * t.get()) / 19) }]);
  const cB = useDerivedValue(() => [{ translateX: -W * 0.15 - W * 0.05 * Math.sin((TAU * t.get()) / 29 + 1) }, { translateY: top - H * 0.1 }, { scaleX: -1 }, { translateX: -W * 1.3 }]);
  const cO = useDerivedValue(() => (0.2 - 0.1 * night.get()) * (0.8 + 0.2 * Math.sin((TAU * t.get()) / 11)));
  const shells = useMemo(() => {
    const fan = Skia.PathBuilder.Make();
    const pebbles = Skia.PathBuilder.Make();
    const spots = [0.08, 0.2, 0.8, 0.93];
    spots.forEach((u, i) => {
      const x = W * u, y = top + H * (0.06 + 0.05 * rand(17, i, 1));
      const r = short * (0.022 + 0.012 * rand(17, i, 2));
      if (i % 2 === 0) {
        // a scallop: a fan of five ribs
        fan.moveTo(x, y);
        for (let k = 0; k <= 5; k++) {
          const a = Math.PI * (1.1 + (0.8 * k) / 5);
          fan.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.85);
        }
        fan.close();
      } else {
        pebbles.addOval({ x: x - r * 0.7, y: y - r * 0.35, width: r * 1.4, height: r * 0.7 });
        pebbles.addOval({ x: x + r * 0.6, y: y - r * 0.2, width: r * 0.8, height: r * 0.45 });
      }
    });
    return { fan: fan.build(), pebbles: pebbles.build() };
  }, [W, H, top, short]);
  const shellCol = useDerivedValue(() => interpolateColor(night.get(), [0, 1], [ACCENTS.rose.soft, mix(ACCENTS.rose.soft, ACCENTS.plum.DEFAULT, 0.5)]));
  const pebbleCol = useDerivedValue(() => interpolateColor(night.get(), [0, 1], [mix(ACCENTS.peach.soft, INK.soft, 0.3), mix(ACCENTS.plum.deep, INK.soft, 0.4)]));
  return (
    <Group>
      <Path path={dune}>
        <LinearGradient start={vec(0, top - H * 0.02)} end={vec(0, H)} colors={colors} />
        <BlurMask blur={3} style="normal" />
      </Path>
      <Group opacity={cO} blendMode="plus">
        <Group transform={cA}>
          <Image image={tex} x={0} y={0} width={W * 1.3} height={ch} fit="fill" sampling={LINEAR} />
        </Group>
        {lite ? null : (
          <Group transform={cB}>
            <Image image={tex} x={0} y={0} width={W * 1.3} height={ch} fit="fill" sampling={LINEAR} />
          </Group>
        )}
      </Group>
      <Path path={shells.fan} color={shellCol}>
        <BlurMask blur={1} style="normal" />
      </Path>
      <Path path={shells.pebbles} color={pebbleCol}>
        <BlurMask blur={1} style="normal" />
      </Path>
    </Group>
  );
}

/** a few bubbles rising slowly from the sand, wobbling, fading near the surface */
function Bubbles({ W, H, bottom, t, n }: { W: number; H: number; bottom: number; t: V; n: number }) {
  return (
    <Group>
      {Array.from({ length: n }, (_, i) => (
        <Bubble key={i} i={i} W={W} H={H} bottom={bottom} t={t} />
      ))}
    </Group>
  );
}

function Bubble({ i, W, H, bottom, t }: { i: number; W: number; H: number; bottom: number; t: V }) {
  const short = Math.min(W, H);
  const r = short * (0.006 + 0.012 * rand(21, i, 1) ** 2);
  const x0 = W * (0.05 + 0.9 * rand(21, i, 2));
  const speed = short * (0.025 + 0.03 * rand(21, i, 3));
  const span = bottom + r * 4;
  const off = rand(21, i, 4) * span;
  const transform = useDerivedValue(() => {
    const tt = t.get();
    const y = bottom - ((off + tt * speed) % span);
    return [{ translateX: x0 + short * 0.02 * Math.sin(tt / 1.7 + i) }, { translateY: y }];
  });
  const opacity = useDerivedValue(() => {
    const y = bottom - ((off + t.get() * speed) % span);
    return smooth(0, H * 0.15, y) * smooth(bottom, bottom - H * 0.05, y) * 0.8;
  });
  return (
    <Group transform={transform} opacity={opacity}>
      <Circle cx={0} cy={0} r={r} color={rgba(ACCENTS.sky.tint, 0.12)} />
      <Circle cx={0} cy={0} r={r} color={rgba(CREAM[50], 0.5)} style="stroke" strokeWidth={Math.max(0.8, r * 0.14)} />
      <Circle cx={-r * 0.35} cy={-r * 0.35} r={r * 0.22} color={rgba(CREAM[50], 0.75)} />
    </Group>
  );
}

/** the floating animal's soft shadow on the sand, breathing with its bob */
function Shadow({ x, y, size, t }: { x: number; y: number; size: number; t: V }) {
  const transform = useDerivedValue(() => [{ translateX: x }, { translateY: y }, { scale: floatShadow(t.get()) }]);
  return (
    <Group transform={transform}>
      <Rect x={-size * 0.3} y={-size * 0.035} width={size * 0.6} height={size * 0.07} color={rgba(INK.deep, 0.16)}>
        <BlurMask blur={size * 0.03} style="normal" />
      </Rect>
    </Group>
  );
}
