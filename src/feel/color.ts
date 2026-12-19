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

// ── Skia colours without string parsing ────────────────────────────────────────────────────────────────────
// A shared-value colour prop is read by Skia on every frame; as a CSS string it is parsed again each time (≈ 3 % of
// the UI thread on the Galaxy Tab S6 Lite). As a number (0xAARRGGBB) it is read as is. Stops are converted once, on
// the JS thread (`sk`); the per-frame worklets only do arithmetic (`lerpSk`).

/** `#RRGGBB` or `rgba(r, g, b, a)` → a Skia colour number (0xAARRGGBB, alpha truncated like Skia's own CSS reader) */
export function sk(c: string): number {
  let r: number, g: number, b: number, a: number;
  if (c.charCodeAt(0) === 35) {
    const n = parseInt(c.slice(1), 16);
    r = (n >> 16) & 255;
    g = (n >> 8) & 255;
    b = n & 255;
    a = 255;
  } else {
    const m = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)/.exec(c);
    if (!m) throw new Error(`sk(): unsupported colour ${c}`);
    r = Math.round(+m[1]!);
    g = Math.round(+m[2]!);
    b = Math.round(+m[3]!);
    a = Math.floor((m[4] === undefined ? 1 : +m[4]) * 255);
  }
  return ((a << 24) | (r << 16) | (g << 8) | b) >>> 0;
}

/** `sk` of a `#RRGGBB` token at an alpha 0…1 (the numeric `rgba`) */
export function skA(hex: string, a: number): number {
  return sk(rgba(hex, a));
}

/** piecewise-linear colour at `v` between stops (clamped): `pos` ascending, `cols` from `sk()`; a worklet, no strings */
export function lerpSk(v: number, pos: readonly number[], cols: readonly number[]): number {
  'worklet';
  const n = pos.length;
  if (v <= pos[0]!) return cols[0]!;
  if (v >= pos[n - 1]!) return cols[n - 1]!;
  let i = 1;
  while (v > pos[i]!) i++;
  const k = (v - pos[i - 1]!) / (pos[i]! - pos[i - 1]!);
  const A = cols[i - 1]!;
  const B = cols[i]!;
  const a = ((A >>> 24) & 255) + (((B >>> 24) & 255) - ((A >>> 24) & 255)) * k;
  const r = ((A >> 16) & 255) + (((B >> 16) & 255) - ((A >> 16) & 255)) * k;
  const g = ((A >> 8) & 255) + (((B >> 8) & 255) - ((A >> 8) & 255)) * k;
  const b = (A & 255) + ((B & 255) - (A & 255)) * k;
  return (((Math.round(a) << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)) >>> 0);
}
