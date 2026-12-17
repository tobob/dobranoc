/**
 * A hay pile the animal settles into (Bob, 2026-12-17: the hay bale dropped on the marmot's lap looked odd; the hay
 * should become a soft heap, a duvet, with only the little head above it). Drawn in the library hay's palette
 * (src/art/rigs/hay.ts) with the app's soft outline, in a box HAY_W × HAY_H picture units (top-left at 0, 0).
 */
import { Group, Path } from 'react-native-skia';
import type { SharedValue } from 'react-native-reanimated';

import { INK } from '@/constants/ui';

export const HAY_W = 100;
export const HAY_H = 56;

// a rounded heap, a little lumpy on top, flat on the ground
const HEAP = 'M4 54 C0 40 6 24 18 18 C24 8 38 4 50 6 C62 3 76 8 84 18 C96 24 100 40 96 54 Q50 59 4 54 Z';
// loose straws sticking out of the top
const STRAWS = 'M22 16 L16 6 M34 9 L32 0 M48 6 L50 -2 M62 6 L68 -1 M78 13 L86 6 M12 26 L4 22 M88 26 L96 21';
// straw lines inside the heap
const LINES = 'M14 32 C24 29 34 33 44 30 M56 26 C66 23 76 27 86 25 M10 46 C22 43 32 47 42 44 M52 42 C64 39 74 43 90 41 M28 20 C34 18 40 20 46 18';
const SHINE = 'M20 22 C26 16 34 13 42 12';

export function HayPile({ opacity }: { opacity?: SharedValue<number> | number }) {
  return (
    <Group opacity={opacity ?? 1}>
      <Path path={STRAWS} color="#C09D36" style="stroke" strokeWidth={2.5} strokeCap="round" />
      <Path path={HEAP} color="#F6C945" />
      <Group clip={HEAP}>
        <Path path={LINES} color="#C09D36" style="stroke" strokeWidth={2.5} strokeCap="round" />
        <Path path={SHINE} color="#FAE199" style="stroke" strokeWidth={3.5} strokeCap="round" />
      </Group>
      <Path path={HEAP} color={INK.DEFAULT} opacity={0.3} style="stroke" strokeWidth={2.5} strokeJoin="round" />
    </Group>
  );
}

/** the heap's box in a 100-unit animal picture: from the neck down past the feet, a bit wider than the body */
export function hayBox(b: { x: number; y: number; w: number; h: number }): { x: number; y: number; w: number; h: number } {
  const top = b.y - b.h * 0.85;
  const bottom = b.y + b.h * 0.8;
  const w = b.w * 1.3;
  return { x: b.x - w / 2, y: top, w, h: bottom - top };
}
