/**
 * Draws the engine's particles (particles.ts) on a Skia canvas from `t` (seconds, a shared value) — every particle
 * is a pure function of (emitter, index, t). A fixed pool of slots (SLOTS) reads the list computed once per frame;
 * each slot is a soft halo and a core disc (Nastrój: soft light, no hard shapes). Recording a Skia picture inside a
 * worklet (createPicture) failed on the UI thread in Skia 2.14, so the pool uses plain animated props instead.
 *
 *   <Particles t={clock} emitters={[{ id: 'ff', type: 'fireflies', start: 3, dur: 600, rate: 1.2, area }]} short={w} />
 */
import { Circle, Group } from '@shopify/react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { particlesAt, type Emitter, type Particle } from './particles';

const SLOTS = 36;
const CORE: Record<Particle['shape'], number> = { firefly: 17, mote: 22, sparkle: 14, note: 14 };
const HALO: Record<Particle['shape'], number> = { firefly: 0.28, mote: 0.35, sparkle: 0.3, note: 0.3 };

function Slot({ list, i }: { list: SharedValue<Particle[]>; i: number }) {
  const transform = useDerivedValue(() => {
    const p = list.value[i];
    return p ? [{ translateX: p.x }, { translateY: p.y }, { scale: p.size / 100 }] : [{ translateX: -9999 }];
  });
  const opacity = useDerivedValue(() => list.value[i]?.o ?? 0);
  const color = useDerivedValue(() => list.value[i]?.color ?? '#FFFFFF');
  const halo = useDerivedValue(() => {
    const p = list.value[i];
    return p ? HALO[p.shape] : 0;
  });
  const core = useDerivedValue(() => {
    const p = list.value[i];
    return p ? CORE[p.shape] : 0;
  });
  return (
    <Group transform={transform} opacity={opacity}>
      <Circle cx={0} cy={0} r={50} color={color} opacity={halo} />
      <Circle cx={0} cy={0} r={core} color={color} />
    </Group>
  );
}

export function Particles({ t, emitters, short }: { t: SharedValue<number>; emitters: Emitter[]; short: number }) {
  const list = useDerivedValue(() => particlesAt(emitters, t.value, short).slice(0, SLOTS));
  return (
    <Group>
      {Array.from({ length: SLOTS }, (_, i) => (
        <Slot key={i} list={list} i={i} />
      ))}
    </Group>
  );
}
