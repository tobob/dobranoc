/**
 * A big frosted card holding a living picture — every choice, item and target in the mechanics. ≥ 2 × 2 cm.
 * It breathes slowly with the world. Tap it, or drag it: `onDrop(x, y)` (screen point) says whether the drop is
 * taken; a refused drop floats back. `to` moves it somewhere on purpose (a tuck, a placed item), `glow` is the
 * gentle hint after two tries.
 */
import { Canvas, Group } from 'react-native-skia';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, useExclusiveGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, withDelay, useSharedValue, withRepeat, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { ACCENTS, FONT, INK, RADIUS } from '@/constants/ui';
import type { Lang } from '@/i18n';

import { hasDrawing, Picture } from '../art/Picture';
import { Placeholder } from '../art/props';
import { tx } from '../text';
import type { Pic } from '../types';

const BACK = { damping: 22, stiffness: 80, mass: 1 };

export interface CardProps {
  pic: Pic;
  x: number;
  y: number;
  size: number;
  clock: SharedValue<number>;
  lang: Lang;
  onTap?: () => void;
  onDrop?: (x: number, y: number) => boolean;
  /** move (centre) here */
  to?: { x: number; y: number } | null;
  /** shrink while moving to `to` (an item going into a basket or onto an animal) */
  toScale?: number;
  /** fade away once it has arrived at `to` (a counted thing gathered in) */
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
  label?: string;
  /** a name written softly under the card (for grown-ups reading along; the child needs no text) */
  caption?: string;
  a11y?: string;
  delay?: number;
}

export function Card(p: CardProps) {
  const { pic, x, y, size, clock } = p;
  const dx = useSharedValue(0);
  const dy = useSharedValue(0);
  const k = useSharedValue(1);
  const drag = useSharedValue(0);
  const halo = useSharedValue(0);
  const fade = useSharedValue(1);
  const seed = (pic.key.length * 37) % 11;

  useEffect(() => {
    if (p.to) {
      dx.set(withTiming(p.to.x - x, { duration: 700, easing: Easing.inOut(Easing.cubic) }));
      dy.set(withTiming(p.to.y - y, { duration: 700, easing: Easing.inOut(Easing.cubic) }));
      k.set(withTiming(p.toScale ?? 1, { duration: 700 }));
      if (p.vanish) fade.set(withDelay(650, withTiming(0, { duration: 500 })));
    } else {
      fade.set(withTiming(1, { duration: 300 }));
      dx.set(withSpring(0, BACK));
      dy.set(withSpring(0, BACK));
      k.set(withTiming(1, { duration: 300 }));
    }
  }, [p.to, p.toScale, p.vanish, x, y, dx, dy, k, fade]);
  useEffect(() => {
    halo.set(p.glow ? withRepeat(withSequence(withTiming(1, { duration: 900 }), withTiming(0.35, { duration: 900 })), -1, true) : withTiming(0, { duration: 400 }));
  }, [p.glow, halo]);

  const back = () => {
    dx.set(withSpring(0, BACK));
    dy.set(withSpring(0, BACK));
  };
  const dropped = (ax: number, ay: number) => {
    const ok = p.onDrop ? p.onDrop(ax, ay) : false;
    if (!ok && !p.to) back();
  };
  const pan = usePanGesture({
    enabled: !!p.onDrop && !p.to,
    minDistance: 8,
    onActivate: () => {
      drag.set(1);
    },
    onUpdate: (e) => {
      dx.set(dx.get() + e.changeX);
      dy.set(dy.get() + e.changeY);
    },
    onFinalize: (e) => {
      if (!drag.get()) return;
      drag.set(0);
      scheduleOnRN(dropped, e.absoluteX, e.absoluteY);
    },
  });
  const tap = useTapGesture({ enabled: !!p.onTap && !p.to, onActivate: () => p.onTap && scheduleOnRN(p.onTap) });
  const gesture = useExclusiveGestures(pan, tap);

  const style = useAnimatedStyle(() => {
    const b = Math.sin((Math.PI * 2 * clock.get()) / (5.2 + seed * 0.2) + seed);
    const s = k.get() * (1 + 0.012 * b) * (drag.get() ? 1.06 : 1);
    return { opacity: fade.get(), transform: [{ translateX: dx.get() }, { translateY: dy.get() }, { scale: s }] };
  });
  // a dragged card floats over its neighbours
  const lift = useAnimatedStyle(() => ({ zIndex: drag.get() ? 10 : 1 }));
  const haloStyle = useAnimatedStyle(() => ({ opacity: halo.get(), transform: [{ scale: 1 + 0.06 * halo.get() }] }));

  const pad = p.bare ? 4 : size * 0.1;
  const inner = size - 2 * pad;
  const label = p.label ?? (!hasDrawing(pic) ? tx(pic.label, p.lang) || pic.key.replace(/-/g, ' ') : undefined);
  const clip = p.peek === 'top' ? { x: 0, y: 0, w: inner, h: inner * 0.42 } : p.peek === 'side' ? { x: inner * 0.5, y: 0, w: inner * 0.5, h: inner } : null;

  return (
    <Animated.View
      entering={FadeIn.duration(500).delay(p.delay ?? 0)}
      exiting={FadeOut.duration(400)}
      style={[styles.abs, { left: x - size / 2, top: y - size / 2, width: size, height: size }, lift]}
    >
      <Animated.View style={[styles.fill, style]}>
      <Animated.View pointerEvents="none" style={[styles.halo, { borderRadius: RADIUS.tile + 10 }, haloStyle]} />
      <GestureDetector gesture={gesture}>
        <Pressable accessibilityRole="button" accessibilityLabel={p.a11y ?? label ?? tx(pic.label, p.lang) ?? pic.key} style={[styles.fill, !p.bare && styles.frost, p.dim && styles.dim]}>
          <Canvas style={{ position: 'absolute', left: pad, top: pad, width: inner, height: inner }}>
            {clip ? (
              <PeekPicture pic={pic} inner={inner} clock={clock} clip={clip} />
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

/** a part of the picture peeking out over a soft cloud bush (the rest stays hidden) */
function PeekPicture({ pic, inner, clock, clip }: { pic: Pic; inner: number; clock: SharedValue<number>; clip: { x: number; y: number; w: number; h: number } }) {
  return (
    <>
      <Group clip={{ x: clip.x, y: clip.y, width: clip.w, height: clip.h }}>
        <Picture pic={pic} x={0} y={inner * 0.06} size={inner} clock={clock} life={0.8} />
      </Group>
      <Group transform={[{ translateY: inner * 0.32 }, { scale: inner / 100 }]}>
        <Placeholder />
      </Group>
    </>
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
