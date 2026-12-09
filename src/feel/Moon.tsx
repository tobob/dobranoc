/**
 * The channel's sleepy moon (pastelki bobSenZimowy MOON: a crescent with a closed eye ‿ and a rosy cheek), alive:
 * it sways a little, breathes, and now and then flutters its eye or slowly opens it, peeks, and closes it again.
 * Drawn in the channel's 100-unit box; only the transform, the eye's vertical scale and opacities change per frame.
 */
import { Circle, Group, Oval, Path, RadialGradient, vec } from 'react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { ACCENTS, CREAM, INK } from '@/constants/ui';
import { rand, smooth } from '@/engine';

import { rgba } from './color';

const BODY = 'M45.8 18 A34 34 0 1 0 76.5 61.9 A27 27 0 0 1 45.8 18 Z';
const EYE_CLOSED = 'M22 50 Q26 54 30 50';
const EYE = { x: 26, y: 51 };
const CYCLE = 9;

/**
 * How open the moon's eye is (0 closed … 1 open) at time t: in each 9-second cycle the moon either sleeps on (35 %),
 * flutters its eye a little (35 %, under a second), or slowly opens it, peeks for a moment and closes it (30 %).
 */
export function moonEye(seed: number, t: number): number {
  'worklet';
  const k = Math.floor(t / CYCLE);
  const u = t - k * CYCLE;
  const r = rand(seed, k, 1);
  const at = 2 + 3 * rand(seed, k, 2);
  const x = u - at;
  if (x < 0 || r < 0.35) return 0;
  if (r < 0.7) return x > 0.9 ? 0 : 0.5 * Math.sin((Math.PI * x) / 0.9);
  // a slow peek: 1.4 s open, 1.6 s look, 1.6 s close
  if (x < 1.4) return 0.9 * smooth(0, 1.4, x);
  if (x < 3) return 0.9;
  return 0.9 * (1 - smooth(3, 4.6, x));
}

const SMILE = 'M30.5 60.6 Q33.6 64.2 36.8 60.2';

/**
 * `eye` (optional) scripts the eye instead of the random peeks (the goodnight sky's hero moment: the moon slowly
 * opens one eye, smiles, and goes back to sleep); `smile` (0 … 1) fades in a small soft smile beside the cheek.
 */
export function SleepyMoon({ x, y, size, t, vis, seed = 5, eye: eyeScript, smile }: {
  x: number; y: SharedValue<number>; size: number; t: SharedValue<number>; vis: SharedValue<number>; seed?: number;
  eye?: SharedValue<number>; smile?: SharedValue<number>;
}) {
  const transform = useDerivedValue(() => {
    const tt = t.get();
    const s = (size / 100) * (1 + 0.012 * Math.sin(tt / 2.9));
    return [{ translateX: x }, { translateY: y.get() + size * 0.02 * Math.sin(tt / 5.3) }, { rotate: 0.05 * Math.sin(tt / 7.7) }, { scale: s }, { translateX: -50 }, { translateY: -50 }];
  });
  const eye = useDerivedValue(() => (eyeScript ? eyeScript.get() : moonEye(seed, t.get())));
  const closedOpacity = useDerivedValue(() => 1 - smooth(0.05, 0.3, eye.get()));
  const openOpacity = useDerivedValue(() => smooth(0.02, 0.15, eye.get()));
  const eyeT = useDerivedValue(() => [{ translateX: EYE.x }, { translateY: EYE.y }, { scaleY: Math.max(0.05, eye.get()) }, { translateX: -EYE.x }, { translateY: -EYE.y }]);
  return (
    <Group transform={transform} opacity={vis}>
      {/* a soft halo hugging the crescent, so its edge melts into the sky */}
      <Circle cx={44} cy={52} r={46}>
        <RadialGradient c={vec(44, 52)} r={46} colors={[rgba(ACCENTS.sun.tint, 0.5), rgba(ACCENTS.sun.tint, 0.18), rgba(ACCENTS.plum.tint, 0)]} positions={[0.55, 0.75, 1]} />
      </Circle>
      <Path path={BODY} color={ACCENTS.sun.soft} />
      <Path path={BODY} color={rgba(INK.DEFAULT, 0.4)} style="stroke" strokeWidth={3} strokeJoin="round" />
      <Path path={EYE_CLOSED} color={rgba(INK.DEFAULT, 0.7)} style="stroke" strokeWidth={2.6} strokeCap="round" opacity={closedOpacity} />
      <Group transform={eyeT} opacity={openOpacity}>
        <Oval x={EYE.x - 2.6} y={EYE.y - 3.2} width={5.2} height={6.4} color={rgba(INK.DEFAULT, 0.8)} />
        <Circle cx={EYE.x + 0.9} cy={EYE.y - 1.2} r={1} color={CREAM[50]} />
      </Group>
      <Circle cx={25} cy={60} r={3} color={ACCENTS.rose.DEFAULT} opacity={0.6} />
      {smile ? <Path path={SMILE} color={rgba(INK.DEFAULT, 0.65)} style="stroke" strokeWidth={2.2} strokeCap="round" opacity={smile} /> : null}
    </Group>
  );
}
