/// <reference types="jest" />
/**
 * The evening state machine (src/story/evening.ts), pure: docs/E2E.md E2E-EVE-*, E2E-MEM-*, E2E-END-* (unit part).
 * Runs on the DEV catalog (every animal); tests/unit/release.test.ts checks the release set.
 */
import { animal } from '@/story/content';
import { effortOf, endingSeconds, EVENING_LENGTH, GUIDE, lambsFor, LAMBS, startEvening, step, type Evening } from '@/story/evening';
import type { Memory } from '@/story/memory';

const fresh = (over: Partial<Memory> = {}): Memory => ({ met: {}, settings: { length: 'short' }, ...over });

/** play one evening the way a child would: wake, always the first card, every story to the end */
function playEvening(date: string, mem: Memory, pickIndex = 0): { ev: Evening; offered: string[][] } {
  let ev = startEvening(date, mem);
  const offered: string[][] = [];
  ev = step(ev, mem, { e: 'wake' });
  while (ev.phase.k === 'choose') {
    offered.push(ev.phase.options);
    ev = step(ev, mem, { e: 'pick', animal: ev.phase.options[Math.min(pickIndex, ev.phase.options.length - 1)]! });
    expect(ev.phase.k).toBe('story');
    ev = step(ev, mem, { e: 'storyDone' });
  }
  return { ev, offered };
}

describe('lambsFor (E2E-END-03)', () => {
  it('stays within 3…9 lambs', () => {
    for (const total of [2, 4])
      for (let s = 0; s < 1200; s += 7) {
        const n = lambsFor(s, total);
        expect(n).toBeGreaterThanOrEqual(LAMBS.min);
        expect(n).toBeLessThanOrEqual(LAMBS.max);
      }
  });
  it('a quick evening gets more lambs than a slow one', () => {
    expect(lambsFor(60, 2)).toBe(LAMBS.max);
    expect(lambsFor(600, 2)).toBe(LAMBS.min);
    expect(lambsFor(200, 2)).toBeGreaterThanOrEqual(lambsFor(300, 2));
    // long evenings aim later
    expect(lambsFor(400, 4)).toBeGreaterThan(lambsFor(400, 2));
  });
  it('the ending model matches the timing suites (E2E-EVE-04, 2026-12-10: 6 lambs 179 s, 9 lambs 228 s to the dim)', () => {
    expect(Math.abs(endingSeconds(6) - 179)).toBeLessThanOrEqual(5);
    expect(Math.abs(endingSeconds(9) - 228)).toBeLessThanOrEqual(5);
  });
  it('a short evening at a child’s pace lands near 7 min inside the flock range, not at the cap', () => {
    // the two stories took 236 s in timing-short (pace 2.5, real waits)
    const n = lambsFor(236, EVENING_LENGTH.short);
    expect(n).toBeGreaterThan(LAMBS.min);
    expect(n).toBeLessThan(LAMBS.max);
    expect(Math.abs(236 + endingSeconds(n) - LAMBS.target.short)).toBeLessThanOrEqual(LAMBS.perLamb);
  });
  it('a long evening a little quicker than the measured one (4 stories in 400 s) lands near 9½ min', () => {
    const n = lambsFor(400, EVENING_LENGTH.long);
    expect(n).toBeGreaterThan(LAMBS.min);
    expect(n).toBeLessThan(LAMBS.max);
    expect(Math.abs(400 + endingSeconds(n) - LAMBS.target.long)).toBeLessThanOrEqual(LAMBS.perLamb);
  });
});

describe('step: the whole evening (E2E-EVE-01…06)', () => {
  it('sunset → choose → story → … → ending → goodnight, short = 2 animals', () => {
    const mem = fresh();
    const { ev, offered } = playEvening('2026-12-10', mem);
    expect(offered).toHaveLength(EVENING_LENGTH.short);
    expect(ev.phase.k).toBe('ending');
    expect(ev.done).toHaveLength(2);
    expect(step(ev, mem, { e: 'endingDone' }).phase.k).toBe('goodnight');
  });
  it('long = 4 animals', () => {
    const { ev, offered } = playEvening('2026-12-10', fresh({ settings: { length: 'long' } }));
    expect(offered).toHaveLength(EVENING_LENGTH.long);
    expect(ev.done).toHaveLength(4);
  });
  it('offers 2–3 different animals, never Pan Sowa, never one already asleep tonight', () => {
    for (let d = 1; d <= 28; d++) {
      const date = `2027-02-${String(d).padStart(2, '0')}`;
      const { ev, offered } = playEvening(date, fresh({ settings: { length: 'long' } }), d % 3);
      const asleep: string[] = [];
      offered.forEach((opts, i) => {
        expect(opts.length).toBeGreaterThanOrEqual(2);
        expect(opts.length).toBeLessThanOrEqual(3);
        expect(new Set(opts).size).toBe(opts.length);
        expect(opts).not.toContain(GUIDE);
        for (const o of opts) expect(asleep).not.toContain(o);
        asleep.push(ev.done[i]!.animal);
      });
      expect(new Set(ev.done.map((x) => x.animal)).size).toBe(ev.done.length);
    }
  });
  it('the same date and memory offer the same animals (seeded), another date may differ', () => {
    const a = playEvening('2026-12-10', fresh()).offered;
    expect(playEvening('2026-12-10', fresh()).offered).toEqual(a);
    const others = ['2026-12-11', '2026-12-12', '2026-12-13'].map((d) => playEvening(d, fresh()).offered[0]!.join());
    expect(others.some((o) => o !== a[0]!.join())).toBe(true);
  });
  it('after an animal, its friends (still awake) come first, by = that animal', () => {
    const mem = fresh();
    let ev = step(startEvening('2026-12-10', mem), mem, { e: 'wake' });
    ev = step(ev, mem, { e: 'pick', animal: 'edyta' });
    ev = step(ev, mem, { e: 'storyDone' });
    expect(ev.phase.k).toBe('choose');
    if (ev.phase.k !== 'choose') return;
    expect(ev.phase.by).toBe('edyta');
    const friends = (animal('edyta')!.friends ?? []).filter((f) => f !== GUIDE && animal(f));
    expect(ev.phase.options.filter((o) => friends.includes(o)).length).toBeGreaterThanOrEqual(Math.min(2, friends.length));
    expect(ev.phase.options).not.toContain('edyta');
  });
  it('the last animal gets its calmest variant (wind-down)', () => {
    for (let d = 1; d <= 20; d++) {
      const { ev } = playEvening(`2027-03-${String(d).padStart(2, '0')}`, fresh());
      const last = ev.done[ev.done.length - 1]!;
      const a = animal(last.animal)!;
      const calmest = Math.min(...a.variants.map((v) => effortOf(v.mech)));
      expect(effortOf(a.variants.find((v) => v.id === last.variant)!.mech)).toBe(calmest);
    }
  });
  it('ignores events that do not fit the phase', () => {
    const mem = fresh();
    const ev = startEvening('2026-12-10', mem);
    expect(step(ev, mem, { e: 'storyDone' })).toBe(ev);
    expect(step(ev, mem, { e: 'endingDone' })).toBe(ev);
  });
});

describe('endings alternate (E2E-MEM-03)', () => {
  it('sheep after stars, stars after sheep, sheep on the very first evening', () => {
    expect(startEvening('2026-12-10', fresh()).ending).toBe('sheep');
    expect(startEvening('2026-12-10', fresh({ lastEnding: 'sheep' })).ending).toBe('stars');
    expect(startEvening('2026-12-10', fresh({ lastEnding: 'stars' })).ending).toBe('sheep');
  });
  it('a fixed flock (DEV -dobranocLambs) is used as is', () => {
    const mem = fresh();
    let ev: Evening = { ...startEvening('2026-12-10', mem), total: 1, lambs: 7 };
    ev = step(ev, mem, { e: 'wake' });
    if (ev.phase.k !== 'choose') throw new Error('no choice');
    ev = step(step(ev, mem, { e: 'pick', animal: ev.phase.options[0]! }), mem, { e: 'storyDone' });
    expect(ev.phase).toEqual({ k: 'ending', which: 'sheep', lambs: 7 });
  });
});

describe('memory steers Pan Sowa (E2E-MEM-01, -02)', () => {
  it('prefers animals the child has not met yet', () => {
    const first = playEvening('2026-12-10', fresh()).offered[0]!;
    const met: Memory['met'] = Object.fromEntries(first.map((id) => [id, { variants: animal(id)!.variants.map((v) => v.id), last: '2026-12-10' }]));
    const next = playEvening('2026-12-10', fresh({ met })).offered[0]!;
    expect(next.filter((id) => first.includes(id)).length).toBeLessThan(first.length);
  });
  it('a met animal plays a variant not seen yet when it is picked again soon', () => {
    const mem = fresh({ met: { edyta: { variants: ['blanket'], last: '2026-12-09' } } });
    let unseen = 0;
    for (let d = 1; d <= 20; d++) {
      let ev = step(startEvening(`2027-04-${String(d).padStart(2, '0')}`, mem), mem, { e: 'wake' });
      ev = step(ev, mem, { e: 'pick', animal: 'edyta' });
      if (ev.phase.k === 'story' && ev.phase.variant !== 'blanket') unseen++;
    }
    expect(unseen).toBeGreaterThan(10);
  });
});
