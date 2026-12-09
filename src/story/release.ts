/**
 * The release set (Bob, 2026-12-09; docs/RELEASE-1.0.md): release builds play only the animals in
 * content/release-1.0.json, and of each only the 1–2 polished variants listed there. Animals drawn with a stand-in
 * picture (art.stand_in) never ship, whatever the list says. DEV builds show everything; on iOS the launch argument
 * `-dobranocRelease 1` makes a DEV build behave like a release one (timing runs, screenshots).
 */
import { Platform, Settings } from 'react-native';

import SET from '../../content/release-1.0.json';

const devArg = (k: string): string | undefined => {
  if (!__DEV__ || Platform.OS !== 'ios') return undefined;
  try {
    return Settings.get(k) as string | undefined;
  } catch {
    return undefined;
  }
};

/** true in release builds (and in a DEV build started with `-dobranocRelease 1`) */
export const RELEASE_ONLY = !__DEV__ || devArg('dobranocRelease') === '1';

const ANIMALS: Record<string, string[]> = (SET as { animals: Record<string, string[]> }).animals;

export const RELEASE_VERSION: string = (SET as { version: string }).version;

/** is this animal in the build? */
export function released(id: string, standIn?: boolean): boolean {
  if (!RELEASE_ONLY) return true;
  return !standIn && id in ANIMALS;
}

/** is this variant in the build? (an animal listed without variants keeps them all) */
export function releasedVariant(animal: string, variant: string): boolean {
  if (!RELEASE_ONLY) return true;
  const vs = ANIMALS[animal];
  return !!vs && (vs.length === 0 || vs.includes(variant));
}
