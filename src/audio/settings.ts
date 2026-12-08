/**
 * The grown-ups' sound switches (music on/off, sounds on/off), on this device only (expo-sqlite/kv-store).
 * Both are on by default. Voices are not affected: the story needs them.
 */
import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';

const KEY = 'dobranoc.audio.v1';

export interface AudioSettings {
  music: boolean;
  sounds: boolean;
}

const DEFAULTS: AudioSettings = { music: true, sounds: true };

function read(): AudioSettings {
  try {
    const raw = Storage.getItemSync(KEY);
    if (raw) return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<AudioSettings>) };
  } catch {
    // a broken store: defaults
  }
  return DEFAULTS;
}

let current = read();
const listeners = new Set<() => void>();

export const getAudioSettings = () => current;

export function setAudioSettings(patch: Partial<AudioSettings>) {
  current = { ...current, ...patch };
  try {
    Storage.setItemSync(KEY, JSON.stringify(current));
  } catch {
    // keep it in memory
  }
  listeners.forEach((l) => l());
}

export function onAudioSettings(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export const useAudioSettings = () => useSyncExternalStore(onAudioSettings, getAudioSettings);
