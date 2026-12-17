/**
 * The rules every mechanic shares (WORLD.md §3): nothing can be lost; a "wrong" pick gets a gentle word from the
 * owl or the animal ("hmm… może inny?" ("Hmm… maybe another one?"), the scenario's `wrong` line), the second one the scenario's hint, and from
 * then on the right answer softly glows. Light haptics only. DEV autoplay runs a little script with taps shown as
 * touch glows.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Settings } from 'react-native';

import { sfx } from '@/audio';

import { report } from '../e2e';
import { ENGINE_LINES } from '../text';
import type { CanonStep, Pic } from '../types';
import { softHaptic, tapHaptic, type StageApi } from '../stage/api';

export function useAnswer(api: StageApi, step: CanonStep) {
  const [tries, setTries] = useState(0);
  const busy = useRef(false);
  /** busy only because the gentle "hmm…" is being said: a right answer may still come in (and hushes it) */
  const hinting = useRef(false);
  const triesRef = useRef(0);
  const reset = useCallback(() => {
    triesRef.current = 0;
    setTries(0);
  }, []);
  const wrong = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    hinting.current = true;
    report({ busy: 1 });
    tapHaptic();
    sfx('hint');
    api.verbs.think();
    const n = ++triesRef.current;
    setTries(n);
    const lines = n >= 2 ? [step.hint ?? ENGINE_LINES.look] : step.wrong?.length ? step.wrong : [ENGINE_LINES.another];
    await api.say(lines);
    report({ busy: 0 });
    if (hinting.current) {
      hinting.current = false;
      busy.current = false;
    }
  }, [api, step]);
  const right = useCallback(
    async (opt?: Pic) => {
      hinting.current = false;
      report({ busy: 0 });
      busy.current = true;
      softHaptic();
      sfx('right');
      api.verbs.joy();
      api.hush();
      const lines = opt?.line ? [opt.line] : step.right ?? [];
      await api.say(lines);
    },
    [api, step],
  );
  /** no answer is taken now (a right one is being celebrated); during a hint a right answer is still welcome */
  const blocked = useCallback(() => busy.current && !hinting.current, []);
  /** one part done (a picture in its slot): a "hmm…" still being said stops, the tries start again */
  const partDone = useCallback(() => {
    if (hinting.current) api.hush();
    hinting.current = false;
    busy.current = false;
    reset();
  }, [api, reset]);
  // DEV e2e probe: wrong tries and the glow of the right answer
  useEffect(() => report({ tries, glow: tries >= 2 }), [tries]);
  return { tries, glow: tries >= 2, wrong, right, busy, blocked, reset, partDone };
}

/** DEV e2e probe: the card key to tap for the right answer now, and a wrong one (src/story/e2e.ts) */
export function useE2EAnswer(answer: string | undefined | null, wrong?: string | null) {
  useEffect(() => report({ answer, wrong }), [answer, wrong]);
}

export const isAnswer = (step: CanonStep, o: Pic | undefined) => !!o && (step.answers ?? []).includes(o.key);

/**
 * Is the answer of this `find` / `hide` / `sound` the animal on the stage itself? Then it walks off before the question
 * and comes back when it is found (Bob, 2026-12-10: the answer must never stand there while the child guesses — "who
 * says that?", "who has a house on its back?", "who is hiding?").
 */
export function answerIsAnimal(step: CanonStep, animal: { id: string; pic: string }): boolean {
  if (step.mechanic !== 'find' && step.mechanic !== 'hide') return false;
  if (step.prompt) return false;
  const answers = (step.options ?? []).filter((o) => isAnswer(step, o));
  if (answers.length !== 1 || answers.length === (step.options ?? []).length) return false;
  const a = answers[0]!;
  return a.slug === animal.pic || a.key === animal.id || a.animal === animal.id;
}

/** what the hiding animal hides behind, as the step's words name it: a wave, a leaf, a bush, else a stone */
export function coverOf(step: CanonStep): string {
  const said = step.intro.map((l) => `${l.pl} ${l.en}`).join(' ').toLowerCase();
  return /fal|wave/.test(said) ? 'fala' : /list|leaf/.test(said) ? 'leaf' : /krzak|bush/.test(said) ? 'krzak-z-czerwonymi-owocami' : 'kamien';
}

/**
 * The animal hides behind its own home picture on the stage (the crab behind its stone, "Kto się schował za
 * kamieniem?") instead of walking off screen: when it is the answer and the cover the step names is that picture.
 */
export const hidesBehindHome = (step: CanonStep, animal: { id: string; pic: string }, home: string | undefined) =>
  !!home && answerIsAnimal(step, animal) && step.mechanic === 'hide' && coverOf(step) === home;

/** steps where the animal hides before anything is said (the question comes once it is gone) */
export const hidesFirst = (step: CanonStep, animal: { id: string; pic: string }) => step.mechanic === 'hide' || answerIsAnimal(step, animal);

/**
 * DEV autoplay pace: the gaps between the scripted "taps" are multiplied by this (`-dobranocPace 2.5` on iOS). 1 is
 * a quick screenshot run; about 2.5 is how long a 3–5-year-old takes to look, think and reach (the timing report).
 */
export const AUTO_PACE: number = (() => {
  if (!__DEV__ || Platform.OS !== 'ios') return 1;
  const p = Number(Settings.get('dobranocPace'));
  return p > 0 && p < 10 ? p : 1;
})();

/** DEV autoplay: a list of [delay ms, action] run once, each action shown as a touch glow at its point */
export function useAutoplay(api: StageApi, script: () => [number, () => void][], deps: unknown[] = []) {
  useEffect(() => {
    if (!api.auto) return;
    let t = 0;
    for (const [ms, f] of script()) {
      t += ms * AUTO_PACE;
      api.later(t, f);
    }
    // run once per step
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** a fixed shuffle that never leaves a sequence in order (seeded by its length and the step) */
export function mixedOrder(n: number, salt: number): number[] {
  const base = Array.from({ length: n }, (_, i) => i);
  if (n < 2) return base;
  const r = 1 + (salt % (n - 1));
  const out = base.map((i) => (i + r) % n);
  return n === 2 ? [1, 0] : out.reverse();
}

/** what every draggable card of a mechanic shares: the animal watches it and tilts its head when it is picked up */
export function dragFeel(api: StageApi) {
  return { follow: api.follow, onLift: () => api.verbs.curious() };
}

export type Demo = { x: number; y: number; n: number } | null;

/**
 * DEV autoplay drags: `drag(key, from, to)` makes the card `key` drag itself to `to` (Card `demo`), with touch glows
 * where the finger would start and let go. `demo(key)` is the card's `demo` prop.
 */
export function useDemo(api: StageApi) {
  const [demos, setDemos] = useState<Record<string, Demo>>({});
  const n = useRef(0);
  const drag = useCallback(
    (key: string, from: { x: number; y: number }, to: { x: number; y: number }) => {
      api.glow(from.x, from.y);
      api.later(1650, () => api.glow(to.x, to.y));
      setDemos((d) => ({ ...d, [key]: { x: to.x, y: to.y, n: ++n.current } }));
    },
    [api],
  );
  const demo = (key: string): Demo => demos[key] ?? null;
  return { drag, demo };
}

/** the index of the rect a point is in (−1 for none) */
export function zoneAt(zones: { x: number; y: number; w: number; h: number }[], x: number, y: number): number {
  return zones.findIndex((z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h);
}
