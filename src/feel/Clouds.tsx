/**
 * Soft fluffy clouds for the evening sky and the goodnight sky (Bob, 2026-12-08: "like being inside a cloud").
 *
 * A cloud is one path: a heap of overlapping circles on a rounded base, filled with a vertical gradient (lit top,
 * tinted underside) and softened by a single BlurMask, so it reads puffy and translucent with no outline. A layer
 * holds a few clouds of one depth; layers at different depths drift at different speeds (parallax). Paths are built
 * once per window size; every frame only moves transforms and opacities. Positions come from the seeded PRNG.
 */
import { BlurMask, Group, LinearGradient, Path, Skia, vec } from 'react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { ACCENTS } from '@/constants/ui';
import { rand, worldBreath } from '@/engine';

import { mix, rgba } from './color';
import { slotOf, type Slots } from './slots';

/** a puffy cloud in a w × h box: 4–6 puffs along a rounded base and 2–3 on top (seeded) */
export function puffPath(seed: number, i: number, w: number, h: number) {
  const p = Skia.PathBuilder.Make();
  p.addRRect({ rect: { x: w * 0.12, y: h * 0.52, width: w * 0.76, height: h * 0.36 }, rx: h * 0.18, ry: h * 0.18 });
  const base = 4 + Math.floor(rand(seed, i, 20) * 3);
  for (let k = 0; k < base; k++) {
    const u = (k + 0.5) / base;
    const r = h * (0.17 + 0.12 * Math.sin(Math.PI * u)) * (0.9 + 0.2 * rand(seed, i, 21 + k));
    p.addCircle(w * (0.1 + 0.8 * u), h * (0.66 - 0.04 * rand(seed, i, 30 + k)), r);
  }
  const top = 2 + Math.floor(rand(seed, i, 40) * 2);
  for (let k = 0; k < top; k++) {
    const u = top === 1 ? 0.5 : k / (top - 1);
    const r = h * (0.24 + 0.1 * rand(seed, i, 41 + k));
    p.addCircle(w * (0.32 + 0.36 * u + 0.06 * (rand(seed, i, 50 + k) - 0.5)), h * (0.42 + 0.08 * rand(seed, i, 60 + k)), r);
  }
  return p.build();
}

export interface CloudLayerProps {
  W: number;
  H: number;
  t: SharedValue<number>;
  seed: number;
  n: number;
  /** the band of cloud centres (y, px) */
  band: [number, number];
  /** cloud width as a fraction of the short side */
  size: [number, number];
  /** drift speed, short sides per second */
  speed: number;
  /** [lit top, underside] colours (rgba), shared by the layer */
  colors: SharedValue<string[]> | SharedValue<number[]>;
  breathId: string;
  /** an optional luminous halo behind each cloud (rgba, added): the low sun / moon lighting its edges */
  glow?: SharedValue<string> | SharedValue<number>;
  /** slot clocks (slots.ts): cloud i drifts on slot i, a third of the clouds recompute per frame */
  slots?: Slots;
}

function Cloud({ W, H, t: clock, seed, i, n, band, size, speed, colors, breathId, glow, slots }: CloudLayerProps & { i: number }) {
  const t = slotOf(slots, clock, i);
  const short = Math.min(W, H);
  const cw = short * (size[0] + (size[1] - size[0]) * rand(seed, i, 1));
  const ch = cw * (0.42 + 0.1 * rand(seed, i, 2));
  const y0 = band[0] + (band[1] - band[0]) * ((i + rand(seed, i, 3)) / n);
  const v = short * speed * (0.8 + 0.4 * rand(seed, i, 4));
  const span = W + cw * 2;
  const x0 = ((i + 0.6 * rand(seed, i, 5)) / n) * span * 1.37;
  const path = useMemo(() => puffPath(seed, i, cw, ch), [seed, i, cw, ch]);
  const transform = useDerivedValue(() => {
    const tt = t.get();
    const b = worldBreath(breathId, tt + i * 0.9);
    const s = 1 + 0.03 * b;
    const x = ((((x0 + tt * v) % span) + span) % span) - cw;
    const y = y0 + ch * 0.04 * Math.sin(tt / 9 + i * 2.1);
    return [{ translateX: x + cw / 2 }, { translateY: y }, { scale: s }, { translateX: -cw / 2 }, { translateY: -ch / 2 }];
  });
  return (
    <Group transform={transform}>
      {glow ? (
        <Path path={path} color={glow} blendMode="plus" transform={[{ translateY: -ch * 0.05 }]}>
          <BlurMask blur={ch * 0.3} style="normal" />
        </Path>
      ) : null}
      <Path path={path}>
        <LinearGradient start={vec(0, ch * 0.08)} end={vec(0, ch * 0.92)} colors={colors} />
        <BlurMask blur={ch * 0.12} style="normal" />
      </Path>
    </Group>
  );
}

/** a layer of n clouds at one depth */
export function CloudLayer(p: CloudLayerProps) {
  return (
    <Group>
      {Array.from({ length: p.n }, (_, i) => (
        <Cloud key={i} {...p} i={i} />
      ))}
    </Group>
  );
}

/**
 * A soft cloud bank along the bottom of the screen (the goodnight sky): where the meadow was, the child now floats
 * above a sea of pastel cloud, its tops catching the moonlight. Drawn as: a halo of light above the tops (added),
 * a bright rim, then the body slightly lower (so the rim shows along every puff) and a few lit puffs for volume.
 * Paths are built once; the bank drifts very slowly sideways.
 */
export function CloudBank({ W, H, t, opacity, colors }: { W: number; H: number; t: SharedValue<number>; opacity: SharedValue<number>; colors: SharedValue<string[]> | SharedValue<number[]> }) {
  const short = Math.min(W, H);
  const { body, lit } = useMemo(() => {
    const p = Skia.PathBuilder.Make();
    const n = 7;
    for (let k = 0; k < n; k++) {
      const r = short * (0.24 + 0.12 * rand(91, k, 1));
      p.addCircle(-W * 0.2 + (k / (n - 1)) * W * 1.4, H * (0.88 + 0.04 * rand(91, k, 2)), r);
    }
    // a row of smaller puffs on top, so the bank reads billowy
    const l = Skia.PathBuilder.Make();
    for (let k = 0; k < 5; k++) {
      const r = short * (0.11 + 0.06 * rand(92, k, 1));
      const x = W * (0.02 + 0.24 * k + 0.08 * rand(92, k, 2)), y = H * (0.8 + 0.03 * rand(92, k, 3));
      p.addCircle(x, y, r);
      l.addCircle(x - r * 0.15, y - r * 0.25, r * 0.6);
    }
    p.addRect({ x: -W * 0.2, y: H * 0.9, width: W * 1.4, height: H * 0.2 });
    return { body: p.build(), lit: l.build() };
  }, [W, H, short]);
  const transform = useDerivedValue(() => [{ translateX: W * 0.05 * Math.sin(t.get() / 23) }, { translateY: H * 0.12 * (1 - opacity.get()) }]);
  const rimGlow = useDerivedValue(() => opacity.get() * (0.75 + 0.25 * Math.sin(t.get() / 7)));
  const drop = short * 0.022;
  return (
    <Group transform={transform} opacity={opacity}>
      <Group opacity={rimGlow} blendMode="plus">
        <Path path={body} color={rgba(mix(ACCENTS.rose.soft, ACCENTS.plum.soft, 0.5), 0.35)} transform={[{ translateY: -drop * 0.6 }]}>
          <BlurMask blur={short * 0.05} style="normal" />
        </Path>
      </Group>
      <Path path={body} color={rgba(mix(ACCENTS.sun.tint, ACCENTS.rose.tint, 0.5), 0.92)}>
        <BlurMask blur={short * 0.01} style="normal" />
      </Path>
      <Path path={body} transform={[{ translateY: drop }]}>
        <LinearGradient start={vec(0, H * 0.72)} end={vec(0, H)} colors={colors} />
        <BlurMask blur={short * 0.025} style="normal" />
      </Path>
      <Path path={lit} color={rgba(mix(ACCENTS.rose.soft, ACCENTS.plum.tint, 0.5), 0.35)} transform={[{ translateY: drop }]}>
        <BlurMask blur={short * 0.04} style="normal" />
      </Path>
    </Group>
  );
}
