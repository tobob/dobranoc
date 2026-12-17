/// <reference types="jest" />
/**
 * Saved progress survives a renamed variant id (giraffe `szalik` → `kocyk`, 2026-12-17).
 */
jest.mock('expo-sqlite/kv-store', () => ({ __esModule: true, default: { getItemSync: () => null, setItemSync: () => {} } }));

import { saneMemory } from '@/story/memory';

describe('saved progress after a variant rename', () => {
  it('maps the old id to the new one in met and tonight', () => {
    const m = saneMemory({
      met: { giraffe: { variants: ['szalik', 'drzemka', 'kocyk'], last: '2026-12-16' }, cat: { variants: ['nap'], last: '2026-12-16' } },
      tonight: { date: '2026-12-16', animals: [{ id: 'giraffe', variant: 'szalik', facts: [], learning: [] }] },
      settings: { length: 'short' },
    });
    expect(m.met.giraffe!.variants.sort()).toEqual(['drzemka', 'kocyk']);
    expect(m.met.cat!.variants).toEqual(['nap']);
    expect(m.tonight!.animals[0]!.variant).toBe('kocyk');
  });
});
