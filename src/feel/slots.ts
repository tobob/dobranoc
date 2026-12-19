import { useMemo } from 'react';
import { useFrameCallback, useSharedValue, type SharedValue } from 'react-native-reanimated';

/** the number of time slots the ambient motion is spread over */
export const SLOTS = 3;
export type Slots = readonly SharedValue<number>[];

/**
 * The scene's ambient motion (grass and flower sway, clouds, drifting lights, twinkles) is slow and soft, but every
 * moving thing has its own derived value, and all of them used to re-run on every frame: ≈ 35-40 ms of UI-thread work
 * on the Galaxy Tab S6 Lite, so the scene ran at 21-24 fps. Here the clock is copied into `SLOTS` slot clocks and each
 * frame advances only one of them; a thing reads the slot clock of its index (`slotOf`), so it recomputes every third
 * frame (20 Hz at 60 fps: far more than a drifting cloud or a swaying blade of grass can show) and each frame does a
 * third of the work. All slots are set together on the first frame, so nothing starts from a stale time.
 */
export function useSlots(t: SharedValue<number>): Slots {
  const t0 = useMemo(() => t.get(), [t]);
  const a = useSharedValue(t0);
  const b = useSharedValue(t0);
  const c = useSharedValue(t0);
  const frame = useSharedValue(0);
  const all = useMemo(() => [a, b, c] as const, [a, b, c]);
  useFrameCallback(() => {
    const n = frame.get();
    frame.set(n + 1);
    const now = t.get();
    if (n === 0) {
      a.set(now);
      b.set(now);
      c.set(now);
      return;
    }
    all[n % SLOTS]!.set(now);
  });
  return all;
}

/** the clock of slot `i % SLOTS` (or the plain clock when the caller has no slots) */
export function slotOf(slots: Slots | undefined, t: SharedValue<number>, i: number): SharedValue<number> {
  return slots ? slots[i % SLOTS]! : t;
}
