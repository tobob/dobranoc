/**
 * The magical deep sky (Bob, 2026-12-08): Hubble/JWST nebulae, the Milky Way, star clusters, god-rays from the moon,
 * an aurora curtain — translated into luminous Pastelki pastels (lavender, rose, peach, teal) on a deep plum-ink sky.
 * Low contrast, brand tokens and their mixes only, nothing fast: every motion has a period of 20 s to several minutes.
 *
 * Performance (60 fps on a mid phone): one RuntimeEffect (SkSL below) is rendered ONCE per window size into GPU
 * textures (`useTexture`, most at 40–50 % resolution — mist is soft anyway). Every frame only moves, scales and
 * fades those textures; the "bloom" is a pre-blurred additive layer baked the same way (cluster halos, the nebula
 * core), drawn with `plus`. Hero stars and galaxies are tiny paths. No backdrop filters, no per-frame blur layers.
 */
import { BlurMask, Circle, Fill, FilterMode, Group, Image, LinearGradient, MipmapMode, Path, RadialGradient, Rect, Shader, Skia, useTexture, vec } from 'react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { ACCENTS, CREAM, INK } from '@/constants/ui';
import { rand, smooth } from '@/engine';

import { mix, rgba } from './color';
import { TEAL, TEAL_SOFT } from './skyMood';

const TAU = Math.PI * 2;
export const LINEAR = { filter: FilterMode.Linear, mipmap: MipmapMode.None };

const SKSL = `
uniform float2 res;
uniform float seed;
uniform float kind;
uniform float scale;
uniform float thresh;
uniform float3 c1;
uniform float3 c2;
uniform float3 c3;
uniform float3 c4;
uniform float3 dustCol;
uniform float3 hiCol;
uniform float2 core;
uniform float coreAmt;
uniform float gain;
uniform float maskLo;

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
  float sum = 0.0;
  for (int i = 0; i < 6; i++) {
    v += a * noise(p);
    sum += a;
    p = p * 2.03 + float2(17.1, 9.2);
    a *= gain;
  }
  // normalised, and stretched when the gain is low (fewer fine octaves = smoother but flatter noise)
  return (v / sum - 0.5) * (1.0 + (0.5 - gain) * 4.5) + 0.5;
}
float3 ramp(float t) {
  t = clamp(t, 0.0, 1.0);
  if (t < 0.3333) return mix(c1, c2, t * 3.0);
  if (t < 0.6666) return mix(c2, c3, t * 3.0 - 1.0);
  return mix(c3, c4, t * 3.0 - 2.0);
}
half4 main(float2 xy) {
  float2 e = xy / res;
  float2 uv = xy / res.x + float2(seed, seed * 0.37);
  float edge = smoothstep(0.0, 0.12, e.x) * smoothstep(1.0, 0.88, e.x) * smoothstep(0.0, 0.08, e.y) * smoothstep(1.0, 0.92, e.y);

  if (kind < 0.5) {
    // a nebula layer: domain-warped fbm gas, glowing ridged filaments, soft dark dust lanes, a luminous core
    float2 p = uv * scale;
    float2 q = float2(fbm(p), fbm(p + float2(5.2, 1.3)));
    float2 r = float2(fbm(p + 4.0 * q + float2(1.7, 9.2)), fbm(p + 4.0 * q + float2(8.3, 2.8)));
    float f = fbm(p + 4.0 * r);
    float ridge = 1.0 - abs(2.0 * fbm(p * 1.15 + 2.2 * r) - 1.0);
    ridge = pow(ridge, 5.0);
    // each layer lives in its own large patches (teal here, peach there), so the colours stay apart
    float patch = maskLo < 0.0 ? 1.0 : smoothstep(maskLo, maskLo + 0.22, fbm(uv * 0.55 + float2(seed * 3.1, 1.7)));
    float dust = smoothstep(0.5, 0.72, fbm(p * 1.25 + 3.0 * q + float2(9.0, 4.0)));
    float cd = distance(e, core);
    float coreG = exp(-cd * cd / 0.025) * coreAmt;
    float dens = smoothstep(thresh, thresh + 0.45, f);
    float3 gas = ramp(f * 0.75 + length(q) * 0.35 - 0.2 + r.x * 0.25);
    gas = mix(gas, hiCol, clamp(ridge * 0.8 + coreG * 0.7, 0.0, 1.0));
    patch = max(patch, clamp(coreG * 1.2, 0.0, 1.0));
    float gasA = clamp(dens * (maskLo < 0.0 ? 0.5 : 0.95) + ridge * 0.4 * dens + coreG * 0.6, 0.0, 1.0) * (1.0 - 0.8 * dust) * patch;
    float dustA = dust * 0.5 * smoothstep(thresh - 0.1, thresh + 0.3, f) * (1.0 - gasA) * patch;
    float a = (gasA + dustA) * edge;
    float3 col = (gas * gasA + dustCol * dustA) * edge;
    return half4(half3(col), half(a));
  }
  if (kind < 1.5) {
    // the Milky Way: a soft band, clumpy with star clouds, split by darker lanes (drawn additively)
    float2 c = e - 0.5;
    c.x *= res.x / res.y;
    float2 dir = normalize(float2(1.0, -1.25));
    float d = dot(c, float2(-dir.y, dir.x));
    float along = dot(c, dir);
    float n = fbm(uv * 3.0);
    float w = 0.12 + 0.04 * sin(along * 5.0 + n * 3.0);
    float band = exp(-(d * d) / (w * w));
    float clumps = 0.4 + 0.8 * fbm(uv * 7.0 + float2(n, 0.0));
    float laneY = d - 0.018 * sin(along * 9.0 + n * 4.0);
    float lane = exp(-(laneY * laneY) / (0.03 * 0.03)) * smoothstep(0.35, 0.7, fbm(uv * 5.0 + float2(7.0, 3.0)));
    float bright = band * clumps * (1.0 - 0.85 * lane);
    float stars = step(0.997 - 0.009 * band, hash(floor(xy) + seed)) * (0.2 + 0.8 * band);
    float3 col = ramp(0.3 + 0.5 * n + 0.2 * band);
    float a = clamp(bright * 0.55 + stars * 0.8, 0.0, 1.0) * edge;
    col = mix(col, hiCol, stars);
    return half4(half3(col * a), half(a));
  }
  if (kind < 2.5) {
    // star clusters with their bloom: dense sprinkles of points around a few centres and a soft halo
    float a = 0.0;
    float3 col = float3(0.0);
    for (int k = 0; k < 4; k++) {
      float fk = float(k);
      float2 cc = float2(0.15 + 0.7 * hash(float2(fk, seed)), 0.1 + 0.8 * hash(float2(seed, fk + 3.0)));
      float2 dd = (e - cc) * float2(res.x / res.y, 1.0);
      float r2 = dot(dd, dd);
      float rad = 0.0012 + 0.002 * hash(float2(fk + 7.0, seed));
      float halo = exp(-r2 / (rad * 4.0)) * 0.4;
      float density = exp(-r2 / rad);
      float pt = step(1.0 - 0.12 * density, hash(floor(xy) + fk * 13.0 + seed));
      float3 hc = ramp(0.2 + 0.6 * hash(float2(fk + 11.0, seed)));
      col += hc * halo + hiCol * pt;
      a += halo + pt;
    }
    a = clamp(a, 0.0, 1.0) * edge;
    return half4(half3(clamp(col, 0.0, 1.0) * edge), half(a));
  }
  if (kind < 3.5) {
    // god-rays from the moon (texture centre) through the mist, seamless around the circle
    float2 d = e - 0.5;
    float len = length(d);
    float2 u = d / max(len, 0.0001);
    float rays = fbm(u * 2.6 + float2(seed));
    rays = pow(smoothstep(0.35, 0.8, rays), 1.6);
    float fine = fbm(u * 9.0 + float2(seed + 3.0));
    float mist = 0.55 + 0.45 * fbm(xy / res.x * 4.0 + float2(seed));
    float fall = exp(-len / 0.2) * smoothstep(0.03, 0.11, len) * smoothstep(0.5, 0.36, len);
    float a = clamp((rays * 0.8 + fine * 0.2) * fall * mist * 1.4, 0.0, 1.0);
    float3 col = mix(hiCol, ramp(0.5), smoothstep(0.05, 0.4, len));
    return half4(half3(col * a), half(a));
  }
  if (kind < 4.5) {
    // an aurora curtain: vertical folds rising from a soft wavy hem, teal below, lavender above
    float x = e.x;
    float hem = 0.78 + 0.07 * sin(x * 5.0 + seed) + 0.06 * (fbm(float2(x * 2.5, seed)) - 0.5);
    float folds = fbm(float2(x * 22.0 + 3.0 * fbm(float2(x * 2.0, seed + 1.0)), e.y * 0.8 + seed));
    folds = pow(folds, 2.2) * 1.9;
    float h = hem - e.y;
    float body = smoothstep(-0.02, 0.05, h) * exp(-max(h, 0.0) / 0.32);
    float a = clamp(folds * body, 0.0, 1.0) * smoothstep(0.0, 0.15, x) * smoothstep(1.0, 0.85, x);
    float3 col = ramp(clamp(h / 0.6, 0.0, 1.0));
    return half4(half3(col * a), half(a));
  }
  if (kind > 5.5 && kind < 6.5) {
    // aurora v2 (goodnight): a curtain of fine vertical rays rising from a gently wandering hem — brightest just
    // above the hem, reaching up to different heights along its length, the colour climbing the ramp with height
    float x = e.x;
    float hem = 0.76 + 0.09 * sin(x * 2.3 + seed) + 0.035 * sin(x * 6.0 + seed * 2.0) + 0.04 * (fbm(float2(x * 1.4, seed)) - 0.5);
    float h = hem - e.y;
    float rx = x * 46.0 + 4.0 * fbm(float2(x * 2.2, e.y * 0.9 + seed));
    float rays = smoothstep(0.25, 0.85, fbm(float2(rx, seed + 4.0)));
    float fold = fbm(float2(x * 3.0 + seed, 0.3));
    float reach = 0.06 + 0.34 * fold * fold;
    float up = exp(-max(h, 0.0) / reach);
    float down = exp(min(h, 0.0) / 0.018);
    float a = up * down * (0.3 + 0.7 * rays) * (0.5 + 0.9 * fold);
    a = clamp(a, 0.0, 0.95);
    a *= smoothstep(0.0, 0.22, x) * smoothstep(1.0, 0.78, x) * smoothstep(0.0, 0.15, e.y);
    float3 col = ramp(clamp(h / (reach * 2.2), 0.0, 1.0));
    col = mix(col, hiCol, up * down * 0.2);
    return half4(half3(col * a), half(a));
  }
  if (kind > 6.5 && kind < 7.5) {
    // the Milky Way as an arch (goodnight): a band along an ellipse from the lower left corner over the sky to the
    // lower right (centre core.y heights below the bottom, apex scale heights above the centre), clumpy star
    // clouds, a dark lane, a warm inner glow and many stars
    float2 c = e - float2(0.5, 1.0 + core.y);
    c.x /= 0.5;
    c.y /= scale;
    float r = length(c);
    float ang = atan(c.x, -c.y);
    float n = fbm(uv * 3.0);
    float d = (r - 1.0) * scale - 0.014 * sin(ang * 6.0 + n * 3.0);
    float w = 0.075 + 0.03 * sin(ang * 3.0 + n * 2.5);
    float band = exp(-(d * d) / (w * w));
    float inner = exp(-(d * d) / (w * w * 0.16));
    float clumps = 0.35 + 0.9 * fbm(uv * 8.0 + float2(n, 2.0));
    float laneD = d + 0.008 * sin(ang * 11.0 + n * 5.0);
    float lane = exp(-(laneD * laneD) / (0.012 * 0.012)) * smoothstep(0.3, 0.62, fbm(uv * 5.0 + float2(7.0, 3.0)));
    float bright = (band * 0.55 + inner * 0.45) * clumps * (1.0 - 0.75 * lane);
    float stars = step(0.9955 - 0.025 * band, hash(floor(xy) + seed)) * (0.2 + 0.8 * band);
    float3 col = ramp(0.5 + ang * 0.32 + 0.18 * (n - 0.5));
    col = mix(col, hiCol, inner * 0.2);
    float fade = smoothstep(0.0, 0.08, e.y) * smoothstep(1.0, 0.9, e.y) * smoothstep(0.0, 0.06, e.x) * smoothstep(1.0, 0.94, e.x);
    float a = clamp(bright * 0.85 + stars * 0.85, 0.0, 1.0) * fade;
    col = mix(col, hiCol, stars);
    return half4(half3(col * a), half(a));
  }
  if (kind > 7.5 && kind < 8.5) {
    // underwater caustics: a soft net of bright lines (ridged, domain-warped noise at two scales), fading out
    // towards the top of the texture
    float2 p = uv * scale;
    float2 w = float2(fbm(p * 0.7 + float2(seed, 1.0)), fbm(p * 0.7 + float2(4.0, seed)));
    float r1 = 1.0 - abs(2.0 * fbm(p + 1.8 * w) - 1.0);
    float r2 = 1.0 - abs(2.0 * fbm(p * 1.9 + 2.4 * w + float2(3.0, 7.0)) - 1.0);
    float net = pow(r1, 14.0) * 0.9 + pow(r2, 16.0) * 0.5;
    float a = clamp(net, 0.0, 1.0) * smoothstep(0.0, 0.35, e.y) * smoothstep(0.0, 0.06, e.x) * smoothstep(1.0, 0.94, e.x);
    return half4(half3(hiCol * a), half(a));
  }
  // sparkle dust: sparse soft points of light
  float2 cell = floor(xy / 22.0);
  float2 f = fract(xy / 22.0) - 0.5;
  float hsh = hash(cell + seed);
  float2 off = float2(hash(cell + 3.1), hash(cell + 7.7)) - 0.5;
  float r = length(f - off * 0.6);
  float on = step(0.93, hsh);
  float a = on * exp(-r * r / 0.012) * (0.4 + 0.6 * hash(cell + 9.0));
  float3 col = mix(hiCol, ramp(hash(cell + 5.0)), 0.4);
  return half4(half3(col * a), half(a));
}
`;

const EFFECT = Skia.RuntimeEffect.Make(SKSL);
const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export { TEAL, TEAL_SOFT };
const DUST = mix(INK.deep, ACCENTS.plum.deep, 0.25);

export type Ramp = [string, string, string, string];
/** colour ramps of the nebula layers, far → near (luminous pastels; the darkest stops sink into the plum-ink sky) */
const RAMPS: Ramp[] = [
  // lavender base mist
  [mix(INK.deep, ACCENTS.plum.deep, 0.6), ACCENTS.plum.DEFAULT, mix(ACCENTS.plum.soft, ACCENTS.rose.soft, 0.4), ACCENTS.plum.soft],
  // teal clouds
  [mix(INK.deep, TEAL, 0.55), TEAL, mix(TEAL, TEAL_SOFT, 0.5), TEAL_SOFT],
  // the rose core
  [mix(INK.deep, ACCENTS.rose.deep, 0.6), ACCENTS.rose.deep, ACCENTS.rose.DEFAULT, ACCENTS.rose.soft],
  // peach clouds
  [mix(INK.deep, ACCENTS.peach.deep, 0.5), ACCENTS.peach.DEFAULT, mix(ACCENTS.peach.DEFAULT, ACCENTS.peach.soft, 0.5), ACCENTS.peach.soft],
];
const HI = [ACCENTS.plum.tint, ACCENTS.sky.tint, ACCENTS.rose.tint, ACCENTS.sun.tint];

/**
 * The nebula layers, far → near: noise scale, gas threshold, octave gain (lower = smoother, no grain), texture
 * resolution (low = pre-blurred), the patch mask (−1 = everywhere) and the luminous core.
 */
export const NEBULA_LAYERS = [
  { scale: 0.8, thresh: 0.42, gain: 0.5, res: 0.35, maskLo: -1, core: [0.5, 0.5], coreAmt: 0.0, seed: 3.1 },
  { scale: 1.1, thresh: 0.36, gain: 0.4, res: 0.28, maskLo: 0.38, core: [0.3, 0.3], coreAmt: 0.0, seed: 7.7 },
  { scale: 1.25, thresh: 0.4, gain: 0.4, res: 0.28, maskLo: 0.56, core: [0.6, 0.42], coreAmt: 1.4, seed: 1.9 },
  { scale: 1.15, thresh: 0.37, gain: 0.4, res: 0.28, maskLo: 0.46, core: [0.5, 0.5], coreAmt: 0.0, seed: 9.4 },
] as const;

export interface Bake {
  kind: number;
  seed: number;
  w: number;
  h: number;
  res: number;
  scale?: number;
  thresh?: number;
  ramp?: Ramp;
  hi?: string;
  core?: readonly number[];
  coreAmt?: number;
  gain?: number;
  maskLo?: number;
}

/** a texture rendered once from the sky shader */
export function useBaked(b: Bake) {
  const tw = Math.max(8, Math.round(b.w * b.res));
  const th = Math.max(8, Math.round(b.h * b.res));
  const ramp = b.ramp ?? RAMPS[0]!;
  const key = `${b.kind}|${b.seed}|${tw}|${th}|${b.scale}|${b.thresh}|${ramp.join()}|${b.hi}|${b.core?.join()}|${b.coreAmt}|${b.gain}|${b.maskLo}`;
  const element = useMemo(
    () =>
      EFFECT ? (
        <Fill>
          <Shader
            source={EFFECT}
            uniforms={{
              res: [tw, th],
              seed: b.seed,
              kind: b.kind,
              scale: b.scale ?? 1,
              thresh: b.thresh ?? 0.4,
              c1: rgb(ramp[0]),
              c2: rgb(ramp[1]),
              c3: rgb(ramp[2]),
              c4: rgb(ramp[3]),
              dustCol: rgb(DUST),
              hiCol: rgb(b.hi ?? CREAM[200]),
              core: [...(b.core ?? [0.5, 0.5])],
              coreAmt: b.coreAmt ?? 0,
              gain: b.gain ?? 0.5,
              maskLo: b.maskLo ?? -1,
            }}
          />
        </Fill>
      ) : (
        <Fill color="transparent" />
      ),
    // the key holds every input
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return useTexture(element, { width: tw, height: th }, [key]);
}

export interface CosmosProps {
  W: number;
  H: number;
  /** how much taller than the screen the sky is (the goodnight camera rises), as a fraction of H */
  tall: number;
  t: SharedValue<number>;
  vis: SharedValue<number>;
}

/**
 * One nebula layer: a baked texture that drifts, breathes (scale) and fades on its own slow cycles. Layer `i` picks
 * its ramp, scale and resolution from NEBULA_LAYERS; nearer layers are smaller-scale wisps that drift further.
 */
export function NebulaLayer({ i, W, H, tall, t, vis }: CosmosProps & { i: number }) {
  const L = NEBULA_LAYERS[i]!;
  const w = W * 1.24;
  const h = H * (0.95 + tall);
  const tex = useBaked({ kind: 0, seed: L.seed, w, h, res: L.res, scale: L.scale, thresh: L.thresh, ramp: RAMPS[i], hi: HI[i], core: L.core, coreAmt: L.coreAmt, gain: L.gain, maskLo: L.maskLo });
  const x = -W * 0.12;
  const y = -H * tall;
  const amp = 6 + 4 * i;
  const transform = useDerivedValue(() => {
    const tt = t.get();
    const s = 1 + (0.02 + 0.006 * i) * Math.sin((TAU * tt) / (61 - 6 * i) + i);
    return [
      { translateX: x + w / 2 + amp * Math.sin((TAU * tt) / (89 - 9 * i) + i * 1.3) },
      { translateY: y + h / 2 + amp * 0.6 * Math.sin((TAU * tt) / (71 - 5 * i) + i * 0.7) },
      { scale: s },
      { translateX: -w / 2 },
      { translateY: -h / 2 },
    ];
  });
  // the luminous core of layer 2 pulses slowly (40 s)
  const opacity = useDerivedValue(() => vis.get() * (0.82 + 0.18 * Math.sin((TAU * t.get()) / (i === 2 ? 40 : 53 + 7 * i) + i)));
  const core = vec(w * L.core[0], h * L.core[1]);
  const coreOpacity = useDerivedValue(() => vis.get() * (0.55 + 0.3 * Math.sin((TAU * t.get()) / 40 + i)));
  return (
    <Group transform={transform} opacity={opacity}>
      <Image image={tex} x={0} y={0} width={w} height={h} fit="fill" sampling={LINEAR} />
      {L.coreAmt > 0 ? (
        // the luminous core's bloom, pulsing slowly
        <Circle c={core} r={W * 0.42} opacity={coreOpacity} blendMode="plus">
          <RadialGradient c={core} r={W * 0.42} colors={[rgba(ACCENTS.rose.soft, 0.5), rgba(ACCENTS.rose.DEFAULT, 0.2), rgba(ACCENTS.plum.soft, 0)]} />
        </Circle>
      ) : null}
    </Group>
  );
}

/**
 * Slow colour cycling over minutes: a wide gradient of brand tints laid only over what is already drawn in the layer
 * (`srcATop`), its direction turning once every three minutes, so the nebulae drift from rose to teal to peach.
 */
export function ColorCycle({ W, H, tall, t, vis }: CosmosProps) {
  const start = useDerivedValue(() => {
    const a = (TAU * t.get()) / 180;
    return vec(W / 2 + Math.cos(a) * W, H / 2 + Math.sin(a) * H * 0.8);
  });
  const end = useDerivedValue(() => {
    const a = (TAU * t.get()) / 180 + Math.PI;
    return vec(W / 2 + Math.cos(a) * W, H / 2 + Math.sin(a) * H * 0.8);
  });
  const opacity = useDerivedValue(() => vis.get() * 0.07);
  return (
    <Rect x={-W * 0.2} y={-H * tall - H * 0.1} width={W * 1.4} height={H * (1.2 + tall)} blendMode="srcATop" opacity={opacity}>
      <LinearGradient start={start} end={end} colors={[ACCENTS.rose.DEFAULT, ACCENTS.plum.DEFAULT, TEAL, ACCENTS.peach.DEFAULT, ACCENTS.rose.DEFAULT]} />
    </Rect>
  );
}

/** The Milky Way band, glowing additively, breathing on a 37-second swell. */
export function MilkyWay({ W, H, tall, t, vis }: CosmosProps) {
  const w = W * 1.1;
  const h = H * (0.9 + tall);
  const tex = useBaked({ kind: 1, seed: 2.3, w, h, res: 1, ramp: [ACCENTS.plum.soft, ACCENTS.rose.soft, TEAL_SOFT, CREAM[200]], hi: CREAM[50] });
  const transform = useDerivedValue(() => [{ translateX: -W * 0.05 + 4 * Math.sin((TAU * t.get()) / 67) }, { translateY: -H * tall }]);
  const opacity = useDerivedValue(() => vis.get() * (0.38 + 0.12 * Math.sin((TAU * t.get()) / 37)));
  return (
    <Group transform={transform} opacity={opacity} blendMode="plus">
      <Image image={tex} x={0} y={0} width={w} height={h} fit="fill" sampling={LINEAR} />
    </Group>
  );
}

/** Star clusters with their bloom (baked halos), added on top of the mist. */
export function Clusters({ W, H, tall, t, vis }: CosmosProps) {
  const w = W;
  const h = H * (0.75 + tall);
  const tex = useBaked({ kind: 2, seed: 4.2, w, h, res: 1, ramp: [ACCENTS.plum.soft, ACCENTS.rose.soft, TEAL_SOFT, ACCENTS.sun.soft], hi: CREAM[50] });
  const opacity = useDerivedValue(() => vis.get() * (0.65 + 0.15 * Math.sin((TAU * t.get()) / 29)));
  return (
    <Group opacity={opacity} blendMode="plus">
      <Image image={tex} x={0} y={-H * tall} width={w} height={h} fit="fill" sampling={LINEAR} />
    </Group>
  );
}

/** Sparkle dust drifting slowly across the whole sky (two copies of one baked texture, wrapping). */
export function Dust({ W, H, tall, t, vis }: CosmosProps) {
  const h = H * (1 + tall);
  const tex = useBaked({ kind: 5, seed: 6.6, w: W, h, res: 1, ramp: [ACCENTS.rose.tint, ACCENTS.sky.tint, ACCENTS.sun.tint, CREAM[50]], hi: CREAM[50] });
  const tA = useDerivedValue(() => {
    const x = (t.get() * 3.2) % W;
    return [{ translateX: x }, { translateY: -H * tall + 6 * Math.sin((TAU * t.get()) / 47) }];
  });
  const tB = useDerivedValue(() => {
    const x = ((t.get() * 3.2) % W) - W;
    return [{ translateX: x }, { translateY: -H * tall + 6 * Math.sin((TAU * t.get()) / 47) }];
  });
  const opacity = useDerivedValue(() => vis.get() * (0.55 + 0.45 * Math.sin((TAU * t.get()) / 23) ** 2));
  return (
    <Group opacity={opacity} blendMode="plus">
      <Group transform={tA}>
        <Image image={tex} x={0} y={0} width={W} height={h} fit="fill" sampling={LINEAR} />
      </Group>
      <Group transform={tB}>
        <Image image={tex} x={0} y={0} width={W} height={h} fit="fill" sampling={LINEAR} />
      </Group>
    </Group>
  );
}

/** Volumetric-looking god-rays from the moon through the mist: a baked ray texture that turns and breathes slowly. */
export function GodRays({ cx, cy, size, t, vis }: { cx: number; cy: SharedValue<number>; size: number; t: SharedValue<number>; vis: SharedValue<number> }) {
  const tex = useBaked({ kind: 3, seed: 8.8, w: size, h: size, res: 0.5, ramp: [ACCENTS.rose.tint, ACCENTS.plum.tint, ACCENTS.sun.tint, CREAM[50]], hi: ACCENTS.sun.tint });
  const transform = useDerivedValue(() => [
    { translateX: cx },
    { translateY: cy.get() },
    { rotate: 0.06 * Math.sin((TAU * t.get()) / 73) },
    { scale: 1 + 0.03 * Math.sin((TAU * t.get()) / 31) },
    { translateX: -size / 2 },
    { translateY: -size / 2 },
  ]);
  const opacity = useDerivedValue(() => vis.get() * (0.26 + 0.1 * Math.sin((TAU * t.get()) / 27)));
  return (
    <Group transform={transform} opacity={opacity} blendMode="screen">
      <Image image={tex} x={0} y={0} width={size} height={size} fit="fill" sampling={LINEAR} />
    </Group>
  );
}

/** An aurora curtain: two baked curtains with vertical folds that sway past each other and swell slowly. */
export function AuroraCurtain({ W, H, y, t, vis }: { W: number; H: number; y: number; t: SharedValue<number>; vis: SharedValue<number> }) {
  const w = W * 1.4;
  const h = H * 0.42;
  const a = useBaked({ kind: 4, seed: 1.7, w, h, res: 0.5, ramp: [TEAL, TEAL_SOFT, ACCENTS.plum.soft, ACCENTS.rose.soft] });
  // one curtain (texture budget); it sways, swells and its folds drift as it slides
  const tA = useDerivedValue(() => {
    const tt = t.get();
    const sy = 1 + 0.12 * Math.sin((TAU * tt) / 31);
    return [{ translateX: -W * 0.2 + W * 0.08 * Math.sin((TAU * tt) / 53) }, { translateY: y - h * sy }, { scaleY: sy }, { scaleX: 1 + 0.04 * Math.sin((TAU * tt) / 41) }];
  });
  const oA = useDerivedValue(() => vis.get() * (0.5 + 0.2 * Math.sin((TAU * t.get()) / 43)));
  return (
    <Group blendMode="screen">
      <Group transform={tA} opacity={oA}>
        <Image image={a} x={0} y={0} width={w} height={h} fit="fill" sampling={LINEAR} />
      </Group>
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
      <Path path={arms} color={rgba(color, 0.6)} style="stroke" strokeWidth={r * 0.28} strokeCap="round">
        <BlurMask blur={r * 0.18} style="normal" />
      </Path>
      <Circle cx={0} cy={0} r={r * 0.7}>
        <RadialGradient c={vec(0, 0)} r={r * 0.7} colors={[rgba(CREAM[200], 0.95), rgba(color, 0.4), rgba(color, 0)]} />
      </Circle>
    </Group>
  );
}

export function Galaxies({ W, H, tall, t, vis, seed = 61 }: CosmosProps & { seed?: number }) {
  const short = Math.min(W, H);
  const list = useMemo(() => {
    const colors = [ACCENTS.rose.soft, TEAL_SOFT, ACCENTS.plum.soft];
    return [0, 1, 2].map((i) => ({
      x: W * (0.12 + 0.76 * rand(seed, i, 1)),
      y: -H * tall + H * (0.45 + tall) * rand(seed, i, 2),
      r: short * (0.026 + 0.016 * rand(seed, i, 3)),
      tiltY: 0.35 + 0.3 * rand(seed, i, 4),
      color: colors[i]!,
    }));
  }, [W, H, tall, short, seed]);
  return (
    <Group opacity={vis} blendMode="plus">
      {list.map((g, i) => (
        <Galaxy key={i} i={i} t={t} {...g} />
      ))}
    </Group>
  );
}

/** a 6-point diffraction star of radius 1 (three thin crossing diamonds, like the JWST stars, much softer) */
function spikes(width: number) {
  const p = Skia.PathBuilder.Make();
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI) / 3 + Math.PI / 2;
    const c = Math.cos(a), s = Math.sin(a);
    const wx = -s * width, wy = c * width;
    p.moveTo(c, s).lineTo(wx, wy).lineTo(-c, -s).lineTo(-wx, -wy).close();
  }
  return p.build();
}
const SPIKES = spikes(0.045);
const SPIKES_THIN = spikes(0.025);

function SpikeStar({ x, y, r, i, t, vis, hero }: { x: number; y: number; r: number; i: number; t: SharedValue<number>; vis: SharedValue<number>; hero: boolean }) {
  const per = 20 + 15 * rand(77, i, 5);
  const transform = useDerivedValue(() => [{ translateX: x }, { translateY: y }, { scale: r * (1 + 0.14 * Math.sin((TAU * t.get()) / per + i * 1.7)) }]);
  const opacity = useDerivedValue(() => vis.get() * (0.75 + 0.25 * Math.sin((TAU * t.get()) / (per * 0.8) + i)));
  // chromatic glints: the spikes in two more tints, a hair apart, turning a little against each other
  const glint = useDerivedValue(() => [{ rotate: 0.025 * Math.sin((TAU * t.get()) / (per * 1.3)) }]);
  return (
    <Group transform={transform} opacity={opacity} blendMode="plus">
      <Circle cx={0} cy={0} r={hero ? 0.75 : 0.55}>
        <RadialGradient c={vec(0, 0)} r={hero ? 0.75 : 0.55} colors={[rgba(ACCENTS.sun.tint, 0.6), rgba(ACCENTS.rose.soft, 0.18), rgba(ACCENTS.plum.soft, 0)]} />
      </Circle>
      {hero ? (
        <Group transform={glint}>
          <Path path={SPIKES_THIN} color={rgba(ACCENTS.rose.soft, 0.45)} transform={[{ translateX: 0.012 }]} />
          <Path path={SPIKES_THIN} color={rgba(TEAL_SOFT, 0.45)} transform={[{ translateX: -0.012 }]} />
        </Group>
      ) : null}
      <Path path={SPIKES} color={rgba(CREAM[200], hero ? 0.6 : 0.5)}>
        <BlurMask blur={0.02} style="normal" />
      </Path>
      <Circle cx={0} cy={0} r={hero ? 0.09 : 0.07} color={CREAM[50]} />
    </Group>
  );
}

/** bright stars with soft 6-point diffraction spikes; the first `heroes` are big, with chromatic glints */
export function SpikeStars({ W, H, tall, t, vis, n = 5, heroes = 0, seed = 77 }: CosmosProps & { n?: number; heroes?: number; seed?: number }) {
  const short = Math.min(W, H);
  const list = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => ({
        x: W * (0.08 + 0.84 * rand(seed, i, 1)),
        y: -H * tall + H * (0.55 + tall) * rand(seed, i, 2),
        r: short * (i < heroes ? 0.09 + 0.04 * rand(seed, i, 3) : 0.035 + 0.03 * rand(seed, i, 3)),
        hero: i < heroes,
      })),
    [W, H, tall, short, n, heroes, seed],
  );
  return (
    <Group>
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
  return <Path path={path} color={rgba(CREAM[200], 0.8)} opacity={vis} />;
}

/** reveal helper: 0 → 1 as the camera rise `p` passes layer k's turn (the layers come out one by one) */
export function revealAt(p: number, k: number, n: number): number {
  'worklet';
  const a = 0.06 + (0.6 * k) / Math.max(1, n - 1);
  return smooth(a, a + 0.32, p);
}
