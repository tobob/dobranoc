/**
 * Whether the goodnight sky draws its light version (read-only; the low-power mode itself lives in
 * src/engine/power.ts with the grown-ups' switch, automatic on Android): about 4 layers, fewer particles, no extra
 * bloom textures. The no-GPU case is handled before any canvas (src/story/GpuFallback.tsx).
 *
 * DEV: `-dobranocLowPower 1` forces the light sky for simulator checks.
 */
import { Platform, Settings } from 'react-native';

import { useLowPower } from '@/engine/power';

const DEV_LITE = __DEV__ && Platform.OS === 'ios' && String(Settings.get('dobranocLowPower')) === '1';

export function useSkyLite(): boolean {
  const low = useLowPower();
  return DEV_LITE || low;
}
