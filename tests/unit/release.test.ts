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
  it('never offers Pan Sowa or a stand-in picture', () => {
    expect(ANIMALS.find((a) => a.id === 'owl')).toBeUndefined();
    for (const a of ANIMALS) expect(a.standIn).toBeFalsy();
  });
  it('every release variant is playable', () => {
    for (const a of ANIMALS) for (const v of scenario(a.id)!.variants) expect(v.playable).toBe(true);
  });
});
