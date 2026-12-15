/**
 * Things hanging in the sky sway a little (Bob, 2026-12-10): a few points up and down and a touch sideways, slowly
 * (3–5 s), each one out of step with the others, so the sky breathes. Nothing with Reduce Motion. The wrapper fills
 * the stage and lets touches through (box-none); the card inside moves with it, so its own taps follow the sway, and
 * a mechanic's nearest-star reach is far wider than the few points it moves.
 */
import { useEffect, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue } from 'react-native-reanimated';
import { withDelay, withRepeat, withTiming } from '@/engine/anim';

/** how far (points) and how slowly (ms for a full swing) */
const AMP = 4;
const PERIOD = [3400, 4200, 3800, 4800, 3600];

export function Sway({ i, on = true, children }: { i: number; on?: boolean; children: ReactNode }) {
  const reduced = useReducedMotion();
  const t = useSharedValue(0.5);
  const still = !on || reduced;
  const period = PERIOD[i % PERIOD.length]!;
  useEffect(() => {
    // stopping glides back to the rest position (the wrapper stays, so the card inside is never remounted mid-flight)
    if (still) t.set(withTiming(0.5, { duration: 400 }));
    else t.set(withDelay(((i * 733) % period) / 2, withRepeat(withTiming(1, { duration: period / 2, easing: Easing.inOut(Easing.sin) }), -1, true)));
  }, [still, i, period, t]);
  const style = useAnimatedStyle(() => {
    const k = t.get() * 2 - 1;
    return { transform: [{ translateY: k * AMP }, { translateX: k * AMP * 0.4 * (i % 2 ? 1 : -1) }] };
  });
  if (reduced) return <>{children}</>;
  return (
    <Animated.View pointerEvents="box-none" style={[StyleSheet.absoluteFill, style]}>
      {children}
    </Animated.View>
  );
}
