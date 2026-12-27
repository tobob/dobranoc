/**
 * The evening, screen by screen (docs/scenarios/WORLD.md §2): Mr Owl at sunset → the choice → an animal's story
 * → its friends → … 2 or 4 animals → an ending → the app falls asleep. State: src/story/evening.ts (pure);
 * memory (met animals, tonight's facts): src/story/memory.ts. Every change of screen is a slow fade.
 *
 * DEV (no effect in release) — see src/app/index.tsx for the launch arguments that auto-play it for screenshots.
 */
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router, useIsFocused } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useFrameCallback, useSharedValue } from 'react-native-reanimated';
import { useDoubleBack } from '@/components/double-back';
import { useAppInsets } from '@/components/insets';
import { withTiming } from '@/engine/anim';

import { music, wakeAudio } from '@/audio';
import { ACCENTS, INK } from '@/constants/ui';
import { DEFAULT_PALETTE } from '@/feel/DuskMeadow';
import { envOf } from '@/feel/env';
import { gpuOk, useLowPower } from '@/engine/power';
import { useT } from '@/i18n';

import { ambientSpeed, CALM, calmOf, setCalm } from './calm';
import { animal, scenario } from './content';
import { endingPlan } from './endings';
import { nightOf, startEvening, step, type Evening, type EveningEvent } from './evening';
import { GpuFallback } from './GpuFallback';
import { Goodnight, GOODNIGHT } from './Goodnight';
import { DEV_LAMBS, DEV_NO_GPU, DEV_SOAK, devNextDay, report } from './e2e';
import { eveningDate, getMemory, rememberAnimal, setMemory, syncLowPower } from './memory';
import { regionInfo, scenePalette } from './regions';
import { SowaScene } from './SowaScene';
import { CalmGrade } from './stage/CalmGrade';
import { StoryPlayer, type PlayedStory } from './stage/StoryPlayer';
import { ENGINE_LINES } from './text';
import type { CanonVariant } from './types';
import { readMs } from './voice';

/**
 * The goodnight ritual after every animal's story (Bob, 2026-12-09: longer, calmer stories): Mr Owl and the child
 * light one star for it before it falls asleep — the same small gesture every time, like a bedtime routine. Skipped
 * when the story already ends by lighting stars or lights. Underwater (the sea's stories) no star shines: a jellyfish
 * glows instead.
 */
function withRitual(v: CanonVariant, underwater = false): CanonVariant {
  if (v.steps[v.steps.length - 1]?.mechanic === 'lights') return v;
  const light = underwater
    ? { intro: [ENGINE_LINES.glow], item: { key: 'meduza', slug: 'meduza' } }
    : { intro: [ENGINE_LINES.star], item: { key: 'star', prop: 'star' as const } };
  return { ...v, steps: [...v.steps, { mechanic: 'lights', ...light, n: 1, mode: 'on', gender: 'f' }] };
}

/** the evening's own keep-awake lock (expo-keep-awake tags are separate locks) */
const KEEP_AWAKE_TAG = 'dobranoc-evening';

export interface DevStart {
  /** auto-play: everything ('evening'), only up to the first choice ('choose'), or the story/ending given */
  auto: 'evening' | 'choose' | 'story' | 'goodnight' | null;
  animal?: string;
  variant?: string;
  ending?: 'sheep' | 'stars';
  /** start the sky this dark (0 dusk … 1 night) to look at the night stages */
  night?: number;
  /** DEV timing: this many animals tonight instead of the grown-ups' setting */
  animals?: number;
}

export function EveningScreen({ dev, wish }: { dev?: DevStart; wish?: string }) {
  const t = useT();
  const insets = useAppInsets();
  useDoubleBack(t('back.again'));
  const [ev, setEv] = useState<Evening>(() => {
    let e = startEvening(eveningDate(), getMemory());
    if (dev?.animals) e = { ...e, total: dev.animals };
    if (DEV_LAMBS) e = { ...e, lambs: DEV_LAMBS };
    if (dev?.animal) e = step(e, getMemory(), { e: 'pick', animal: dev.animal, variant: dev.variant });
    if (dev?.ending) e = { ...e, phase: { k: 'ending', which: dev.ending, lambs: DEV_LAMBS } };
    if (dev?.auto === 'goodnight') e = { ...e, phase: { k: 'goodnight' } };
    return e;
  });
  // the evening whose goodnight sky has sunk to dark (the screen may sleep then; see keepOn below)
  const [dimmedOn, setDimmedOn] = useState<string | null>(null);
  const evDate = useRef(ev.date);
  useEffect(() => {
    evDate.current = ev.date;
  }, [ev.date]);
  // DEV soak (`-dobranocSoak N`, src/story/e2e.ts): once the goodnight sky has dimmed, tomorrow's evening starts in the
  // same process, N evenings in all — memory, timers and stalls over a long session
  const soak = useRef(1);
  const dimmed = useCallback(() => {
    // the evening is over: the screen may sleep now
    setDimmedOn(evDate.current);
    if (soak.current >= DEV_SOAK || !devNextDay()) return;
    soak.current++;
    let e = startEvening(eveningDate(), getMemory());
    if (dev?.animals) e = { ...e, total: dev.animals };
    if (DEV_LAMBS) e = { ...e, lambs: DEV_LAMBS };
    setEv(e);
  }, [dev]);
  useEffect(() => {
    if (DEV_SOAK > 1) report({ soak: `${soak.current}/${DEV_SOAK}` });
  }, [ev.date]);
  // A new day while the app slept in the background (left open on the dimmed goodnight sky overnight, or in the middle
  // of an evening): back in the foreground after 6:00 the next day (eveningDate), tonight's evening starts at sunset
  // instead of yesterday's dark screen. Within the same evening it carries on where it was (E2E-LIFE-03).
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') return;
      const today = eveningDate();
      setEv((e) => (e.date === today ? e : startEvening(today, getMemory())));
    });
    return () => sub.remove();
  }, []);
  // no GPU for Skia (react-native-skia 3 on a device without Vulkan 1.1): every canvas would stay blank and the
  // child gets the calm plain-view night instead (GpuFallback, with the lullaby); DEV `-dobranocNoGpu 1` forces it
  const [gpu] = useState(() => !DEV_NO_GPU && gpuOk());
  useEffect(() => report({ gpu: gpu ? 'ok' : 'fallback' }), [gpu]);

  // The screen stays on through the evening (Bob, 2026-12-10): from waking Mr Owl until the goodnight sky has sunk to
  // dark (the falling-asleep moments and the goodnight sky are long stretches without a touch). Never on the sunset
  // screen, in the grown-ups area (or the valley: another screen on top), in the background or in the GPU fallback.
  const focused = useIsFocused();
  const [active, setActive] = useState(() => AppState.currentState === 'active');
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setActive(s === 'active'));
    return () => sub.remove();
  }, []);
  const keepOn = gpu && focused && active && ev.phase.k !== 'sunset' && !(ev.phase.k === 'goodnight' && dimmedOn === ev.date);
  useEffect(() => {
    report({ keep: keepOn ? 1 : 0 });
    if (!keepOn) return;
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    return () => {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    };
  }, [keepOn]);
  // tonight's music: one variation per scene, from the evening's seed (and this session), before the first scene
  useEffect(() => music.evening(ev.seed), [ev.seed]);
  const lowPower = useLowPower();
  useEffect(() => syncLowPower(lowPower), [lowPower]);
  const send = useCallback((x: EveningEvent) => setEv((e) => step(e, getMemory(), x)), []);
  // DEV e2e probe (src/story/e2e.ts; no-op unless -dobranocE2E 1)
  useEffect(() => {
    const p = ev.phase;
    report({
      phase: p.k,
      options: p.k === 'choose' ? p.options.join(',') : null,
      by: p.k === 'choose' ? (p.by ?? 'owl') : null,
      story: p.k === 'story' ? `${p.animal}.${p.variant}` : null,
      done: `${ev.done.length}/${ev.total}`,
      ending: p.k === 'ending' ? p.which : ev.ending,
      lambs: p.k === 'ending' ? (p.lambs ?? null) : null,
      night: p.k === 'goodnight' ? 'rising' : null,
      date: `${ev.date} ${ev.seed}`,
    });
  }, [ev]);

  // one clock for the whole evening (seconds), from the frame timestamps, and the ambient clock of the world around
  // (sky, clouds, grass, breathing) that slows down as the evening winds down (calm.ts)
  const clock = useSharedValue(0);
  const ambient = useSharedValue(0);
  const t0 = useSharedValue(-1);
  useFrameCallback((f) => {
    if (t0.get() < 0) t0.set(f.timestamp);
    const now = (f.timestamp - t0.get()) / 1000;
    const dt = Math.min(0.1, Math.max(0, now - clock.get()));
    clock.set(now);
    ambient.set(ambient.get() + dt * ambientSpeed(CALM.get()));
  });
  const night = useSharedValue(dev?.night ?? (ev.phase.k === 'goodnight' ? 0.97 : nightOf(ev)));
  // a new evening in the same process (a new day back from the background, DEV soak): the sky goes back to dusk
  const firstDate = useRef(ev.date);
  useEffect(() => {
    if (ev.date !== firstDate.current) night.set(withTiming(nightOf(ev), { duration: 3000 }));
    // once per evening
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ev.date]);

  // a wish from the valley map: meet this animal next
  const used = useRef<string | null>(null);
  useEffect(() => {
    if (!wish || used.current === wish) return;
    if (ev.phase.k === 'choose' || ev.phase.k === 'sunset') {
      used.current = wish;
      const id = setTimeout(() => send({ e: 'pick', animal: wish }), 0);
      return () => clearTimeout(id);
    }
  }, [wish, ev.phase.k, send]);

  // remembered the moment the animal falls asleep, not after the long lullaby that follows: a phone put away (or an
  // app closed) during it used to leave the animal "not met yet" in the valley (closed test, 2026-12)
  const asleep = useCallback(
    (played: PlayedStory) => {
      const ph = ev.phase;
      if (ph.k !== 'story') return;
      rememberAnimal({ id: ph.animal, variant: ph.variant, facts: played.facts, learning: played.learning }, animal(ph.animal)?.region ?? '');
    },
    [ev.phase],
  );
  const finished = useCallback(() => send({ e: 'storyDone' }), [send]);
  const endingDone = useCallback(() => {
    if (ev.phase.k === 'ending') {
      const which = ev.phase.which;
      setMemory((m) => ({ ...m, lastEnding: which }));
    }
    send({ e: 'endingDone' });
  }, [ev.phase, send]);

  const autoStory = !!dev && (dev.auto === 'evening' || dev.auto === 'story');
  const ph = ev.phase;
  // the wind-down: one step calmer per animal asleep (a warmer, darker grade, fewer particles, slower world, softer
  // music); the later stories get the slower night piece
  const calm = calmOf(ev);
  useEffect(() => {
    setCalm(calm);
    music.calm(calm);
  }, [calm]);
  useEffect(() => () => setCalm(0, 0), []);
  const gradeK = useSharedValue(1);
  useEffect(() => {
    gradeK.set(withTiming(ev.phase.k === 'goodnight' ? 0.45 : 1, { duration: 8000 }));
  }, [ev.phase.k, gradeK]);
  const late = calm >= 0.5;
  // sunset: the night bed while Mr Owl dozes (it may start before the first touch, softly); SowaScene moves on to
  // the dusk music the moment he wakes
  // (the GPU fallback keeps its lullaby: the evening's phases do not run there)
  useEffect(
    () =>
      gpu ? music.scene(ph.k === 'sunset' ? 'sunset' : ph.k === 'story' ? (late ? 'night' : 'story') : ph.k === 'ending' ? 'night' : ph.k === 'goodnight' ? 'lullaby' : 'dusk') : undefined,
    [ph.k, late, gpu],
  );

  // DEV timing report: when each phase starts, and the whole evening at realistic speed (the bubbles stay as long as
  // a calm voice takes to say the line, voice.ts readMs) — run with `-dobranocAuto evening`
  const timing = useRef<{ t0: number; marks: string[] }>({ t0: 0, marks: [] });
  useEffect(() => {
    if (!__DEV__) return;
    const T = timing.current;
    if (!T.t0) T.t0 = Date.now();
    const s = ((Date.now() - T.t0) / 1000).toFixed(0);
    const mark = `${s}s ${ph.k}${ph.k === 'story' ? ` ${ph.animal}.${ph.variant}` : ph.k === 'ending' ? ` ${ph.which}` : ''}`;
    if (T.marks.length) console.log(`[dobranoc timing] ${T.marks[T.marks.length - 1]} → ${mark}`);
    T.marks.push(mark);
    if (ph.k !== 'goodnight') return;
    // the evening is over when the screen has sunk to dark on the goodnight sky
    const id = setTimeout(() => {
      const total = (Date.now() - T.t0) / 1000;
      console.log(`[dobranoc timing] ${ev.total} animals, ${Math.floor(total / 60)} min ${Math.round(total % 60)} s (${total.toFixed(0)} s; voice pace ${readMs('x'.repeat(40))} ms per 40 chars) | ${T.marks.join(' → ')}`);
    }, (GOODNIGHT.dimAt + GOODNIGHT.dimDur * 0.5) * 1000);
    return () => clearTimeout(id);
    // one mark per phase change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ph]);
  const overlay = (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <Pressable
        onPress={() => router.push('/grown-ups')}
        testID="grownups-corner"
        accessibilityRole="button"
        accessibilityLabel={t('a11y.grownups')}
        hitSlop={8}
        style={[styles.corner, { top: insets.top + 8, left: insets.left + 12 }]}
      >
        <View style={styles.dot} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </Pressable>
      {/* Dolina Snów (Valley of Dreams) only at the start of the evening: the new animals never call after the first one (Bob, 2026-12-09) */}
      {(ph.k === 'choose' || ph.k === 'sunset') && ev.done.length === 0 ? (
        <Pressable
          onPress={() => router.push('/valley')}
          testID="valley-button"
          accessibilityRole="button"
          accessibilityLabel={t('a11y.valley')}
          hitSlop={8}
          style={[styles.corner, styles.valley, { top: insets.top + 8, right: insets.right + 12 }]}
        >
          <View style={styles.moon} />
          <View style={styles.moonCut} />
        </Pressable>
      ) : null}
    </View>
  );

  const body = useMemo(() => {
    if (ph.k === 'sunset' || ph.k === 'choose')
      return (
        <SowaScene
          mode={ph.k}
          options={ph.k === 'choose' ? ph.options : []}
          by={ph.k === 'choose' ? ph.by : null}
          first={ev.done.length === 0}
          clock={clock}
          ambient={ambient}
          night={night}
          palette={DEFAULT_PALETTE}
          auto={dev?.auto === 'evening' ? 'evening' : dev?.auto === 'choose' ? 'choose' : null}
          onWake={() => send({ e: 'wake' })}
          onPick={(id) => send({ e: 'pick', animal: id })}
        >
          {overlay}
        </SowaScene>
      );
    if (ph.k === 'story') {
      const sc = scenario(ph.animal);
      const v = sc?.variants.find((x) => x.id === ph.variant && x.playable);
      if (!sc || !v) return null;
      return (
        <StoryPlayer
          who={{ id: sc.id, pic: sc.pic, home: sc.home }}
          variant={withRitual(v, envOf(sc.region, sc.id) === 'underwater')}
          sleepBeat
          palette={scenePalette(sc.region, sc.habitat)}
          clock={clock}
          ambient={ambient}
          night={night}
          nightTo={nightOf({ ...ev, done: [...ev.done, { animal: sc.id, variant: v.id }] })}
          auto={autoStory}
          awake={sc.id === 'owl'}
          onAsleep={asleep}
          onFinished={finished}
        >
          {overlay}
        </StoryPlayer>
      );
    }
    if (ph.k === 'ending') {
      const plan = endingPlan(ph.which, ev.total > 3, ph.lambs);
      return (
        <StoryPlayer
          who={plan.who}
          variant={plan.variant}
          opening={plan.opening}
          awake={plan.awake}
          palette={regionInfo('meadow').palette}
          clock={clock}
          ambient={ambient}
          night={night}
          nightTo={0.97}
          auto={autoStory}
          onFinished={endingDone}
        >
          {overlay}
        </StoryPlayer>
      );
    }
    return (
      <Goodnight clock={clock} night={night} palette={regionInfo('meadow').palette} onDim={dimmed}>
        {overlay}
      </Goodnight>
    );
    // the overlay is rebuilt with the phase anyway
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ev, clock, ambient, night, asleep, finished, endingDone, send, autoStory, dev?.auto, dimmed]);

  const sceneKey = ph.k === 'story' ? `story-${ph.animal}` : ph.k === 'ending' ? `ending-${ph.which}` : ph.k === 'goodnight' ? 'goodnight' : 'sowa';
  if (!gpu) return <GpuFallback>{overlay}</GpuFallback>;
  return (
    <View style={styles.root} onTouchStart={wakeAudio}>
      <Animated.View key={sceneKey} entering={FadeIn.duration(1200)} exiting={FadeOut.duration(900)} style={StyleSheet.absoluteFill}>
        {body}
      </Animated.View>
      <CalmGrade k={gradeK} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: INK.deep },
  corner: {
    position: 'absolute',
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 248, 236, 0.12)',
  },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: ACCENTS.sun.tint, opacity: 0.6 },
  valley: { width: 52, height: 52, borderRadius: 26 },
  moon: { width: 24, height: 24, borderRadius: 12, backgroundColor: ACCENTS.sun.soft, opacity: 0.85 },
  moonCut: { position: 'absolute', width: 20, height: 20, borderRadius: 10, left: 20, top: 12, backgroundColor: 'rgba(110, 102, 119, 0.9)' },
});
