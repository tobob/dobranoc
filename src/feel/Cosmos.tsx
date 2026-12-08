/**
 * The magical deep sky (Bob, 2026-12-08): telescope pictures — Hubble/JWST nebulae, the Milky Way with its dust
 * lanes, star clusters, little galaxies, an aurora — translated into the Pastelki pastel world. Low contrast, brand
 * tokens and their mixes only, nothing fast: every motion here has a period of 20–120 s.
 *
 * Performance (60 fps on a mid phone): the nebula and the Milky Way are a Skia RuntimeEffect (domain-warped fbm)
 * rendered ONCE per window size into a GPU texture (`useTexture`, the nebula at half resolution — it is soft anyway);
 * every frame only moves, scales and fades those textures. Galaxies, spiked stars and the aurora are small paths
 * built once, animated by transform and opacity. No backdrop filters.
 */
import { BlurMask, Circle, Fill, FilterMode, Group, Image, LinearGradient, MipmapMode, Path, RadialGradient, Shader, Skia, useTexture, vec } from 'react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { ACCENTS, CREAM, INK } from '@/constants/ui';
import { rand } from '@/engine';

import { mix, rgba } from './color';

const TAU = Math.PI * 2;
const LINEAR = { filter: FilterMode.Linear, mipmap: MipmapMode.None };

const SKSL = `
uniform float2 res;
uniform float seed;
uniform float kind;
uniform float3 cA;
uniform float3 cB;
uniform float3 cC;
uniform float3 cD;
uniform float3 cE;
uniform float3 cDust;

float hash(float2 p) {
  p = fract(p * float2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(float2 p) {
  float2 i = floor(p);
  float2 f = fract(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + float2(1.0, 0.0)), u.x), mix(hash(i + float2(0.0, 1.0)), hash(i + float2(1.0, 1.0)), u.x), u.y);
}
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + float2(17.1, 9.2);
    a *= 0.5;
  }
  return v;
}
half4 main(float2 xy) {
  float2 e = xy / res;
  float2 uv = xy / res.x + float2(seed, seed * 0.37);
  float edge = smoothstep(0.0, 0.14, e.x) * smoothstep(1.0, 0.86, e.x) * smoothstep(0.0, 0.08, e.y) * smoothstep(1.0, 0.92, e.y);
  if (kind < 0.5) {
    // a nebula: domain-warped fbm, coloured by the warp (plum, rose, sky, peach), a cream glow where it is densest
    float2 p = uv * 1.7;
    float2 q = float2(fbm(p), fbm(p + float2(5.2, 1.3)));
    float2 r = float2(fbm(p + 3.0 * q + float2(1.7, 9.2)), fbm(p + 3.0 * q + float2(8.3, 2.8)));
    float f = fbm(p + 3.2 * r);
    // large, slow regions of colour (rose, lavender, sky), peach and cream where the gas is densest
    float h1 = fbm(uv * 0.9 + float2(11.0, 3.0));
    float h2 = fbm(uv * 0.8 + float2(23.0, 7.0));
    float3 col = mix(cA, cB, smoothstep(0.38, 0.62, h1));
    col = mix(col, cD, smoothstep(0.5, 0.68, h2) * 0.85);
    col = mix(col, cC, smoothstep(0.55, 0.85, f) * smoothstep(0.45, 0.65, h1) * 0.7);
    col = mix(col, cE, smoothstep(0.68, 0.92, f) * 0.5);
    float a = smoothstep(0.26, 0.7, f) * (0.55 + 0.45 * q.y) * 0.9 * edge;
    // a fine sprinkle of tiny stars caught in the gas
    float s = step(0.996, hash(floor(xy * 1.0) + seed)) * 0.6;
    a = clamp(a + s * edge, 0.0, 1.0);
    col = mix(col, cE, s);
    return half4(half3(col * a), half(a));
  }
  // the Milky Way: a soft diagonal band, clumpy with star clouds, split by darker dust lanes
  float2 c = e - 0.5;
  c.x *= res.x / res.y;
  float2 dir = normalize(float2(1.0, -1.25));
  float d = dot(c, float2(-dir.y, dir.x));
  float along = dot(c, dir);
  float n = fbm(uv * 3.0);
  float w = 0.11 + 0.04 * sin(along * 5.0 + n * 3.0);
  float band = exp(-(d * d) / (w * w));
  float clumps = 0.45 + 0.75 * fbm(uv * 7.0 + float2(n, 0.0));
  float laneY = d - 0.018 * sin(along * 9.0 + n * 4.0);
  float lane = exp(-(laneY * laneY) / (0.028 * 0.028)) * smoothstep(0.35, 0.7, fbm(uv * 5.0 + float2(7.0, 3.0)));
  float bright = band * clumps * (1.0 - 0.7 * lane);
  float stars = step(0.994 - 0.014 * band, hash(floor(xy) + seed)) * (0.2 + 0.8 * band);
  float3 col = mix(mix(cE, cB, 0.35 + 0.4 * n), cD, 0.25);
  col = mix(col, cDust, lane * 0.55);
  float a = clamp(bright * 0.75 + stars * 0.7, 0.0, 1.0) * edge;
  col = mix(col, cE, stars);
  return half4(half3(col * a), half(a));
}
`;

const EFFECT = Skia.RuntimeEffect.Make(SKSL);
const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const COLORS = {
  cA: rgb(ACCENTS.plum.soft),
  cB: rgb(ACCENTS.rose.soft),
  cC: rgb(ACCENTS.peach.soft),
  cD: rgb(ACCENTS.sky.soft),
  cE: rgb(CREAM[200]),
  cDust: rgb(mix(INK.soft, ACCENTS.plum.soft, 0.3)),
};

/** a baked sky texture (nebula = kind 0, Milky Way = kind 1) of w × h points, drawn at `scale` resolution */
function useSkyTexture(kind: number, seed: number, w: number, h: number, scale: number) {
  const tw = Math.max(8, Math.round(w * scale));
  const th = Math.max(8, Math.round(h * scale));
  const element = useMemo(
    () => (EFFECT ? <Fill><Shader source={EFFECT} uniforms={{ res: [tw, th], seed, kind, ...COLORS }} /></Fill> : <Fill color="transparent" />),
    [tw, th, seed, kind],
  );
  return useTexture(element, { width: tw, height: th }, [tw, th, seed, kind]);
}

export interface CosmosProps {
  W: number;
  H: number;
  /** how much taller than the screen the sky is (the goodnight camera rises), as a fraction of H */
  tall: number;
  t: SharedValue<number>;
  vis: SharedValue<number>;
}

/** Two nebula textures that drift, breathe and slowly cross-fade into each other. */
export function Nebula({ W, H, tall, t, vis }: CosmosProps) {
  const w = W * 1.2;
  const h = H * (0.8 + tall);
  const a = useSkyTexture(0, 3.1, w, h, 0.5);
  const b = useSkyTexture(0, 7.7, w, h, 0.5);
  const x = -W * 0.1;
  const y = -H * tall;
  const ta = useDerivedValue(() => {
    const tt = t.get();
    const s = 1 + 0.025 * Math.sin((TAU * tt) / 53);
    return [{ translateX: x + w / 2 + 8 * Math.sin((TAU * tt) / 47) }, { translateY: y + h / 2 + 5 * Math.sin((TAU * tt) / 61) }, { scale: s }, { translateX: -w / 2 }, { translateY: -h / 2 }];
  });
  const tb = useDerivedValue(() => {
    const tt = t.get();
    const s = 1.04 - 0.025 * Math.sin((TAU * tt) / 59);
    return [{ translateX: x + w / 2 - 8 * Math.sin((TAU * tt) / 43) }, { translateY: y + h / 2 + 6 * Math.sin((TAU * tt) / 71) }, { scale: s }, { translateX: -w / 2 }, { translateY: -h / 2 }];
  });
  const oa = useDerivedValue(() => vis.get() * (0.7 + 0.25 * Math.sin((TAU * t.get()) / 41)));
  const ob = useDerivedValue(() => vis.get() * (0.55 - 0.25 * Math.sin((TAU * t.get()) / 41)));
  return (
    <Group>
      <Group transform={ta} opacity={oa}>
        <Image image={a} x={0} y={0} width={w} height={h} fit="fill" sampling={LINEAR} />
      </Group>
      <Group transform={tb} opacity={ob}>
        <Image image={b} x={0} y={0} width={w} height={h} fit="fill" sampling={LINEAR} />
      </Group>
    </Group>
  );
}

/** The Milky Way band, glowing very softly, breathing on a 37-second swell. */
export function MilkyWay({ W, H, tall, t, vis }: CosmosProps) {
  const w = W * 1.1;
  const h = H * (0.85 + tall);
  const tex = useSkyTexture(1, 2.3, w, h, 1);
  const transform = useDerivedValue(() => [{ translateX: -W * 0.05 + 4 * Math.sin((TAU * t.get()) / 67) }, { translateY: -H * tall }]);
  const opacity = useDerivedValue(() => vis.get() * (0.8 + 0.2 * Math.sin((TAU * t.get()) / 37)));
  return (
    <Group transform={transform} opacity={opacity} blendMode="screen">
      <Image image={tex} x={0} y={0} width={w} height={h} fit="fill" sampling={LINEAR} />
    </Group>
  );
}

/** a tiny far galaxy: a glowing core and two soft spiral arms, tilted, turning once in two minutes */
function Galaxy({ x, y, r, tiltY, i, t, color }: { x: number; y: number; r: number; tiltY: number; i: number; t: SharedValue<number>; color: string }) {
  const arms = useMemo(() => {
    const p = Skia.PathBuilder.Make();
    for (const off of [0, Math.PI]) {
      for (let k = 0; k <= 24; k++) {
        const a = off + (k / 24) * 2.6;
        const rr = r * 0.15 * Math.exp(0.7 * (k / 24) * 2.6);
        const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
        if (k === 0) p.moveTo(px, py);
        else p.lineTo(px, py);
      }
    }
    return p.build();
  }, [r]);
  const transform = useDerivedValue(() => [{ translateX: x }, { translateY: y }, { scaleY: tiltY }, { rotate: (TAU * t.get()) / 120 + i * 2 }]);
  return (
    <Group transform={transform}>
      <Path path={arms} color={rgba(color, 0.55)} style="stroke" strokeWidth={r * 0.28} strokeCap="round">
        <BlurMask blur={r * 0.18} style="normal" />
      </Path>
      <Circle cx={0} cy={0} r={r * 0.7}>
        <RadialGradient c={vec(0, 0)} r={r * 0.7} colors={[rgba(CREAM[200], 0.9), rgba(color, 0.35), rgba(color, 0)]} />
      </Circle>
    </Group>
  );
}

export function Galaxies({ W, H, tall, t, vis, seed = 61 }: CosmosProps & { seed?: number }) {
  const short = Math.min(W, H);
  const list = useMemo(() => {
    const colors = [ACCENTS.rose.soft, ACCENTS.sky.soft, ACCENTS.plum.soft];
    return [0, 1, 2].map((i) => ({
      x: W * (0.12 + 0.76 * rand(seed, i, 1)),
      y: -H * tall + (H * (0.45 + tall)) * rand(seed, i, 2),
      r: short * (0.026 + 0.016 * rand(seed, i, 3)),
      tiltY: 0.35 + 0.3 * rand(seed, i, 4),
      color: colors[i]!,
    }));
  }, [W, H, tall, short, seed]);
  return (
    <Group opacity={vis} blendMode="screen">
      {list.map((g, i) => (
        <Galaxy key={i} i={i} t={t} {...g} />
      ))}
    </Group>
  );
}

/** a 6-point diffraction star of radius 1 (three thin crossing diamonds, like the JWST stars, much softer) */
const SPIKES = (() => {
  const p = Skia.PathBuilder.Make();
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI) / 3 + Math.PI / 2;
    const c = Math.cos(a), s = Math.sin(a);
    const wx = -s * 0.045, wy = c * 0.045;
    p.moveTo(c, s).lineTo(wx, wy).lineTo(-c, -s).lineTo(-wx, -wy).close();
  }
  return p.build();
})();

function SpikeStar({ x, y, r, i, t, vis }: { x: number; y: number; r: number; i: number; t: SharedValue<number>; vis: SharedValue<number> }) {
  const per = 20 + 15 * rand(77, i, 5);
  const transform = useDerivedValue(() => [{ translateX: x }, { translateY: y }, { scale: r * (1 + 0.14 * Math.sin((TAU * t.get()) / per + i * 1.7)) }]);
  const opacity = useDerivedValue(() => vis.get() * (0.72 + 0.28 * Math.sin((TAU * t.get()) / (per * 0.8) + i)));
  return (
    <Group transform={transform} opacity={opacity}>
      <Circle cx={0} cy={0} r={0.55}>
        <RadialGradient c={vec(0, 0)} r={0.55} colors={[rgba(ACCENTS.sun.tint, 0.55), rgba(ACCENTS.rose.tint, 0.15), rgba(ACCENTS.rose.tint, 0)]} />
      </Circle>
      <Path path={SPIKES} color={rgba(CREAM[200], 0.55)}>
        <BlurMask blur={0.02} style="normal" />
      </Path>
      <Circle cx={0} cy={0} r={0.07} color={CREAM[50]} />
    </Group>
  );
}

/** a handful of bright stars with soft 6-point diffraction spikes that swell and fade gently (20–35 s) */
export function SpikeStars({ W, H, tall, t, vis, n = 5, seed = 77 }: CosmosProps & { n?: number; seed?: number }) {
  const short = Math.min(W, H);
  const list = useMemo(
    () => Array.from({ length: n }, (_, i) => ({ x: W * (0.08 + 0.84 * rand(seed, i, 1)), y: -H * tall + H * (0.5 + tall) * rand(seed, i, 2), r: short * (0.035 + 0.03 * rand(seed, i, 3)) })),
    [W, H, tall, short, n, seed],
  );
  return (
    <Group blendMode="screen">
      {list.map((s, i) => (
        <SpikeStar key={i} i={i} t={t} vis={vis} {...s} />
      ))}
    </Group>
  );
}

/** many faint, tiny stars far away: one static path */
export function FarStars({ W, H, tall, vis, n = 90, seed = 19 }: Omit<CosmosProps, 't'> & { n?: number; seed?: number }) {
  const short = Math.min(W, H);
  const path = useMemo(() => {
    const p = Skia.PathBuilder.Make();
    for (let i = 0; i < n; i++) p.addCircle(rand(seed, i, 1) * W, -H * tall + rand(seed, i, 2) * H * (0.62 + tall), short * (0.0012 + 0.0016 * rand(seed, i, 3)));
    return p.build();
  }, [W, H, tall, short, n, seed]);
  return <Path path={path} color={rgba(CREAM[200], 0.75)} opacity={vis} />;
}

/**
 * A slow aurora over the horizon: two soft ribbons of mint, sky and lavender light that sway sideways and swell
 * up and down; they come and go on a 70-second cycle, so most of the time the sky is quiet.
 */
export function Aurora({ W, H, y, t, vis }: { W: number; H: number; y: number; t: SharedValue<number>; vis: SharedValue<number> }) {
  const short = Math.min(W, H);
  const ribbons = useMemo(
    () =>
      [0, 1].map((k) => {
        const h = H * (0.12 + 0.05 * k);
        const p = Skia.PathBuilder.Make();
        const n = 6;
        const pts = Array.from({ length: n + 1 }, (_, i) => ({ x: -W * 0.2 + (i / n) * W * 1.4, y: h * (0.25 * Math.sin(i * 1.3 + k * 2)) }));
        p.moveTo(pts[0]!.x, pts[0]!.y);
        for (let i = 1; i <= n; i++) {
          const a = pts[i - 1]!, b = pts[i]!;
          p.quadTo(a.x + (b.x - a.x) / 2, a.y + (k ? -1 : 1) * h * 0.2, b.x, b.y);
        }
        p.lineTo(pts[n]!.x, h);
        p.lineTo(pts[0]!.x, h);
        p.close();
        return { path: p.build(), h };
      }),
    [W, H],
  );
  return (
    <Group opacity={vis} blendMode="screen">
      {ribbons.map((r, k) => (
        <Ribbon key={k} k={k} {...r} y={y} W={W} t={t} blur={short * 0.035} />
      ))}
    </Group>
  );
}

function Ribbon({ k, path, h, y, W, t, blur }: { k: number; path: ReturnType<typeof Skia.Path.Make>; h: number; y: number; W: number; t: SharedValue<number>; blur: number }) {
  const transform = useDerivedValue(() => {
    const tt = t.get();
    return [{ translateX: W * 0.08 * Math.sin((TAU * tt) / (50 + 13 * k) + k) }, { translateY: y - h }, { scaleY: 1 + 0.18 * Math.sin((TAU * tt) / (29 + 7 * k)) }];
  });
  const opacity = useDerivedValue(() => {
    const c = 0.5 + 0.5 * Math.sin((TAU * t.get()) / 70 + k * 0.9);
    return 0.15 + 0.85 * c * c;
  });
  const colors = k
    ? [rgba(ACCENTS.plum.tint, 0), rgba(ACCENTS.plum.soft, 0.4), rgba(ACCENTS.sky.tint, 0.5)]
    : [rgba(ACCENTS.sky.tint, 0), rgba(ACCENTS.leaf.tint, 0.45), rgba(ACCENTS.leaf.soft, 0.5)];
  return (
    <Group transform={transform} opacity={opacity}>
      <Path path={path}>
        <LinearGradient start={vec(0, -h * 0.4)} end={vec(0, h)} colors={colors} />
        <BlurMask blur={blur} style="normal" />
      </Path>
    </Group>
  );
}
