/**
 * The animals the engine can play: the generated, validated and normalised index (npm run scenarios →
 * src/story/generated). Engine samples (content/scenarios/_*) only show up in DEV.
 */
import { CATALOG, LOADERS, REPORT, VOICES } from './generated';
import { released, releasedVariant } from './release';
import { REGIONS, type CanonScenario, type CatalogEntry, type Region } from './types';

export { REPORT, VOICES };

/** the animals of this build: everything in DEV, the release set (src/story/release.ts) in release builds */
export const ANIMALS: CatalogEntry[] = CATALOG.filter((e) => released(e.id, e.standIn))
  .map((e) => ({ ...e, variants: e.variants.filter((v) => releasedVariant(e.id, v.id)) }))
  .filter((e) => e.variants.length > 0 && (!e.demo || __DEV__) && (REGIONS as readonly string[]).includes(e.region));
const BY_ID = new Map(ANIMALS.map((a) => [a.id, a]));

export const animal = (id: string): CatalogEntry | undefined => BY_ID.get(id);
export const animalsIn = (r: Region) => ANIMALS.filter((a) => a.region === r);

const cache = new Map<string, CanonScenario>();
/** the full scenario (loaded on first use) */
export function scenario(id: string): CanonScenario | undefined {
  let s = cache.get(id);
  if (!s && LOADERS[id] && BY_ID.has(id)) {
    const full = LOADERS[id]();
    s = { ...full, variants: full.variants.filter((v) => releasedVariant(id, v.id)) };
    cache.set(id, s);
  }
  return s;
}

/** the picture of whoever speaks a line: an animal id, the owl (Pan Sowa) or a library slug */
export function picOf(who: string): string {
  if (who === 'owl' || who === 'sowa' || who === 'pan-sowa') return 'owl';
  return BY_ID.get(who)?.pic ?? who;
}
