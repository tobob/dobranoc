/**
 * What the app remembers, on this device only (expo-sqlite/kv-store; no network, no ids, no analytics):
 *   - which animals and variants the child has met (so Pan Sowa offers new ones, and the valley shows them asleep);
 *   - the last land and the last ending (variety);
 *   - tonight's animals, facts and skills, for the grown-ups' "Czego dziś się dowiedzieliśmy";
 *   - the grown-ups' settings (evening length).
 * A reset in the grown-ups' area wipes it all.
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
  settings: { length: 'short' | 'long'; /** the gentle tilt parallax of the sky (src/feel/tilt.tsx); undefined = on */ tilt?: boolean };
}

const EMPTY: Memory = { met: {}, settings: { length: 'short' } };

function read(): Memory {
  try {
    const raw = Storage.getItemSync(KEY);
    if (raw) return { ...EMPTY, ...(JSON.parse(raw) as Memory) };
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
  setMemory(() => ({ ...EMPTY, settings: current.settings }));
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
