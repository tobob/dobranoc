/**
 * Each land's signature in the background of the animal scenes (Bob, 2026-12-08): soft shapes only, never library
 * characters, and calm motion only — the sea's waves and moon shimmer, snowfall on the winter hill, falling leaves and
 * a tree line in the forest, a pond in the meadow, a fence on the farm; flowers that sway with the grass and fireflies
 * at night. Colours come from brand tokens and follow the evening (`night`).
 *
 * Far away has one habitat per animal (Google Play test feedback, 2026-12-17: the koala stood on the savanna). The
 * scenario says which (`habitat` in content/scenarios/faraway/<id>.json): acacias and heat haze on the savanna,
 * eucalyptus woodland (koala, kangaroo), bamboo under misty mountains (panda), rainforest (monkey, sloth, parrot),
 * a shallow lagoon (flamingo) and tree ferns long ago (dinosaur). `sceneOf` turns land + habitat into the Scene that
 * every part below is keyed by.
 *
 * Performance: every shape is a path built once per window size; per frame only transforms and opacities change,
 * one derived value per moving thing (≤ 30 per land).
 */
import { BlurMask, Circle, Group, LinearGradient, Oval, Path, Rect, RoundedRect, Skia, vec } from 'react-native-skia';
import { useMemo } from 'react';
import { interpolateColor, useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { ACCENTS, CREAM, INK } from '@/constants/ui';
import { flutterAt, GUST, gustAt, rand, smooth } from '@/engine';

import { mix, rgba } from './color';
import type { MeadowLayout } from './DuskMeadow';

const TAU = Math.PI * 2;
export type Land = 'meadow' | 'farm' | 'forest' | 'winter' | 'sea' | 'faraway';
/** the habitats far away (`faraway` itself is the savanna) */
export const HABITATS = ['savanna', 'eucalyptus', 'bamboo', 'rainforest', 'lagoon', 'prehistoric'] as const;
export type Habitat = (typeof HABITATS)[number];
/** what the background draws: a land, or one of the far-away habitats */
export type Scene = Land | Exclude<Habitat, 'savanna'>;

/** the scene for a land and (far away only) a habitat; unknown or missing habitats keep the savanna */
export function sceneOf(land: Land, habitat?: string): Scene {
  if (land !== 'faraway' || !habitat || habitat === 'savanna' || !(HABITATS as readonly string[]).includes(habitat)) return land;
  return habitat as Scene;
}
/** the far-away scenes (they share the land's warm grass tufts) */
export const isFaraway = (s: Scene) => s === 'faraway' || (HABITATS as readonly string[]).includes(s);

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

/** grass colour per scene (day), drawn at 55 % */
export const GRASS: Record<Scene, string> = {
  meadow: ACCENTS.leaf.DEFAULT,
  farm: ACCENTS.leaf.DEFAULT,
  forest: ACCENTS.leaf.deep,
  winter: ACCENTS.sky.soft,
  sea: mix(ACCENTS.leaf.DEFAULT, ACCENTS.peach.soft, 0.45),
  faraway: mix(ACCENTS.sun.deep, ACCENTS.peach.DEFAULT, 0.5),
  eucalyptus: mix(mix(ACCENTS.sun.deep, ACCENTS.peach.DEFAULT, 0.5), ACCENTS.leaf.DEFAULT, 0.3),
  bamboo: ACCENTS.leaf.DEFAULT,
  rainforest: mix(ACCENTS.leaf.deep, ACCENTS.leaf.DEFAULT, 0.4),
  lagoon: mix(ACCENTS.leaf.DEFAULT, ACCENTS.peach.soft, 0.5),
  prehistoric: mix(ACCENTS.leaf.DEFAULT, ACCENTS.sky.DEFAULT, 0.2),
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

// ── far away: the habitats (Google Play test feedback, 2026-12-17) ──────────────────────────────────────────
// Same recipe as the acacias and the tree line: a few static paths built once per window size, one derived colour
// each, a light blur; they sit on the far hill and sink into plum with the night.

type B = ReturnType<typeof Skia.PathBuilder.Make>;
/** a narrow leaf from (x, y) towards angle `a` (radians, 0 = right), `len` long */
function leafTo(p: B, x: number, y: number, a: number, len: number, wide = 0.22) {
  const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
  const mx = (x + ex) / 2, my = (y + ey) / 2;
  const nx = -Math.sin(a) * len * wide, ny = Math.cos(a) * len * wide;
  p.moveTo(x, y).quadTo(mx + nx, my + ny, ex, ey).quadTo(mx - nx, my - ny, x, y).close();
}

/** a far path in one day colour, through the evening to plum (one derived colour) */
function FarPath({ path, day, a, night, blur = 1.2 }: { path: ReturnType<typeof Skia.Path.Make>; day: string; a: number; night: SharedValue<number>; blur?: number }) {
  const color = useDerivedValue(() => interpolateColor(night.get(), [0, 0.5, 1], [rgba(day, a), rgba(eveningOf(day), a), rgba(nightOf(day, 0.35), Math.min(1, a + 0.1))]));
  return (
    <Path path={path} color={color}>
      <BlurMask blur={blur} style="normal" />
    </Path>
  );
}

/** pale, misty mountains far behind the hills (bamboo, the lagoon, long ago); `low` = a gentler range */
function Mountains({ layout, night, low }: Omit<S, 't'> & { low?: boolean }) {
  const { width: W, height: H, horizon } = layout;
  const path = useMemo(() => {
    const base = horizon + H * 0.02;
    const k = low ? 0.5 : 1;
    const peaks = low
      ? [{ x: 0.12, h: 0.12 }, { x: 0.42, h: 0.08 }, { x: 0.68, h: 0.14 }, { x: 0.95, h: 0.1 }]
      : [{ x: 0.1, h: 0.2 }, { x: 0.33, h: 0.13 }, { x: 0.62, h: 0.17 }, { x: 0.88, h: 0.24 }];
    const p = Skia.PathBuilder.Make().moveTo(-W * 0.05, base);
    let px = -W * 0.05;
    for (const pk of peaks) {
      const x = pk.x * W, top = horizon - H * pk.h * (low ? 1 : 1) * (0.9 + 0.1 * k);
      const half = W * (low ? 0.16 : 0.13);
      // soft shoulders, a rounded top
      p.quadTo((px + x - half) / 2, base - (base - top) * 0.15, x - half, base - (base - top) * 0.35);
      p.quadTo(x - half * 0.35, top, x, top);
      p.quadTo(x + half * 0.35, top, x + half, base - (base - top) * 0.35);
      px = x + half;
    }
    p.lineTo(W * 1.05, base).close();
    return p.build();
  }, [W, H, horizon, low]);
  return <FarPath path={path} day={mix(ACCENTS.sky.soft, ACCENTS.plum.soft, 0.45)} a={0.5} night={night} blur={3} />;
}

/** eucalyptus woodland (koala, kangaroo): tall pale trunks that fork, airy clumps of grey-green leaves */
function Eucalypts({ layout, night }: Omit<S, 't'>) {
  const { width: W, height: H, horizon } = layout;
  const short = Math.min(W, H);
  const { trunks, crowns } = useMemo(() => {
    const t = Skia.PathBuilder.Make(), c = Skia.PathBuilder.Make();
    const trees = [
      { x: 0.09, s: 1, l: 0.05 },
      { x: 0.25, s: 0.62, l: -0.04 },
      { x: 0.76, s: 0.8, l: 0.03 },
      { x: 0.93, s: 0.55, l: -0.05 },
    ];
    for (const tr of trees) {
      const x = tr.x * W;
      const h = short * 0.27 * tr.s;
      const w = h * 0.035;
      const base = horizon + H * 0.008;
      const fx = x + tr.l * h, fy = base - h * 0.58;
      // a slender trunk, a little bent, forking into two thin limbs
      t.moveTo(x - w, base).quadTo(x - w * 0.6, base - h * 0.3, fx - w * 0.55, fy).lineTo(fx + w * 0.55, fy).quadTo(x + w * 0.6, base - h * 0.3, x + w, base).close();
      t.moveTo(fx - w * 0.5, fy + w).lineTo(fx - h * 0.2, base - h * 0.84).lineTo(fx - h * 0.17, base - h * 0.86).lineTo(fx + w * 0.4, fy - w).close();
      t.moveTo(fx - w * 0.3, fy).lineTo(fx + h * 0.15, base - h * 0.9).lineTo(fx + h * 0.18, base - h * 0.88).lineTo(fx + w * 0.6, fy + w).close();
      // loose, drooping clumps of leaves
      const clumps = [
        [-0.2, -0.86, 0.24, 0.17], [0.15, -0.92, 0.26, 0.18], [-0.02, -1.0, 0.26, 0.17], [0.3, -0.78, 0.16, 0.14],
        [-0.33, -0.74, 0.15, 0.13], [0.05, -0.8, 0.18, 0.13], [-0.14, -0.98, 0.16, 0.12], [0.22, -1.0, 0.14, 0.11],
      ] as const;
      for (const [dx, dy, cw, ch] of clumps) c.addOval({ x: fx + dx * h - (cw * h) / 2, y: base + dy * h - (ch * h) / 2, width: cw * h, height: ch * h });
    }
    return { trunks: t.build(), crowns: c.build() };
  }, [W, H, horizon, short]);
  return (
    <Group>
      <FarPath path={trunks} day={mix(CREAM[300], ACCENTS.peach.soft, 0.5)} a={0.8} night={night} blur={0.8} />
      <FarPath path={crowns} day={mix(mix(ACCENTS.leaf.DEFAULT, ACCENTS.sky.DEFAULT, 0.3), CREAM[50], 0.3)} a={0.55} night={night} blur={2.2} />
    </Group>
  );
}

/** bamboo groves (panda): thin stalks with light nodes and sprays of narrow leaves, under misty mountains */
function Bamboo({ layout, night }: Omit<S, 't'>) {
  const { width: W, height: H, horizon } = layout;
  const short = Math.min(W, H);
  const { stalks, nodes, leaves } = useMemo(() => {
    const s = Skia.PathBuilder.Make(), n = Skia.PathBuilder.Make(), l = Skia.PathBuilder.Make();
    const groves = [0.05, 0.17, 0.29, 0.73, 0.86, 0.97];
    groves.forEach((gx, g) => {
      const count = 4 + (g % 2);
      for (let i = 0; i < count; i++) {
        const x = gx * W + (i - count / 2) * short * 0.018 + short * 0.008 * rand(97, g * 7 + i, 1);
        const h = short * (0.17 + 0.12 * rand(97, g * 7 + i, 2)) * (g === 2 || g === 3 ? 0.75 : 1);
        const w = short * 0.0065;
        const base = horizon + H * 0.012;
        const lean = (rand(97, g * 7 + i, 3) - 0.5) * h * 0.08;
        s.moveTo(x - w, base).lineTo(x + lean - w * 0.8, base - h).lineTo(x + lean + w * 0.8, base - h).lineTo(x + w, base).close();
        for (let k = 1; k <= 4; k++) {
          const u = k / 5;
          const nx = x + lean * u, ny = base - h * u;
          n.addRRect({ rect: { x: nx - w * 1.15, y: ny - w * 0.35, width: w * 2.3, height: w * 0.7 }, rx: w * 0.3, ry: w * 0.3 });
          // a spray of leaves on the upper nodes, hanging out to one side
          if (k >= 3) {
            const side = (k + i) % 2 ? 1 : -1;
            for (let j = 0; j < 3; j++) leafTo(l, nx, ny, side > 0 ? 0.35 + j * 0.35 : Math.PI - 0.35 - j * 0.35, short * (0.035 + 0.008 * j));
          }
        }
        for (let j = 0; j < 3; j++) leafTo(l, x + lean, base - h, -Math.PI / 2 + (j - 1) * 0.7, short * 0.03);
      }
    });
    return { stalks: s.build(), nodes: n.build(), leaves: l.build() };
  }, [W, H, horizon, short]);
  return (
    <Group>
      <Mountains layout={layout} night={night} />
      <FarPath path={stalks} day={mix(ACCENTS.leaf.DEFAULT, ACCENTS.sun.soft, 0.4)} a={0.5} night={night} blur={1} />
      <FarPath path={nodes} day={mix(ACCENTS.leaf.deep, ACCENTS.leaf.DEFAULT, 0.6)} a={0.35} night={night} blur={0.8} />
      <FarPath path={leaves} day={mix(ACCENTS.leaf.DEFAULT, ACCENTS.leaf.soft, 0.3)} a={0.5} night={night} blur={1.3} />
    </Group>
  );
}

/** the rainforest (monkey, sloth, parrot): two rows of round, dense crowns, tall trees and palms over them */
function Rainforest({ layout, night }: Omit<S, 't'>) {
  const { width: W, height: H, horizon } = layout;
  const short = Math.min(W, H);
  const { back, front } = useMemo(() => {
    const b = Skia.PathBuilder.Make(), f = Skia.PathBuilder.Make();
    const base = horizon + H * 0.015;
    const n = Math.round(W / 46);
    for (let i = 0; i <= n; i++) {
      const x = (i + 0.4 * rand(101, i, 1)) * (W / n);
      const r = short * (0.045 + 0.03 * rand(101, i, 2));
      b.addCircle(x, base - H * 0.03 - r * 0.7, r);
      const r2 = short * (0.04 + 0.025 * rand(103, i, 2));
      f.addCircle(x + W / n / 2, base - r2 * 0.45, r2);
    }
    // a few tall trees with flat-round crowns above the canopy
    for (const [tx, s] of [[0.12, 1], [0.84, 0.85], [0.6, 0.6]] as const) {
      const x = tx * W, h = short * 0.3 * s, w = h * 0.03;
      b.addRect({ x: x - w, y: base - h * 0.85, width: w * 2, height: h * 0.85 });
      // round, billowing crowns (not the flat tops of the savanna's acacias)
      b.addCircle(x, base - h * 0.95, h * 0.2);
      b.addCircle(x - h * 0.2, base - h * 0.84, h * 0.15);
      b.addCircle(x + h * 0.2, base - h * 0.85, h * 0.16);
    }
    // palms: a curved trunk and drooping fronds
    for (const [px, s, lean] of [[0.3, 1, 1], [0.95, 0.8, -1]] as const) {
      const x = px * W, h = short * 0.22 * s, w = h * 0.025;
      const tx = x + lean * h * 0.15, ty = base - h;
      f.moveTo(x - w, base).quadTo(x + lean * h * 0.02, base - h * 0.6, tx - w * 0.6, ty).lineTo(tx + w * 0.6, ty).quadTo(x + lean * h * 0.06, base - h * 0.6, x + w, base).close();
      for (let j = 0; j < 7; j++) leafTo(f, tx, ty, -Math.PI + (j / 6) * Math.PI + 0.25 * Math.sin(j * 1.3) + (j < 3 ? -0.4 : j > 3 ? 0.4 : 0), h * 0.42, 0.14);
    }
    return { back: b.build(), front: f.build() };
  }, [W, H, horizon, short]);
  return (
    <Group>
      <FarPath path={back} day={mix(ACCENTS.leaf.DEFAULT, ACCENTS.sky.soft, 0.3)} a={0.5} night={night} blur={2} />
      <FarPath path={front} day={mix(ACCENTS.leaf.deep, ACCENTS.leaf.DEFAULT, 0.45)} a={0.72} night={night} blur={1.2} />
    </Group>
  );
}

/** long ago (dinosaur): tree ferns with drooping fronds and squat cycads in front of soft old mountains */
function TreeFerns({ layout, night }: Omit<S, 't'>) {
  const { width: W, height: H, horizon } = layout;
  const short = Math.min(W, H);
  const { trunks, fronds } = useMemo(() => {
    const t = Skia.PathBuilder.Make(), f = Skia.PathBuilder.Make();
    const base = horizon + H * 0.01;
    for (const [fx, s, lean] of [[0.08, 1, 0.5], [0.22, 0.7, -0.4], [0.74, 0.85, 0.3], [0.9, 1.05, -0.5], [0.4, 0.5, 0.2]] as const) {
      const x = fx * W, h = short * 0.24 * s, w = h * 0.045;
      const tx = x + lean * h * 0.12, ty = base - h;
      t.moveTo(x - w * 1.2, base).quadTo(x - w, base - h * 0.5, tx - w * 0.8, ty).lineTo(tx + w * 0.8, ty).quadTo(x + w, base - h * 0.5, x + w * 1.2, base).close();
      // fronds arching out and down from the crown
      for (let j = 0; j < 8; j++) {
        const a = -Math.PI + (j / 7) * Math.PI;
        const len = h * (0.42 + 0.08 * Math.sin(j * 2.1));
        const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.45 + len * 0.25 * Math.abs(Math.cos(a));
        const mx = tx + Math.cos(a) * len * 0.5, my = ty - len * 0.22 * (1 - Math.abs(Math.cos(a)) * 0.4);
        const wd = len * 0.08;
        f.moveTo(tx, ty).quadTo(mx, my - wd, ex, ey).quadTo(mx, my + wd, tx, ty).close();
      }
    }
    // squat cycads near the ground
    for (const [cx, s] of [[0.32, 1], [0.6, 0.8], [0.98, 0.9]] as const) {
      const x = cx * W, h = short * 0.07 * s, y = base;
      t.addOval({ x: x - h * 0.2, y: y - h * 0.5, width: h * 0.4, height: h * 0.55 });
      for (let j = 0; j < 7; j++) leafTo(f, x, y - h * 0.45, -Math.PI + (j / 6) * Math.PI, h * 0.9, 0.12);
    }
    return { trunks: t.build(), fronds: f.build() };
  }, [W, H, horizon, short]);
  return (
    <Group>
      <Mountains layout={layout} night={night} low />
      <FarPath path={trunks} day={mix(ACCENTS.peach.deep, ACCENTS.plum.soft, 0.45)} a={0.55} night={night} blur={0.8} />
      <FarPath path={fronds} day={mix(ACCENTS.leaf.DEFAULT, ACCENTS.sky.DEFAULT, 0.2)} a={0.62} night={night} blur={1} />
    </Group>
  );
}

/** the lagoon (flamingo): a wide, shallow, still water across the back hill, mirroring the sky, with a pale salt rim,
 * soft reeds at its ends and slow glints */
function Lagoon({ layout, t, night }: S) {
  const { width: W, height: H, horizon } = layout;
  const short = Math.min(W, H);
  const x = -W * 0.08, y = horizon + H * 0.012, w = W * 1.16, h = H * 0.07;
  const colors = useDerivedValue(() => [
    interpolateColor(night.get(), [0, 1], [rgba(mix(ACCENTS.sky.tint, ACCENTS.rose.tint, 0.5), 0.9), rgba(mix(ACCENTS.plum.DEFAULT, INK.DEFAULT, 0.3), 0.85)]),
    interpolateColor(night.get(), [0, 1], [rgba(mix(ACCENTS.sky.soft, ACCENTS.rose.soft, 0.25), 0.9), rgba(mix(ACCENTS.sky.DEFAULT, INK.DEFAULT, 0.45), 0.85)]),
  ]);
  const reeds = useMemo(() => {
    const p = Skia.PathBuilder.Make();
    for (const [g, rx, n] of [[0, 0.03, 7], [1, 0.13, 4], [2, 0.88, 5], [3, 0.97, 7]] as const) {
      for (let i = 0; i < n; i++) {
        const bx = rx * W + (i - n / 2) * short * 0.008;
        const by = y + h * (0.5 + 0.3 * rand(107, g * 10 + i, 1));
        const rh = short * (0.04 + 0.04 * rand(107, g * 10 + i, 2));
        const lean = (rand(107, g * 10 + i, 3) - 0.5) * rh * 0.5;
        p.moveTo(bx, by).quadTo(bx + lean * 0.2, by - rh * 0.5, bx + lean, by - rh);
      }
    }
    return p.build();
  }, [W, short, y, h]);
  return (
    <Group>
      <RoundedRect x={x} y={y} width={w} height={h} r={h / 2}>
        <LinearGradient start={vec(0, y)} end={vec(0, y + h)} colors={colors} />
        <BlurMask blur={2} style="normal" />
      </RoundedRect>
      <Tinted path={reeds} colors={tri(mix(ACCENTS.leaf.DEFAULT, ACCENTS.peach.soft, 0.4), 0.7)} night={night} stroke={Math.max(1.5, short * 0.004)} />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <Glint key={k} k={k} x={W * (0.12 + 0.15 * k)} y={y + h * (0.3 + 0.18 * (k % 3))} len={W * 0.06} t={t} night={night} />
      ))}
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
export function LandFar({ land, layout, t, night }: S & { land: Scene }) {
  if (land === 'eucalyptus') return <Eucalypts layout={layout} night={night} />;
  if (land === 'bamboo') return <Bamboo layout={layout} night={night} />;
  if (land === 'rainforest') return <Rainforest layout={layout} night={night} />;
  if (land === 'prehistoric') return <TreeFerns layout={layout} night={night} />;
  if (land === 'lagoon') return <Mountains layout={layout} night={night} low />;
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
export function LandMid({ land, layout, t, night }: S & { land: Scene }) {
  if (land === 'lagoon') return <Lagoon layout={layout} t={t} night={night} />;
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

const FLOWER_COLORS: Partial<Record<Scene, string[]>> = {
  meadow: [ACCENTS.rose.soft, ACCENTS.sun.soft, ACCENTS.plum.soft, CREAM[50]],
  farm: [ACCENTS.sun.soft, ACCENTS.rose.soft, CREAM[50]],
  forest: [ACCENTS.plum.soft, ACCENTS.rose.soft],
  faraway: [ACCENTS.peach.soft, ACCENTS.rose.soft],
  eucalyptus: [ACCENTS.sun.soft, ACCENTS.peach.soft],
  bamboo: [CREAM[50], ACCENTS.rose.soft],
  rainforest: [ACCENTS.rose.soft, ACCENTS.plum.soft, ACCENTS.sun.soft],
  lagoon: [ACCENTS.rose.soft, CREAM[50]],
};

export function LandFlowers({ land, layout, t, night }: S & { land: Scene }) {
  const { width: W, height: H, ground } = layout;
  const short = Math.min(W, H);
  const colors = FLOWER_COLORS[land];
  const list = useMemo(() => {
    if (!colors) return [];
    const n = land === 'meadow' ? 12 : land === 'farm' ? 10 : 6;
    return Array.from({ length: n }, (_, i) => ({
      x: W * (0.04 + 0.92 * ((i + 0.5 * rand(43, i, 1)) / n)),
      // spread from just below the ground line down to the near ground
      y: ground + H * (0.07 + (i % 3) * 0.1 + 0.05 * rand(43, i, 2)),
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

/** the land's air: snowfall (winter), falling leaves (forest), fireflies at night (meadow, farm, forest, sea, rainforest) */
export function LandAir({ land, layout, t, night }: S & { land: Scene }) {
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
      {land === 'meadow' || land === 'farm' || land === 'forest' || land === 'sea' || land === 'rainforest'
        ? Array.from({ length: 7 }, (_, i) => <Drifter key={`f${i}`} kind="firefly" i={i} W={W} H={H} y0={horizon - H * 0.08} y1={H * 0.95} t={t} vis={ffVis} />)
        : null}
    </Group>
  );
}

// ── the near ground: each land's soft foreground details (static paths, a few slow movers) ──────────────

type Tri = readonly [string, string, string];
const tri = (c: string, a: number, k = 0.3): Tri => [rgba(c, a), rgba(eveningOf(c), a), rgba(nightOf(c, k), a)];

/** a static path coloured through the evening (one derived colour) */
function Tinted({ path, colors, night, blur, stroke }: { path: ReturnType<typeof Skia.Path.Make>; colors: Tri; night: SharedValue<number>; blur?: number; stroke?: number }) {
  const color = useDerivedValue(() => interpolateColor(night.get(), [0, 0.5, 1], [colors[0], colors[1], colors[2]]));
  return (
    <Path path={path} color={color} style={stroke ? 'stroke' : 'fill'} strokeWidth={stroke} strokeCap="round">
      {blur ? <BlurMask blur={blur} style="normal" /> : null}
    </Path>
  );
}

/** a foam line on the beach, sliding in and out very slowly */
function Foam({ k, path, W, t, night }: { k: number; path: ReturnType<typeof Skia.Path.Make>; W: number; t: SharedValue<number>; night: SharedValue<number> }) {
  const transform = useDerivedValue(() => [{ translateX: W * 0.04 * Math.sin((TAU * t.get()) / (9 + 3 * k) + k) }, { translateY: 3 * Math.sin((TAU * t.get()) / (7 + 2 * k)) }]);
  const opacity = useDerivedValue(() => (0.55 + 0.3 * Math.sin((TAU * t.get()) / (7 + 2 * k) + 1)) * (1 - 0.35 * night.get()));
  return (
    <Group transform={transform} opacity={opacity}>
      <Path path={path} color={rgba(CREAM[50], 0.8)} style="stroke" strokeWidth={3} strokeCap="round">
        <BlurMask blur={1.5} style="normal" />
      </Path>
    </Group>
  );
}

function useGround(land: Scene, W: number, H: number, ground: number) {
  return useMemo(() => {
    const short = Math.min(W, H);
    const top = ground + H * 0.05;
    const span = H - top;
    const P = () => Skia.PathBuilder.Make();
    const at = (i: number, salt: number, y0 = 0.05, y1 = 0.95) => ({ x: W * (0.04 + 0.92 * rand(salt, i, 1)), y: top + span * (y0 + (y1 - y0) * rand(salt, i, 2)) });
    const out: { a?: ReturnType<typeof Skia.Path.Make>; b?: ReturnType<typeof Skia.Path.Make>; c?: ReturnType<typeof Skia.Path.Make>; d?: ReturnType<typeof Skia.Path.Make>; foam?: ReturnType<typeof Skia.Path.Make>[] } = {};
    if (land === 'sea') {
      // sand ripples, pebbles, shells and foam lines where the waves reach
      const ripples = P(), pebbles = P(), shells = P(), ribs = P();
      for (let i = 0; i < 9; i++) {
        const { x, y } = at(i, 61, 0.15, 0.95);
        const w = short * (0.12 + 0.08 * rand(61, i, 3));
        ripples.moveTo(x - w, y).quadTo(x, y - short * 0.012, x + w, y);
      }
      for (let i = 0; i < 10; i++) {
        const { x, y } = at(i, 63, 0.1, 0.95);
        const r = short * (0.008 + 0.01 * rand(63, i, 3));
        pebbles.addOval({ x: x - r * 1.3, y: y - r * 0.8, width: r * 2.6, height: r * 1.6 });
      }
      for (let i = 0; i < 5; i++) {
        const { x, y } = at(i, 65, 0.2, 0.9);
        const r = short * (0.022 + 0.01 * rand(65, i, 3));
        shells.moveTo(x - r, y).quadTo(x - r, y - r * 1.25, x, y - r * 1.2).quadTo(x + r, y - r * 1.25, x + r, y).close();
        for (let k = -2; k <= 2; k++) ribs.moveTo(x, y - r * 0.05).lineTo(x + (k / 2) * r * 0.8, y - r * 1.05);
      }
      out.a = ripples.build();
      out.b = pebbles.build();
      out.c = shells.build();
      out.d = ribs.build();
      out.foam = [0, 1, 2].map((k) => {
        const y = ground + H * (0.035 + 0.035 * k);
        const f = P().moveTo(-W * 0.1, y);
        for (let i = 0; i < 7; i++) f.quadTo(-W * 0.1 + (i + 0.5) * W * 0.2, y + (i % 2 ? 4 : -4), -W * 0.1 + (i + 1) * W * 0.2, y);
        return f.build();
      });
    } else if (land === 'winter') {
      // soft snow drifts with a cool shadow, a few glints
      const drifts = P(), shade = P();
      for (let i = 0; i < 6; i++) {
        const { x, y } = at(i, 71, 0.1, 0.95);
        const w = short * (0.22 + 0.14 * rand(71, i, 3));
        const h = w * 0.26;
        // a mound: lit snow on top, a cool lavender shadow under its right side
        const mound = (b: ReturnType<typeof P>, dx: number, dy: number, k: number) =>
          b.moveTo(x - w / 2 + dx, y + dy).cubicTo(x - w * 0.3 + dx, y - h * k + dy, x + w * 0.1 + dx, y - h * k + dy, x + w / 2 + dx, y + dy).close();
        mound(shade, w * 0.06, h * 0.12, 1.0);
        mound(drifts, 0, 0, 1.05);
      }
      out.a = shade.build();
      out.b = drifts.build();
    } else if (land === 'forest' || land === 'prehistoric' || land === 'rainforest') {
      // ferns and fallen leaves
      const ferns = P(), leaves = P();
      for (let i = 0; i < 6; i++) {
        const { x, y } = at(i, 81, 0.15, 0.9);
        const h = short * (0.09 + 0.05 * rand(81, i, 3));
        const lean = (rand(81, i, 4) - 0.5) * h * 0.6;
        ferns.moveTo(x, y).quadTo(x + lean * 0.3, y - h * 0.5, x + lean, y - h);
        for (let k = 1; k <= 6; k++) {
          const u = k / 7;
          const px = x + lean * u * u, py = y - h * u;
          const l = h * 0.22 * (1 - u * 0.7);
          ferns.moveTo(px, py).quadTo(px - l * 0.6, py - l * 0.1, px - l, py + l * 0.25);
          ferns.moveTo(px, py).quadTo(px + l * 0.6, py - l * 0.1, px + l, py + l * 0.25);
        }
      }
      for (let i = 0; i < 12; i++) {
        const { x, y } = at(i, 83, 0.05, 0.95);
        const r = short * (0.014 + 0.008 * rand(83, i, 3));
        const a = rand(83, i, 4) * Math.PI;
        const dx = Math.cos(a) * r, dy = Math.sin(a) * r * 0.5;
        leaves.moveTo(x - dx, y - dy).quadTo(x - dy * 1.2, y + dx * 0.6, x + dx, y + dy).quadTo(x + dy * 1.2, y - dx * 0.6, x - dx, y - dy).close();
      }
      out.a = ferns.build();
      out.b = leaves.build();
    } else {
      // meadow, farm, far away: small pebbles and clover dots between the grass
      const dots = P();
      for (let i = 0; i < 14; i++) {
        const { x, y } = at(i, 91, 0.1, 0.95);
        const r = short * (0.006 + 0.006 * rand(91, i, 3));
        dots.addOval({ x: x - r * 1.2, y: y - r * 0.8, width: r * 2.4, height: r * 1.6 });
      }
      out.b = dots.build();
    }
    return out;
  }, [land, W, H, ground]);
}

const GROUND_COLORS: Record<Scene, { a?: Tri; b?: Tri; c?: Tri; d?: Tri }> = {
  sea: {
    a: tri(mix(ACCENTS.peach.DEFAULT, ACCENTS.rose.DEFAULT, 0.3), 0.35),
    b: tri(mix(ACCENTS.plum.soft, ACCENTS.sky.soft, 0.4), 0.75),
    c: tri(ACCENTS.rose.soft, 0.9, 0.2),
    d: tri(ACCENTS.rose.DEFAULT, 0.6, 0.2),
  },
  winter: { a: tri(mix(ACCENTS.sky.soft, ACCENTS.plum.soft, 0.4), 0.7), b: tri(CREAM[50], 0.85, 0.15) },
  forest: { a: tri(ACCENTS.leaf.deep, 0.7, 0.25), b: tri(ACCENTS.peach.DEFAULT, 0.7, 0.25) },
  meadow: { b: tri(mix(ACCENTS.leaf.DEFAULT, ACCENTS.sun.soft, 0.3), 0.45) },
  farm: { b: tri(mix(ACCENTS.peach.soft, ACCENTS.leaf.soft, 0.4), 0.5) },
  faraway: { b: tri(mix(ACCENTS.peach.deep, ACCENTS.rose.soft, 0.4), 0.45) },
  eucalyptus: { b: tri(mix(ACCENTS.peach.deep, ACCENTS.rose.soft, 0.4), 0.45) },
  bamboo: { b: tri(mix(ACCENTS.leaf.DEFAULT, ACCENTS.sun.soft, 0.3), 0.45) },
  rainforest: { a: tri(ACCENTS.leaf.deep, 0.6, 0.25), b: tri(mix(ACCENTS.leaf.deep, ACCENTS.peach.DEFAULT, 0.4), 0.55, 0.25) },
  lagoon: { b: tri(mix(ACCENTS.rose.soft, ACCENTS.peach.soft, 0.5), 0.5) },
  prehistoric: { a: tri(mix(ACCENTS.leaf.deep, ACCENTS.sky.deep, 0.2), 0.65, 0.25), b: tri(mix(ACCENTS.peach.DEFAULT, ACCENTS.leaf.DEFAULT, 0.4), 0.5, 0.25) },
};

export function LandGround({ land, layout, t, night }: S & { land: Scene }) {
  const { width: W, height: H, ground } = layout;
  const g = useGround(land, W, H, ground);
  const c = GROUND_COLORS[land];
  return (
    <Group>
      {g.a && c.a ? <Tinted path={g.a} colors={c.a} night={night} blur={land === 'winter' ? 3 : undefined} stroke={land === 'sea' ? 2.5 : land === 'forest' || land === 'prehistoric' || land === 'rainforest' ? 2.2 : undefined} /> : null}
      {g.foam ? g.foam.map((f, k) => <Foam key={k} k={k} path={f} W={W} t={t} night={night} />) : null}
      {g.b && c.b ? <Tinted path={g.b} colors={c.b} night={night} blur={land === 'winter' ? 2 : 0.6} /> : null}
      {g.c && c.c ? <Tinted path={g.c} colors={c.c} night={night} /> : null}
      {g.d && c.d ? <Tinted path={g.d} colors={c.d} night={night} stroke={1.2} /> : null}
    </Group>
  );
}
