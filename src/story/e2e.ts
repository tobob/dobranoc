/**
 * Test hooks for the end-to-end suites (docs/E2E.md, .maestro/). DEV builds on iOS only: every hook reads a launch
 * argument through `Settings` (NSUserDefaults), and `devArg` returns nothing when `__DEV__` is false, so a release
 * (store) build never changes its behaviour here.
 *
 *   -dobranocE2E 1          show the probe (src/story/E2EProbe.tsx: tiny texts with testIDs `e2e-*` that tell a
 *                           Maestro flow the phase, the story, the step, the right answer…), count console errors,
 *                           hide LogBox toasts (they would cover the cards)
 *   -dobranocDate 2026-12-10  the clock starts at that date (20:00 local, or `-dobranocTime 21:30`) and runs on from
 *                           there: the evening's seed, Pan Sowa's picks and "tonight" in memory become deterministic
 *   -dobranocReset 1        forget everything at launch (met animals, last ending, tonight, settings → defaults)
 *   -dobranocLength short|long   the grown-ups' evening length, set at launch (kept, like the real setting)
 *   -dobranocFast 4         every wait in the story (lines without a recording, the pauses, the falling-asleep beat,
 *                           the goodnight sky timeline) runs that many times faster (1…20); the animations keep their
 *                           own speed. With `-dobranocPace 0.4` the autoplay's taps come faster too.
 *   -dobranocLambs 5        tonight's flock in the sheep ending (3…9) instead of the time-based count
 *   -dobranocNoGpu 1        act as if Skia had no GPU (gpuOk false): the evening shows the plain-view fallback
 *   -dobranocSoak 5         after the goodnight sky has dimmed, the next day's evening starts in the same process,
 *                           that many evenings in all (the soak test: errors, memory, stalls over a long session)
 *   -dobranocAutoOrder wrong   the autoplay of ordered stars (the stars ending) touches the last star first
 *   -dobranocNoDevTools 1   switch React DevTools' commit hooks off (the soak test): in a DEV build its backend keeps
 *                           every Skia node it has ever seen (react-devtools-core publicInstanceToDevToolsInstanceMap
 *                           never sees a Skia canvas's nodes unmount), ≈ 25 MB of JS heap per evening that a release
 *                           build (no DevTools hook) never has; the soak measures the app, not the DEV tooling
 *
 * The other DEV arguments (autoplay, one story, an ending, the release set…) are listed in src/app/index.tsx.
 */
import Storage from 'expo-sqlite/kv-store';
import { LogBox, Platform, Settings } from 'react-native';
import { useSyncExternalStore } from 'react';

import { setMemory } from './memory';

/** a DEV launch argument (iOS), as a string; always undefined in release builds */
export function devArg(k: string): string | undefined {
  if (!__DEV__ || Platform.OS !== 'ios') return undefined;
  try {
    const v = Settings.get(k) as unknown;
    return v == null ? undefined : String(v);
  } catch {
    return undefined;
  }
}
const on = (v: string | undefined) => v === '1' || v === 'true' || v === 'YES';

/** the e2e probe and error counting are on */
export const E2E = on(devArg('dobranocE2E'));

/** story waits run this many times faster (DEV); 1 = real time */
export const FAST: number = (() => {
  const f = Number(devArg('dobranocFast'));
  return f >= 1 && f <= 20 ? f : 1;
})();
/** a story wait in ms, sped up by `-dobranocFast` */
export const fast = (ms: number) => (FAST === 1 ? ms : ms / FAST);

/** tonight's flock in the sheep ending (DEV), undefined = time-based (evening.ts lambsFor) */
export const DEV_LAMBS: number | undefined = (() => {
  const n = Number(devArg('dobranocLambs'));
  return n >= 3 && n <= 9 ? Math.round(n) : undefined;
})();

/** DEV: pretend Skia has no GPU (the calm plain-view fallback, src/story/GpuFallback.tsx) */
export const DEV_NO_GPU = on(devArg('dobranocNoGpu'));
/** DEV soak: this many evenings back to back in one process (EveningScreen starts the next day after the dim) */
export const DEV_SOAK: number = (() => {
  const n = Number(devArg('dobranocSoak'));
  return n >= 2 && n <= 50 ? Math.round(n) : 1;
})();
/** DEV: the autoplay of ordered lights touches a wrong one first (mechanics/Lights.tsx) */
export const DEV_AUTO_WRONG_ORDER = devArg('dobranocAutoOrder') === 'wrong';
/** DEV soak: React DevTools' commit hooks off (see the header); before the first render, so nothing is tracked */
export const DEV_NO_DEVTOOLS = on(devArg('dobranocNoDevTools'));
if (DEV_NO_DEVTOOLS) {
  const hook = (globalThis as { __REACT_DEVTOOLS_GLOBAL_HOOK__?: Record<string, unknown> }).__REACT_DEVTOOLS_GLOBAL_HOOK__;
  if (hook) for (const k of ['onCommitFiberRoot', 'onCommitFiberUnmount', 'onPostCommitFiberRoot']) hook[k] = () => {};
}

// ── a fixed clock: -dobranocDate (and -dobranocTime) ──────────────────────────────────────────────────────────
// Shifts Date (new Date(), Date.now()) by a constant offset, so time still runs; frame timestamps (Reanimated) and
// timers are untouched. Done once, when this module loads (src/app/_layout.tsx imports it first).
export const DEV_DATE = devArg('dobranocDate');
let clockShift = 0;
let shiftBy: ((ms: number) => void) | undefined;
/** DEV soak: move the fixed clock on to the same time tomorrow (only with -dobranocDate); false when not possible */
export function devNextDay(): boolean {
  if (!shiftBy) return false;
  shiftBy(24 * 3600 * 1000);
  return true;
}
if (DEV_DATE && /^\d{4}-\d{2}-\d{2}$/.test(DEV_DATE)) {
  const [hh, mm] = (devArg('dobranocTime') ?? '20:00').split(':').map(Number);
  const [y, mo, d] = DEV_DATE.split('-').map(Number);
  const Real = Date;
  const offset = new Real(y!, mo! - 1, d!, hh ?? 20, mm ?? 0).getTime() - Real.now();
  shiftBy = (ms) => {
    clockShift += ms;
  };
  class Shifted extends Real {
    constructor(...a: unknown[]) {
      if (a.length === 0) super(Real.now() + offset + clockShift);
      else super(...(a as [string | number | Date]));
    }
    static now() {
      return Real.now() + offset + clockShift;
    }
  }
  globalThis.Date = Shifted as DateConstructor;
}

// ── memory at launch: -dobranocReset, -dobranocLength ─────────────────────────────────────────────────────────
if (on(devArg('dobranocReset'))) setMemory(() => ({ met: {}, settings: { length: 'short' } }));
{
  const length = devArg('dobranocLength');
  if (length === 'short' || length === 'long') setMemory((m) => ({ ...m, settings: { ...m.settings, length } }));
}

// ── the probe ─────────────────────────────────────────────────────────────────────────────────────────────────
/** what a Maestro flow can read (src/story/E2EProbe.tsx shows each field as a text with testID `e2e-<field>`) */
export interface Probe {
  /** sunset | choose | story | ending | goodnight */
  phase?: string;
  /** Pan Sowa at sunset: asleep (hint showing) | awake */
  sowa?: string;
  /** the cards on offer (animal ids, comma separated) and who offers them (owl or the sleepy animal) */
  options?: string;
  by?: string;
  /** the story playing: animal.variant */
  story?: string;
  /** animals asleep tonight / tonight's total */
  done?: string;
  /** the story's stage: enter | intro | mech | fact | sleep | beat | finished */
  stage?: string;
  /** the current mechanic step: `<n>:<mechanic>` (n from 1, the engine's ritual star counts too) */
  step?: string;
  /** the card key a flow should tap next to answer right, and one that is wrong (find, hide, sort, match, sequence) */
  answer?: string;
  wrong?: string;
  /** wrong tries in this step, and whether the right answer glows now (after two) */
  tries?: string;
  glow?: string;
  /** how many little hands are showing now */
  hand?: string;
  /** sheep | stars, and the flock size */
  ending?: string;
  lambs?: string;
  /** the goodnight sky: rising | dim (the screen has sunk to dark, the evening is over) */
  night?: string;
  /** the evening's date and seed */
  date?: string;
  /** the app's language (pl | en) and the last line said: `<n>:<line id>`; a line without text in that language,
   * or with `undefined` / a `{placeholder}` left in it, is reported as `badLine` */
  lang?: string;
  said?: string;
  badLine?: string;
  /** lights: how many are lit, and a touch on one that is not next yet (ordered stars) */
  lit?: string;
  litSkip?: string;
  /** count: things gathered `<taken>/<n>`; fence: lambs over the fence `<landed>/<n>`; busy: 1 while the gentle
   * "hmm…" after a wrong answer is being said */
  count?: string;
  landed?: string;
  busy?: string;
  /** the music scene wanted now (src/audio music.current()) */
  music?: string;
  /** gpu: ok | fallback (the plain-view night) */
  gpu?: string;
  /** keep: 1 while the screen is kept on (the evening, from waking Pan Sowa to the dimmed goodnight sky), else 0 */
  keep?: string;
  /** the route on screen (/, /valley, /grown-ups) */
  screen?: string;
  /** DEV soak: the evening number in this process */
  soak?: string;
  /** JS heap (MB, Hermes), sampled every 10 s: allocated (live) and the reserved size with the number of collections */
  heap?: string;
  heapSize?: string;
  /** frames: `<long frames>/<frames>/<worst dt>ms` every 10 s (UI thread, long = dt > 50 ms); `stall` = one freeze
   * (`<n>:<ms>ms@ui|js`: a UI frame > 500 ms or the JS thread blocked > 1.5 s), `jsSlow` = JS blocked 0.5–1.5 s
   * (E2EProbe.tsx) */
  perf?: string;
  stall?: string;
  jsSlow?: string;
  /** console.error calls and uncaught errors since launch, and the last one */
  errors?: string;
  lastError?: string;
}

let probe: Probe = { errors: '0', hand: '0' };
const listeners = new Set<() => void>();
/** update the probe (no-op unless -dobranocE2E 1) */
export function report(patch: Partial<Record<keyof Probe, string | number | boolean | undefined | null>>) {
  if (!E2E) return;
  const next: Probe = { ...probe };
  let changed = false;
  for (const [k, v] of Object.entries(patch)) {
    const s = v == null ? undefined : String(v);
    if (next[k as keyof Probe] !== s) {
      next[k as keyof Probe] = s;
      changed = true;
    }
  }
  if (!changed) return;
  // one log line per change, for the headless runner (tools/e2e/run.mjs reads Metro's log)
  const diff = Object.keys(patch).filter((k) => next[k as keyof Probe] !== probe[k as keyof Probe]);
  const line = diff.map((k) => `${k}=${next[k as keyof Probe] ?? '-'}`).join(' ');
  console.log(`[e2e] ${line}`);
  keep(line);
  probe = next;
  // never inside a render: listeners re-render the probe
  setTimeout(() => listeners.forEach((l) => l()), 0);
}
// the probe's history, kept in the app's key-value store (key `dobranoc.e2e.log`, one `<ms since launch> <changes>`
// per line, cleared at every launch): the headless runner (tools/e2e/run.mjs) reads it from the simulator's app
// container, so a run needs neither Metro's log nor a UI driver
export const E2E_LOG_KEY = 'dobranoc.e2e.log';
// (the monotonic clock: the shifted Date jumps a day in the soak test)
const t0 = performance.now();
let pending: string[] = [];
let flushAt: ReturnType<typeof setTimeout> | undefined;
function keep(line: string) {
  pending.push(`${Math.round(performance.now() - t0)} ${line}`);
  if (flushAt) return;
  flushAt = setTimeout(() => {
    flushAt = undefined;
    try {
      const old = Storage.getItemSync(E2E_LOG_KEY) ?? '';
      Storage.setItemSync(E2E_LOG_KEY, old + pending.join('\n') + '\n');
      pending = [];
    } catch {
      // busy (the runner reads the store from outside now and then): keep the lines and try again
      keep('flush-retry');
    }
  }, 250);
}

/** a line is said (voice.ts): reported with a running number, and checked for missing text in the language */
let saidN = 0;
export function reportLine(line: { id: string } & Partial<Record<string, string>>, text: string, lang: string) {
  if (!E2E) return;
  saidN++;
  const own = line[lang];
  const bad = !own || !own.trim() ? 'missing' : /undefined|null|NaN|\{|\}/.test(text) ? 'placeholder' : !text.trim() ? 'empty' : null;
  report({ said: `${saidN}:${line.id}`, ...(bad ? { badLine: `${line.id}:${bad}` } : {}) });
}

let hands = 0;
/** a little hand appears (+1) or goes (−1) */
export function reportHand(d: 1 | -1) {
  if (!E2E) return;
  hands = Math.max(0, hands + d);
  report({ hand: hands });
}
export const useProbe = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => probe,
  );

if (E2E) {
  try {
    Storage.setItemSync(E2E_LOG_KEY, '');
  } catch {
    // no store: the probe on screen still works
  }
  keep(`launch run=${devArg('dobranocRun') ?? '-'} date=${DEV_DATE ?? '-'} fast=${FAST}${DEV_NO_DEVTOOLS ? ' devtools=off' : ''}`);
  // LogBox toasts would sit over the cards; the probe counts errors instead (flows assert e2e-errors = 0)
  LogBox.ignoreAllLogs(true);
  let errors = 0;
  const count = (msg: unknown) => {
    errors++;
    report({ errors, lastError: String(msg instanceof Error ? msg.message : msg).slice(0, 160) });
  };
  const orig = console.error;
  console.error = (...a: unknown[]) => {
    count(a[0]);
    orig(...a);
  };
  const g = globalThis as unknown as { ErrorUtils?: { getGlobalHandler: () => (e: unknown, fatal?: boolean) => void; setGlobalHandler: (h: (e: unknown, fatal?: boolean) => void) => void } };
  const prev = g.ErrorUtils?.getGlobalHandler();
  g.ErrorUtils?.setGlobalHandler((e, fatal) => {
    count(e);
    prev?.(e, fatal);
  });
}
