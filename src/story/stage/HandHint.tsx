/**
 * A little pointing hand that shows grown-ups what to do (Bob, 2026-12-09: "parents don't know they have to swipe"):
 *   - `to` given: the finger presses at `from`, slides to `to` (a swipe or a drag), lifts and fades — then again;
 *   - no `to`: it taps at `from` (a soft press and a ring).
 * A drag has no ring (testers read it as "tap here", 2026-12) but a dotted path from `from` to `to`.
 * Drawn like a library picture: one cream silhouette, the ink outline, flat; always on top of the stage (zIndex 1000). It appears after `delay` ms, loops while `show`
 * is true and fades out the moment the child does it. Not touchable (pointerEvents none).
 */
import { Canvas, Group, Path, Skia } from 'react-native-skia';
import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { withDelay, withRepeat, withTiming } from '@/engine/anim';

import { CREAM, INK } from '@/constants/ui';

import { reportHand } from '../e2e';

/**
 * the hand in a 100-unit box, the fingertip at (46, 8): ONE soft silhouette like a friendly emoji (Bob 2026-12-09: the
 * first hand looked like a glove made of pieces) — a long pointing finger, a rounded fist, the thumb tucked to the side,
 * two fold lines, a shine on the finger and a soft shadow that lifts it off the scene
 */
const HAND = {
  shape:
    'M46 6 C51.5 6 55 10 55 15.5 L55 43 C58 39.5 64 39.5 66.5 43 C69.5 39.5 75.5 40 77.5 44.5 C81.5 43.5 85.5 47 85 52.5 L84 72 C83 87 73 95 59 95 L50 95 C38 95 30 88 27.5 78 L26 71.5 C19 69.5 12.5 63.5 14 57.5 C15.5 51.5 22 51 27 54.5 L37 61 L37 15.5 C37 10 40.5 6 46 6 Z',
  folds: 'M66.5 43 L66 53 M77.5 44.5 L77 54',
  shine: 'M41.5 16 L41.5 30',
};
const SKIN = '#FFF1E2';
const TIP = { x: 0.46, y: 0.07 };
/** where the dots of a drag's path sit (0 = from, 1 = to) */
const TRAIL = [0, 0.2, 0.4, 0.6, 0.8, 1];
const DOT = 12;
/** one loop (ms): appear, press, travel, lift, rest */
const LOOP = 2600;

export function HandHint({ show, from, to, size = 76, delay = 1500 }: { show: boolean; from: { x: number; y: number }; to?: { x: number; y: number } | null; size?: number; delay?: number }) {
  const ph = useSharedValue(0);
  const vis = useSharedValue(0);
  const paths = useMemo(
    () => ({
      shape: Skia.Path.MakeFromSVGString(HAND.shape)!,
      folds: Skia.Path.MakeFromSVGString(HAND.folds)!,
      shine: Skia.Path.MakeFromSVGString(HAND.shine)!,
    }),
    [],
  );
  // DEV e2e probe: how many hands are showing
  useEffect(() => {
    if (!show) return;
    reportHand(1);
    return () => reportHand(-1);
  }, [show]);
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

  // the path of a drag: a few dots that stay while the hand travels along them
  const trailStyle = useAnimatedStyle(() => {
    const p = ph.get();
    const inOut = p < 0.15 ? p / 0.15 : p < 0.7 ? 1 : Math.max(0, 1 - (p - 0.7) / 0.15);
    return { opacity: vis.get() * inOut };
  });

  const ring = size * 0.7;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.top]}>
      {move ? (
        <Animated.View style={[StyleSheet.absoluteFill, trailStyle]}>
          {TRAIL.map((k) => (
            <View key={k} style={[styles.dot, { left: from.x + dx * k - DOT / 2, top: from.y + dy * k - DOT / 2 }]} />
          ))}
        </Animated.View>
      ) : (
        <Animated.View style={[styles.ring, { left: from.x - ring / 2, top: from.y - ring / 2, width: ring, height: ring, borderRadius: ring / 2 }, ringStyle]} />
      )}
      <Animated.View style={[styles.abs, { left: from.x - TIP.x * size, top: from.y - TIP.y * size, width: size, height: size }, handStyle]}>
        <Canvas style={{ width: size, height: size }}>
          <Group transform={[{ scale: size / 100 }]}>
            <Group transform={[{ translateX: 2.5 }, { translateY: 3.5 }]}>
              <Path path={paths.shape} color={INK.DEFAULT} opacity={0.2} />
            </Group>
            <Path path={paths.shape} color={SKIN} />
            <Path path={paths.shape} color={INK.DEFAULT} style="stroke" strokeWidth={4.5} strokeJoin="round" />
            <Path path={paths.folds} color={INK.DEFAULT} style="stroke" strokeWidth={3} strokeCap="round" />
            <Path path={paths.shine} color="#FFFFFF" style="stroke" strokeWidth={3.5} strokeCap="round" opacity={0.9} />
          </Group>
        </Canvas>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  // above every card (zIndex 1, 10 while lifted or flying) and the bubble — Bob 2026-12-09: the hand slid under a picture
  top: { zIndex: 1000, elevation: 1000 },
  dot: { position: 'absolute', width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: CREAM[50], borderWidth: 2, borderColor: INK.DEFAULT },
  ring: { position: 'absolute', borderWidth: 3, borderColor: CREAM[50], backgroundColor: 'rgba(255, 252, 246, 0.15)' },
});

/** the last touch anywhere on the stage (StoryPlayer calls noteTouch on every touch start) */
let lastTouchAt = 0;
export function noteTouch(): void {
  lastTouchAt = Date.now();
}

/**
 * When the hand shows (Bob 2026-12-09: "every action gets a hint"): while `active`, from the start of the step until the
 * child first touches the screen (`fromStart`), and again whenever nothing has happened for `idleMs` — no touch and no
 * `progress` change (pass a count, an index…). A touch hides it at once.
 */
export function useHint(active: boolean, progress: unknown = 0, { fromStart = true, idleMs = 6000 }: { fromStart?: boolean; idleMs?: number } = {}): boolean {
  const [show, setShow] = useState(false);
  const since = useRef(0);
  const prev = useRef(progress);
  useEffect(() => {
    if (prev.current === progress) return;
    prev.current = progress;
    since.current = Date.now();
  }, [progress]);
  useEffect(() => {
    if (!active) return;
    if (!since.current) since.current = Date.now();
    const begun = since.current;
    const id = setInterval(() => {
      const now = Date.now();
      if (now - lastTouchAt < 400) return setShow(false);
      const untouched = fromStart && lastTouchAt < begun && since.current === begun;
      const want = untouched || now - Math.max(since.current, lastTouchAt) > idleMs;
      setShow((s) => (s === want ? s : want));
    }, 300);
    return () => clearInterval(id);
  }, [active, fromStart, idleMs]);
  return show && active;
}
