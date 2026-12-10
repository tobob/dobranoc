/**
 * Any picture a scenario names, drawn inside a Skia canvas in a box (x, y, size × size):
 *   1. a rig (src/art/rigs, from the library SVG by tools/art/rig.mjs): alive — it breathes and blinks (engine);
 *   2. an SVG the converter could not flatten (src/art/svgs): drawn whole, breathing gently;
 *   3. an engine prop (blanket, star, firefly, window, lantern) or a colour swatch;
 *   4. anything else: a soft cloud placeholder (never a crash).
 * `shadow` draws it as a soft ink silhouette (`hide`, `match` shadows); `crop` shows only a part of it peeking out.
 */
import { BlendColor, Group, ImageSVG, Paint, Skia, type SkSVG } from 'react-native-skia';
import { useMemo, type ReactNode } from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { anchorsOf } from '@/art/anchors';
import { RIGS, SVGS } from '@/art/rigs';
import { CREAM, INK } from '@/constants/ui';
import { applyMood, Character, lifeIdle, restPose, rigParts, type Life, type Rig } from '@/engine';
import { mix } from '@/feel/color';

import type { Pic } from '../types';
import { BLANKET_H, BLANKET_W, BlanketShape, blanketColor } from './blanket';
import { ColorSwatch, FireflyProp, LanternProp, Placeholder, StarProp, WindowProp } from './props';

const rigCache = new Map<string, Rig | null>();
export function rigOf(slug: string | undefined): Rig | null {
  if (!slug) return null;
  if (!rigCache.has(slug)) {
    let r: Rig | null = null;
    try {
      r = RIGS[slug]?.() ?? null;
    } catch {
      r = null;
    }
    rigCache.set(slug, r);
  }
  return rigCache.get(slug)!;
}

const svgCache = new Map<string, SkSVG | null>();
export function svgOf(slug: string | undefined): SkSVG | null {
  if (!slug || !SVGS[slug]) return null;
  if (!svgCache.has(slug)) {
    let s: SkSVG | null = null;
    try {
      s = Skia.SVG.MakeFromString(SVGS[slug]!());
    } catch {
      s = null;
    }
    svgCache.set(slug, s);
  }
  return svgCache.get(slug)!;
}

/** is there a real drawing for this picture (not the placeholder)? */
export const hasDrawing = (p: Pic | undefined) => !!p && (!!p.prop || !!p.color || !!rigOf(p.slug) || !!svgOf(p.slug));

export interface PictureProps {
  pic: Pic | string;
  x: number;
  y: number;
  size: number;
  clock: SharedValue<number>;
  /** 0 = still … 1 = alive (breathing, blinking) */
  life?: number;
  /** a seed for the breathing (two pictures never breathe in step) */
  id?: string;
  shadow?: boolean;
  /** the colour of the chosen blanket (prop "blanket") */
  chosen?: string;
  /** 0 … 1 light (props) */
  lit?: SharedValue<number> | number;
  /** mirror */
  flip?: boolean;
  /** joy 0 … 1 (a happy face on a rig) */
  joy?: SharedValue<number>;
  /** asleep (closed eyes ‿) */
  asleep?: boolean;
}

const asPic = (p: Pic | string): Pic => (typeof p === 'string' ? { key: p, slug: p } : p);

function Silhouette({ on, children }: { on: boolean; children: ReactNode }) {
  if (!on) return <>{children}</>;
  return (
    <Group
      layer={
        <Paint>
          <BlendColor color={INK.soft} mode="srcIn" />
        </Paint>
      }
      opacity={0.82}
    >
      {children}
    </Group>
  );
}

/** a rig, alive */
function LivingRig({ rig, x, y, size, clock, life, id, flip, joy, asleep }: { rig: Rig; x: number; y: number; size: number; clock: SharedValue<number>; life: number; id: string; flip?: boolean; joy?: SharedValue<number>; asleep?: boolean }) {
  const parts = useMemo(() => rigParts(rig), [rig]);
  const l: Life = useMemo(() => ({ id, slug: rig.slug, life, calm: 1, rig: parts }), [id, rig.slug, life, parts]);
  const pose = useDerivedValue(() => {
    const p = restPose(x + size / 2, y + size, size);
    if (flip) p.face = -1;
    if (joy) p.parts.joy = joy.get();
    if (asleep) {
      p.parts.asleep = 1;
      p.parts.sleepy = 1;
    }
    lifeIdle(p, l, clock.get());
    applyMood(p.parts, 1);
    return p;
  });
  return <Character rig={rig} pose={pose} winged={rig.slug === 'owl' || rig.slug === 'bee' || rig.slug === 'butterfly'} anchors={anchorsOf(rig.slug)} />;
}

/** an SVG or a prop, breathing slowly from its bottom middle */
function Breathing({ x, y, size, clock, life, seed, children }: { x: number; y: number; size: number; clock: SharedValue<number>; life: number; seed: number; children: ReactNode }) {
  const transform = useDerivedValue(() => {
    const t = clock.get();
    const b = Math.sin((Math.PI * 2 * t) / (3 + seed * 0.8) + seed * 6);
    // a gentle sway from the feet on a longer wave (pictures without parts still look alive)
    const sway = Math.sin((Math.PI * 2 * t) / (5.5 + seed * 1.5) + seed * 3) * 0.014 * life;
    const k = size / 100;
    return [
      { translateX: x + size / 2 },
      { translateY: y + size },
      { rotate: sway },
      { scaleX: k * (1 - 0.006 * life * b) },
      { scaleY: k * (1 + 0.014 * life * b) },
      { translateX: -50 },
      { translateY: -100 },
    ];
  });
  return <Group transform={transform}>{children}</Group>;
}

export function Picture(props: PictureProps) {
  const { x, y, size, clock, life = 1, shadow, chosen, lit } = props;
  const pic = asPic(props.pic);
  const id = props.id ?? pic.key;
  const seed = (id.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 97) / 97;
  const rig = rigOf(pic.slug);
  const svg = rig ? null : svgOf(pic.slug);
  const sil = !!(shadow ?? pic.shadow);
  let body: ReactNode;
  if (pic.prop === 'blanket') {
    const c = blanketColor(chosen ?? pic.color ?? '#F29BB8');
    body = (
      <Breathing x={x} y={y} size={size} clock={clock} life={life * 0.5} seed={seed}>
        <Group transform={[{ translateX: 50 }, { translateY: 55 }, { scale: 1.1 }, { translateX: -BLANKET_W / 2 }, { translateY: -BLANKET_H / 2 }]}>
          <BlanketShape c={c} />
        </Group>
      </Breathing>
    );
  } else if (pic.prop) {
    const P = { star: StarProp, firefly: FireflyProp, window: WindowProp, lantern: LanternProp }[pic.prop];
    body = (
      <Breathing x={x} y={y} size={size} clock={clock} life={life} seed={seed}>
        <P lit={lit ?? 1} />
      </Breathing>
    );
  } else if (rig) {
    body = <LivingRig rig={rig} x={x} y={y} size={size} clock={clock} life={life} id={id} flip={props.flip} joy={props.joy} asleep={props.asleep} />;
  } else if (svg) {
    body = (
      <Breathing x={x} y={y} size={size} clock={clock} life={life} seed={seed}>
        <ImageSVG svg={svg} x={0} y={0} width={100} height={100} />
      </Breathing>
    );
  } else if (pic.color) {
    body = (
      <Breathing x={x} y={y} size={size} clock={clock} life={life * 0.6} seed={seed}>
        <ColorSwatch color={pic.color} />
      </Breathing>
    );
  } else {
    body = (
      <Breathing x={x} y={y} size={size} clock={clock} life={life} seed={seed}>
        <Placeholder />
      </Breathing>
    );
  }
  // a soft cover in the colour picked just before (octopus.colors: the cloud duvet turns pink or blue)
  if (chosen && !pic.prop && !pic.color && !sil) body = <Tint color={chosen}>{body}</Tint>;
  return <Silhouette on={sil}>{body}</Silhouette>;
}

/** a picture dyed a soft pastel of `color`: white parts take the colour, the ink outline stays dark (modulate: colour ×
 * pixel, alpha × alpha, so the transparent rest of the layer stays transparent; `multiply` would paint the whole canvas) */
function Tint({ color, children }: { color: string; children: ReactNode }) {
  return (
    <Group
      layer={
        <Paint>
          <BlendColor color={mix(color, CREAM[50], 0.25)} mode="modulate" />
        </Paint>
      }
    >
      {children}
    </Group>
  );
}
