/// <reference types="jest" />
/**
 * The release set as a release build sees it (__DEV__ false): docs/E2E.md E2E-REL-01, -02.
 */
import SET from '../../content/release-1.0.json';

const rel = (SET as { animals: Record<string, string[]> }).animals;

describe('release 1.0 catalog (E2E-REL-01)', () => {
  let ANIMALS: typeof import('@/story/content').ANIMALS;
  let scenario: typeof import('@/story/content').scenario;
  beforeAll(() => {
    (globalThis as { __DEV__?: boolean }).__DEV__ = false;
    jest.isolateModules(() => {
      ({ ANIMALS, scenario } = require('@/story/content'));
    });
  });
  afterAll(() => {
    (globalThis as { __DEV__?: boolean }).__DEV__ = true;
  });

  it('has exactly the 17 animals and 33 variants of content/release-1.0.json', () => {
    expect(ANIMALS.map((a) => a.id).sort()).toEqual(Object.keys(rel).sort());
    expect(ANIMALS.reduce((s, a) => s + a.variants.length, 0)).toBe(33);
    for (const a of ANIMALS) expect(a.variants.map((v) => v.id).sort()).toEqual([...rel[a.id]!].sort());
  });
  it('never offers Mr Owl or a stand-in picture', () => {
    expect(ANIMALS.find((a) => a.id === 'owl')).toBeUndefined();
    for (const a of ANIMALS) expect(a.standIn).toBeFalsy();
  });
  it('every release variant is playable', () => {
    for (const a of ANIMALS) for (const v of scenario(a.id)!.variants) expect(v.playable).toBe(true);
  });
});

describe('the Valley never shows a stand-in picture (2026-12-17 review)', () => {
  it('hides stand-in animals from every land row, in DEV too', () => {
    const { valleyAnimalsIn, animalsIn } = require('@/story/content') as typeof import('@/story/content');
    const { REGIONS } = require('@/story/types') as typeof import('@/story/types');
    let standIns = 0;
    for (const r of REGIONS) {
      standIns += animalsIn(r).filter((a) => a.standIn).length;
      for (const a of valleyAnimalsIn(r)) expect(a.standIn).toBeFalsy();
    }
    // the DEV catalog does have stand-ins (bat, badger, …), so the filter is what hides them
    expect(standIns).toBeGreaterThan(0);
  });
});
