/**
 * Plays one variant of one animal (docs/scenarios/WORLD.md §2 step 3) on the land's evening meadow:
 *   for each step: its lines (the question first) → the mechanic (src/story/mechanics) → the fact, if any;
 *   then the animal yawns and falls asleep, says goodnight, and the sky gets one step darker (`nightTo`).
 * The same player runs the endings (counting sheep with Edyta, the stars' lullaby) from small built-in scenarios.
 *
 * Lines show as a soft bubble until voices exist (voice.ts). DEV `auto` lets every mechanic play itself.
 */
import { Canvas, Group } from 'react-native-skia';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useDerivedValue, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useAppInsets } from '@/components/insets';
import { withTiming } from '@/engine/anim';

import { sfx } from '@/audio';
import { homeBox } from '@/art/anchors';
import { Particles, type Emitter } from '@/engine';
import { facingOf } from '@/engine/acting';
import { useLowPower } from '@/engine/power';
import { DuskMeadow, Vignette, type MeadowPalette } from '@/feel/DuskMeadow';
import { envOf, useFloat } from '@/feel/env';
import { TouchGlow, useTouchGlow } from '@/feel/TouchGlow';
import { Underwater } from '@/feel/Underwater';
import { translate, useLang } from '@/i18n';

import { Branch } from '../art/Branch';
import { Dye } from '../art/Dye';
import { Picture, rigOf } from '../art/Picture';
import { calmTarget, particleScale } from '../calm';
import { MECHANIC_VIEWS } from '../mechanics';
import { hidesBehindHome, hidesFirst } from '../mechanics/common';
import { fast, report } from '../e2e';
import { picName } from '../names';
import { factLine } from '../text';
import type { CanonLine, CanonStep, CanonVariant, Fact, Pic } from '../types';
import { useSpeech } from '../voice';
import type { StageApi } from './api';
import { Bubble } from './Bubble';
import { noteTouch } from './HandHint';
import { stageLayout } from './layout';
import { animalVerbs, arrivalTime, StoryAnimal, useAnimalCtl } from './StoryAnimal';

export interface PlayedStory {
  facts: Fact[];
  learning: string[];
}

interface Props {
  /** the animal (or the ending's host) */
  who: { id: string; pic: string; home?: string };
  variant: Pick<CanonVariant, 'steps' | 'sleep' | 'learning' | 'scene'>;
  palette: MeadowPalette;
  clock: SharedValue<number>;
  /** the ambient clock (sky, clouds, grass), slowing down with the wind-down (calm.ts) */
  ambient?: SharedValue<number>;
  night: SharedValue<number>;
  nightTo: number;
  auto: boolean;
  /** the owl stays awake at the end (it watches over the valley) */
  awake?: boolean;
  /** lines said before the first step (an ending's invitation) */
  opening?: CanonLine[];
  /** after the goodnight line, a long quiet falling-asleep moment with the lullaby (animal stories, not endings) */
  sleepBeat?: boolean;
  /** the animal has just closed its eyes (the story counts as heard from here on) */
  onAsleep?: (played: PlayedStory) => void;
  onFinished: (played: PlayedStory) => void;
  children?: ReactNode;
}

/**
 * The falling-asleep moment after an animal's goodnight line (Bob, 2026-12-09: longer, calmer, no new lines): the
 * lullaby's phrase, the animal breathing with closed eyes, fireflies drifting by, a star twinkling now and then.
 * `base + late · wind-down` seconds (≈ 25 s for the first animal, ≈ 35 s for the last); a tap moves on gently.
 */
export const SLEEP_BEAT = { base: 25, late: 10, twinkle: 7 } as const;

export function StoryPlayer({ who, variant, palette, clock, ambient, night, nightTo, auto, awake, opening, sleepBeat, onAsleep, onFinished, children }: Props) {
  const lang = useLang();
  const { width, height } = useWindowDimensions();
  const insets = useAppInsets();
  const L = useMemo(() => stageLayout(width, height, insets), [width, height, insets]);
  // the animal walks (hops, flies) in from off screen, head first
  const offL = L.animal.x + L.animal.size * 0.7;
  const offR = L.width - L.animal.x + L.animal.size * 0.7;
  const ctl = useAnimalCtl({ left: offL, right: offR });
  const arrival = useMemo(() => arrivalTime(who.pic, L.animal.size, Math.max(offL, offR)), [who.pic, L.animal.size, offL, offR]);
  const verbs = useMemo(() => animalVerbs(ctl, clock), [ctl, clock]);
  const glow = useTouchGlow(clock);
  const [cover, setCover] = useState<{ pic: Pic; chosen?: string } | null>(null);
  // the octopus changes colour, as octopuses do: it takes the colour the child picked, right away (closed test,
  // 2026-12: until the cloud at the very end nothing showed that a colour had been chosen)
  const [dyed, setDyed] = useState<string | null>(null);
  const [current, setCurrent] = useState<{ step: CanonStep; n: number; done: () => void } | null>(null);
  const [emitters, setEmitters] = useState<Emitter[]>([]);
  // the variant's own scene (its home picture, a branch to sit on) shows from its step on (`scene.from`, 1-based;
  // steps + 1 = the goodnight); `stepNo` is the step playing now (0 = arriving)
  const [stepNo, setStepNo] = useState(0);
  const scene = variant.scene;
  const sceneOn = !!scene && stepNo >= scene.from;
  const homeSlug = scene && scene.home !== undefined ? (sceneOn ? (scene.home ?? undefined) : undefined) : who.home;
  const perchOn = !!scene?.perch && sceneOn;
  const perchK = useSharedValue(scene?.perch && scene.from <= 1 ? 1 : 0);
  useEffect(() => {
    if (perchOn && perchK.get() < 1) perchK.set(withTiming(1, { duration: 900 }));
  }, [perchOn, perchK]);
  // "who is hiding behind the stone?": the home picture (a stone) slides over the animal and grows, the animal hides
  // behind it; `behindK` 0 → 1 while it covers, `behind` while it is drawn in front of the animal
  const behindK = useSharedValue(0);
  const [behind, setBehind] = useState(false);
  const chosen = useRef<Pic | null>(null);
  const alive = useRef(true);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(
    () => () => {
      alive.current = false;
      timers.current.forEach(clearTimeout);
    },
    [],
  );
  const later = useCallback((ms: number, f: () => void) => {
    timers.current.push(
      setTimeout(() => {
        if (alive.current) f();
      }, ms),
    );
  }, []);
  // (DEV `-dobranocFast` shortens the story's waits for the e2e suites)
  const wait = useCallback((ms: number) => new Promise<void>((r) => later(fast(ms), r)), [later]);
  // the falling-asleep moment: a tap ends it early (set while it runs)
  const skipBeat = useRef<(() => void) | null>(null);

  const onTalk = useCallback((w: string, s: number) => (w === who.id ? verbs.talk(s) : undefined), [who.id, verbs]);
  const speech = useSpeech(lang, onTalk);

  const sparkle = useCallback(
    (x: number, y: number) => {
      const s = Math.min(L.width, L.height) * 0.12;
      const now = clock.get(); // read here, not inside the state updater (that runs during render)
      setEmitters((e) => [...e.filter((x) => x.type !== 'sparkles' || x.start > now - 3), { id: `sp${now}`, type: 'sparkles', start: now, dur: 0.7, rate: 7, size: 0.7, area: { x: x - s, y: y - s, w: 2 * s, h: 2 * s } }]);
    },
    [L, clock],
  );

  const homeAt = useMemo(() => {
    if (!homeSlug) return undefined;
    const h = homeBox(homeSlug, L.animal.x, L.animal.size);
    return { slug: homeSlug, x: h.x + h.size / 2, y: L.animal.feet - h.size * 0.96 + h.size / 2, size: h.size };
  }, [homeSlug, L]);
  // where the stone covers the hiding animal: a big stone a little to the home's side of the animal, on the ground
  const coverBox = useMemo(() => {
    const size = L.animal.size * 0.98;
    const cx = L.animal.x + L.animal.size * 0.14;
    return { x: cx - size / 2, y: L.animal.feet - size * 0.96, size };
  }, [L]);
  const facing = useMemo(() => facingOf(rigOf(who.pic)), [who.pic]);
  const hideBehind = useCallback(
    (on: boolean) => {
      // the animal walks a short way towards the stone (sideways, it stays in sight) and back when it is found
      const d = coverBox.x + coverBox.size / 2 - L.animal.x;
      if (on) {
        setBehind(true);
        behindK.set(withTiming(1, { duration: 1400 }));
        ctl.trip.set({ at: clock.get() + 0.3, arrive: 0, left: facing * d, right: facing * d, stay: 1 });
      } else {
        behindK.set(withTiming(0, { duration: 1400 }));
        ctl.trip.set({ at: clock.get(), arrive: 1, left: -facing * d, right: -facing * d });
        later(1500, () => setBehind(false));
      }
    },
    [coverBox, L.animal.x, behindK, ctl.trip, clock, facing, later],
  );
  const api: StageApi = useMemo(
    () => ({
      L,
      lang,
      clock,
      auto,
      animal: { id: who.id, pic: who.pic },
      home: homeAt,
      hideBehind,
      head: { x: L.animal.x, y: L.animal.feet - L.animal.size * 0.55 },
      verbs,
      follow: ctl.follow,
      say: speech.say,
      hush: speech.hush,
      glow: glow.add,
      sparkle,
      later,
      chosen: () => chosen.current,
      choose: (p: Pic) => {
        chosen.current = p;
        if (who.id === 'octopus' && p.color) setDyed(p.color);
      },
      setCover,
    }),
    [L, lang, clock, auto, who.id, who.pic, homeAt, hideBehind, verbs, ctl.follow, speech.say, speech.hush, glow.add, sparkle, later],
  );

  // DEV e2e probe: a mechanic is waiting for the child
  useEffect(() => {
    if (current) report({ stage: 'mech' });
  }, [current]);

  // ── the script ─────────────────────────────────────────────────────────────────────────────────────────
  const apiRef = useRef(api);
  useEffect(() => {
    apiRef.current = api;
  }, [api]);
  useEffect(() => {
    let n = 0;
    const facts: Fact[] = [];
    (async () => {
      report({ stage: 'enter', step: null, answer: null, wrong: null });
      apiRef.current.verbs.enter();
      await wait(Math.round(arrival * 1000) - 600);
      if (opening?.length) await apiRef.current.say(opening);
      for (const st of variant.steps) {
        if (!alive.current) return;
        const no = variant.steps.indexOf(st) + 1;
        setStepNo(no);
        // the animal hops up onto its branch when the branch comes in the middle of the story
        if (variant.scene?.perch && variant.scene.from === no && no > 1) apiRef.current.verbs.joy();
        report({ stage: 'intro', step: `${variant.steps.indexOf(st) + 1}:${st.mechanic}`, answer: null, wrong: null, tries: null, glow: null });
        if (hidesFirst(st, { id: who.id, pic: who.pic }) && MECHANIC_VIEWS[st.mechanic]) {
          // "who is hiding?" (and any riddle whose answer is the animal itself, "who says that?"): hide first, then ask —
          // never the question while the answer still stands on the stage
          const found = new Promise<void>((done) => setCurrent({ step: st, n: ++n, done }));
          await wait(1600);
          if (st.intro.length && alive.current) await apiRef.current.say(st.intro);
          await found;
          setCurrent(null);
          await wait(500);
        } else {
          if (st.intro.length) await apiRef.current.say(st.intro);
        }
        if (!alive.current) return;
        if (st.mechanic !== 'say' && !hidesFirst(st, { id: who.id, pic: who.pic }) && MECHANIC_VIEWS[st.mechanic]) {
          await new Promise<void>((done) => setCurrent({ step: st, n: ++n, done }));
          setCurrent(null);
          await wait(500);
        }
        if (st.fact) {
          report({ stage: 'fact' });
          facts.push(st.fact);
          apiRef.current.verbs.wow();
          await apiRef.current.say([factLine(st.fact)]);
        }
      }
      if (!alive.current) return;
      // goodnight: a yawn, heavy lids, closed eyes; the sky one step darker; fireflies
      report({ stage: 'sleep', step: null, answer: null, wrong: null, tries: null, glow: null });
      setStepNo(variant.steps.length + 1);
      const v = apiRef.current.verbs;
      v.lookAway();
      if (!awake) v.sleep();
      onAsleep?.({ facts, learning: variant.learning });
      night.set(withTiming(nightTo, { duration: 7000 }));
      const ffAt = clock.get() + 2.5;
      setEmitters((e) => [
        ...e,
        { id: 'fireflies', type: 'fireflies', start: ffAt, dur: 3600, rate: 0.9 * particleScale(), area: { x: 0, y: L.horizon - L.height * 0.1, w: L.width, h: L.height * 0.4 } },
      ]);
      // asleep: the yawn, the slow eyelids and the head sinking (engine SLEEP_T) before the goodnight line
      // the later in the evening, the longer the quiet moments around falling asleep (calm.ts wind-down)
      const hush = calmTarget();
      await wait(awake ? 600 : 5600 + 2000 * hush);
      if (variant.sleep.length) await apiRef.current.say(variant.sleep);
      await wait(2200 + 3000 * hush);
      if (sleepBeat && !awake && alive.current) {
        const beat = fast((SLEEP_BEAT.base + SLEEP_BEAT.late * hush) * 1000);
        report({ stage: 'beat' });
        sfx('goodnight', { volume: 0.6 }); // the lullaby's phrase, the music dips under it
        await new Promise<void>((done) => {
          let over = false;
          const end = () => {
            if (over) return;
            over = true;
            skipBeat.current = null;
            done();
          };
          skipBeat.current = end;
          later(beat, end);
          // a star twinkles now and then high over the sleeping animal
          for (let t = 3000; t < beat - 2000; t += SLEEP_BEAT.twinkle * 1000)
            later(t, () => {
              if (over) return;
              sfx('star', { volume: 0.25 });
              apiRef.current.sparkle(L.width * (0.15 + 0.7 * Math.random()), L.horizon * (0.15 + 0.5 * Math.random()));
            });
        });
      }
      report({ stage: 'finished' });
      if (alive.current) onFinished({ facts, learning: variant.learning });
    })();
    // the script runs once per story
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const motes: Emitter = useMemo(
    () => ({ id: 'motes', type: 'motes', start: 0, dur: 1e6, rate: 1.4 * particleScale(), area: { x: L.width * 0.1, y: L.height * 0.08, w: L.width * 0.8, h: L.horizon * 0.85 } }),
    [L],
  );
  const all = useMemo(() => [motes, ...emitters], [motes, emitters]);
  const Mech = current ? MECHANIC_VIEWS[current.step.mechanic] : null;
  const home = homeBox(homeSlug ?? '', L.animal.x, L.animal.size);
  const hiding = !!current && hidesFirst(current.step, who);
  const behindStep = !!current && !!homeAt && hidesBehindHome(current.step, who, homeAt.slug);
  // the sea's swimmers float underwater with a slow bob (src/feel/env.ts)
  const env = envOf(palette.land, who.id);
  const lowPower = useLowPower();
  // the cover stone: from its home spot (k = 0) to over the animal (k = 1)
  const coverT = useDerivedValue(() => {
    const k = behindK.get();
    const s = (home.size + (coverBox.size - home.size) * k) / coverBox.size;
    const hy = L.animal.feet - home.size * 0.96;
    const x = home.x + (coverBox.x - home.x) * k;
    const y = hy + (coverBox.y - hy) * k;
    return [{ translateX: x }, { translateY: y }, { scale: s }, { translateX: -coverBox.x }, { translateY: -coverBox.y }];
  });
  const floatT = useFloat(clock, L.animal.x, L.animal.feet, L.animal.size, env === 'underwater');

  return (
    <View
      style={styles.root}
      onTouchStart={(e) => {
        skipBeat.current?.();
        noteTouch();
        glow.add(e.nativeEvent.pageX, e.nativeEvent.pageY);
        verbs.touched(e.nativeEvent.pageX, e.nativeEvent.pageY);
      }}
    >
      <Canvas style={StyleSheet.absoluteFill}>
        {env === 'underwater' ? (
          <Underwater layout={L} t={ambient ?? clock} night={night} lite={lowPower} shadow={{ x: L.animal.x, y: L.animal.feet, size: L.animal.size }} />
        ) : (
          <DuskMeadow layout={L} t={ambient ?? clock} night={night} breathId={who.id} palette={palette} />
        )}
        <Group transform={floatT}>
        {scene?.perch ? <Branch layout={L} opacity={perchK} /> : null}
        {/* the home picture steps aside during "who is hiding?" (it may show the very animal that hides), unless the
            animal hides behind it (a stone): then it is drawn over the animal */}
        {homeSlug && !behind && (!hiding || behindStep) ? (
          <Picture pic={homeSlug} x={home.x} y={L.animal.feet - home.size * 0.96} size={home.size} clock={clock} life={0.3} />
        ) : null}
        <Dye color={dyed}>
          <StoryAnimal id={who.id} pic={who.pic} x={L.animal.x} feet={L.animal.feet} size={L.animal.size} clock={clock} ctl={ctl} cover={cover} />
        </Dye>
        {homeSlug && behind ? (
          <Group transform={coverT}>
            <Picture pic={homeSlug} x={coverBox.x} y={coverBox.y} size={coverBox.size} clock={clock} life={0.3} />
          </Group>
        ) : null}
        </Group>
        <Particles t={clock} emitters={all} short={Math.min(L.width, L.height)} />
        <Vignette layout={L} night={night} />
        <TouchGlow glow={glow} size={Math.min(L.width, L.height) * 0.3} />
      </Canvas>
      {/* e2e: where the animal stands (its picture box; the centre is inside overAnimal: a tap / drop target for Maestro);
          screen readers: the animal's name (or "someone is hiding" while it hides) */}
      <View
        testID="stage-animal"
        pointerEvents="none"
        collapsable={false}
        accessible
        accessibilityRole="image"
        accessibilityLabel={current && hidesFirst(current.step, who) ? translate(lang, 'a11y.hidden') : translate(lang, 'a11y.animal', { name: picName({ key: who.id, animal: who.id }, lang) })}
        style={[styles.marker, { left: L.animal.x - L.animal.size / 2, top: L.animal.feet - L.animal.size * 0.92, width: L.animal.size, height: L.animal.size * 0.92 }]}
      />
      {Mech && current ?<Mech key={current.n} step={current.step} api={api} onDone={current.done} /> : null}
      <Bubble speech={speech} top={L.bubbleTop} clock={clock} maxWidth={Math.min(L.width - 32, 640)} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 }, marker: { position: 'absolute' } });
