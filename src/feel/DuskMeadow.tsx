/**
 * The evening world every animal scene stands on — "like being inside a cloud" (Bob, 2026-12-08; docs/CONCEPT.md →
 * Nastrój): milky, soft-edged layers with no outlines, pastel gradients that drift, glows, sun rays at the start of
 * the evening and moonlight later, all breathing slowly with the character (engine `worldBreath`, ≈ 5–7 s).
 *
 * `night` (0 … 1) moves the picture from golden dusk to a deep, luminous night, one step per animal asleep: the sun
 * sinks and its rays fade, the sky sinks to plum-ink, the stars come out and the sleepy moon rises — a calm sky only;
 * the deep sky (nebulae, the Milky Way, aurora, the night's mood) is the goodnight's reward (`dream`, GoodnightSky.tsx,
 * Bob 2026-12-09). The sea's animals get an underwater scene instead (Underwater.tsx). The hills keep their land's colour as
 * it darkens (tinted night, never grey) with atmospheric perspective; every land has its signature (Scenery.tsx).
 * The layers sit at depths: a very gentle tilt parallax (tilt.tsx) and, for the goodnight ending, a camera `lift`
 * that rises into the sky (`dream`), where the sky's layers reveal one by one.
 *
 * Only brand tokens (src/constants/ui.ts) and mixes of them. Performance: the deep sky is baked into textures once per
 * window size; per frame only transforms, opacities and gradient colours change. No backdrop blur.
 */
import { BlurMask, Circle, Group, LinearGradient, Path, RadialGradient, Rect, Skia, vec } from 'react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { ACCENTS, CREAM, INK, MEADOW } from '@/constants/ui';
import { flutterAt, GUST, gustAt, smooth, worldBreath } from '@/engine';

import { CloudBank, CloudLayer } from './Clouds';
import { GoodnightSky } from './GoodnightSky';
import { AuroraCurtain, Clusters, ColorCycle, FarStars, Galaxies, GodRays, MilkyWay, NEBULA_LAYERS, NebulaLayer, revealAt, SpikeStars } from './Cosmos';
import { BakedImage, grow, useBaked } from './bake';
import { lerpSk, mix, rgba, sk } from './color';
import { SleepyMoon } from './Moon';
import { useSettledNight } from './settled';
import { slotOf, useSlots } from './slots';
import { FirstStars, Floaters, Ray, ShootingStar, SkyGlow, Sparkles, TiltGlints, TwinkleStars } from './NightSky';
import type { SkyPlan } from './skyMood';
import { eveningOf, GRASS, isFaraway, LandAir, LandFar, LandFlowers, LandGround, LandMid, nightOf, sceneOf, type Land, type Scene } from './Scenery';
import { sharedTilt, TiltSensor, TILT, TILT_DUST, TILT_MARGIN, tiltLayer, tiltShift, useTilt, type Tilt, type TiltDepth } from './tilt';

const TAU = Math.PI * 2;

export interface MeadowLayout {
  width: number;
  height: number;
  horizon: number;
  ground: number;
}

/** a land's evening light (src/story/regions.ts): the dusk sky top → horizon, the two hills, and which land */
export interface MeadowPalette {
  sky: [string, string, string];
  hillBack: string;
  hillFront: string;
  land?: string;
  /** far away only: the animal's habitat (src/feel/Scenery.tsx HABITATS; none = the savanna) */
  habitat?: string;
}
/** the channel banner's meadow at dusk (the prototype's look) */
export const DEFAULT_PALETTE: MeadowPalette = {
  sky: [ACCENTS.plum.soft, ACCENTS.rose.soft, ACCENTS.peach.soft],
  hillBack: MEADOW.hillBack,
  hillFront: MEADOW.hillFront,
};

type P = { layout: MeadowLayout; t: SharedValue<number>; night: SharedValue<number>; breathId: string };

/** colour stops at night 0, ½, 1 (the land's colours) and the sky's 0, 0.6, 1 / two-stop blends: positions for `lerpSk` */
const POS3 = [0, 0.5, 1];
const POS_SKY = [0, 0.6, 1];
const POS_MID = [0, 0.55, 1];
const POS2 = [0, 1];

function Tuft({ x, y, h, t, i, night, grass }: { x: number; y: number; h: number; t: SharedValue<number>; i: number; night: SharedValue<number>; grass: string }) {
  const d = useMemo(() => `M${-h * 0.35} 0 Q${-h * 0.3} ${-h * 0.6} ${-h * 0.5} ${-h} M0 0 Q0 ${-h * 0.7} ${h * 0.05} ${-h * 1.15} M${h * 0.35} 0 Q${h * 0.3} ${-h * 0.6} ${h * 0.55} ${-h * 0.9}`, [h]);
  const transform = useDerivedValue(() => {
    const g = gustAt(t.get() + i * 0.21, GUST);
    const deg = 5 * g + 1.2 * flutterAt(t.get() + i * 0.37, GUST) * g;
    return [{ translateX: x }, { translateY: y }, { rotate: (deg * Math.PI) / 180 }];
  });
  const stops = useMemo(() => [sk(rgba(grass, 0.55)), sk(rgba(eveningOf(grass), 0.55)), sk(rgba(nightOf(grass, 0.25), 0.55))], [grass]);
  const color = useDerivedValue(() => lerpSk(night.get(), POS3, stops));
  return (
    <Group transform={transform}>
      <Path path={d} color={color} style="stroke" strokeWidth={Math.max(2, h * 0.12)} strokeCap="round" />
    </Group>
  );
}

/** how far each layer travels when the camera rises into the sky (`lift` 0 → 1), as a fraction of the height */
export const LIFT = { stars: 0.25, aurora: 0.25, moon: 0.18, farClouds: 0.38, nearClouds: 0.62, ground: 0.82 } as const;
/** the nebula layers' rise and tilt, far → near */
const NEB_LIFT = [0.07, 0.12, 0.17, 0.23];
const NEB_TILT: TiltDepth[] = [0, 1, 2, 3].map((i) => ({ x: TILT.cosmos.x - 3 * i, y: TILT.cosmos.y - 2 * i, rot: TILT.cosmos.rot, zoom: TILT.cosmos.zoom }));

// skies (tokens and their mixes only): night at 0.6, deep night at 1, and the goodnight sky high above it all
const NIGHT = [INK.soft, mix(ACCENTS.plum.soft, ACCENTS.plum.DEFAULT, 0.35), mix(ACCENTS.plum.soft, ACCENTS.sky.soft, 0.5)] as const;
const DEEP = [mix(INK.deep, ACCENTS.plum.deep, 0.22), mix(INK.DEFAULT, ACCENTS.plum.DEFAULT, 0.3), mix(INK.soft, ACCENTS.plum.DEFAULT, 0.4)] as const;
const DREAM = [mix(INK.deep, ACCENTS.plum.deep, 0.3), mix(INK.DEFAULT, ACCENTS.sky.deep, 0.3), mix(ACCENTS.plum.deep, ACCENTS.rose.deep, 0.4)] as const;
const CLOUD = {
  // golden-lit tops and peach-pink undersides: the low sun shines up into them
  dusk: [rgba(mix(CREAM[50], ACCENTS.sun.tint, 0.6), 0.78), rgba(mix(ACCENTS.rose.soft, ACCENTS.peach.soft, 0.35), 0.62)],
  night: [rgba(mix(ACCENTS.plum.soft, ACCENTS.rose.soft, 0.3), 0.42), rgba(mix(ACCENTS.plum.DEFAULT, INK.DEFAULT, 0.4), 0.35)],
  dream: [rgba(mix(ACCENTS.rose.soft, ACCENTS.plum.soft, 0.5), 0.32), rgba(mix(ACCENTS.plum.DEFAULT, INK.deep, 0.45), 0.3)],
} as const;
const MIST_NIGHT = mix(ACCENTS.plum.soft, ACCENTS.rose.soft, 0.4);
const VIG_DUSK = mix(ACCENTS.plum.deep, INK.deep, 0.55);
const MIST_DUSK = mix(CREAM[50], ACCENTS.sun.tint, 0.6);
/** the stories' sky (Bob 2026-12-09, "very, very inviting"): a deeper top for depth and a luminous band at the horizon */
const DUSK_TOP = (c: string) => mix(c, ACCENTS.plum.DEFAULT, 0.16);
const DUSK_HORIZON = (c: string) => mix(c, ACCENTS.sun.tint, 0.6);
/** the afterglow at the horizon once the sun is down (night 0.6), and its last trace in the deep night */
const AFTERGLOW = mix(ACCENTS.rose.soft, ACCENTS.peach.soft, 0.3);
const DEEP_GLOW = mix(DEEP[2], ACCENTS.rose.deep, 0.25);
const SKY_POS = [0, 0.42, 0.8, 1];
const DREAM_POS = [0, 0.5, 1, 1];
// the horizon's glow behind the hills: golden at dusk, rose afterglow, a faint plum shimmer at night
const HGLOW = {
  dusk: [rgba(ACCENTS.sun.tint, 0.9), rgba(ACCENTS.peach.soft, 0.5), rgba(ACCENTS.rose.soft, 0)],
  mid: [rgba(AFTERGLOW, 0.75), rgba(ACCENTS.rose.soft, 0.35), rgba(ACCENTS.plum.soft, 0)],
  night: [rgba(ACCENTS.plum.soft, 0.35), rgba(ACCENTS.plum.DEFAULT, 0.14), rgba(ACCENTS.plum.DEFAULT, 0)],
} as const;
// the light on the meadow: warm sun from the right at dusk, rose in the afterglow, cool moonlight from the left
const WASH = {
  dusk: [rgba(ACCENTS.sun.tint, 0.5), rgba(mix(ACCENTS.peach.soft, ACCENTS.rose.soft, 0.4), 0.22), rgba(ACCENTS.peach.soft, 0.04)],
  mid: [rgba(ACCENTS.rose.soft, 0.36), rgba(mix(ACCENTS.rose.soft, ACCENTS.plum.soft, 0.5), 0.2), rgba(ACCENTS.plum.soft, 0.06)],
  night: [rgba(ACCENTS.plum.soft, 0.3), rgba(ACCENTS.plum.soft, 0.16), rgba(ACCENTS.plum.DEFAULT, 0.06)],
} as const;
const CLOUD_GLOW = [rgba(mix(ACCENTS.sun.tint, ACCENTS.peach.soft, 0.3), 0.38), rgba(ACCENTS.rose.soft, 0.3), rgba(ACCENTS.plum.tint, 0.16)] as const;
const FIREFLY = [rgba(CREAM[50], 1), rgba(mix(ACCENTS.sun.soft, ACCENTS.peach.soft, 0.3), 0.6), rgba(ACCENTS.sun.soft, 0)];
const FIREFLY_POS = [0, 0.18, 1];
const BOKEH = [rgba(ACCENTS.rose.tint, 0.32), rgba(mix(ACCENTS.rose.tint, ACCENTS.sun.tint, 0.5), 0.22), rgba(ACCENTS.sun.tint, 0)];
const BOKEH_POS = [0, 0.72, 1];
const BANK = [rgba(mix(ACCENTS.plum.soft, ACCENTS.rose.soft, 0.35), 0.95), rgba(mix(ACCENTS.plum.DEFAULT, INK.DEFAULT, 0.35), 0.97)];
// the same colours as Skia numbers, for the shared-value props (no CSS parsing every frame; see color.ts)
const skList = (l: readonly string[]) => l.map(sk);
const HGLOW_SK = { dusk: skList(HGLOW.dusk), mid: skList(HGLOW.mid), night: skList(HGLOW.night) };
const WASH_SK = { dusk: skList(WASH.dusk), mid: skList(WASH.mid), night: skList(WASH.night) };
const CLOUD_GLOW_SK = skList(CLOUD_GLOW);
const CLOUD_SK = { dusk: skList(CLOUD.dusk), night: skList(CLOUD.night), dream: skList(CLOUD.dream) };
const BANK_SK = skList(BANK);
const MIST_SK = { clear: [sk(rgba(MIST_DUSK, 0)), sk(rgba(MIST_NIGHT, 0))], mid: [sk(rgba(MIST_DUSK, 0.55)), sk(rgba(MIST_NIGHT, 0.4))] };
const VIG_SK = { a: [sk(rgba(VIG_DUSK, 0.08)), sk(rgba(INK.deep, 0.08))], b: [sk(rgba(VIG_DUSK, 0.5)), sk(rgba(INK.deep, 0.5))], clear: sk(rgba(INK.deep, 0)) };

/** a layer's offset: the camera lift (fraction of H) and the tilt parallax (tilt.tsx `TILT`) */
function useShift(W: number, H: number, lift: SharedValue<number> | undefined, range: number, tilt: SharedValue<Tilt>, d: TiltDepth) {
  return useDerivedValue(() => tiltLayer(tilt.get(), d, W, H, 0, (lift ? lift.get() : 0) * range * H));
}

type MeadowProps = P & {
  palette?: MeadowPalette;
  /** the camera rising into the sky (0 meadow … 1 high sky): the goodnight ending */
  lift?: SharedValue<number>;
  /** the goodnight sky: a taller sky, every deep-sky layer, glows, sparkles, a falling star and a cloud bank */
  dream?: boolean;
  /** the goodnight reveal (0 → 1 over the rise and the first seconds after it): the deep sky blooms in layer by layer */
  reveal?: SharedValue<number>;
  /** local time for the falling star's schedule (dream) */
  skyT?: SharedValue<number>;
  onTwinkle?: () => void;
  onFall?: () => void;
  /** tonight's goodnight sky (skyMood.ts): with `dream`, the mood's sky replaces the generic deep sky */
  sky?: SkyPlan;
  /** the goodnight rise's start and length (local seconds), for the sky's reveal beats */
  rise?: { at: number; dur: number };
  /** low-power mode: fewer layers and particles */
  lite?: boolean;
};

const LANDS: Land[] = ['meadow', 'farm', 'forest', 'winter', 'sea', 'faraway'];
/** the saturated hue each land's (or habitat's) hills keep through the night */
const LAND_HUE: Record<Scene, string> = {
  meadow: ACCENTS.leaf.DEFAULT,
  farm: ACCENTS.leaf.DEFAULT,
  forest: ACCENTS.leaf.deep,
  winter: ACCENTS.sky.DEFAULT,
  sea: mix(ACCENTS.peach.DEFAULT, ACCENTS.rose.DEFAULT, 0.3),
  faraway: ACCENTS.peach.DEFAULT,
  eucalyptus: mix(ACCENTS.peach.DEFAULT, ACCENTS.leaf.DEFAULT, 0.25),
  // the green habitats lean teal, so their night (hue + plum) stays blue-violet instead of grey
  bamboo: mix(ACCENTS.leaf.DEFAULT, ACCENTS.sky.DEFAULT, 0.45),
  rainforest: mix(ACCENTS.leaf.deep, ACCENTS.sky.DEFAULT, 0.4),
  lagoon: mix(ACCENTS.peach.DEFAULT, ACCENTS.rose.DEFAULT, 0.5),
  prehistoric: mix(ACCENTS.leaf.DEFAULT, ACCENTS.sky.DEFAULT, 0.5),
};

export function DuskMeadow({ layout, t, night, breathId, palette = DEFAULT_PALETTE, lift, dream, reveal, skyT, onTwinkle, onFall, sky, rise, lite }: MeadowProps) {
  const pal = palette;
  const land: Land = LANDS.includes(pal.land as Land) ? (pal.land as Land) : 'meadow';
  const scene = sceneOf(land, pal.habitat);
  const { width: W, height: H, horizon, ground } = layout;
  const short = Math.min(W, H);
  const sun = { x: W * 0.84, y: Math.min(horizon - H * 0.1, H * 0.24) };
  const moonSize = short * 0.22;
  const moon = { x: W * 0.32, y: H * 0.11 };
  const { tilt, on: tiltOn } = useTilt();

  const hills = useMemo(() => {
    const far = Skia.Path.MakeFromSVGString(
      `M${-W * 0.05} ${horizon + H * 0.01} C${W * 0.2} ${horizon - H * 0.075} ${W * 0.6} ${horizon - H * 0.02} ${W * 1.05} ${horizon - H * 0.06} L${W * 1.05} ${H + 48} L${-W * 0.05} ${H + 48} Z`,
    )!;
    const back = Skia.Path.MakeFromSVGString(
      `M${-W * 0.05} ${horizon + H * 0.02} C${W * 0.25} ${horizon - H * 0.05} ${W * 0.55} ${horizon - H * 0.035} ${W * 1.05} ${horizon + H * 0.01} L${W * 1.05} ${H + 48} L${-W * 0.05} ${H + 48} Z`,
    )!;
    const front = Skia.Path.MakeFromSVGString(
      `M${-W * 0.05} ${ground + H * 0.03} C${W * 0.3} ${ground - H * 0.025} ${W * 0.7} ${ground - H * 0.02} ${W * 1.05} ${ground + H * 0.035} L${W * 1.05} ${H + 48} L${-W * 0.05} ${H + 48} Z`,
    )!;
    return { far, back, front };
  }, [W, H, horizon, ground]);

  const tufts = useMemo(() => {
    const n = Math.max(6, Math.round(W / 70));
    return Array.from({ length: n }, (_, i) => ({
      x: ((i + 0.5) / n) * W + ((i * 37) % 23) - 11,
      y: ground + H * 0.06 + ((i * 53) % 5) * H * 0.012,
      h: short * (0.03 + ((i * 29) % 3) * 0.007),
    }));
  }, [W, H, ground, short]);
  // more grass further down the ground for the grassy lands (the near ground is part of the scene too)
  const lowTufts = useMemo(() => {
    const n = Math.max(6, Math.round(W / 60));
    return Array.from({ length: n * 2 }, (_, i) => ({
      x: ((i % n) + 0.5 + 0.4 * Math.sin(i * 7.3)) * (W / n),
      y: ground + H * (0.16 + 0.12 * Math.floor(i / n) + 0.05 * Math.abs(Math.sin(i * 3.7))),
      h: short * (0.034 + 0.012 * Math.abs(Math.sin(i * 5.1))),
    }));
  }, [W, H, ground, short]);
  const starBand = useMemo<[number, number]>(() => (dream ? [-H * LIFT.stars, horizon * 0.85] : [0, horizon * 0.8]), [dream, H, horizon]);
  const farBand = useMemo<[number, number]>(() => (dream ? [-H * LIFT.farClouds, horizon * 0.6] : [horizon * 0.15, horizon * 0.6]), [dream, H, horizon]);
  const nearBand = useMemo<[number, number]>(() => (dream ? [-H * LIFT.nearClouds, horizon * 0.5] : [horizon * 0.22, horizon * 0.55]), [dream, H, horizon]);

  const p = useDerivedValue(() => (lift ? lift.get() : 0));
  // ambient motion on slot clocks (slots.ts) and, once `night` rests, only the layers it can show (settled.ts)
  const slots = useSlots(t);
  const nv = useSettledNight(night);
  const tall = dream ? LIFT.stars : 0;

  // ── the sky: a three-stop gradient, dusk → night → deep night (→ the dream sky), drifting slowly ─────────────
  const breath = useDerivedValue(() => worldBreath(breathId, t.get()));
  const mood = dream && sky ? sky : null;
  const rest = dream ? null : nv;
  const sunOn = rest === null || rest < 0.75; // sunVis = 1 − smooth(0.25, 0.75, night)
  const moonOn = rest === null || rest > 0.45; // moonVis = smooth(0.45, 0.95, night)
  const twinkleOn = rest === null || rest > 0.3; // starsOpacity = smooth(0.3, 0.8, night) …
  const farStarsOn = rest === null || rest > 0.35; // … farStarsVis = smooth(0.35, 0.8, night) …
  const spikeOn = rest === null || rest > 0.62; // … spikeVis = 0.7 · smooth(0.62, 1, night)
  const dreamSky = mood ? mood.palette.sky : DREAM;
  const [duskTop, duskHorizon] = useMemo(() => [DUSK_TOP(pal.sky[0]), DUSK_HORIZON(pal.sky[2])], [pal]);
  // the sky's colour stops as Skia numbers, converted once (no CSS strings parsed per frame)
  const skyStops = useMemo(
    () => ({
      top: [duskTop, NIGHT[0], DEEP[0]].map(sk),
      mid: [pal.sky[1], NIGHT[1], DEEP[1]].map(sk),
      low: [pal.sky[2], NIGHT[2], DEEP[2]].map(sk),
      glow: [duskHorizon, AFTERGLOW, DEEP_GLOW].map(sk),
      lean: [ACCENTS.rose.tint, ACCENTS.plum.soft, mix(ACCENTS.plum.DEFAULT, ACCENTS.rose.deep, 0.3)].map(sk),
      dream: dreamSky.map(sk),
    }),
    [pal, duskTop, duskHorizon, dreamSky],
  );
  const skyColors = useDerivedValue(() => {
    const n = night.get();
    const b = breath.get();
    const q = p.get();
    const S = skyStops;
    const top = lerpSk(n, POS_SKY, S.top);
    const mid = lerpSk(n, POS_SKY, S.mid);
    const low = lerpSk(n, POS_SKY, S.low);
    const glow = lerpSk(n, POS_SKY, S.glow);
    // the hue drifts a little with the breath: the middle leans towards rose and back
    const midB = lerpSk(0.5 + 0.5 * b, POS2, [mid, lerpSk(n, POS_SKY, S.lean)]);
    if (q <= 0) return [top, midB, low, glow];
    const to = S.dream;
    return [lerpSk(q, POS2, [top, to[0]!]), lerpSk(q, POS2, [midB, to[1]!]), lerpSk(q, POS2, [low, to[2]!]), lerpSk(q, POS2, [glow, to[2]!])];
  });
  // the four stops sit at SKY_POS in the stories and become the old even three-stop sky as the camera rises (dream)
  const skyPos = useDerivedValue(() => {
    const q = p.get();
    return SKY_POS.map((v, k) => v + (DREAM_POS[k]! - v) * q);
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
  const beams = useDerivedValue(() => moonGlow.get() * (1 - 0.7 * p.get()));
  const moonRise = useDerivedValue(() => (1 - night.get()) * short * 0.08);
  const moonY = useDerivedValue(() => moon.y + moonRise.get());
  const starsOpacity = useDerivedValue(() => smooth(0.3, 0.8, night.get()) * (0.85 + 0.15 * breath.get()));
  const mistOpacity = useDerivedValue(() => (0.55 + 0.25 * breath.get()) * (1 - 0.6 * smooth(0.5, 1, night.get())));
  const dreamVis = useDerivedValue(() => smooth(0.15, 0.9, p.get()));
  // the deep sky comes out step by step as the animals fall asleep (night ≈ 0.33 → 0.59 → 0.86 → 1) and, on the
  // goodnight rise, the remaining layers reveal one by one (revealAt)
  // dream (goodnight): the sky starts sparse — the moon, a few stars, a hint of mist — and the rest blooms in on the
  // rise and in the seconds after it, one layer after another
  const r = useDerivedValue(() => (reveal ? reveal.get() : p.get()));
  const D = !!dream;
  const farStarsVis = useDerivedValue(() => (D ? 0.25 + 0.75 * revealAt(r.get(), 1, 7) : smooth(0.35, 0.8, night.get())));
  const nebVis = [0, 1, 2, 3].map((i) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks -- a fixed list, same hooks every render
    useDerivedValue(() => {
      if (D) return i === 0 ? 0.3 + 0.4 * revealAt(r.get(), 0, 7) : revealAt(r.get(), i, 7);
      return i < 3 ? smooth(0.42 + 0.08 * i, 0.95, night.get()) * (0.7 + 0.1 * i) : 0;
    }),
  );
  const cycleVis = useDerivedValue(() => smooth(0.6, 1, night.get()));
  const milkyVis = useDerivedValue(() => (D ? 0.15 + 0.6 * revealAt(r.get(), 2, 7) : smooth(0.55, 1, night.get()) * 0.8));
  const clusterVis = useDerivedValue(() => (D ? revealAt(r.get(), 4, 7) : smooth(0.75, 1, night.get()) * 0.6));
  const spikeVis = useDerivedValue(() => (D ? revealAt(r.get(), 3, 7) : 0.7 * smooth(0.62, 1, night.get())));
  const heroVis = useDerivedValue(() => revealAt(r.get(), 5, 7));
  const galaxyVis = useDerivedValue(() => (D ? revealAt(r.get(), 4, 7) : smooth(0.7, 1, night.get())) * 0.9);
  const raysVis = useDerivedValue(() => moonVis.get() * (D ? 0.2 + 0.8 * revealAt(r.get(), 2, 7) : 0.3 * smooth(0.7, 1, night.get())));
  const auroraVis = useDerivedValue(() => (D ? revealAt(r.get(), 6, 7) : smooth(0.8, 1, night.get()) * 0.7));
  const dustVis = useDerivedValue(() => revealAt(r.get(), 6, 7));
  const glowVis = useDerivedValue(() => revealAt(r.get(), 1, 7));
  // the stories' sky has its own touch of magic (Bob, 2026-12-09: "too plain while it is not dark yet"): soft pastel
  // glows and drifting sparkles at dusk that quieten as the night deepens, and magic dust that answers the tilt
  const duskGlowVis = useDerivedValue(() => 0.75 - 0.4 * smooth(0, 1, night.get()));
  const duskDustVis = useDerivedValue(() => 1 - 0.35 * smooth(0.4, 1, night.get()));
  const fallOn = useDerivedValue(() => smooth(0.85, 1, p.get()) * night.get());
  // the horizon glow, the light on the meadow, the first stars, fireflies and bokeh (stories only, never the dream)
  const hGlowColors = useDerivedValue(() => {
    const n = night.get();
    return [0, 1, 2].map((k) => lerpSk(n, POS_MID, [HGLOW_SK.dusk[k]!, HGLOW_SK.mid[k]!, HGLOW_SK.night[k]!]));
  });
  const hGlowVis = useDerivedValue(() => (0.85 + 0.15 * breath.get()) * (1 - p.get()));
  const hGlowC = useDerivedValue(() => vec(sun.x - W * 0.25 * smooth(0.2, 1, night.get()), horizon));
  const washColors = useDerivedValue(() => {
    const n = night.get();
    return [0, 1, 2].map((k) => lerpSk(n, POS_MID, [WASH_SK.dusk[k]!, WASH_SK.mid[k]!, WASH_SK.night[k]!]));
  });
  // the light comes from the sun (right) and swings to the moon (left) as the night deepens
  const washC = useDerivedValue(() => vec(sun.x + (moon.x - sun.x) * smooth(0.3, 0.9, night.get()), horizon - H * 0.04));
  const cloudGlow = useDerivedValue(() => lerpSk(night.get(), POS_MID, CLOUD_GLOW_SK));
  const firstStarsVis = useDerivedValue(() => 0.75 + 0.25 * smooth(0.3, 1, night.get()));
  const fireflyVis = useDerivedValue(() => 0.35 + 0.65 * smooth(0.15, 0.6, night.get()));
  const bokehVis = useDerivedValue(() => 1 - 0.7 * smooth(0.3, 1, night.get()));
  const cloudColors = useDerivedValue(() => {
    const n = night.get();
    const q = p.get();
    return [0, 1].map((k) => lerpSk(q, POS2, [lerpSk(n, POS2, [CLOUD_SK.dusk[k]!, CLOUD_SK.night[k]!]), CLOUD_SK.dream[k]!]));
  });
  const bankColors = useDerivedValue(() => BANK_SK);

  // hills: the land's own colours, cooler in the evening, plum-tinted at night; the far hill fades into the sky
  const hillCols = useMemo(() => {
    const backLow = pal === DEFAULT_PALETTE ? ACCENTS.leaf.soft : mix(pal.hillBack, ACCENTS.leaf.soft, 0.5);
    const air = (c: string, k: number) => mix(c, pal.sky[2], k);
    // the evening keeps (even deepens) the land's hue; the night leans it to plum and ink, never to grey
    const hue = LAND_HUE[scene];
    const tri = (c: string, k: number) => [c, mix(eveningOf(c), hue, 0.3), mix(mix(hue, ACCENTS.plum.DEFAULT, 0.42), INK.deep, k)] as const;
    return {
      far: [tri(air(pal.hillBack, 0.55), 0.55), tri(air(backLow, 0.45), 0.55)],
      back: [tri(pal.hillBack, 0.45), tri(backLow, 0.52)],
      front: [tri(pal.hillFront, 0.3), tri(pal.hillBack, 0.4), tri(mix(pal.hillBack, hue, 0.3), 0.48)],
      nightAir: mix(nightOf(pal.hillBack, 0.5), DEEP[2], 0.45),
    };
  }, [pal, scene]);
  const hillSk = useMemo(() => {
    const tri3 = (c: readonly string[]) => c.map(sk);
    return {
      far: [[hillCols.far[0]![0], hillCols.far[0]![1], hillCols.nightAir].map(sk), tri3(hillCols.far[1]!)],
      back: [tri3(hillCols.back[0]!), tri3(hillCols.back[1]!)],
      front: [tri3(hillCols.front[0]!), tri3(hillCols.front[1]!), tri3(hillCols.front[2]!)],
    };
  }, [hillCols]);
  const farColors = useDerivedValue(() => {
    const n = night.get();
    return [lerpSk(n, POS3, hillSk.far[0]!), lerpSk(n, POS3, hillSk.far[1]!)];
  });
  const backColors = useDerivedValue(() => {
    const n = night.get();
    return [lerpSk(n, POS3, hillSk.back[0]!), lerpSk(n, POS3, hillSk.back[1]!)];
  });
  const frontColors = useDerivedValue(() => {
    const n = night.get();
    return [lerpSk(n, POS3, hillSk.front[0]!), lerpSk(n, POS3, hillSk.front[1]!), lerpSk(n, POS3, hillSk.front[2]!)];
  });
  const mistColors = useDerivedValue(() => {
    const n = night.get();
    const clear = lerpSk(n, POS2, MIST_SK.clear);
    return [clear, lerpSk(n, POS2, MIST_SK.mid), clear];
  });

  // the three hills' blurred fills, drawn once per night step into images (bake.tsx); live while `night` moves or in the dream
  const hillKey = [dream ? 'x' : nv, W, H, horizon, ground, scene, pal.hillBack, pal.hillFront, pal.sky[2]].join();
  const hillBake = useMemo(() => {
    if (dream || nv === null) return null;
    const mk = (path: ReturnType<typeof Skia.Path.Make>, y0: number, y1: number, cols: number[], blur: number) => ({
      rect: grow(path.getBounds(), 16),
      element: (
        <Path path={path}>
          <LinearGradient start={vec(0, y0)} end={vec(0, y1)} colors={cols} />
          <BlurMask blur={blur} style="normal" />
        </Path>
      ),
    });
    const at = (c: readonly number[]) => lerpSk(nv, POS3, c);
    return {
      far: mk(hills.far, horizon - H * 0.08, horizon + H * 0.1, [at(hillSk.far[0]!), at(hillSk.far[1]!)], 4),
      back: mk(hills.back, horizon - H * 0.05, H, [at(hillSk.back[0]!), at(hillSk.back[1]!)], 2.5),
      front: mk(hills.front, ground - H * 0.03, H, [at(hillSk.front[0]!), at(hillSk.front[1]!), at(hillSk.front[2]!)], 2),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `hillKey` stands for the inputs
  }, [hillKey]);
  const none = { x: 0, y: 0, width: 1, height: 1 };
  const farImg = useBaked(hillBake?.far.element ?? null, hillBake?.far.rect ?? none, hillKey);
  const backImg = useBaked(hillBake?.back.element ?? null, hillBake?.back.rect ?? none, hillKey);
  const frontImg = useBaked(hillBake?.front.element ?? null, hillBake?.front.rect ?? none, hillKey);

  // ── depth: the camera lift and the tilt parallax per layer ──────────────────────────────────────────────
  const nebT = NEB_LIFT.map((r, i) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks -- a fixed list, same hooks every render
    useShift(W, H, lift, r, tilt, NEB_TILT[i]!),
  );
  const milkyT = useShift(W, H, lift, 0.12, tilt, TILT.cosmos);
  const auroraT = useShift(W, H, lift, LIFT.aurora, tilt, TILT.farClouds);
  const starsT = useShift(W, H, lift, LIFT.stars, tilt, TILT.stars);
  // the moon's glow leans with the tilt a little further than the moon (its light on the glass)
  const moonGlowC = useDerivedValue(() => {
    const k = tilt.get();
    return vec(moon.x - k.x * TILT.moonGlow.x, moonY.get() + k.y * TILT.moonGlow.y);
  });
  // the moon also grows a little as we rise towards it
  const moonT = useDerivedValue(() => {
    const s = tiltShift(tilt.get(), TILT.moon);
    const q = p.get();
    const cy = moonY.get() + q * LIFT.moon * H;
    return [{ translateX: s.x + moon.x }, { translateY: s.y + cy }, { scale: 1 + 0.3 * smooth(0, 1, q) }, { translateX: -moon.x }, { translateY: -moonY.get() }];
  });
  const farT = useShift(W, H, lift, LIFT.farClouds, tilt, TILT.farClouds);
  const nearT = useShift(W, H, lift, LIFT.nearClouds, tilt, TILT.nearClouds);
  const glowT = useShift(W, H, undefined, 0, tilt, TILT.glow);
  const farHillT = useShift(W, H, lift, LIFT.ground, tilt, TILT.farHill);
  const backT = useShift(W, H, lift, LIFT.ground, tilt, TILT.backHill);
  const mistT = useShift(W, H, lift, LIFT.ground, tilt, TILT.mist);
  // the front hill moves a little WITH the tilt (the sky against it): the scene pivots round the characters' plane
  const groundT = useShift(W, H, lift, LIFT.ground, tilt, TILT.frontHill);
  // the star fields are drawn wider than the screen, so the tilt never shows an empty strip at a side
  const SW = W + 2 * TILT_MARGIN;
  const wide = useMemo(() => [{ translateX: -TILT_MARGIN }], []);
  const nebN = dream ? NEBULA_LAYERS.length : 3;
  const grassy = land === 'meadow' || land === 'farm' || isFaraway(scene);

  return (
    <Group>
      {tiltOn ? <TiltSensor tilt={tilt} /> : null}
      <Rect x={-16} y={-16} width={W + 32} height={H + 32}>
        <LinearGradient start={skyStart} end={skyEnd} colors={skyColors} positions={skyPos} />
      </Rect>
      {mood ? (
        <GoodnightSky part="back" W={W} H={H} plan={mood} t={t} tau={skyT ?? t} lift={lift ?? p} tilt={tilt} lite={!!lite} rise={rise ?? { at: 2.6, dur: 11 }} onTwinkle={onTwinkle} onFall={onFall} />
      ) : (
        <>
        <Group transform={glowT}>
          <SkyGlow W={W} H={H} t={t} vis={dream ? glowVis : duskGlowVis} breathId={breathId} slots={slots} />
        </Group>

        {/* the deep sky (nebulae, colour cycling, the Milky Way) is the goodnight's reward only (Bob, 2026-12-09):
            the stories keep a calm dusk-to-night sky with stars and the moon */}
        {D ? (
          <>
            <Group layer>
              {Array.from({ length: nebN }, (_, i) => (
                <Group key={i} transform={nebT[i]}>
                  <NebulaLayer i={i} W={W} H={H} tall={tall} t={t} vis={nebVis[i]!} />
                </Group>
              ))}
              <ColorCycle W={W} H={H} tall={tall} t={t} vis={cycleVis} />
            </Group>
            <Group transform={milkyT}>
              <Group transform={wide}>
                <MilkyWay W={SW} H={H} tall={tall} t={t} vis={milkyVis} />
              </Group>
            </Group>
          </>
        ) : null}

        {/* stars in depth: a far field, clusters with bloom, galaxies, spiked and hero stars, single twinkles */}
        <Group transform={starsT}>
          <Group transform={wide}>
            {farStarsOn ? <FarStars W={SW} H={H} tall={tall} vis={farStarsVis} n={Math.round(((dream ? 140 : 90) * SW) / W)} /> : null}
            {twinkleOn ? <TwinkleStars W={SW} band={starBand} n={Math.round(((dream ? 36 : 18) * SW) / W)} seed={3} t={dream ? t : slots[0]!} vis={starsOpacity} short={short} slot={dream ? 2.2 : 2.8} onTwinkle={onTwinkle} /> : null}
          </Group>
          {D ? <Clusters W={W} H={H} tall={tall} t={t} vis={clusterVis} /> : null}
          {D ? <Galaxies W={W} H={H} tall={tall} t={t} vis={galaxyVis} /> : null}
          {spikeOn ? <SpikeStars W={W} H={H} tall={tall} t={t} vis={spikeVis} n={D ? 5 : 3} /> : null}
          {dream ? <SpikeStars W={W} H={H} tall={tall} t={t} vis={heroVis} n={2} heroes={2} seed={83} /> : null}
          {D ? null : <FirstStars W={W} H={H} t={t} vis={firstStarsVis} n={lite ? 3 : 5} slots={slots} />}
        </Group>

        {/* the sun: a warm radial glow and a soft disc, sinking behind the hill */}
        {sunOn ? (
          <Circle c={sunC} r={short * 0.62} opacity={sunGlow}>
            <RadialGradient c={sunC} r={short * 0.62} colors={[rgba(ACCENTS.sun.tint, 0.95), rgba(ACCENTS.peach.soft, 0.45), rgba(ACCENTS.rose.soft, 0)]} />
          </Circle>
        ) : null}
        {D ? null : (
          <Group opacity={hGlowVis}>
            <Group transform={[{ translateY: horizon }, { scaleY: 0.34 }, { translateY: -horizon }]}>
              <Circle c={hGlowC} r={W * 1.05}>
                <RadialGradient c={hGlowC} r={W * 1.05} colors={hGlowColors} />
              </Circle>
            </Group>
          </Group>
        )}
        {sunOn ? (
          <>
            <Circle c={sunC} r={short * 0.085} color={ACCENTS.sun.soft} opacity={sunVis}>
              <BlurMask blur={short * 0.012} style="normal" />
            </Circle>
            <Circle c={sunC} r={short * 0.06} color={ACCENTS.sun.tint} opacity={sunVis}>
              <BlurMask blur={short * 0.02} style="normal" />
            </Circle>
            <Circle c={sunC} r={short * 0.2} opacity={sunGlow} blendMode="plus">
              <RadialGradient c={sunC} r={short * 0.2} colors={[rgba(ACCENTS.sun.tint, 0.55), rgba(ACCENTS.sun.soft, 0.22), rgba(ACCENTS.peach.soft, 0)]} />
            </Circle>
            {[0, 1, 2, 3, 4].map((i) => (
              <Ray key={i} i={i} n={5} from={sun} len={Math.hypot(W, H) * 0.95} spread={1.3} color={CREAM[50]} vis={sunVis} t={slotOf(slots, t, i)} breathId={breathId} />
            ))}
          </>
        ) : null}

        {/* the moon: god-rays through the mist, a bloom, moonbeams, the channel's sleepy crescent that peeks */}
        {moonOn ? (
        <Group transform={moonT}>
          {D ? <GodRays cx={moon.x} cy={moonY} size={Math.max(W, H) * 1.1} t={t} vis={raysVis} /> : null}
          <Circle c={moonGlowC} r={moonSize * 1.8} opacity={moonGlow} blendMode="plus">
            <RadialGradient c={moonGlowC} r={moonSize * 1.8} colors={[rgba(ACCENTS.sun.tint, 0.45), rgba(ACCENTS.rose.soft, 0.14), rgba(ACCENTS.plum.soft, 0)]} />
          </Circle>
          {[0, 1, 2].map((i) => (
            <Ray key={i} i={i} n={3} from={moon} len={Math.hypot(W, H) * 0.8} spread={0.5} color={ACCENTS.plum.tint} vis={beams} t={dream ? t : slotOf(slots, t, i)} breathId={breathId} flip />
          ))}
          <SleepyMoon x={moon.x} y={moonY} size={moonSize} t={t} vis={moonVis} />
        </Group>
        ) : null}

        {/* an aurora curtain over the far horizon (behind the hills in the evening, above the cloud bank at the end) */}
        {D ? (
          <Group transform={auroraT}>
            <AuroraCurtain W={W} H={H} y={horizon + H * 0.01} t={t} vis={auroraVis} />
          </Group>
        ) : null}

        {/* clouds: two depths drifting at their own pace */}
        <Group transform={farT}>
          <CloudLayer W={W} H={H} t={t} seed={7} n={dream ? 6 : 3} band={farBand} size={[0.32, 0.48]} speed={0.006} colors={cloudColors} breathId={breathId} glow={D ? undefined : cloudGlow} slots={dream ? undefined : slots} />
        </Group>
        <Sparkles W={W} H={H} t={t} vis={dream ? dustVis : duskDustVis} n={dream ? 10 : 9} slots={dream ? undefined : slots} />
        {D ? null : (
          <Group transform={glowT}>
            <Floaters W={W} t={t} vis={bokehVis} n={lite ? 3 : 6} seed={57} band={[H * 0.08, horizon * 0.95]} size={[short * 0.045, short * 0.09]} colors={BOKEH} positions={BOKEH_POS} wander={short * 0.05} pulse={[7, 11]} blend="screen" slots={slots} />
          </Group>
        )}
        {lite ? null : <TiltGlints W={W} H={H} t={t} slots={dream ? undefined : slots} tilt={tilt} vis={dream ? dustVis : duskDustVis} n={dream ? 14 : 18} px={TILT_DUST} />}
        <Group transform={nearT} opacity={0.85}>
          <CloudLayer W={W} H={H} t={t} seed={13} n={dream ? 4 : 2} band={nearBand} size={[0.55, 0.8]} speed={0.011} colors={cloudColors} breathId={breathId} glow={D || lite ? undefined : cloudGlow} slots={dream ? undefined : slots} />
        </Group>
        {dream ? <ShootingStar W={W} H={H} t={skyT ?? t} active={fallOn} onFall={onFall} /> : null}
        </>
      )}

      {/* hills in atmospheric perspective: far (into the sky), back, mist, front; each land's signature between */}
      <Group transform={farHillT}>
        {farImg && hillBake ? (
          <BakedImage image={farImg} rect={hillBake.far.rect} />
        ) : (
          <Path path={hills.far}>
            <LinearGradient start={vec(0, horizon - H * 0.08)} end={vec(0, horizon + H * 0.1)} colors={farColors} />
            <BlurMask blur={4} style="normal" />
          </Path>
        )}
        <LandFar land={scene} layout={layout} t={t} night={night} />
      </Group>
      <Group transform={backT}>
        {backImg && hillBake ? (
          <BakedImage image={backImg} rect={hillBake.back.rect} />
        ) : (
          <Path path={hills.back}>
            <LinearGradient start={vec(0, horizon - H * 0.05)} end={vec(0, H)} colors={backColors} />
            <BlurMask blur={2.5} style="normal" />
          </Path>
        )}
        <LandMid land={scene} layout={layout} t={t} night={night} />
      </Group>
      <Group transform={mistT}>
        <Rect x={-16} y={horizon - H * 0.07} width={W + 32} height={H * 0.16} opacity={mistOpacity}>
          <LinearGradient start={vec(0, horizon - H * 0.07)} end={vec(0, horizon + H * 0.09)} colors={mistColors} />
        </Rect>
      </Group>
      <Group transform={groundT}>
        {frontImg && hillBake ? (
          <BakedImage image={frontImg} rect={hillBake.front.rect} />
        ) : (
          <Path path={hills.front}>
            <LinearGradient start={vec(0, ground - H * 0.03)} end={vec(0, H)} colors={frontColors} />
            <BlurMask blur={2} style="normal" />
          </Path>
        )}
        <LandGround land={scene} layout={layout} t={t} night={night} />
        {D ? null : (
          <Group clip={hills.back}>
            <Rect x={-16} y={horizon - H * 0.08} width={W + 32} height={H - horizon + H * 0.1}>
              <RadialGradient c={washC} r={Math.hypot(W, H) * 0.75} colors={washColors} />
            </Rect>
          </Group>
        )}
        {(grassy ? [...tufts, ...lowTufts] : tufts).map((tf, i) => (
          <Tuft key={i} i={i} t={slotOf(slots, t, i)} night={night} grass={GRASS[scene]} {...tf} />
        ))}
        <LandFlowers land={scene} layout={layout} t={t} night={night} slots={slots} />
        <LandAir land={scene} layout={layout} t={t} night={night} slots={slots} rest={rest} />
        {D ? null : (
          <Floaters W={W} t={t} vis={fireflyVis} n={lite ? 5 : 10} seed={31} band={[horizon - H * 0.03, H * 0.9]} size={[short * 0.022, short * 0.036]} colors={FIREFLY} positions={FIREFLY_POS} wander={short * 0.06} slots={slots} />
        )}
      </Group>
      {mood ? <GoodnightSky part="front" W={W} H={H} plan={mood} t={t} tau={skyT ?? t} lift={lift ?? p} tilt={tilt} lite={!!lite} rise={rise ?? { at: 2.6, dur: 11 }} onTwinkle={onTwinkle} onFall={onFall} /> : dream ? <CloudBank W={W} H={H} t={t} opacity={dreamVis} colors={bankColors} /> : null}
    </Group>
  );
}

/** A soft vignette over everything (drawn last): the edges sink into ink, more as the night deepens. */
export function Vignette({ layout, night }: { layout: MeadowLayout; night: SharedValue<number> }) {
  const { width: W, height: H } = layout;
  const opacity = useDerivedValue(() => 0.4 + 0.6 * night.value);
  // a plum-tinted edge in the evening (an ink one made the dusk look muddy), the original ink at full night
  const colors = useDerivedValue(() => {
    const n = night.value;
    return [VIG_SK.clear, lerpSk(n, POS2, VIG_SK.a), lerpSk(n, POS2, VIG_SK.b)];
  });
  return (
    <Group>
      <Rect x={0} y={0} width={W} height={H} opacity={opacity}>
        <RadialGradient
          c={vec(W / 2, H * 0.48)}
          r={Math.hypot(W, H) * 0.62}
          colors={colors}
          positions={[0, 0.55, 1]}
        />
      </Rect>
      <GlassSheen W={W} H={H} night={night} />
    </Group>
  );
}

const SHEEN = ['rgba(255, 252, 246, 0)', 'rgba(255, 252, 246, 0.55)', 'rgba(255, 252, 246, 1)', 'rgba(255, 252, 246, 0.55)', 'rgba(255, 252, 246, 0)'];
const SHEEN_POS = [0, 0.4, 0.5, 0.6, 1];

/**
 * The screen as a pane of glass (Bob 2026-12-09): a faint diagonal reflection over the whole scene, characters too,
 * that slides across as the phone tilts either way and fades when it is held still — with the sky moving behind and
 * the front hill moving the other way it reads as looking through a window into another world.
 */
function GlassSheen({ W, H, night }: { W: number; H: number; night: SharedValue<number> }) {
  const tilt = sharedTilt();
  const start = useDerivedValue(() => {
    const k = tilt.get();
    const o = -k.x * 0.45 + k.y * 0.3;
    return vec(W * (-0.35 + o), H * (-0.05 + o * 0.4));
  });
  const end = useDerivedValue(() => {
    const k = tilt.get();
    const o = -k.x * 0.45 + k.y * 0.3;
    return vec(W * (0.75 + o), H * (0.7 + o * 0.4));
  });
  const opacity = useDerivedValue(() => {
    const k = tilt.get();
    const lean = Math.min(1, Math.hypot(k.x, k.y));
    return (0.02 + 0.08 * lean + 0.04 * (k.m ?? 0)) * (1 - 0.45 * night.value);
  });
  return (
    <Rect x={0} y={0} width={W} height={H} opacity={opacity}>
      <LinearGradient start={start} end={end} colors={SHEEN} positions={SHEEN_POS} />
    </Rect>
  );
}
