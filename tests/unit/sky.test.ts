/// <reference types="jest" />
/**
 * The goodnight sky picks (src/feel/skyMood.ts): docs/E2E.md E2E-GN-03 (unit part). pickSky is pure: the same date and
 * animals give the same sky; the mood is dealt per date and never repeats on two evenings in a row; the animals met
 * tonight change the details.
 */
import { MOODS, moodOf, pickSky } from '@/feel/skyMood';

// the brand tokens (src/constants/ui.ts) build easing curves with Reanimated at load time; the sky picks only need colours
jest.mock('react-native-reanimated', () => {
  const fn = (): unknown => new Proxy(() => 0, { get: () => fn(), apply: () => fn() });
  return { Easing: fn() };
});
// the engine index (seeded random) pulls in the GPU check; no GPU in a unit test
jest.mock('react-native-skia', () => ({ Skia: {} }));

const day = (i: number) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
const YEAR = Array.from({ length: 366 * 6 }, (_, i) => day(i));

describe('pickSky (E2E-GN-03)', () => {
  // as a release build sees it: no DEV overrides (-dobranocSky…; Settings has no native module under jest anyway)
  beforeAll(() => {
    (globalThis as { __DEV__?: boolean }).__DEV__ = false;
  });
  afterAll(() => {
    (globalThis as { __DEV__?: boolean }).__DEV__ = true;
  });
  it('is deterministic per date and animals (the order of the animals does not matter)', () => {
    for (const d of YEAR.slice(0, 60)) {
      expect(pickSky(d, ['edyta', 'cat'])).toEqual(pickSky(d, ['edyta', 'cat']));
      expect(pickSky(d, ['cat', 'edyta', 'cat'])).toEqual(pickSky(d, ['edyta', 'cat']));
    }
  });
  it('never the same mood two evenings in a row', () => {
    for (let i = 1; i < YEAR.length; i++) expect(moodOf(YEAR[i]!)).not.toBe(moodOf(YEAR[i - 1]!));
  });
  it('every mood shows up; snow only in December–February', () => {
    const seen = new Set(YEAR.map(moodOf));
    expect([...seen].sort()).toEqual([...MOODS].sort());
    for (const d of YEAR) {
      const m = Number(d.slice(5, 7));
      if (moodOf(d) === 'snow') expect([12, 1, 2]).toContain(m);
    }
  });
  it('the mood is spread evenly (dealt like cards, about one in 6–7 evenings each)', () => {
    const counts: Record<string, number> = {};
    for (const d of YEAR) counts[moodOf(d)] = (counts[moodOf(d)] ?? 0) + 1;
    for (const m of MOODS.filter((x) => x !== 'snow')) expect(counts[m]).toBeGreaterThan(YEAR.length / 10);
  });
  it('different friends tonight give a different sky on the same date', () => {
    let differs = 0;
    for (const d of YEAR.slice(0, 40)) {
      const a = pickSky(d, ['edyta', 'cat']);
      const b = pickSky(d, ['whale', 'koala']);
      expect(b.mood).toBe(a.mood);
      if (a.seed !== b.seed) differs++;
    }
    expect(differs).toBe(40);
  });
  it('a plan is always well formed (palette, moon inside the screen, first star in the upper half, away from the moon)', () => {
    for (const d of YEAR.slice(0, 120)) {
      const p = pickSky(d, ['edyta', 'bob', 'hedgehog']);
      expect(MOODS).toContain(p.mood);
      expect(['none', 'comet', 'constellations']).toContain(p.special);
      expect(p.palette.sky).toHaveLength(3);
      for (const c of [...p.palette.sky, p.palette.glow, p.palette.a, p.palette.b]) expect(c).toMatch(/^#|^rgb/);
      expect(p.moon.x).toBeGreaterThan(0);
      expect(p.moon.x).toBeLessThan(1);
      expect(p.moon.y).toBeGreaterThan(0);
      expect(p.moon.y).toBeLessThan(1);
      expect(Math.abs(p.drift)).toBeLessThanOrEqual(1);
      expect(p.first.y).toBeLessThan(0.5);
      expect(p.first.x > 0.5).toBe(p.moon.x <= 0.5);
      if (p.special === 'comet') expect(['moonrise', 'snow']).not.toContain(p.mood);
    }
  });
});
