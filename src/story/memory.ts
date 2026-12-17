/**
 * What the app remembers, on this device only (expo-sqlite/kv-store; no network, no ids, no analytics):
 *   - which animals and variants the child has met (so Mr Owl offers new ones, and the valley shows them asleep);
 *   - the last land and the last ending (variety);
 *   - tonight's animals, facts and skills, for the grown-ups' "Czego dziś się dowiedzieliśmy" ("What we learned today");
 *   - the grown-ups' settings (evening length, tilt, the app's language).
 * A reset in the grown-ups' area wipes it all and puts the language back on automatic (the other settings stay).
 */
import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';

import type { Fact } from './types';

const KEY = 'dobranoc.memory.v1';

export interface TonightAnimal {
  id: string;
  variant: string;
  facts: Fact[];
  learning: string[];
}

export interface Memory {
  met: Record<string, { variants: string[]; last: string }>;
  lastRegion?: string;
  lastEnding?: 'sheep' | 'stars';
  tonight?: { date: string; animals: TonightAnimal[] };
  settings: {
    length: 'short' | 'long';
    /** the gentle tilt parallax of the sky (src/feel/tilt.tsx); undefined = follows the phone's Reduce Motion (on, unless
     * it is on); an explicit choice of the grown-ups wins over it */
    tilt?: boolean;
    /** read-only mirror of the low-power mode (src/engine/power.ts owns it; kept in sync by syncLowPower) */
    lowPower?: boolean;
    /** the app's language picked by the grown-ups (one of SUPPORTED in src/i18n); undefined = automatic (the phone's) */
    lang?: string;
  };
}

const EMPTY: Memory = { met: {}, settings: { length: 'short' } };

/**
 * Variant ids that were renamed (animal → old id → new id): what was remembered under the old id counts as the new
 * one, so a child who met it is not offered it as new again. giraffe `szalik` → `kocyk` (2026-12-17: the story is a
 * blanket, not a scarf).
 */
export const VARIANT_RENAMES: Record<string, Record<string, string>> = { giraffe: { szalik: 'kocyk' } };
const renamed = (animal: string, variant: string) => VARIANT_RENAMES[animal]?.[variant] ?? variant;

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
/** whatever was stored, as a valid Memory: a field of the wrong shape is dropped (E2E-MEM-07: `settings: null` crashed) */
export function saneMemory(x: unknown): Memory {
  if (!isObj(x)) return EMPTY;
  const met: Memory['met'] = {};
  if (isObj(x.met))
    for (const [k, v] of Object.entries(x.met))
      if (isObj(v) && Array.isArray(v.variants)) met[k] = { variants: [...new Set(v.variants.filter((s): s is string => typeof s === 'string').map((s) => renamed(k, s)))], last: typeof v.last === 'string' ? v.last : '' };
  const st = isObj(x.settings) ? x.settings : {};
  const settings: Memory['settings'] = { length: st.length === 'long' ? 'long' : 'short' };
  if (typeof st.tilt === 'boolean') settings.tilt = st.tilt;
  if (typeof st.lowPower === 'boolean') settings.lowPower = st.lowPower;
  if (typeof st.lang === 'string') settings.lang = st.lang;
  const out: Memory = { met, settings };
  if (typeof x.lastRegion === 'string') out.lastRegion = x.lastRegion;
  if (x.lastEnding === 'sheep' || x.lastEnding === 'stars') out.lastEnding = x.lastEnding;
  const t = x.tonight;
  if (isObj(t) && typeof t.date === 'string' && Array.isArray(t.animals))
    out.tonight = { date: t.date, animals: t.animals.filter((a): a is TonightAnimal => isObj(a) && typeof a.id === 'string').map((a) => ({ ...a, ...(typeof a.variant === 'string' ? { variant: renamed(a.id, a.variant) } : {}), facts: Array.isArray(a.facts) ? a.facts : [], learning: Array.isArray(a.learning) ? a.learning : [] })) };
  return out;
}

function read(): Memory {
  try {
    const raw = Storage.getItemSync(KEY);
    if (raw) return saneMemory(JSON.parse(raw));
  } catch {
    // a broken store is not the child's problem: start fresh
  }
  return EMPTY;
}

let current: Memory = read();
const listeners = new Set<() => void>();

export const getMemory = () => current;

export function setMemory(f: (m: Memory) => Memory) {
  current = f(current);
  try {
    Storage.setItemSync(KEY, JSON.stringify(current));
  } catch {
    // keep going in memory
  }
  listeners.forEach((l) => l());
}

export function resetMemory() {
  setMemory(() => ({ ...EMPTY, settings: { ...current.settings, lang: undefined } }));
}

export function useMemory(): Memory {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
  );
}

/** the evening's date: an evening that runs past midnight still belongs to the day it started (until 6:00) */
export function eveningDate(now = new Date()): string {
  const d = new Date(now.getTime() - 6 * 3600 * 1000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** mirror the low-power mode into the settings (the sky reads it from here too) */
export function syncLowPower(on: boolean) {
  if (current.settings.lowPower !== on) setMemory((m) => ({ ...m, settings: { ...m.settings, lowPower: on } }));
}

/** the animals that fell asleep tonight, in order (the goodnight sky may show them; empty on a new evening) */
export function tonightAnimals(m: Memory = current): TonightAnimal[] {
  return m.tonight?.date === eveningDate() ? m.tonight.animals : [];
}

/** an animal fell asleep tonight: remember it for the valley, the next picks and the grown-ups */
export function rememberAnimal(a: TonightAnimal, region: string) {
  const date = eveningDate();
  setMemory((m) => {
    const met = m.met[a.id] ?? { variants: [], last: date };
    const tonight = m.tonight?.date === date ? m.tonight : { date, animals: [] };
    return {
      ...m,
      met: { ...m.met, [a.id]: { variants: [...new Set([...met.variants, a.variant])], last: date } },
      lastRegion: region,
      tonight: { date, animals: [...tonight.animals.filter((x) => x.id !== a.id), a] },
    };
  });
}
