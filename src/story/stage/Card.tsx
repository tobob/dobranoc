/**
 * A big frosted card holding a living picture — every choice, item and target in the mechanics. ≥ 2 × 2 cm.
 * It breathes slowly with the world. Tap it, or drag it:
 *   - pick: it lifts (a slight scale, a soft shadow underneath) and the animal's eyes follow it (`follow`);
 *   - drag: it follows the finger 1:1 and leans a little into the move (follow-through), over every other card;
 *     `zones` + `hover` tell a mechanic which drop zone is under the finger (the zone lights up);
 *   - drop: `onDrop(x, y)` (screen point) says whether it is taken. Taken: the mechanic sends it somewhere with `to`
 *     and it snaps there with a heavily damped spring and lands with a soft squash. Refused: it floats back home.
 * `glow` is the gentle hint after two tries; `demo` (DEV autoplay) drags it by itself to a point and drops it there.
 */
import { Canvas, Group } from 'react-native-skia';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, useExclusiveGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, { Easing, FadeIn, FadeOut, useAnimatedReaction, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { withDelay, withRepeat, withSequence, withSpring, withTiming } from '@/engine/anim';
import { scheduleOnRN } from 'react-native-worklets';

import { sfx } from '@/audio';
import { ACCENTS, FONT, INK, RADIUS, TOUCH_2CM } from '@/constants/ui';
import { callJs, useJsCall } from '@/engine/jsCall';
import { translate, type Lang } from '@/i18n';

import { hasDrawing, Picture } from '../art/Picture';
import { picName } from '../names';
import { tx } from '../text';
import type { Pic } from '../types';
import type { Rect } from './layout';
import { tapHaptic } from './api';
import type { Look } from './StoryAnimal';

/** springs: heavily damped (≈ 1 % overshoot at most), slow and soft */
const LIFT = { duration: 420, dampingRatio: 0.9 };
const SNAP = { duration: 800, dampingRatio: 0.86 };
const BACK = { duration: 1100, dampingRatio: 0.92 };
/** how long the autoplay drag takes (ms): lift, travel, drop */
export const DEMO_MS = { lift: 300, move: 1300, drop: 1700 };

export interface CardProps {
  pic: Pic;
  x: number;
  y: number;
  size: number;
  clock: SharedValue<number>;
  lang: Lang;
  onTap?: () => void;
  /** a drag ended at a screen point: true = taken (the mechanic moves it with `to`), false = it floats back */
  onDrop?: (x: number, y: number) => boolean;
  /** picked up (a drag began) */
  onLift?: () => void;
  /** the animal's eyes follow the dragged card */
  follow?: SharedValue<Look>;
  /** drop zones (screen rects): `hover` gets the index of the one under the finger, −1 for none */
  zones?: Rect[];
  hover?: SharedValue<number>;
  /** this card is drop zone `i` of a dragged card's `hover`: it swells a little and lights up while the card is over it */
  target?: { hover: SharedValue<number>; i: number };
  /** DEV autoplay: drag to this point and drop (a new `n` starts another drag) */
  demo?: { x: number; y: number; n: number } | null;
  /** move (centre) here */
  to?: { x: number; y: number } | null;
  /** shrink while moving to `to` (an item going into a basket or onto an animal) */
  toScale?: number;
  /** fade away on the way to `to`, gone before it arrives (a thing given to the animal, a counted thing gathered in) */
  vanish?: boolean;
  glow?: boolean;
  /** a quiet card: no frost (props lying on the meadow) */
  bare?: boolean;
  dim?: boolean;
  chosen?: string;
  lit?: SharedValue<number> | number;
  shadow?: boolean;
  /** draw only a part peeking out (hide) */
  peek?: 'top' | 'side' | 'shadow';
  /** what it hides behind (a library slug, default the stone) */
  cover?: string;
  label?: string;
  /** a name written softly under the card (for grown-ups reading along; the child needs no text) */
  caption?: string;
  a11y?: string;
  delay?: number;
  /** for the e2e suites (default `card-<pic key>`) */
  testID?: string;
}

export function Card(p: CardProps) {
  const { pic, x, y, size, clock, follow, zones, hover } = p;
  const dx = useSharedValue(0);
  const dy = useSharedValue(0);
  const ox = useSharedValue(0);
  const oy = useSharedValue(0);
  const k = useSharedValue(1);
  const lift = useSharedValue(0);
  const tilt = useSharedValue(0);
  const land = useSharedValue(0);
  const active = useSharedValue(0);
  const demoing = useSharedValue(0);
  const halo = useSharedValue(0);
  const fade = useSharedValue(1);
  const seed = (pic.key.length * 37) % 11;
  const tHover = p.target?.hover;
  const tI = p.target?.i ?? -1;
  const over = useSharedValue(0);
  useAnimatedReaction(
    () => (tHover && tHover.get() === tI ? 1 : 0),
    (on, was) => {
      if (on !== was) over.set(withSpring(on, { duration: 350, dampingRatio: 0.9 }));
    },
  );
  // the latest props for callbacks that fire later (a drop after a drag or a demo)
  // a lifted card floats over its neighbours (React state: zIndex is not animated on the UI thread)
  const [up, setUp] = useState(false);
  const downLater = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (downLater.current) clearTimeout(downLater.current);
  }, []);
  const latest = useRef(p);
  useEffect(() => {
    latest.current = p;
  });

  useEffect(() => {
    if (p.to) {
      dx.set(withSpring(p.to.x - x, SNAP));
      dy.set(withSpring(p.to.y - y, SNAP));
      // a thing given to the animal (`vanish`) shrinks a little more and fades out in flight, so it never sticks to
      // the body (Bob, 2026-12-09); a card that lands in a slot keeps its size
      k.set(withSpring((p.toScale ?? 1) * (p.vanish ? 0.6 : 1), SNAP));
      lift.set(withSpring(0, LIFT));
      tilt.set(withSpring(0, LIFT));
      // it lands: a soft squash that settles
      land.set(withDelay(480, withSequence(withTiming(1, { duration: 150, easing: Easing.out(Easing.quad) }), withSpring(0, { duration: 700, dampingRatio: 0.75 }))));
      if (p.vanish) fade.set(withDelay(100, withTiming(0, { duration: 600, easing: Easing.in(Easing.quad) })));
    } else {
      fade.set(withTiming(1, { duration: 300 }));
      dx.set(withSpring(0, BACK));
      dy.set(withSpring(0, BACK));
      k.set(withSpring(1, BACK));
    }
  }, [p.to, p.toScale, p.vanish, x, y, dx, dy, k, fade, lift, tilt, land]);
  useEffect(() => {
    halo.set(p.glow ? withRepeat(withSequence(withTiming(1, { duration: 900 }), withTiming(0.35, { duration: 900 })), -1, true) : withTiming(0, { duration: 400 }));
  }, [p.glow, halo]);

  const back = () => {
    dx.set(withSpring(0, BACK));
    dy.set(withSpring(0, BACK));
    tilt.set(withSpring(0, BACK));
    lift.set(withSpring(0, BACK));
  };
  const lifted = () => {
    if (downLater.current) clearTimeout(downLater.current);
    setUp(true);
    sfx('pick');
    latest.current.onLift?.();
  };
  const dropped = (ax: number, ay: number) => {
    const cur = latest.current;
    const ok = cur.onDrop ? cur.onDrop(ax, ay) : false;
    if (!ok) {
      sfx('drop');
      back();
      downLater.current = setTimeout(() => setUp(false), BACK.duration + 200);
    }
  };

  // DEV autoplay: a drag by itself (lift, a soft arc to the point, drop)
  const demoN = p.demo?.n;
  useEffect(() => {
    const d = latest.current.demo;
    if (!d || latest.current.to) return;
    const ex = d.x - x;
    const ey = d.y - y;
    active.set(1);
    demoing.set(1);
    lift.set(withSpring(1, LIFT));
    lifted();
    const move = { duration: DEMO_MS.move, easing: Easing.inOut(Easing.cubic) };
    dx.set(withDelay(DEMO_MS.lift, withTiming(ex, move)));
    dy.set(withDelay(DEMO_MS.lift, withTiming(ey, move)));
    tilt.set(withDelay(DEMO_MS.lift, withSequence(withTiming(Math.sign(ex) * 4, { duration: 500 }), withTiming(0, { duration: 800 }))));
    const id = setTimeout(() => {
      active.set(0);
      demoing.set(0);
      if (hover) hover.set(-1);
      lift.set(withSpring(0, LIFT));
      dropped(d.x, d.y);
    }, DEMO_MS.drop);
    return () => clearTimeout(id);
    // a new demo number starts a new drag
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoN]);

  // the animal watches the card while it is carried
  useAnimatedReaction(
    () => (active.get() ? { on: 1, x: x + dx.get(), y: y + dy.get() } : { on: 0, x: 0, y: 0 }),
    (now, before) => {
      // an autoplay drag lights the zones up too (a real drag does it from the finger, in the pan)
      if (now.on && demoing.get() && zones && hover) {
        let h = -1;
        for (let i = 0; i < zones.length; i++) {
          const z = zones[i]!;
          if (now.x >= z.x && now.x <= z.x + z.w && now.y >= z.y && now.y <= z.y + z.h) h = i;
        }
        if (hover.get() !== h) hover.set(h);
      }
      if (!follow) return;
      if (now.on) follow.set(now);
      else if (before?.on) follow.set({ x: 0, y: 0, on: 0 });
    },
  );

  const slop = Math.max(0, Math.ceil((TOUCH_2CM - size) / 2));
  // (never a closure of this card inside a worklet: it would keep the card and the whole stage in memory, jsCall.ts)
  const liftedId = useJsCall(lifted);
  const droppedId = useJsCall(dropped);
  const pan = usePanGesture({
    enabled: !!p.onDrop && !p.to,
    minDistance: 6,
    hitSlop: slop,
    onActivate: () => {
      ox.set(dx.get());
      oy.set(dy.get());
      active.set(1);
      lift.set(withSpring(1, LIFT));
      scheduleOnRN(callJs, liftedId);
    },
    onUpdate: (e) => {
      dx.set(ox.get() + e.translationX);
      dy.set(oy.get() + e.translationY);
      // leans into the move a little, and straightens when the finger rests
      tilt.set(withSpring(Math.max(-6, Math.min(6, e.velocityX * 0.004)), { duration: 500, dampingRatio: 1 }));
      if (zones && hover) {
        let h = -1;
        for (let i = 0; i < zones.length; i++) {
          const z = zones[i]!;
          if (e.absoluteX >= z.x && e.absoluteX <= z.x + z.w && e.absoluteY >= z.y && e.absoluteY <= z.y + z.h) h = i;
        }
        if (hover.get() !== h) hover.set(h);
      }
    },
    onFinalize: (e) => {
      if (!active.get()) return;
      active.set(0);
      if (hover) hover.set(-1);
      scheduleOnRN(callJs, droppedId, e.absoluteX, e.absoluteY);
    },
  });
  const tapped = () => {
    sfx('tap');
    const cur = latest.current;
    // a card that does nothing now (not chosen, or only there to be dragged or dropped onto) still answers with a
    // small shake, so a tap never seems ignored (closed test, 2026-12)
    if (cur.dim || !cur.onTap) {
      tapHaptic();
      tilt.set(withSequence(withTiming(-5, { duration: 90 }), withTiming(5, { duration: 160 }), withTiming(-3, { duration: 130 }), withTiming(0, { duration: 110 })));
    }
    cur.onTap?.();
  };
  const tappedId = useJsCall(tapped);
  const tap = useTapGesture({ enabled: !p.to, hitSlop: slop, onActivate: () => scheduleOnRN(callJs, tappedId) });
  const gesture = useExclusiveGestures(pan, tap);

  const style = useAnimatedStyle(() => {
    const b = Math.sin((Math.PI * 2 * clock.get()) / (5.2 + seed * 0.2) + seed);
    const l = lift.get();
    const q = land.get();
    const s = k.get() * (1 + 0.012 * b) * (1 + 0.08 * l) * (1 + 0.05 * over.get());
    return {
      opacity: fade.get(),
      transform: [
        { translateX: dx.get() },
        { translateY: dy.get() - 8 * l },
        { rotate: `${tilt.get()}deg` },
        { scaleX: s * (1 + 0.05 * q) },
        { scaleY: s * (1 - 0.05 * q) },
      ],
    };
  });
  // a lifted card floats over its neighbours
  const shadowStyle = useAnimatedStyle(() => {
    const l = lift.get();
    return { opacity: l, transform: [{ translateY: 18 * l }, { scale: 0.92 + 0.02 * l }] };
  });
  const haloStyle = useAnimatedStyle(() => {
    const h = Math.max(halo.get(), 0.75 * over.get());
    return { opacity: h, transform: [{ scale: 1 + 0.06 * h }] };
  });

  const pad = p.bare ? 4 : size * 0.1;
  const inner = size - 2 * pad;
  const label = p.label ?? (!hasDrawing(pic) ? tx(pic.label, p.lang) || pic.key.replace(/-/g, ' ') : undefined);
  const peeking = p.peek === 'top' || p.peek === 'side' ? p.peek : null;
  // what a screen reader says: the card's own words, else the picture's name; a hiding animal (peeking, or its label
  // blanked by `hide`) is "someone is hiding" so the riddle stays a riddle
  const a11y = p.a11y || (peeking || p.label === '' ? translate(p.lang, 'a11y.hidden') : label || picName(pic, p.lang));

  return (
    <Animated.View
      entering={FadeIn.duration(500).delay(p.delay ?? 0)}
      exiting={FadeOut.duration(400)}
      style={[styles.abs, { left: x - size / 2, top: y - size / 2, width: size, height: size, zIndex: up || p.to ? 10 : 1 }]}
    >
      <Animated.View style={[styles.fill, style]}>
      <Animated.View pointerEvents="none" style={[styles.shadow, { borderRadius: RADIUS.tile + 6 }, shadowStyle]} />
      <Animated.View pointerEvents="none" style={[styles.halo, { borderRadius: RADIUS.tile + 10 }, haloStyle]} />
      <GestureDetector gesture={gesture}>
        <Pressable testID={p.testID ?? `card-${pic.key}`} accessibilityRole="button" accessibilityLabel={a11y} style={[styles.fill, !p.bare && styles.frost, p.dim && styles.dim]}>
          <Canvas style={{ position: 'absolute', left: pad, top: pad, width: inner, height: inner }}>
            {peeking ? (
              <PeekPicture pic={pic} inner={inner} clock={clock} peek={peeking} cover={p.cover ?? 'kamien'} />
            ) : (
              <Picture pic={pic} x={0} y={0} size={inner} clock={clock} life={0.8} chosen={p.chosen} lit={p.lit} shadow={p.shadow || p.peek === 'shadow'} />
            )}
          </Canvas>
          {label ? (
            <View style={styles.labelWrap} pointerEvents="none">
              <Text style={styles.label} numberOfLines={2}>
                {label}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </GestureDetector>
      {p.caption ? (
        <Text style={[styles.caption, { top: size + 6 }]} numberOfLines={1} pointerEvents="none">
          {p.caption}
        </Text>
      ) : null}
      </Animated.View>
    </Animated.View>
  );
}

/**
 * "Who is hiding?": the picture tucked behind a cover from the library (a stone unless the scene says a wave, a leaf
 * or a bush), so only the peeking part shows — the top (ears, horns, a comb) over the cover, or one side (a tail,
 * claws, a shell) out from behind it. Everything stays inside the card. Both are library pictures, drawn as they are.
 */
function PeekPicture({ pic, inner, clock, peek, cover }: { pic: Pic; inner: number; clock: SharedValue<number>; peek: 'top' | 'side'; cover: string }) {
  const top = peek === 'top';
  const size = inner * 0.92;
  // the answer: lowered (top) or pushed to the right (side) so most of it is behind the cover
  const ax = top ? (inner - size) / 2 : inner * 0.5;
  const ay = top ? inner * 0.36 : inner - size;
  // the cover: wide and low (top), or a tall block on the left (side)
  const c = top ? { x: -inner * 0.12, y: inner * 0.38, s: inner * 1.24 } : { x: -inner * 0.22, y: inner * 0.1, s: inner * 1.02 };
  return (
    <Group clip={{ x: 0, y: 0, width: inner, height: inner }}>
      <Picture pic={pic} x={ax} y={ay} size={size} clock={clock} life={0.8} />
      <Picture pic={{ key: cover, slug: cover }} x={c.x} y={c.y} size={c.s} clock={clock} life={0} />
    </Group>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  fill: { flex: 1 },
  frost: {
    borderRadius: RADIUS.tile + 6,
    backgroundColor: 'rgba(255, 252, 246, 0.30)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 252, 246, 0.6)',
    boxShadow: '0px 0px 24px rgba(254, 246, 216, 0.35)',
  },
  dim: { opacity: 0.45 },
  shadow: {
    position: 'absolute',
    left: 6,
    right: 6,
    top: 6,
    bottom: 0,
    backgroundColor: 'rgba(63, 57, 70, 0.10)',
    boxShadow: '0px 10px 26px rgba(63, 57, 70, 0.38)',
  },
  halo: {
    position: 'absolute',
    left: -10,
    top: -10,
    right: -10,
    bottom: -10,
    backgroundColor: 'rgba(254, 246, 216, 0.35)',
    borderWidth: 3,
    borderColor: ACCENTS.sun.soft,
  },
  labelWrap: { position: 'absolute', left: 6, right: 6, bottom: 8, alignItems: 'center' },
  label: { fontFamily: FONT, fontSize: 15, fontWeight: '700', color: INK.DEFAULT, textAlign: 'center' },
  caption: { position: 'absolute', left: -20, right: -20, fontFamily: FONT, fontSize: 17, fontWeight: '700', color: 'rgba(255, 252, 246, 0.9)', textAlign: 'center', textShadowColor: 'rgba(63, 57, 70, 0.5)', textShadowRadius: 8 },
});
