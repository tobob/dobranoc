/**
 * What is inside slowly turns `color` (null = as drawn): each pixel keeps its lightness and takes the colour's hue, so
 * the ink outline stays dark and the transparent rest of the layer stays transparent. (Multiplying by the colour made
 * "pink" on a purple octopus come out magenta.)
 */
import { ColorMatrix, Group, Paint } from 'react-native-skia';
import { useEffect, type ReactNode } from 'react';
import { useDerivedValue, useSharedValue } from 'react-native-reanimated';

import { withTiming } from '@/engine/anim';

/** how much brighter than the picture's own lightness, so a mid-tone body comes out as the picked colour */
const GAIN = 1.7;
const LUMA = [0.3, 0.59, 0.11];
const IDENTITY = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];

/** a 4 × 5 colour matrix: lightness × colour, alpha kept */
function dyeMatrix(hex: string): number[] {
  const rows = [1, 3, 5].flatMap((i) => {
    const c = (parseInt(hex.slice(i, i + 2), 16) / 255) * GAIN;
    return [LUMA[0]! * c, LUMA[1]! * c, LUMA[2]! * c, 0, 0];
  });
  return [...rows, 0, 0, 0, 1, 0];
}

export function Dye({ color, children }: { color: string | null; children: ReactNode }) {
  const k = useSharedValue(0);
  useEffect(() => {
    if (color) k.set(withTiming(1, { duration: 900 }));
  }, [color, k]);
  const to = color ? dyeMatrix(color) : IDENTITY;
  const matrix = useDerivedValue(() => IDENTITY.map((v, i) => v + (to[i]! - v) * k.get()), [to]);
  if (!color) return <>{children}</>;
  return (
    <Group
      layer={
        <Paint>
          <ColorMatrix matrix={matrix} />
        </Paint>
      }
    >
      {children}
    </Group>
  );
}
