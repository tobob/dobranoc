/**
 * Where everything goes for a window size — recomputed on every resize (iOS 27 resizable windows, iPad split view,
 * rotation; orientation lock may not hold on iOS 27, so nothing assumes portrait).
 *   portrait-ish: Edyta in the middle, the three blankets in a row under her (or 2 + 1 when a row does not fit);
 *   wide: Edyta left of centre, the blankets in a column on the right.
 * The blankets are child touch targets of at least 2 × 2 cm (TOUCH_2CM); only a very small window shrinks them.
 */
import { TOUCH_2CM } from '@/constants/ui';

import { BLANKET_H, BLANKET_W } from './blanket';

export interface Insets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface SceneLayout {
  width: number;
  height: number;
  horizon: number;
  ground: number;
  /** Edyta: feet at (x, feet), picture box `size` points */
  x: number;
  feet: number;
  size: number;
  /** blanket buttons: centres and side */
  buttons: { x: number; y: number }[];
  button: number;
  /** where the tucked blanket's centre lands on screen, and the free blanket's scale (points per picture unit) */
  target: { x: number; y: number };
  k: number;
  /** the caption bubble's centre */
  caption: { x: number; y: number };
}

/** Edyta's picture: the sheep's top is at y 17 and her feet at y 95 of the 100 box; the tucked blanket's middle at 74. */
const TOP = 0.83;
export const TUCK_Y = 74;

export function sceneLayout(width: number, height: number, insets: Insets): SceneLayout {
  const W = width;
  const H = height;
  const gap = 16;
  const wide = W > H * 1.15;
  let B = TOUCH_2CM;
  let x: number, feet: number, size: number;
  let buttons: { x: number; y: number }[];
  if (!wide) {
    const rowFits = 3 * B + 2 * gap <= W - 24;
    const trayH = rowFits ? B : 2 * B + gap;
    const trayTop = H - insets.bottom - Math.max(20, H * 0.03) - trayH;
    feet = trayTop - Math.max(24, H * 0.04);
    size = Math.min(W * 0.72, (feet - insets.top - 110) / TOP, 520);
    x = W / 2;
    buttons = rowFits
      ? [-1, 0, 1].map((i) => ({ x: W / 2 + i * (B + gap), y: trayTop + B / 2 }))
      : [
          { x: W / 2 - (B + gap) / 2, y: trayTop + B / 2 },
          { x: W / 2 + (B + gap) / 2, y: trayTop + B / 2 },
          { x: W / 2, y: trayTop + B * 1.5 + gap },
        ];
  } else {
    const avail = H - insets.top - insets.bottom - 24;
    B = Math.max(96, Math.min(B, (avail - 2 * gap) / 3));
    const colX = W - insets.right - 28 - B / 2;
    buttons = [-1, 0, 1].map((i) => ({ x: colX, y: insets.top + 12 + avail / 2 + i * (B + gap) }));
    feet = H - insets.bottom - Math.max(28, H * 0.1);
    size = Math.min((feet - insets.top - 40) / TOP, (colX - B / 2 - insets.left - 40) * 0.9, 560);
    x = insets.left + (colX - B / 2 - insets.left) / 2;
  }
  const k = size / 100;
  const ground = feet - size * 0.12;
  return {
    width: W,
    height: H,
    horizon: Math.min(ground - size * 0.35, H * 0.52),
    ground,
    x,
    feet,
    size,
    buttons,
    button: B,
    target: { x, y: feet + (TUCK_Y - 100) * k },
    k,
    caption: { x, y: Math.max(insets.top + 40, feet - size * TOP - 46) },
  };
}

export const blanketHalf = (k: number) => ({ w: (BLANKET_W / 2) * k, h: (BLANKET_H / 2) * k });
