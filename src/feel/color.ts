/** `#RRGGBB` + alpha 0…1 → `rgba()` (Skia and React Native both read it). */
export function rgba(hex: string, a: number): string {
  'worklet';
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${Math.round(a * 1000) / 1000})`;
}
