/**
 * A little pointing hand that shows grown-ups what to do (Bob, 2026-12-09: "parents don't know they have to swipe"):
 *   - `to` given: the finger presses at `from`, slides to `to` (a swipe or a drag), lifts and fades — then again;
 *   - no `to`: it taps at `from` (a soft press and a ring).
 * Drawn like a library picture: cream fill, the ink outline, flat. It appears after `delay` ms, loops while `show`
 * is true and fades out the moment the child does it. Not touchable (pointerEvents none).
 */
import { Canvas, Group, Path, Skia } from 'react-native-skia';
import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';

import { CREAM, INK } from '@/constants/ui';

/** the hand in a 100-unit box, the fingertip at (46, 8) */
const HAND = {
  fist: 'M30 52 Q30 42 40 42 L70 45 Q80 47 80 58 L80 78 Q80 93 64 94 L44 94 Q30 93 30 80 Z',
  finger: 'M38 54 V15 Q38 6 46 6 Q54 6 54 15 V54 Z',
  thumb: 'M31 60 Q19 56 17 65 Q16 74 30 77',
  knuckles: ['M55 52 Q60 47 66 51', 'M66 53 Q72 49 77 55'],
  cuff: 'M36 92 H74 V100 H36 Z',
};
const TIP = { x: 0.46, y: 0.08 };
/** one loop (ms): appear, press, travel, lift, rest */
const LOOP = 2600;

export function HandHint({ show, from, to, size = 64, delay = 1500 }: { show: boolean; from: { x: number; y: number }; to?: { x: number; y: number } | null; size?: number; delay?: number }) {
  const ph = useSharedValue(0);
  const vis = useSharedValue(0);
  const paths = useMemo(
    () => ({
      fist: Skia.Path.MakeFromSVGString(HAND.fist)!,
      finger: Skia.Path.MakeFromSVGString(HAND.finger)!,
      thumb: Skia.Path.MakeFromSVGString(HAND.thumb)!,
      knuckles: HAND.knuckles.map((d) => Skia.Path.MakeFromSVGString(d)!),
      cuff: Skia.Path.MakeFromSVGString(HAND.cuff)!,
    }),
    [],
  );
  useEffect(() => {
    if (show) {
      vis.set(withDelay(delay, withTiming(1, { duration: 400 })));
      ph.set(0);
      ph.set(withDelay(delay, withRepeat(withTiming(1, { duration: LOOP, easing: Easing.linear }), -1, false)));
    } else {
      vis.set(withTiming(0, { duration: 300 }));
      cancelAnimation(ph);
    }
  }, [show, delay, ph, vis]);

  const dx = to ? to.x - from.x : 0;
  const dy = to ? to.y - from.y : 0;
  const move = !!to;
  const handStyle = useAnimatedStyle(() => {
    const p = ph.get();
    // 0–.15 appear, .15–.25 press, .25–.7 travel (or hold for a tap), .7–.85 lift and fade, .85–1 rest
    const fadeIn = Math.min(1, p / 0.15);
    const fadeOut = p < 0.7 ? 1 : Math.max(0, 1 - (p - 0.7) / 0.15);
    const press = p < 0.15 ? 0 : p < 0.25 ? (p - 0.15) / 0.1 : p < 0.7 ? 1 : Math.max(0, 1 - (p - 0.7) / 0.1);
    const tRaw = move ? Math.min(1, Math.max(0, (p - 0.25) / 0.45)) : 0;
    const t = tRaw * tRaw * (3 - 2 * tRaw);
    return {
      opacity: vis.get() * fadeIn * fadeOut,
      transform: [{ translateX: dx * t }, { translateY: dy * t + (1 - press) * size * 0.12 }, { scale: 1 - 0.08 * press }],
    };
  });
  // a soft ring under the fingertip while it presses (a tap shows one ring; a swipe leaves it at the start)
  const ringStyle = useAnimatedStyle(() => {
    const p = ph.get();
    const r = p < 0.2 || p > 0.6 ? 0 : (p - 0.2) / 0.4;
    return { opacity: vis.get() * (r > 0 ? 0.7 * (1 - r) : 0), transform: [{ scale: 0.5 + r * 0.9 }] };
  });

  const ring = size * 0.7;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[styles.ring, { left: from.x - ring / 2, top: from.y - ring / 2, width: ring, height: ring, borderRadius: ring / 2 }, ringStyle]} />
      <Animated.View style={[styles.abs, { left: from.x - TIP.x * size, top: from.y - TIP.y * size, width: size, height: size }, handStyle]}>
        <Canvas style={{ width: size, height: size }}>
          <Group transform={[{ scale: size / 100 }]}>
            {[paths.cuff, paths.fist, paths.finger].map((p, i) => (
              <Group key={i}>
                <Path path={p} color={i === 0 ? INK.soft : CREAM[50]} />
                <Path path={p} color={INK.DEFAULT} style="stroke" strokeWidth={4.5} strokeJoin="round" />
              </Group>
            ))}
            <Path path={paths.thumb} color={CREAM[50]} />
            <Path path={paths.thumb} color={INK.DEFAULT} style="stroke" strokeWidth={4.5} strokeJoin="round" strokeCap="round" />
            {paths.knuckles.map((p, i) => (
              <Path key={`k${i}`} path={p} color={INK.DEFAULT} style="stroke" strokeWidth={3.5} strokeCap="round" />
            ))}
          </Group>
        </Canvas>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  ring: { position: 'absolute', borderWidth: 3, borderColor: CREAM[50], backgroundColor: 'rgba(255, 252, 246, 0.15)' },
});

/**
 * true while the hand should show: from the start until the first action, and again after `idleMs` without one (while
 * `active`). Call `touched()` on every action.
 */
export function useIdleHand(active: boolean, idleMs = 6000): { show: boolean; touched: () => void } {
  const [show, setShow] = useState(true);
  const last = useRef(0);
  const first = useRef(true);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      if (!first.current && Date.now() - last.current > idleMs) setShow(true);
    }, 500);
    return () => clearInterval(id);
  }, [active, idleMs]);
  const touched = () => {
    first.current = false;
    last.current = Date.now();
    setShow(false);
  };
  return { show: show && active, touched };
}
