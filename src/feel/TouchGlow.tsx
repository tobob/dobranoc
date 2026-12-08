/**
 * Soft touch feedback (docs/CONCEPT.md → Nastrój): where a finger touches, a warm glow ripples out and a little cloud
 * puff breathes open and fades (1.4 s). No bursts, no confetti. Up to 4 at once.
 *
 *   const glow = useTouchGlow(clock);   <View onTouchStart={(e) => glow.add(e.nativeEvent.pageX, e.nativeEvent.pageY)}>
 *   <TouchGlow glow={glow} />           (inside the Canvas, above the scene)
 */
import { BlurMask, Circle, Group, RadialGradient, vec } from '@shopify/react-native-skia';
import { useCallback } from 'react';
import { useDerivedValue, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { ACCENTS, CREAM } from '@/constants/ui';

import { rgba } from './color';

const DUR = 1.4;
const SLOTS = 4;

type Touch = { x: number; y: number; t0: number };
export type Glow = { touches: SharedValue<Touch[]>; clock: SharedValue<number>; add: (x: number, y: number) => void };

export function useTouchGlow(clock: SharedValue<number>): Glow {
  const touches = useSharedValue<Touch[]>([]);
  const add = useCallback(
    (x: number, y: number) => {
      touches.set([...touches.get().slice(-(SLOTS - 1)), { x, y, t0: clock.get() }]);
    },
    [touches, clock],
  );
  return { touches, clock, add };
}

function Slot({ glow, i, size }: { glow: Glow; i: number; size: number }) {
  const { touches, clock } = glow;
  const u = useDerivedValue(() => {
    const tc = touches.value[i];
    return tc ? Math.min(1, Math.max(0, (clock.value - tc.t0) / DUR)) : 1;
  });
  const c = useDerivedValue(() => {
    const tc = touches.value[i];
    return vec(tc?.x ?? -999, tc?.y ?? -999);
  });
  const r = useDerivedValue(() => size * (0.35 + 0.65 * (1 - (1 - u.value) ** 3)));
  const opacity = useDerivedValue(() => (u.value >= 1 ? 0 : (1 - u.value) ** 2));
  const puff = useDerivedValue(() => {
    const tc = touches.value[i];
    const k = 1 - (1 - u.value) ** 2;
    return [{ translateX: tc?.x ?? -999 }, { translateY: tc?.y ?? -999 }, { scale: 0.6 + 0.6 * k }];
  });
  const puffOpacity = useDerivedValue(() => (u.value >= 1 ? 0 : 0.7 * Math.sin(Math.PI * Math.min(1, u.value * 1.2))));
  return (
    <Group>
      <Circle c={c} r={r} opacity={opacity} blendMode="screen">
        <RadialGradient c={c} r={r} colors={[rgba(ACCENTS.sun.tint, 0.75), rgba(ACCENTS.rose.tint, 0.3), rgba(ACCENTS.rose.tint, 0)]} />
      </Circle>
      <Group transform={puff} opacity={puffOpacity}>
        {[[-0.18, 0.02, 0.16], [0, -0.06, 0.2], [0.18, 0.02, 0.15], [0.02, 0.08, 0.17]].map(([x, y, rr], k) => (
          <Circle key={k} cx={x! * size} cy={y! * size} r={rr! * size} color={rgba(CREAM[50], 0.55)}>
            <BlurMask blur={size * 0.05} style="normal" />
          </Circle>
        ))}
      </Group>
    </Group>
  );
}

export function TouchGlow({ glow, size }: { glow: Glow; size: number }) {
  return (
    <Group>
      {Array.from({ length: SLOTS }, (_, i) => (
        <Slot key={i} glow={glow} i={i} size={size} />
      ))}
    </Group>
  );
}
