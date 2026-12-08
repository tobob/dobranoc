/**
 * `count`: N things (1–5, long evenings up to 10) to gather one by one — tap each, or drag it to where it goes
 * (the step's `target`, e.g. the hive, or else the animal). Each one floats there and the voice counts in the
 * right gender ("jedna, dwie, trzy…" for owieczki). Any order; nothing to miss.
 */
import { useRef, useState } from 'react';

import { Card } from '../stage/Card';
import { grid, type Rect } from '../stage/layout';
import { tapHaptic, type MechanicProps } from '../stage/api';
import { countLine } from '../text';
import { useAnswer, useAutoplay } from './common';

export function Count({ step, api, onDone }: MechanicProps) {
  const n = Math.max(1, Math.min(10, step.n ?? 3));
  const item = step.item ?? { key: 'star', prop: 'star' as const };
  const { L } = api;
  const target = step.target;
  // a target card sits at the tray's end; the items fill the rest
  const tSize = Math.min(L.cell, L.tray.h * 0.9);
  const tAt = target ? (L.wide ? { x: L.tray.x + L.tray.w / 2, y: L.tray.y + L.tray.h - tSize / 2 } : { x: L.tray.x + L.tray.w - tSize / 2, y: L.tray.y + L.tray.h / 2 }) : null;
  const box: Rect = target
    ? L.wide
      ? { x: L.tray.x, y: L.tray.y, w: L.tray.w, h: L.tray.h - tSize - L.gap }
      : { x: L.tray.x, y: L.tray.y, w: L.tray.w - tSize - L.gap, h: L.tray.h }
    : L.tray;
  const { pts, cell } = grid(n, box, Math.min(L.cell, 128), 12);
  const goal = tAt ?? { x: L.animal.x, y: L.animal.feet - L.animal.size * 0.35 };
  const [taken, setTaken] = useState<number[]>([]);
  const takenRef = useRef<number[]>([]);
  const ans = useAnswer(api, step);

  const take = (i: number) => {
    const was = takenRef.current;
    if (was.includes(i) || was.length >= n) return;
    const next = [...was, i];
    takenRef.current = next;
    setTaken(next);
    tapHaptic();
    api.verbs.lookAt(goal.x, goal.y);
    api.sparkle(goal.x, goal.y);
    if (next.length < n) api.say([countLine(next.length, step.gender ?? 'm')]);
    else
      api
        .say([countLine(next.length, step.gender ?? 'm')])
        .then(() => ans.right())
        .then(() => api.later(400, onDone));
  };

  useAutoplay(api, () => pts.map((p, i) => [i ? 1500 : 1600, () => (api.glow(p.x, p.y), take(i))] as [number, () => void]));

  return (
    <>
      {target && tAt ? <Card key="target" pic={target} x={tAt.x} y={tAt.y} size={tSize} clock={api.clock} lang={api.lang} bare /> : null}
      {pts.map((p, i) => (
        <Card
          key={i}
          pic={item}
          x={p.x}
          y={p.y}
          size={cell}
          clock={api.clock}
          lang={api.lang}
          delay={i * 90}
          bare={taken.includes(i)}
          to={taken.includes(i) ? goal : null}
          toScale={0.35}
          vanish
          onTap={() => take(i)}
          onDrop={() => {
            take(i);
            return true;
          }}
        />
      ))}
    </>
  );
}
