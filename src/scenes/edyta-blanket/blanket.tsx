/**
 * Edyta's blanket: drawn in the library palette (a palette fill, a lighter stripe tone, a folded hem) with the app's
 * soft look (docs/CONCEPT.md → Nastrój: a faint outline instead of the library's charcoal 4) in a box 86 × 40 picture units, the same units as Edyta's 100-unit picture, so it
 * fits her exactly when tucked in. New drawing → goes to the Pastelki library review queue later (docs/CONCEPT.md).
 */
import { Group, Path, Rect } from '@shopify/react-native-skia';
import type { SharedValue } from 'react-native-reanimated';

import { ACCENTS, INK } from '@/constants/ui';
import type { Key } from '@/i18n';

export const BLANKET_W = 86;
export const BLANKET_H = 40;

/** The three blankets: the colour Edyta names (i18n key), its fill and stripe tones (brand tokens). */
export const BLANKETS = [
  { id: 'pink', name: 'color.pink' as Key, fill: ACCENTS.rose.DEFAULT, stripe: ACCENTS.rose.soft, hem: ACCENTS.rose.tint },
  { id: 'blue', name: 'color.blue' as Key, fill: ACCENTS.sky.DEFAULT, stripe: ACCENTS.sky.soft, hem: ACCENTS.sky.tint },
  { id: 'yellow', name: 'color.yellow' as Key, fill: ACCENTS.sun.DEFAULT, stripe: ACCENTS.sun.soft, hem: ACCENTS.sun.tint },
] as const;
export type BlanketColor = (typeof BLANKETS)[number];

const BODY = 'M6 0 H80 Q86 0 86 6 V33 Q86 40 79 39 Q72 37 65 39 Q58 41 50 39 Q43 37 36 39 Q29 41 22 39 Q15 37 8 39 Q0 40 0 33 V6 Q0 0 6 0 Z';
const HEM = 'M6 0 H80 Q86 0 86 6 V10 H0 V6 Q0 0 6 0 Z';

/** The blanket in its own 86 × 40 box (top-left at 0, 0). */
export function BlanketShape({ c, opacity }: { c: BlanketColor; opacity?: SharedValue<number> | number }) {
  return (
    <Group opacity={opacity ?? 1}>
      <Path path={BODY} color={c.fill} />
      <Group clip={BODY}>
        {[14, 36, 58].map((x) => (
          <Rect key={x} x={x} y={10} width={10} height={32} color={c.stripe} />
        ))}
        <Path path={HEM} color={c.hem} />
      </Group>
      {/* a soft outline (Nastrój: no hard edges on props; the characters keep their channel outlines) */}
      <Path path={BODY} color={INK.DEFAULT} opacity={0.3} style="stroke" strokeWidth={2.5} strokeJoin="round" />
    </Group>
  );
}
