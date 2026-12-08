/** `#RRGGBB` + alpha 0…1 → `rgba()` (Skia and React Native both read it). */
export function rgba(hex: string, a: number): string {
  'worklet';
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${Math.round(a * 1000) / 1000})`;
}

/** a mix of two `#RRGGBB` colours (k = 0 → a, 1 → b), as `#RRGGBB` — the only way new tones are made from tokens */
export function mix(a: string, b: string, k: number): string {
  'worklet';
  const A = parseInt(a.slice(1), 16);
  const B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - k) + ((B >> s) & 255) * k);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1).toUpperCase()}`;
}
