/// <reference types="jest" />
/**
 * docs/E2E.md E2E-CHOICE-06 (another land than last time), E2E-END-08 (sheep flock without the time-based count),
 * E2E-MEM-06 (an evening past midnight still belongs to the day it started). Pure, on the DEV catalog and on the
 * release catalog (__DEV__ false).
 */
import { endingPlan } from '@/story/endings';
import { animal, ANIMALS } from '@/story/content';
import { sowaOptions, startEvening, step, type Evening } from '@/story/evening';
import { eveningDate, type Memory } from '@/story/memory';
import { REGIONS } from '@/story/types';

const fresh = (over: Partial<Memory> = {}): Memory => ({ met: {}, settings: { length: 'short' }, ...over });
const dates = Array.from({ length: 40 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i * 3)).toISOString().slice(0, 10));
const regionsInPlay = [...new Set(ANIMALS.map((a) => a.region))];

describe('Pan Sowa brings another land (E2E-CHOICE-06)', () => {
  it('the catalog spans more than one land (otherwise the rule cannot hold)', () => {
    expect(regionsInPlay.length).toBeGreaterThan(1);
    for (const r of regionsInPlay) expect(REGIONS as readonly string[]).toContain(r);
  });
  it.each(regionsInPlay)('last land %s: the first choice has at least one card from another land', (last) => {
    for (const date of dates) {
      for (const length of ['short', 'long'] as const) {
        const mem = fresh({ lastRegion: last, settings: { length } });
        const ev = step(startEvening(date, mem), mem, { e: 'wake' });
        if (ev.phase.k !== 'choose') throw new Error('no choice');
        const lands = ev.phase.options.map((id) => animal(id)!.region);
        expect(lands.some((l) => l !== last)).toBe(true);
      }
    }
  });
  it('later in the evening Sowa’s own cards bring a land other than the animal just asleep', () => {
    for (const date of dates) {
      const mem = fresh({ settings: { length: 'long' } });
      for (const a of ANIMALS.slice(0, 8)) {
        const ev: Evening = { ...startEvening(date, mem), done: [{ animal: a.id, variant: a.variants[0]!.id }] };
        const opts = sowaOptions(ev, mem);
        expect(opts.map((id) => animal(id)!.region).some((r) => r !== a.region)).toBe(true);
      }
    }
  });
  it('the cards of one choice come from different lands when possible', () => {
    for (const date of dates) {
      const mem = fresh();
      const ev = step(startEvening(date, mem), mem, { e: 'wake' });
      if (ev.phase.k !== 'choose') throw new Error('no choice');
      const lands = ev.phase.options.map((id) => animal(id)!.region);
      expect(new Set(lands).size).toBe(lands.length);
    }
  });
});

describe('the sheep ending without the time-based count (E2E-END-08)', () => {
  const lambsOf = (p: ReturnType<typeof endingPlan>) => p.variant.steps[0]!.n;
  it('short evening: 4 lambs, long evening: 5', () => {
    expect(lambsOf(endingPlan('sheep', false))).toBe(4);
    expect(lambsOf(endingPlan('sheep', true))).toBe(5);
  });
  it('a given flock (lambsFor / -dobranocLambs) wins over the default', () => {
    for (let n = 3; n <= 9; n++) {
      expect(lambsOf(endingPlan('sheep', false, n))).toBe(n);
      expect(lambsOf(endingPlan('sheep', true, n))).toBe(n);
    }
  });
  it('the sheep ending is Edyta counting lambs over the fence (feminine), she falls asleep', () => {
    const p = endingPlan('sheep', false);
    expect(p.who.id).toBe('edyta');
    expect(p.awake).toBe(false);
    expect(p.variant.steps).toHaveLength(1);
    expect(p.variant.steps[0]).toMatchObject({ mechanic: 'count', mode: 'fence', gender: 'f' });
  });
  it('the stars ending: 5 ordered stars, then the wing; Pan Sowa stays awake; no flock either way', () => {
    for (const long of [false, true]) {
      const p = endingPlan('stars', long, 7);
      expect(p.who.id).toBe('owl');
      expect(p.awake).toBe(true);
      expect(p.variant.steps.map((s) => s.mechanic)).toEqual(['lights', 'touch']);
      expect(p.variant.steps[0]).toMatchObject({ n: 5, ordered: true, mode: 'on' });
    }
  });
});

describe('the evening date (E2E-MEM-06)', () => {
  const at = (y: number, m: number, d: number, hh: number, mm = 0) => new Date(y, m - 1, d, hh, mm);
  it('an evening is its own date from 6:00 on', () => {
    expect(eveningDate(at(2026, 12, 10, 20))).toBe('2026-12-10');
    expect(eveningDate(at(2026, 12, 10, 6))).toBe('2026-12-10');
    expect(eveningDate(at(2026, 12, 10, 23, 59))).toBe('2026-12-10');
  });
  it('after midnight it is still yesterday’s evening until 6:00', () => {
    expect(eveningDate(at(2026, 12, 11, 0, 30))).toBe('2026-12-10');
    expect(eveningDate(at(2026, 12, 11, 5, 59))).toBe('2026-12-10');
    expect(eveningDate(at(2026, 12, 11, 6, 0))).toBe('2026-12-11');
  });
  it('across a month and a year boundary', () => {
    expect(eveningDate(at(2027, 1, 1, 0, 30))).toBe('2026-12-31');
    expect(eveningDate(at(2027, 3, 1, 2))).toBe('2027-02-28');
    expect(eveningDate(at(2028, 3, 1, 2))).toBe('2028-02-29');
  });
  it('the same evening date gives the same offer after midnight (the seed follows the date)', () => {
    const mem = fresh();
    const before = step(startEvening(eveningDate(at(2026, 12, 10, 21)), mem), mem, { e: 'wake' });
    const after = step(startEvening(eveningDate(at(2026, 12, 11, 0, 30)), mem), mem, { e: 'wake' });
    expect(after.phase).toEqual(before.phase);
  });
});

describe('the same rules on the release catalog (__DEV__ false)', () => {
  let rel: { ANIMALS: typeof ANIMALS; animal: typeof animal; ev: typeof import('@/story/evening') };
  beforeAll(() => {
    (globalThis as { __DEV__?: boolean }).__DEV__ = false;
    jest.isolateModules(() => {
      const c = require('@/story/content');
      rel = { ANIMALS: c.ANIMALS, animal: c.animal, ev: require('@/story/evening') };
    });
  });
  afterAll(() => {
    (globalThis as { __DEV__?: boolean }).__DEV__ = true;
  });
  it('CHOICE-06 holds for every land of the release set', () => {
    const lands = [...new Set(rel.ANIMALS.map((a) => a.region))];
    for (const last of lands)
      for (const date of dates) {
        const mem = fresh({ lastRegion: last });
        const ev = rel.ev.step(rel.ev.startEvening(date, mem), mem, { e: 'wake' });
        if (ev.phase.k !== 'choose') throw new Error('no choice');
        expect(ev.phase.options.every((id) => rel.animal(id))).toBe(true);
        expect(ev.phase.options.some((id) => rel.animal(id)!.region !== last)).toBe(true);
      }
  });
});
