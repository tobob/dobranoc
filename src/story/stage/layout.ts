/**
 * Where everything goes on the story stage for a window size (recomputed on every resize: iOS 27 resizable windows,
 * iPad, rotation — nothing assumes portrait):
 *   portrait-ish: the speech bubble on top, the animal in the middle, the tray (cards, items) at the bottom;
 *   wide: the animal on the left, the tray on the right.
 * Cards are child touch targets of at least 2 × 2 cm (TOUCH_2CM); only a very small window shrinks them.
 */
import { TOUCH_2CM } from '@/constants/ui';

export interface Insets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface StageLayout {
  width: number;
  height: number;
  horizon: number;
  ground: number;
  wide: boolean;
  /** the animal: feet at (x, feet), picture box `size` */
  animal: { x: number; feet: number; size: number };
  /** where cards and items live */
  tray: Rect;
  /** the card side (≥ 2 cm unless the window is tiny) */
  cell: number;
  gap: number;
  /** the speech bubble's top */
  bubbleTop: number;
  insets: Insets;
}

export function stageLayout(W: number, H: number, insets: Insets): StageLayout {
  const gap = 16;
  const wide = W > H * 1.15;
  const bubbleTop = insets.top + 62; // under the corner buttons (grown-ups, valley)
  const bubbleH = 96;
  let cell = TOUCH_2CM + 8;
  // the tray keeps clear of the bottom edge: a drag that starts there upwards is the system's "go home" swipe
  // (Bob 2026-12-09) — at least 32 pt above the home indicator / gesture bar, and ≥ 56 pt from the screen's edge
  const bottomGap = Math.max(insets.bottom + 32, 56);
  let tray: Rect;
  let animal: StageLayout['animal'];
  if (!wide) {
    const trayH = Math.min(2 * cell + gap + 24, H * 0.36);
    cell = Math.max(96, Math.min(cell, (trayH - gap - 24) / 2));
    tray = { x: insets.left + 12, y: H - bottomGap - trayH, w: W - insets.left - insets.right - 24, h: trayH };
    const feet = tray.y - 14;
    const size = Math.min(W * 0.66, (feet - bubbleTop - bubbleH - 8) / 0.92, 520);
    animal = { x: insets.left + (W - insets.left - insets.right) / 2, feet, size };
  } else {
    const trayW = Math.min(W * 0.48, 3 * cell + 2 * gap + 32);
    tray = { x: W - insets.right - 16 - trayW, y: bubbleTop + bubbleH + 4, w: trayW, h: H - bottomGap - (bubbleTop + bubbleH + 4) };
    cell = Math.max(96, Math.min(cell, (tray.h - gap - 16) / 2));
    const feet = H - insets.bottom - Math.max(24, H * 0.07);
    const left = insets.left + 16;
    const size = Math.min((feet - bubbleTop - 40) / 0.92, (tray.x - left - 24) * 0.92, 520);
    animal = { x: left + (tray.x - left) / 2, feet, size };
  }
  const ground = animal.feet - animal.size * 0.1;
  return {
    width: W,
    height: H,
    horizon: Math.min(ground - animal.size * 0.35, H * 0.52),
    ground,
    wide,
    animal,
    tray,
    cell,
    gap,
    bubbleTop,
    insets,
  };
}

/** n cells centred in a box, in as few rows as fit (centres) — the cell shrinks only if even that does not fit */
export function grid(n: number, box: Rect, cell: number, gap = 16): { pts: { x: number; y: number }[]; cell: number } {
  if (n <= 0) return { pts: [], cell };
  let c = cell;
  for (let tries = 0; tries < 30; tries++) {
    const cols = Math.max(1, Math.min(n, Math.floor((box.w + gap) / (c + gap))));
    const rows = Math.ceil(n / cols);
    if (rows * c + (rows - 1) * gap <= box.h || c <= 64) {
      const pts: { x: number; y: number }[] = [];
      const top = box.y + (box.h - (rows * c + (rows - 1) * gap)) / 2;
      for (let r = 0; r < rows; r++) {
        const inRow = Math.min(cols, n - r * cols);
        const left = box.x + (box.w - (inRow * c + (inRow - 1) * gap)) / 2;
        for (let k = 0; k < inRow; k++) pts.push({ x: left + k * (c + gap) + c / 2, y: top + r * (c + gap) + c / 2 });
      }
      return { pts, cell: c };
    }
    c -= 6;
  }
  return { pts: [], cell: c };
}

/** two rows of the tray: the top one (prompts, baskets' items) and the bottom one */
export function trayRows(L: StageLayout): { top: Rect; bottom: Rect } {
  const t = L.tray;
  const h = (t.h - L.gap) / 2;
  return { top: { x: t.x, y: t.y, w: t.w, h }, bottom: { x: t.x, y: t.y + h + L.gap, w: t.w, h } };
}

/**
 * Things that live up in the sky or the air (Bob, 2026-12-10: "catch the star in the sky, not on the ground"): stars,
 * snowflakes, fireflies, bees and butterflies, bubbles and jellyfish (in the sea's water). `lights` and `count` place
 * these in an arch over the animal (skyArch) instead of the bottom tray.
 */
const ALOFT = new Set(['star', 'snowflake', 'gwiazdka-zimowa', 'firefly', 'swietlik', 'bee', 'butterfly', 'banki-mydlane', 'meduza']);
export const isAloft = (p: { prop?: string; slug?: string; key?: string } | undefined): boolean =>
  !!p && (ALOFT.has(p.prop ?? '') || ALOFT.has(p.slug ?? '') || ALOFT.has(p.key ?? ''));

/** the speech bubble's height (stage/Bubble.tsx) — the sky starts under it */
const BUBBLE_H = 96;

/**
 * n spots in the sky round the animal, between the speech bubble and the horizon: an arch over its head when there is
 * room above it (wide windows, small animals), else two columns beside it (portrait phones, where the animal fills the
 * middle) — the higher ones nearer the middle, never on the animal itself. `body` is the animal's drawn box on the
 * screen (the whole picture box when unknown). `max` is the largest drawn size; it shrinks to fit.
 * Returns the centres, the size and the band the touch area should cover.
 */
export function skyArch(n: number, L: StageLayout, max = 104, body?: Rect): { pts: { x: number; y: number }[]; size: number; band: Rect } {
  const left = L.insets.left + 12;
  const right = L.wide ? L.tray.x - 8 : L.width - L.insets.right - 12;
  const top = L.bubbleTop + BUBBLE_H + 8;
  const a = L.animal;
  const b = body ?? { x: a.x - a.size / 2, y: a.feet - a.size, w: a.size, h: a.size };
  let size = Math.max(64, Math.min(max, (right - left) / (Math.max(1, n) * 1.08)));
  let pts: { x: number; y: number }[];
  if (b.y - top >= size * 1.1) {
    // room over the head: an arch, the middle high, the ends down beside the head
    const head = b.y + b.h * 0.25;
    const depth = Math.max(0, Math.min(head - (top + size / 2), a.size * 0.45));
    const span = Math.min(right - left - size, (n - 1) * size * 1.5);
    const cx = Math.max(left + size / 2 + span / 2, Math.min(right - size / 2 - span / 2, a.x));
    pts = Array.from({ length: n }, (_, i) => {
      const t = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
      // a little unevenness, so it reads as a sky and not a row of buttons
      const wobble = n > 2 ? (((i * 37) % 5) - 2) * size * 0.06 : 0;
      return { x: cx + (t * span) / 2, y: top + size / 2 + depth * t * t + wobble };
    });
  } else {
    // two columns beside the animal, filled left, right, left… from the top; the wider side takes the extra one
    const lw = Math.max(0, b.x - 4 - left);
    const rw = Math.max(0, right - (b.x + b.w + 4));
    const cols = [
      { x0: left, w: lw },
      { x0: b.x + b.w + 4, w: rw },
    ].filter((c) => c.w >= 56);
    if (!cols.length) cols.push({ x0: left, w: Math.max(64, lw) }, { x0: right - Math.max(64, rw), w: Math.max(64, rw) });
    if (cols.length === 2 && cols[1]!.w > cols[0]!.w) cols.reverse();
    const per = cols.map((_, k) => Math.ceil((n - k) / cols.length));
    const rows = Math.max(...per);
    const bottom = Math.max(top + size, Math.min(L.horizon + size * 0.2, b.y + b.h * 0.6));
    size = Math.max(56, Math.min(size, ...cols.map((c) => c.w), (bottom - top) / Math.max(1, rows)));
    const step = rows > 1 ? Math.min(size * 1.15, (bottom - top - size) / (rows - 1)) : 0;
    pts = Array.from({ length: n }, (_, i) => {
      const c = cols[i % cols.length]!;
      const r = Math.floor(i / cols.length);
      const stagger = i % cols.length ? step * 0.45 : 0;
      return { x: c.x0 + c.w / 2 + (((i * 37) % 5) - 2) * 2, y: top + size / 2 + r * step + stagger };
    });
  }
  const lo = Math.max(...pts.map((p) => p.y)) + size * 0.7;
  return { pts, size, band: { x: left - 12, y: top - 8, w: right - left + 24, h: lo - top + 8 } };
}

/**
 * Hide-and-seek stars (Bob, 2026-12-17: lighting the stars was too plain, "a star somewhere the child has to look
 * for"): n spots scattered over the whole sky between the speech bubble and the horizon, never on the animal, never
 * on top of each other, a different sky each time (`rand`, 0..1). Returns the centres, the size and the band the
 * touch area should cover.
 */
export function skyScatter(n: number, L: StageLayout, rand: () => number, max = 92, body?: Rect): { pts: { x: number; y: number }[]; size: number; band: Rect } {
  const left = L.insets.left + 12;
  const right = L.wide ? L.tray.x - 8 : L.width - L.insets.right - 12;
  const top = L.bubbleTop + BUBBLE_H + 8;
  const a = L.animal;
  const b = body ?? { x: a.x - a.size / 2, y: a.feet - a.size, w: a.size, h: a.size };
  const size = Math.max(60, Math.min(max, (right - left) / 4.2));
  const bottom = Math.max(top + size * 2, Math.min(L.horizon + size * 0.3, b.y + b.h * 0.7));
  const pad = size * 0.35;
  const onBody = (x: number, y: number) => x > b.x - pad && x < b.x + b.w + pad && y > b.y - pad && y < b.y + b.h + pad;
  const pts: { x: number; y: number }[] = [];
  for (let gap = size * 1.5; pts.length < n && gap > size * 0.6; gap *= 0.85) {
    for (let tries = 0; tries < 400 && pts.length < n; tries++) {
      const x = left + size / 2 + rand() * (right - left - size);
      const y = top + size / 2 + rand() * (bottom - top - size);
      if (onBody(x, y) || pts.some((p) => Math.hypot(p.x - x, p.y - y) < gap)) continue;
      pts.push({ x, y });
    }
  }
  // a very crowded sky: whatever is left goes where the plain layout would put it
  if (pts.length < n) pts.push(...skyArch(n, L, size, body).pts.slice(pts.length));
  const lo = Math.max(...pts.map((p) => p.y)) + size * 0.7;
  return { pts, size, band: { x: left - 12, y: top - 8, w: right - left + 24, h: lo - top + 8 } };
}
