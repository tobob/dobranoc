/**
 * Low-power mode (Bob, 2026-12-09): fewer sky layers, fewer particles and no live shader updates. Automatic on
 * Android (a wide range of GPUs, many low-end ones), or set by the grown-ups (auto / on / off), on this device only.
 *
 * Read-only for the drawing code: `isLowPower()` (plain JS, e.g. when building a layer list) or `useLowPower()`
 * (re-renders when the grown-ups change it). `gpuOk()` says whether Skia can draw at all on this device
 * (react-native-skia 3: `Skia.gpu.isAvailable`, false on a device without Vulkan 1.1 / Metal).
 */
import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { Skia } from 'react-native-skia';

export type PowerMode = 'auto' | 'on' | 'off';

const KEY = 'dobranoc.power.v1';

function read(): PowerMode {
  try {
    const v = Storage.getItemSync(KEY);
    if (v === 'on' || v === 'off' || v === 'auto') return v;
  } catch {
    // a broken store: auto
  }
  return 'auto';
}

let mode: PowerMode = read();
const listeners = new Set<() => void>();

/** can Skia draw on this device right now? (false = no Vulkan 1.1 / Metal: every Canvas would stay blank) */
export function gpuOk(): boolean {
  try {
    return Skia.gpu.isAvailable;
  } catch {
    return true; // an older runtime without the probe: assume it can
  }
}

/** what "auto" means on this device */
export const AUTO_LOW_POWER = Platform.OS === 'android';

export const getPowerMode = () => mode;
export function setPowerMode(m: PowerMode) {
  mode = m;
  try {
    Storage.setItemSync(KEY, m);
  } catch {
    // keep it in memory
  }
  listeners.forEach((l) => l());
}
export const usePowerMode = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getPowerMode,
  );

/** low-power drawing: fewer sky layers (e.g. 4 instead of 8), fewer particles, no live shader updates */
export const isLowPower = () => (mode === 'auto' ? AUTO_LOW_POWER : mode === 'on');
export const useLowPower = () => {
  const m = usePowerMode();
  return m === 'auto' ? AUTO_LOW_POWER : m === 'on';
};
