/**
 * The app falls asleep (WORLD.md §2 end): the night meadow, Pan Sowa awake on watch, fireflies, „Dobranoc.
 * Kolorowych snów.”, and then the screen sinks slowly to almost black. No "again?" — the evening has an end.
 */
import { Canvas } from 'react-native-skia';
import { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { INK } from '@/constants/ui';
import { Particles, type Emitter } from '@/engine';
import { DuskMeadow, Vignette, type MeadowPalette } from '@/feel/DuskMeadow';
import { useLang } from '@/i18n';

import { Bubble } from './stage/Bubble';
import { useAnimalCtl, StoryAnimal, animalVerbs } from './stage/StoryAnimal';
import { ENGINE_LINES } from './text';
import { useSpeech } from './voice';

export function Goodnight({ clock, night, palette, children }: { clock: SharedValue<number>; night: SharedValue<number>; palette: MeadowPalette; children?: React.ReactNode }) {
  const lang = useLang();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const ctl = useAnimalCtl();
  const verbs = useMemo(() => animalVerbs(ctl, clock), [ctl, clock]);
  const speech = useSpeech(lang, (w, s) => (w === 'owl' ? verbs.talk(s) : undefined));
  const size = Math.min(width * 0.3, height * 0.2);
  const owl = { x: width * 0.72, feet: height * 0.62 };
  const dark = useSharedValue(0);
  useEffect(() => {
    night.set(withTiming(1, { duration: 4000 }));
    const id = setTimeout(() => speech.say([ENGINE_LINES.end, ENGINE_LINES.shh]), 1200);
    dark.set(withDelay(9000, withTiming(0.82, { duration: 20000 })));
    return () => clearTimeout(id);
    // once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const darkStyle = useAnimatedStyle(() => ({ opacity: dark.get() }));
  const layout = { width, height, horizon: height * 0.55, ground: owl.feet - size * 0.08 };
  const emitters: Emitter[] = useMemo(() => [{ id: 'ff', type: 'fireflies', start: 0, dur: 1e6, rate: 1.2, area: { x: 0, y: height * 0.45, w: width, h: height * 0.45 } }], [width, height]);
  return (
    <View style={styles.root}>
      <Canvas style={StyleSheet.absoluteFill}>
        <DuskMeadow layout={layout} t={clock} night={night} breathId="owl" palette={palette} />
        <StoryAnimal id="owl" pic="owl" x={owl.x} feet={owl.feet} size={size} clock={clock} ctl={ctl} cover={null} />
        <Particles t={clock} emitters={emitters} short={Math.min(width, height)} />
        <Vignette layout={layout} night={night} />
      </Canvas>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.dark, darkStyle]} />
      <Bubble speech={speech} top={insets.top + 62} clock={clock} maxWidth={Math.min(width - 32, 640)} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 }, dark: { backgroundColor: INK.deep } });
