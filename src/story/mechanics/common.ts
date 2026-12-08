/**
 * The rules every mechanic shares (WORLD.md §3): nothing can be lost; a "wrong" pick gets a gentle word from the
 * owl or the animal ("hmm… może inny?", the scenario's `wrong` line), the second one the scenario's hint, and from
 * then on the right answer softly glows. Light haptics only. DEV autoplay runs a little script with taps shown as
 * touch glows.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

import { ENGINE_LINES } from '../text';
import type { CanonStep, Pic } from '../types';
import { softHaptic, tapHaptic, type StageApi } from '../stage/api';

export function useAnswer(api: StageApi, step: CanonStep) {
  const [tries, setTries] = useState(0);
  const busy = useRef(false);
  const triesRef = useRef(0);
  const reset = useCallback(() => {
    triesRef.current = 0;
    setTries(0);
  }, []);
  const wrong = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    tapHaptic();
    api.verbs.think();
    const n = ++triesRef.current;
    setTries(n);
    const lines = n >= 2 ? [step.hint ?? ENGINE_LINES.look] : step.wrong?.length ? step.wrong : [ENGINE_LINES.another];
    await api.say(lines);
    busy.current = false;
  }, [api, step]);
  const right = useCallback(
    async (opt?: Pic) => {
      busy.current = true;
      softHaptic();
      api.verbs.joy();
      api.hush();
      const lines = opt?.line ? [opt.line] : step.right ?? [];
      await api.say(lines);
    },
    [api, step],
  );
  return { tries, glow: tries >= 2, wrong, right, busy, reset };
}

export const isAnswer = (step: CanonStep, o: Pic | undefined) => !!o && (step.answers ?? []).includes(o.key);

/** DEV autoplay: a list of [delay ms, action] run once, each action shown as a touch glow at its point */
export function useAutoplay(api: StageApi, script: () => [number, () => void][], deps: unknown[] = []) {
  useEffect(() => {
    if (!api.auto) return;
    let t = 0;
    for (const [ms, f] of script()) {
      t += ms;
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
