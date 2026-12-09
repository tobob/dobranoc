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
    animal = { x: W / 2, feet, size };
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
