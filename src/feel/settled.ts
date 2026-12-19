import { useCallback, useEffect, useRef, useState } from 'react';
import { useAnimatedReaction, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { callJs, useJsCall } from '@/engine/jsCall';

/** how long `night` must hold still before it counts as settled (the evening's tween is 3 s) */
const QUIET_MS = 300;

/**
 * `night` once it has come to rest, as a plain number (`null` while it moves). The scene uses it to leave out what a
 * resting night cannot show at all: at dusk the moon, its beams and the twinkling stars (their opacity is exactly 0),
 * late at night the sun and its rays. Each of those is several shared values that are read and recomputed on every
 * frame, and at sunset the owl waits there as long as the child likes. While `night` moves (the 3 s tween after an
 * animal falls asleep) everything is drawn, as before, so the picture never differs.
 */
export function useSettledNight(night: SharedValue<number>): number | null {
  const [init] = useState(() => night.get());
  const [value, setValue] = useState<number | null>(init);
  const latest = useRef(init);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const note = useCallback((n: number) => {
    if (timer.current === null && n === latest.current) return;
    latest.current = n;
    setValue(null);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = null;
      setValue(latest.current);
    }, QUIET_MS);
  }, []);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const id = useJsCall(note);
  useAnimatedReaction(
    () => night.get(),
    (n, prev) => {
      if (prev !== null) scheduleOnRN(callJs, id, n);
    },
  );
  return value;
}
