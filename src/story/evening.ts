/**
 * The evening (docs/scenarios/WORLD.md §2) as a small state machine — pure functions, the screen only renders:
 *
 *   sunset ─wake→ choose (Pan Sowa offers 2–3) ─pick→ story (one variant: steps, fact, yawn, sleep, sky one step darker)
 *     └─ storyDone → choose (the sleepy animal recommends friends, Sowa adds one) … 2 (short) / 4 (long) animals
 *     └─ ending (counting sheep with Edyta, or the stars' lullaby — alternating) → goodnight (the app falls asleep).
 *
 * Picks are seeded by the evening's date, so reopening the app tonight offers the same animals. Pan Sowa prefers
 * animals the child has not met yet and always brings at least one from a land other than the last one.
 */
import { rand, seedOf } from '@/engine/seeded';

import { animal, ANIMALS } from './content';
import type { Memory } from './memory';
import type { CatalogEntry } from './types';

export type Ending = 'sheep' | 'stars';

export type Phase =
  | { k: 'sunset' }
  | { k: 'choose'; options: string[]; by: string | null }
  | { k: 'story'; animal: string; variant: string }
  | { k: 'ending'; which: Ending; lambs?: number }
  | { k: 'goodnight' };

export interface Evening {
  date: string;
  seed: number;
  /** how many animals tonight: 2 (short) or 4 (long) */
  total: number;
  done: { animal: string; variant: string }[];
  phase: Phase;
  ending: Ending;
  /** when the evening began (ms since epoch): the sheep ending sizes its flock by it */
  startedAt: number;
  /** a fixed flock for the sheep ending (DEV tests, `-dobranocLambs`); otherwise sized by the time taken */
  lambs?: number;
}

export type EveningEvent =
  | { e: 'wake' }
  | { e: 'pick'; animal: string; variant?: string }
  | { e: 'storyDone' }
  | { e: 'endingDone' };

/**
 * Animals per evening (Bob, 2026-12-09: the whole evening 8–10 min; short ≈ 6–8, long ≈ 9–10). Measured with the DEV
 * timing report (docs/RELEASE-1.0.md "Długość wieczoru").
 */
export const EVENING_LENGTH = { short: 2, long: 4 } as const;
export const eveningLength = (l: 'short' | 'long') => EVENING_LENGTH[l] ?? EVENING_LENGTH.short;

export function startEvening(date: string, mem: Memory): Evening {
  return {
    date,
    seed: seedOf(date),
    total: eveningLength(mem.settings.length),
    done: [],
    phase: { k: 'sunset' },
    ending: mem.lastEnding === 'sheep' ? 'stars' : 'sheep',
    startedAt: Date.now(),
  };
}

/**
 * How many lambs to count tonight, 3…9 (Bob 2026-12-09): evenings should come out about the same length, so a quick
 * evening gets more lambs and a slow one fewer. Target: short ≈ 7 min, long ≈ 9½ min (the whole evening, measured to
 * the goodnight sky's dimming — docs/RELEASE-1.0.md §4).
 *
 * Calibrated on the timing suites (E2E-EVE-04: child's pace 2.5, real waits; 2026-12-10): from the start of the
 * ending to the dim took 179 s with 6 lambs and 228 s with 9. Fixed parts ≈ 114 s (Edyta's invitation ≈ 5 s, her
 * goodnight after the last lamb ≈ 24 s, the goodnight sky up to the dim 86 s); the lambs at a child's pace 6 s for the
 * first, then 9.5 s, every next one 12 % slower (FenceCount). A straight line `tail + n · perLamb` fits every flock of
 * 3…9 within ±3 s, hence the line's numbers below (not the fixed parts' sum).
 */
export const LAMBS = { min: 3, max: 9, perLamb: 14.6, tail: 94, target: { short: 420, long: 570 } } as const;
/** the ending's length (s), from its start to the goodnight sky's dimming, for a flock of n lambs */
export const endingSeconds = (n: number) => LAMBS.tail + n * LAMBS.perLamb;
export function lambsFor(elapsedS: number, total: number): number {
  const target = total > 3 ? LAMBS.target.long : LAMBS.target.short;
  const left = target - elapsedS - endingSeconds(0);
  return Math.max(LAMBS.min, Math.min(LAMBS.max, Math.round(left / LAMBS.perLamb)));
}

/** into the calm ending; the sheep ending fixes its flock size now, from the time the evening has taken */
function toEnding(ev: Evening): Evening {
  const lambs = ev.ending === 'sheep' ? ev.lambs ?? lambsFor((Date.now() - ev.startedAt) / 1000, ev.total) : undefined;
  return { ...ev, phase: { k: 'ending', which: ev.ending, lambs } };
}

/** how dark the sky is: dusk at the start, one step darker for every animal asleep, night at the ending */
export function nightOf(ev: Evening): number {
  return 0.06 + 0.8 * Math.min(1, ev.done.length / ev.total);
}

// ── the wind-down (Bob, 2026-12-09) ─────────────────────────────────────────────────────────────────────────────
// The evening calms down as it goes: the first animal may be the most interactive, every next one prefers calmer
// variants (stroke, tuck, say, lights) over puzzles, and the last one needs no effort. Data-driven: a variant's
// effort comes from the mechanics in its steps, no content edits.

/** how much thinking and doing a mechanic asks for (0 = just listen) */
export const EFFORT: Record<string, number> = {
  say: 0,
  stroke: 0.4,
  // touch the animal's nose, ear, tail… (one touch; counted hops are a little more)
  touch: 0.5,
  lights: 0.5,
  tuck: 0.5,
  choose: 0.8,
  count: 1.4,
  hide: 2,
  find: 2,
  match: 2.6,
  sort: 2.8,
  sequence: 3,
};
/** a variant's effort: its hardest step plus a little for every further step that asks for something */
export function effortOf(mech: readonly string[]): number {
  const e = mech.map((m) => EFFORT[m] ?? 1.5).sort((a, b) => b - a);
  return (e[0] ?? 0) + 0.35 * e.slice(1).reduce((s, x) => s + x, 0);
}
/** where we are in the evening: 0 for the first animal … 1 for the last */
export function windDown(ev: Pick<Evening, 'done' | 'total'>): number {
  return ev.total <= 1 ? 1 : Math.min(1, ev.done.length / (ev.total - 1));
}
/** how strongly the evening position pulls towards calm variants (weight = e^(−k·position·effort)) */
const CALM_PULL = 1.6;
const calmWeight = (pos: number, effort: number) => Math.exp(-CALM_PULL * pos * effort);
/** the calmest variant an animal has (used to prefer calm animals later in the evening) */
const calmestOf = (a: CatalogEntry) => Math.min(...a.variants.map((v) => effortOf(v.mech)));

const daysSince = (date: string, now: string) => Math.max(0, (Date.parse(now) - Date.parse(date)) / 86400000);

/** how much Pan Sowa wants to offer an animal tonight (higher = sooner) */
function appeal(a: CatalogEntry, ev: Evening, mem: Memory, salt: number): number {
  const met = mem.met[a.id];
  const fresh = !met ? 3 : Math.min(2, daysSince(met.last, ev.date) / 7);
  const newVariants = met ? a.variants.filter((v) => !met.variants.includes(v.id)).length / Math.max(1, a.variants.length) : 1;
  // later in the evening Pan Sowa leans towards animals that have a calm story
  const calm = -1.2 * windDown(ev) * calmestOf(a);
  return fresh + newVariants + calm + 1.6 * rand(ev.seed, salt, seedOf(a.id) % 997);
}

/** Pan Sowa guides the evening and keeps watch at the end: never one of the sleepy animals on the cards (Bob, 2026-12-09) */
export const GUIDE = 'owl';

/** 2–3 animals for Pan Sowa's choice, never one already asleep tonight (and never Pan Sowa himself) */
export function sowaOptions(ev: Evening, mem: Memory, n = 3, exclude: string[] = []): string[] {
  const asleep = new Set([...ev.done.map((d) => d.animal), ...exclude, GUIDE]);
  // the app was closed and reopened tonight: the animals already asleep in memory stay asleep (E2E-MEM-05), as long as
  // enough others are left to choose from
  const tonight = mem.tonight?.date === ev.date ? mem.tonight.animals.map((a) => a.id) : [];
  const awake = ANIMALS.filter((a) => !asleep.has(a.id) && !tonight.includes(a.id));
  const pool = awake.length >= n ? awake : ANIMALS.filter((a) => !asleep.has(a.id));
  const salt = ev.done.length * 7 + exclude.length + 1;
  const ranked = [...pool].sort((a, b) => appeal(b, ev, mem, salt) - appeal(a, ev, mem, salt));
  const out: CatalogEntry[] = [];
  const last = ev.done.length ? animal(ev.done[ev.done.length - 1]!.animal)?.region : mem.lastRegion;
  // at least one from another land than last time, then the best others, each from a different land when possible
  const other = ranked.find((a) => a.region !== last);
  if (other) out.push(other);
  for (const a of ranked) {
    if (out.length >= n) break;
    if (!out.includes(a) && !out.some((o) => o.region === a.region)) out.push(a);
  }
  for (const a of ranked) {
    if (out.length >= n) break;
    if (!out.includes(a)) out.push(a);
  }
  // shuffle by the seed so the "best" one is not always first
  return out
    .map((a, i) => ({ a, k: rand(ev.seed, salt + 31, i) }))
    .sort((x, y) => x.k - y.k)
    .map((x) => x.a.id);
}

/** the sleepy animal's 2 friends (still awake tonight), plus one from Pan Sowa */
export function friendOptions(ev: Evening, mem: Memory, from: string): string[] {
  const asleep = new Set(ev.done.map((d) => d.animal));
  const friends = (animal(from)?.friends ?? []).filter((f) => f !== GUIDE && animal(f) && !asleep.has(f));
  const picked = friends
    .map((f, i) => ({ f, k: rand(ev.seed, ev.done.length + 11, i) }))
    .sort((a, b) => a.k - b.k)
    .slice(0, 2)
    .map((x) => x.f);
  const more = sowaOptions(ev, mem, 3 - picked.length, picked);
  return [...picked, ...more].slice(0, 3);
}

/**
 * The variant to play: preferring ones the child has not seen yet, weighted towards calm ones as the evening goes on
 * (the last animal gets the calmest), chosen by the seed.
 */
export function pickVariant(ev: Evening, mem: Memory, id: string): string | null {
  const a = animal(id);
  if (!a || !a.variants.length) return null;
  const seen = mem.met[id]?.variants ?? [];
  const pos = windDown(ev);
  if (pos >= 1) {
    // the last animal: the calmest story, an unseen one when two are equally calm
    const calmest = [...a.variants].sort((x, y) => effortOf(x.mech) - effortOf(y.mech) || Number(seen.includes(x.id)) - Number(seen.includes(y.id)));
    return calmest[0]!.id;
  }
  const weights = a.variants.map((v) => calmWeight(pos, effortOf(v.mech)) * (seen.includes(v.id) ? 0.35 : 1));
  const sum = weights.reduce((s, w) => s + w, 0);
  let r = rand(ev.seed, ev.done.length + 5, seedOf(id) % 991) * sum;
  for (let i = 0; i < a.variants.length; i++) {
    r -= weights[i]!;
    if (r <= 0) return a.variants[i]!.id;
  }
  return a.variants[a.variants.length - 1]!.id;
}

export function step(ev: Evening, mem: Memory, ev2: EveningEvent): Evening {
  const ph = ev.phase;
  switch (ev2.e) {
    case 'wake':
      if (ph.k !== 'sunset') return ev;
      {
        const options = sowaOptions(ev, mem);
        // no animals at all (no content built): straight to the calm ending
        return options.length ? { ...ev, phase: { k: 'choose', options, by: null } } : toEnding(ev);
      }
    case 'pick': {
      if (ph.k !== 'choose' && ph.k !== 'sunset') return ev;
      const variant = ev2.variant && animal(ev2.animal)?.variants.some((v) => v.id === ev2.variant) ? ev2.variant : pickVariant(ev, mem, ev2.animal);
      return variant ? { ...ev, phase: { k: 'story', animal: ev2.animal, variant } } : ev;
    }
    case 'storyDone': {
      if (ph.k !== 'story') return ev;
      const done = [...ev.done, { animal: ph.animal, variant: ph.variant }];
      const next = { ...ev, done };
      if (done.length >= ev.total) return toEnding(next);
      const options = friendOptions(next, mem, ph.animal);
      return options.length ? { ...next, phase: { k: 'choose', options, by: ph.animal } } : toEnding(next);
    }
    case 'endingDone':
      return ph.k === 'ending' ? { ...ev, phase: { k: 'goodnight' } } : ev;
  }
}
