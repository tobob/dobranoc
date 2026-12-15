/**
 * The app falls asleep (WORLD.md §2 end; Bob, 2026-12-08). Mr Owl on the night meadow says “Dobranoc. Kolorowych
 * snów.” (“Sweet dreams.”) and the camera slowly rises into the sky (≈ 11 s, eased in and out): the meadow and the owl slide down out of
 * view, the stars, the sleepy moon and puffy clouds come down to meet us at their own depths, and we float in a calm
 * pastel sky above a cloud bank — a star twinkles now and then, a soft falling star glides by, the moon peeks and
 * closes its eye again. The lullaby plays and the screen sinks slowly to almost dark. No "again?" — the evening ends.
 *
 * The sky up there is different every evening (Bob, 2026-12-09): tonight's mood comes from src/feel/skyMood.ts
 * (the date plus the animals met tonight) and is drawn by src/feel/GoodnightSky.tsx (lighter in low-power mode).
 *
 * The end (Bob 2026-12-10, "a final slow fade"): as the screen sinks, the night first closes softly round the moon,
 * like eyes slowly closing — the edges go first, the moon's light stays longest — and then everything sinks to almost
 * dark (the same timing as before: `dimAt` / `dimDur`).
 */
import { Canvas, Group, RadialGradient, Rect, vec } from 'react-native-skia';
import { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useDerivedValue, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { withDelay, withTiming } from '@/engine/anim';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { music, sfx } from '@/audio';
import { INK } from '@/constants/ui';
import { Particles, type Emitter } from '@/engine';
import { rgba } from '@/feel/color';
import { DuskMeadow, LIFT, Vignette, type MeadowPalette } from '@/feel/DuskMeadow';
import { useSkyLite } from '@/feel/power';
import { pickSky } from '@/feel/skyMood';
import { useLang } from '@/i18n';

import { fast, report } from './e2e';
import { eveningDate, getMemory } from './memory';
import { Bubble } from './stage/Bubble';
import { useAnimalCtl, StoryAnimal, animalVerbs } from './stage/StoryAnimal';
import { ENGINE_LINES } from './text';
import { useSpeech } from './voice';

/** the goodnight timeline, seconds from the start */
// dimAt/dimDur: a longer float in the sky with the lullaby before the screen sinks (Bob, 2026-12-09: evenings 6 / 9–10 min)
// (DEV `-dobranocFast N` runs the whole timeline N times faster for the e2e suites, src/story/e2e.ts)
const G = { say: 1.2, rise: 2.6, riseDur: 11, bloom: 10, dimAt: 56, dimDur: 30 };
export const GOODNIGHT = { ...(Object.fromEntries(Object.entries(G).map(([k, v]) => [k, fast(v * 1000) / 1000])) as typeof G), dimTo: 0.86 } as const;

// called from worklets (the sky's twinkles and falling stars): module-level, so native code never holds this screen (jsCall.ts)
const twinkle = () => sfx('star', { volume: 0.5 });
const fall = () => sfx('shooting-star');

/** `onDim`: the screen has sunk to dark (the evening is over: the screen may sleep; DEV soak starts the next one from here) */
export function Goodnight({ clock, night, palette, onDim, children }: { clock: SharedValue<number>; night: SharedValue<number>; palette: MeadowPalette; onDim?: () => void; children?: React.ReactNode }) {
  const lang = useLang();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const ctl = useAnimalCtl();
  const verbs = useMemo(() => animalVerbs(ctl, clock), [ctl, clock]);
  const speech = useSpeech(lang, (w, s) => (w === 'owl' ? verbs.talk(s) : undefined));
  const size = Math.min(width * 0.3, height * 0.2);
  const owl = { x: width * 0.72, feet: height * 0.62 };
  // tonight's sky: the date plus the animals that fell asleep tonight
  const plan = useMemo(() => {
    const date = eveningDate();
    const tonight = getMemory().tonight;
    return pickSky(date, tonight?.date === date ? tonight.animals.map((a) => a.id) : []);
  }, []);
  const lite = useSkyLite();
  const rise = useMemo(() => ({ at: GOODNIGHT.rise, dur: GOODNIGHT.riseDur }), []);
  const dark = useSharedValue(0);
  const lift = useSharedValue(0);
  // the deep sky blooms in over the rise and the first seconds after it
  const reveal = useSharedValue(0);
  const t0 = useSharedValue(-1);
  const local = useDerivedValue(() => (t0.get() < 0 ? 0 : clock.get() - t0.get()));
  useEffect(() => {
    t0.set(clock.get());
    night.set(withTiming(1, { duration: 4000 }));
    const timers = [
      setTimeout(() => speech.say([ENGINE_LINES.end, ENGINE_LINES.shh]), GOODNIGHT.say * 1000),
      // as Mr Owl says “Dobranoc” (“Goodnight”), the camera rises slowly into the sky
      setTimeout(() => {
        sfx('whoosh');
        sfx('goodnight'); // the lullaby's first phrase, slow, over the rise to the sky
        music.scene('lullaby'); // EveningScreen starts it with the phase; calling again is harmless
        lift.set(withTiming(1, { duration: GOODNIGHT.riseDur * 1000, easing: Easing.inOut(Easing.sin) }));
        reveal.set(withTiming(1, { duration: (GOODNIGHT.riseDur + GOODNIGHT.bloom) * 1000, easing: Easing.inOut(Easing.sin) }));
      }, GOODNIGHT.rise * 1000),
      setTimeout(() => sfx('sleep'), GOODNIGHT.dimAt * 1000),
      // DEV e2e probe: the screen has sunk to dark, the evening is over
      setTimeout(() => {
        report({ night: 'dim' });
        onDim?.();
      }, (GOODNIGHT.dimAt + GOODNIGHT.dimDur) * 1000),
    ];
    dark.set(withDelay(GOODNIGHT.dimAt * 1000, withTiming(GOODNIGHT.dimTo, { duration: GOODNIGHT.dimDur * 1000, easing: Easing.inOut(Easing.quad) })));
    return () => timers.forEach(clearTimeout);
    // once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const darkStyle = useAnimatedStyle(() => ({ opacity: dark.get() }));
  // the night closes round the moon (0 open … 1 closed), a little ahead of the overall dimming
  const close = useSharedValue(0);
  useEffect(() => {
    close.set(withDelay((GOODNIGHT.dimAt - 4) * 1000, withTiming(1, { duration: GOODNIGHT.dimDur * 800, easing: Easing.inOut(Easing.sin) })));
  }, [close]);
  const diag = Math.hypot(width, height);
  const closeC = vec(plan.moon.x * width, plan.moon.y * height);
  const closeR = useDerivedValue(() => diag * (1.3 - 0.75 * close.get()));
  const closeColors = useDerivedValue(() => {
    const k = close.get();
    return [rgba(INK.deep, 0), rgba(INK.deep, 0.25 * k), rgba(INK.deep, 0.9 * k)];
  });
  const groundT = useDerivedValue(() => [{ translateY: lift.get() * LIFT.ground * height }]);
  const layout = { width, height, horizon: height * 0.55, ground: owl.feet - size * 0.08 };
  const emitters: Emitter[] = useMemo(() => [{ id: 'ff', type: 'fireflies', start: 0, dur: 1e6, rate: 1.2, area: { x: 0, y: height * 0.45, w: width, h: height * 0.45 } }], [width, height]);
  return (
    <View style={styles.root}>
      <Canvas style={StyleSheet.absoluteFill}>
        <DuskMeadow layout={layout} t={clock} night={night} breathId="owl" palette={palette} lift={lift} reveal={reveal} dream skyT={local} onTwinkle={twinkle} onFall={fall} sky={plan} rise={rise} lite={lite} />
        <Group transform={groundT}>
          <StoryAnimal id="owl" pic="owl" x={owl.x} feet={owl.feet} size={size} clock={clock} ctl={ctl} cover={null} />
          <Particles t={clock} emitters={emitters} short={Math.min(width, height)} />
        </Group>
        <Vignette layout={layout} night={night} />
        <Rect x={0} y={0} width={width} height={height}>
          <RadialGradient c={closeC} r={closeR} colors={closeColors} positions={[0, 0.3, 1]} />
        </Rect>
      </Canvas>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.dark, darkStyle]} />
      <Bubble speech={speech} top={insets.top + 62} clock={clock} maxWidth={Math.min(width - 32, 640)} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 }, dark: { backgroundColor: INK.deep } });
