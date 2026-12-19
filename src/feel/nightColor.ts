import { useMemo } from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { lerpSk, sk } from './color';

/** the night stops of a land colour (day, evening, night) sit at these `night` values */
export const NIGHT3 = [0, 0.5, 1];
export const NIGHT2 = [0, 1];

/**
 * A colour that follows `night` through CSS-string stops, as a Skia number (see color.ts: no CSS string is parsed per
 * frame; the stops are converted once, here, on the JS thread).
 */
export function useNightColor(night: SharedValue<number>, pos: readonly number[], stops: readonly string[]): SharedValue<number> {
  const key = stops.join('|');
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` is the stops' value
  const cols = useMemo(() => stops.map(sk), [key]);
  return useDerivedValue(() => lerpSk(night.get(), pos, cols));
}

/** several such colours at once (a gradient's stops): one derived value, an array of Skia numbers */
export function useNightColors(night: SharedValue<number>, pos: readonly number[], lists: readonly (readonly string[])[]): SharedValue<number[]> {
  const key = lists.map((l) => l.join('|')).join('/');
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` is the stops' value
  const cols = useMemo(() => lists.map((l) => l.map(sk)), [key]);
  return useDerivedValue(() => {
    const n = night.get();
    return cols.map((c) => lerpSk(n, pos, c));
  });
}
