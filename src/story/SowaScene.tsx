/**
 * Pan Sowa's meadow: at sunset the owl dozes (a soft glow round it says "touch me"); a tap wakes it — it greets
 * and asks who we help tonight. Then the choice: 2–3 big frosted cards with sleepy animals, breathing slowly.
 * After an animal falls asleep the same screen shows its friends (plus one from the owl).
 */
import { Canvas } from 'react-native-skia';
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TOUCH_2CM } from '@/constants/ui';
import { Particles, type Emitter } from '@/engine';
import { DuskMeadow, Vignette, type MeadowPalette } from '@/feel/DuskMeadow';
import { TouchGlow, useTouchGlow } from '@/feel/TouchGlow';
import { useLang, useT } from '@/i18n';

import { particleScale } from './calm';
import { AUTO_PACE } from './mechanics/common';
import { animal } from './content';
import { Card } from './stage/Card';
import { Bubble } from './stage/Bubble';
import { grid, type Insets } from './stage/layout';
import { animalVerbs, StoryAnimal, useAnimalCtl } from './stage/StoryAnimal';
import { softHaptic, tapHaptic } from './stage/api';
import { ENGINE_LINES, tx } from './text';
import { useSpeech } from './voice';

function sowaLayout(W: number, H: number, ins: Insets, n: number) {
  const wide = W > H * 1.15;
  if (!wide) {
    const size = Math.min(W * 0.4, H * 0.21);
    const feet = ins.top + 170 + size;
    const tray = { x: 16 + ins.left, y: feet + 28, w: W - 32 - ins.left - ins.right, h: H - ins.bottom - 40 - (feet + 28) };
    return { wide, owl: { x: W / 2, feet, size }, tray, horizon: feet - size * 0.3, ground: feet - size * 0.08 };
  }
  const size = Math.min(H * 0.5, W * 0.26);
  const feet = H - ins.bottom - H * 0.12;
  const left = ins.left + 24;
  const tray = { x: left + size * 1.2, y: ins.top + 110, w: W - ins.right - 24 - (left + size * 1.2), h: H - ins.bottom - 40 - (ins.top + 110) };
  void n;
  return { wide, owl: { x: left + size * 0.6, feet, size }, tray, horizon: H * 0.5, ground: feet - size * 0.08 };
}

interface Props {
  mode: 'sunset' | 'choose';
  options: string[];
  /** the animal recommending its friends (null = Pan Sowa offers) */
  by: string | null;
  first: boolean;
  clock: SharedValue<number>;
  /** the ambient clock (sky, clouds, grass), slowing down with the wind-down (calm.ts) */
  ambient?: SharedValue<number>;
  night: SharedValue<number>;
  palette: MeadowPalette;
  auto: 'evening' | 'choose' | null;
  onWake: () => void;
  onPick: (id: string) => void;
  children?: React.ReactNode;
}

export function SowaScene({ mode, options, by, first, clock, ambient, night, palette, auto, onWake, onPick, children }: Props) {
  const lang = useLang();
  const t = useT();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const S = useMemo(() => sowaLayout(width, height, insets, options.length), [width, height, insets, options.length]);
  const cards = grid(options.length, S.tray, Math.max(TOUCH_2CM + 20, Math.min(200, S.tray.h / 2 - 30)), 40);
  const ctl = useAnimalCtl();
  const verbs = useMemo(() => animalVerbs(ctl, clock), [ctl, clock]);
  const glow = useTouchGlow(clock);
  const onTalk = useCallback((w: string, s: number) => (w === 'owl' ? verbs.talk(s) : undefined), [verbs]);
  const speech = useSpeech(lang, onTalk);
  const [awake, setAwake] = useState(mode !== 'sunset');
  const [pickedAt, setPicked] = useState<{ key: string; id: string } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = useCallback((ms: number, f: () => void) => timers.current.push(setTimeout(f, ms)), []);

  // asleep at sunset (eyes ‿ already), awake otherwise
  useEffect(() => {
    if (mode === 'sunset') ctl.sleepAt.set(-100);
  }, [mode, ctl]);

  const wake = useCallback(() => {
    if (awake) return;
    setAwake(true);
    softHaptic();
    ctl.sleepAt.set(-1);
    verbs.wow();
    later(400, () =>
      speech.say([ENGINE_LINES.hello, ENGINE_LINES.sunset]).then(() => {
        onWake();
      }),
    );
  }, [awake, ctl, verbs, speech, later, onWake]);

  // the choice: the owl asks (or the sleepy animal's friends are offered)
  const key = options.join(',');
  const picked = pickedAt?.key === key ? pickedAt.id : null;
  const pick = (id: string) => {
    if (picked) return;
    setPicked({ key, id });
    tapHaptic();
    speech.hush();
    verbs.joy();
    later(900, () => onPick(id));
  };
  const autoPick = useEffectEvent(() => pick(options[0]!));
  const ask = useEffectEvent(() => speech.say([by ? ENGINE_LINES.friends : first ? ENGINE_LINES.help : ENGINE_LINES.next]));
  useEffect(() => {
    if (mode !== 'choose') return;
    ask();
    if (auto === 'evening') later(3800 * AUTO_PACE, () => autoPick());
  }, [mode, key, auto, later]);

  useEffect(() => {
    if (mode === 'sunset' && auto) later(1500, () => (glow.add(S.owl.x, S.owl.feet - S.owl.size * 0.5), wake()));
    // once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hint = useSharedValue(0);
  useEffect(() => {
    hint.set(mode === 'sunset' && !awake ? withRepeat(withSequence(withTiming(1, { duration: 1600 }), withTiming(0.25, { duration: 1600 })), -1, true) : withTiming(0, { duration: 600 }));
  }, [mode, awake, hint]);
  const hintStyle = useAnimatedStyle(() => ({ opacity: hint.get() }));

  const layout = { width, height, horizon: S.horizon, ground: S.ground };
  const motes: Emitter[] = useMemo(() => [{ id: 'motes', type: 'motes', start: 0, dur: 1e6, rate: 1.4 * particleScale(), area: { x: width * 0.1, y: height * 0.06, w: width * 0.8, h: S.horizon * 0.85 } }], [width, height, S.horizon]);
  const owlBox = { left: S.owl.x - S.owl.size * 0.6, top: S.owl.feet - S.owl.size * 1.05, width: S.owl.size * 1.2, height: S.owl.size * 1.15 };

  return (
    <View style={styles.root} onTouchStart={(e) => glow.add(e.nativeEvent.pageX, e.nativeEvent.pageY)}>
      <Canvas style={StyleSheet.absoluteFill}>
        <DuskMeadow layout={layout} t={ambient ?? clock} night={night} breathId="owl" palette={palette} />
        <StoryAnimal id="owl" pic="owl" x={S.owl.x} feet={S.owl.feet} size={S.owl.size} clock={clock} ctl={ctl} cover={null} />
        <Particles t={clock} emitters={motes} short={Math.min(width, height)} />
        <Vignette layout={layout} night={night} />
        <TouchGlow glow={glow} size={Math.min(width, height) * 0.3} />
      </Canvas>
      <Animated.View pointerEvents="none" style={[styles.owlGlow, owlBox, { borderRadius: owlBox.width }, hintStyle]} />
      <Pressable accessibilityRole="button" accessibilityLabel={t('a11y.owl')} onPress={wake} style={[styles.abs, owlBox]} disabled={awake} />
      {mode === 'choose'
        ? options.map((id, i) => {
            const a = animal(id);
            if (!a || !cards.pts[i]) return null;
            return (
              <Card
                key={`${key}-${id}`}
                pic={{ key: id, slug: a.pic, animal: id }}
                x={cards.pts[i]!.x}
                y={cards.pts[i]!.y - 12}
                size={cards.cell}
                clock={clock}
                lang={lang}
                delay={300 + i * 220}
                glow={picked === id}
                dim={!!picked && picked !== id}
                caption={tx(a.name, lang)}
                onTap={() => pick(id)}
                onDrop={() => {
                  pick(id);
                  return true;
                }}
              />
            );
          })
        : null}
      <Bubble speech={speech} top={insets.top + 62} clock={clock} maxWidth={Math.min(width - 32, 640)} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  abs: { position: 'absolute' },
  owlGlow: { position: 'absolute', backgroundColor: 'rgba(254, 246, 216, 0.16)', boxShadow: '0px 0px 60px rgba(254, 246, 216, 0.7)' },
});
