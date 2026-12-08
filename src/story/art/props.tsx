/**
 * Small things the engine draws itself (no library picture needed), in a 100 × 100 box like a library picture:
 * a soft star, a firefly, a lit window, a lantern, a colour swatch and the "not drawn yet" placeholder.
 * `lit` (0 … 1) is how much the light is on (the `lights` mechanic).
 */
import { BlurMask, Circle, Group, Path, RadialGradient, RoundedRect, vec } from 'react-native-skia';
import type { SharedValue } from 'react-native-reanimated';

import { ACCENTS, CREAM, INK } from '@/constants/ui';
import { mix, rgba } from '@/feel/color';

type Lit = SharedValue<number> | number;

/** a rounded five-point star round (50, 52) */
const STAR = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 17 : 38;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)} ${(54 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join(' L')} Z`;
})();

export function StarProp({ lit = 1 }: { lit?: Lit }) {
  return (
    <Group>
      <Circle cx={50} cy={54} r={48} opacity={lit}>
        <RadialGradient c={vec(50, 54)} r={48} colors={[rgba(ACCENTS.sun.tint, 0.9), rgba(ACCENTS.sun.soft, 0.35), rgba(ACCENTS.sun.soft, 0)]} />
      </Circle>
      <Path path={STAR} color={mix(ACCENTS.plum.soft, INK.soft, 0.35)} style="stroke" strokeWidth={9} strokeJoin="round" opacity={0.55} />
      <Path path={STAR} color={ACCENTS.sun.soft} style="stroke" strokeWidth={9} strokeJoin="round" opacity={lit} />
      <Path path={STAR} color={mix(ACCENTS.plum.soft, INK.soft, 0.35)} opacity={0.55} />
      <Path path={STAR} color={ACCENTS.sun.soft} opacity={lit} />
    </Group>
  );
}

export function FireflyProp({ lit = 1 }: { lit?: Lit }) {
  return (
    <Group>
      <Circle cx={50} cy={62} r={44} opacity={lit}>
        <RadialGradient c={vec(50, 62)} r={44} colors={[rgba(ACCENTS.sun.tint, 0.95), rgba(ACCENTS.leaf.tint, 0.35), rgba(ACCENTS.leaf.tint, 0)]} />
      </Circle>
      <Path path="M36 40 C20 22 14 40 30 48 Z M64 40 C80 22 86 40 70 48 Z" color={rgba(CREAM[50], 0.8)} />
      <Circle cx={50} cy={46} r={12} color={INK.soft} />
      <Circle cx={50} cy={66} r={15} color={mix(ACCENTS.sun.soft, INK.soft, 0.55)} />
      <Circle cx={50} cy={66} r={15} color={ACCENTS.sun.DEFAULT} opacity={lit}>
        <BlurMask blur={3} style="normal" />
      </Circle>
    </Group>
  );
}

export function WindowProp({ lit = 1 }: { lit?: Lit }) {
  return (
    <Group>
      <RoundedRect x={14} y={12} width={72} height={80} r={18} color={rgba(INK.deep, 0.55)} />
      <RoundedRect x={22} y={20} width={56} height={64} r={12} color={ACCENTS.sun.soft} opacity={lit}>
        <BlurMask blur={2} style="normal" />
      </RoundedRect>
      <Path path="M50 20 V84 M22 52 H78" color={rgba(INK.DEFAULT, 0.55)} style="stroke" strokeWidth={5} strokeCap="round" />
    </Group>
  );
}

export function LanternProp({ lit = 1 }: { lit?: Lit }) {
  return (
    <Group>
      <Circle cx={50} cy={58} r={46} opacity={lit}>
        <RadialGradient c={vec(50, 58)} r={46} colors={[rgba(ACCENTS.peach.tint, 0.9), rgba(ACCENTS.sun.soft, 0.3), rgba(ACCENTS.sun.soft, 0)]} />
      </Circle>
      <Path path="M40 22 Q50 10 60 22" color={INK.soft} style="stroke" strokeWidth={4} strokeCap="round" />
      <RoundedRect x={32} y={24} width={36} height={56} r={14} color={rgba(INK.soft, 0.5)} />
      <RoundedRect x={37} y={30} width={26} height={44} r={10} color={ACCENTS.sun.soft} opacity={lit} />
    </Group>
  );
}

export function ColorSwatch({ color }: { color: string }) {
  return (
    <Group>
      <Circle cx={50} cy={52} r={40}>
        <RadialGradient c={vec(40, 40)} r={52} colors={[mix(color, CREAM[50], 0.45), color]} />
      </Circle>
      <Circle cx={50} cy={52} r={40} color={INK.DEFAULT} style="stroke" strokeWidth={2.5} opacity={0.25} />
    </Group>
  );
}

/** a picture that is not drawn yet: a soft cloud (the label is written under the card) */
export function Placeholder() {
  return (
    <Group>
      {[
        [34, 58, 22],
        [52, 46, 26],
        [68, 60, 20],
        [50, 66, 22],
      ].map(([x, y, r], i) => (
        <Circle key={i} cx={x!} cy={y!} r={r!} color={rgba(CREAM[50], 0.75)}>
          <BlurMask blur={4} style="normal" />
        </Circle>
      ))}
    </Group>
  );
}
