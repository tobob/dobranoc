/**
 * Reanimated's animations with Reduce Motion IGNORED for the timeline (Bob, 2026-12-15, an iPhone 12 mini user:
 * "at the last screen the dimmed screen shows at once, the sky animation can't be seen; the tilt doesn't work").
 *
 * The cause: Reanimated's default `ReduceMotion.System` makes every `withTiming` / `withDelay` / … FINISH AT ONCE when
 * the phone has iOS "Reduce Motion" (or Android "Remove animations") on, so the goodnight timeline collapsed: the dark
 * overlay (`withDelay(56 s, withTiming(0.86))`), the camera rise and the closing vignette all jumped to their end value
 * on the first frame. This app IS a slow timeline (a bedtime ritual): its slow fades are not the motion that setting
 * guards against (parallax, zoom, fast swooshes), and the app already reduces the real motion itself — no tilt,
 * slower drifts (tilt.tsx, GoodnightSky.tsx, Sway.tsx, StoryAnimal.tsx read `useReducedMotion`).
 *
 * So always import the `with…` helpers from here, never from 'react-native-reanimated'.
 */
import {
  ReduceMotion,
  withDelay as rawDelay,
  withRepeat as rawRepeat,
  withSequence as rawSequence,
  withSpring as rawSpring,
  withTiming as rawTiming,
} from 'react-native-reanimated';

const NEVER = ReduceMotion.Never;


export const withTiming: typeof rawTiming = ((toValue: any, config: any, callback: any) => {
  'worklet';
  return rawTiming(toValue, { ...config, reduceMotion: NEVER }, callback);
}) as unknown as typeof rawTiming;

export const withSpring: typeof rawSpring = ((toValue: any, config: any, callback: any) => {
  'worklet';
  return rawSpring(toValue, { ...config, reduceMotion: NEVER }, callback);
}) as unknown as typeof rawSpring;

export const withDelay: typeof rawDelay = ((delayMs: number, animation: any) => {
  'worklet';
  return rawDelay(delayMs, animation, NEVER);
}) as unknown as typeof rawDelay;

export const withRepeat: typeof rawRepeat = ((animation: any, reps: number, reverse: boolean, callback: any) => {
  'worklet';
  return rawRepeat(animation, reps, reverse, callback, NEVER);
}) as unknown as typeof rawRepeat;

export const withSequence: typeof rawSequence = ((...animations: any[]) => {
  'worklet';
  return rawSequence(NEVER, ...animations);
}) as unknown as typeof rawSequence;
