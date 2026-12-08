/**
 * The evening (docs/scenarios/WORLD.md §2) as a small state machine — pure functions, the screen only renders:
 *
 *   sunset ─wake→ choose (Pan Sowa offers 2–3) ─pick→ story (one variant: steps, fact, yawn, sleep, sky one step darker)
 *     └─ storyDone → choose (the sleepy animal recommends friends, Sowa adds one) … 3 (short) / 5 (long) animals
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
  | { k: 'ending'; which: Ending }
  | { k: 'goodnight' };

export interface Evening {
  date: string;
  seed: number;
  /** how many animals tonight: 3 (short) or 5 (long) */
  total: number;
  done: { animal: string; variant: string }[];
  phase: Phase;
  ending: Ending;
}

export type EveningEvent =
  | { e: 'wake' }
  | { e: 'pick'; animal: string; variant?: string }
  | { e: 'storyDone' }
  | { e: 'endingDone' };

export function startEvening(date: string, mem: Memory): Evening {
  return {
    date,
    seed: seedOf(date),
    total: mem.settings.length === 'long' ? 5 : 3,
    done: [],
    phase: { k: 'sunset' },
    ending: mem.lastEnding === 'sheep' ? 'stars' : 'sheep',
  };
}

/** how dark the sky is: dusk at the start, one step darker for every animal asleep, night at the ending */
export function nightOf(ev: Evening): number {
  return 0.06 + 0.8 * Math.min(1, ev.done.length / ev.total);
}

const daysSince = (date: string, now: string) => Math.max(0, (Date.parse(now) - Date.parse(date)) / 86400000);

/** how much Pan Sowa wants to offer an animal tonight (higher = sooner) */
function appeal(a: CatalogEntry, ev: Evening, mem: Memory, salt: number): number {
  const met = mem.met[a.id];
  const fresh = !met ? 3 : Math.min(2, daysSince(met.last, ev.date) / 7);
  const newVariants = met ? a.variants.filter((v) => !met.variants.includes(v.id)).length / Math.max(1, a.variants.length) : 1;
  return fresh + newVariants + 1.6 * rand(ev.seed, salt, seedOf(a.id) % 997);
}

/** 2–3 animals for Pan Sowa's choice, never one already asleep tonight */
export function sowaOptions(ev: Evening, mem: Memory, n = 3, exclude: string[] = []): string[] {
  const asleep = new Set([...ev.done.map((d) => d.animal), ...exclude]);
  const pool = ANIMALS.filter((a) => !asleep.has(a.id));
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
  const friends = (animal(from)?.friends ?? []).filter((f) => animal(f) && !asleep.has(f));
  const picked = friends
    .map((f, i) => ({ f, k: rand(ev.seed, ev.done.length + 11, i) }))
    .sort((a, b) => a.k - b.k)
    .slice(0, 2)
    .map((x) => x.f);
  const more = sowaOptions(ev, mem, 3 - picked.length, picked);
  return [...picked, ...more].slice(0, 3);
}

/** the variant to play: one the child has not seen yet when there is one, chosen by the seed */
export function pickVariant(ev: Evening, mem: Memory, id: string): string | null {
  const a = animal(id);
  if (!a || !a.variants.length) return null;
  const seen = mem.met[id]?.variants ?? [];
  const fresh = a.variants.filter((v) => !seen.includes(v.id));
  const pool = fresh.length ? fresh : a.variants;
  return pool[Math.floor(rand(ev.seed, ev.done.length + 5, seedOf(id) % 991) * pool.length)]!.id;
}

export function step(ev: Evening, mem: Memory, ev2: EveningEvent): Evening {
  const ph = ev.phase;
  switch (ev2.e) {
    case 'wake':
      if (ph.k !== 'sunset') return ev;
      {
        const options = sowaOptions(ev, mem);
        // no animals at all (no content built): straight to the calm ending
        return options.length ? { ...ev, phase: { k: 'choose', options, by: null } } : { ...ev, phase: { k: 'ending', which: ev.ending } };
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
      if (done.length >= ev.total) return { ...next, phase: { k: 'ending', which: ev.ending } };
      const options = friendOptions(next, mem, ph.animal);
      return options.length ? { ...next, phase: { k: 'choose', options, by: ph.animal } } : { ...next, phase: { k: 'ending', which: ev.ending } };
    }
    case 'endingDone':
      return ph.k === 'ending' ? { ...ev, phase: { k: 'goodnight' } } : ev;
  }
}
