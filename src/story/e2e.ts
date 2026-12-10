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

// ── a fixed clock: -dobranocDate (and -dobranocTime) ──────────────────────────────────────────────────────────
// Shifts Date (new Date(), Date.now()) by a constant offset, so time still runs; frame timestamps (Reanimated) and
// timers are untouched. Done once, when this module loads (src/app/_layout.tsx imports it first).
export const DEV_DATE = devArg('dobranocDate');
if (DEV_DATE && /^\d{4}-\d{2}-\d{2}$/.test(DEV_DATE)) {
  const [hh, mm] = (devArg('dobranocTime') ?? '20:00').split(':').map(Number);
  const [y, mo, d] = DEV_DATE.split('-').map(Number);
  const Real = Date;
  const offset = new Real(y!, mo! - 1, d!, hh ?? 20, mm ?? 0).getTime() - Real.now();
  class Shifted extends Real {
    constructor(...a: unknown[]) {
      if (a.length === 0) super(Real.now() + offset);
      else super(...(a as [string | number | Date]));
    }
    static now() {
      return Real.now() + offset;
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
const t0 = Date.now();
let pending: string[] = [];
let flushAt: ReturnType<typeof setTimeout> | undefined;
function keep(line: string) {
  pending.push(`${Date.now() - t0} ${line}`);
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
  keep(`launch run=${devArg('dobranocRun') ?? '-'} date=${DEV_DATE ?? '-'} fast=${FAST}`);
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
