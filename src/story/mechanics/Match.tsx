/**
 * `match`: pairs (mama ↔ baby, animal ↔ home, animal ↔ food, picture ↔ shadow), one pair at a time so the screen
 * never holds more than 4 things: the first of the pair on top, its partner among 2–3 below. Tap the partner, or
 * drag the top card onto it. Two tries, then the partner glows.
 */
import { useMemo, useState } from 'react';

import { Card } from '../stage/Card';
import { grid, trayRows } from '../stage/layout';
import type { MechanicProps } from '../stage/api';
import { mixedOrder, useAnswer, useAutoplay } from './common';

export function Match({ step, api, onDone }: MechanicProps) {
  const pairs = useMemo(() => step.pairs ?? [], [step.pairs]);
  const [j, setJ] = useState(0);
  const [joined, setJoined] = useState(false);
  const ans = useAnswer(api, step);
  const rows = trayRows(api.L);
  const pair = pairs[j];
  // the partner plus up to 2 others, in a fixed mixed order
  const choices = useMemo(() => {
    if (!pair) return [];
    const others = pairs.filter((_, k) => k !== j).map((p) => p[1]).filter((b) => b.key !== pair[1].key);
    const all = [pair[1], ...others.slice(0, 2)];
    return mixedOrder(all.length, j + 1).map((k) => all[k]!);
  }, [pairs, pair, j]);
  const { pts, cell } = grid(choices.length, rows.bottom, Math.min(api.L.cell, rows.bottom.h), api.L.gap);
  const top = { x: rows.top.x + rows.top.w / 2, y: rows.top.y + rows.top.h / 2 };
  const topSize = Math.min(rows.top.h, api.L.cell);

  const pick = (i: number) => {
    if (joined || ans.busy.current || !pair) return;
    if (choices[i]!.key === pair[1].key) {
      setJoined(true);
      api.sparkle(pts[i]!.x, pts[i]!.y);
      ans.right(pair[0].line ? pair[0] : undefined).then(() =>
        api.later(500, () => {
          if (j + 1 >= pairs.length) onDone();
          else {
            ans.busy.current = false;
            ans.reset();
            setJoined(false);
            setJ(j + 1);
          }
        }),
      );
    } else ans.wrong();
  };
  const dropAt = (x: number, y: number) => {
    let best = -1;
    let d = Infinity;
    pts.forEach((p, i) => {
      const dd = Math.hypot(p.x - x, p.y - y);
      if (dd < d) [d, best] = [dd, i];
    });
    if (best >= 0 && d < cell) pick(best);
    return false;
  };

  const right = choices.findIndex((c) => c.key === pair?.[1].key);
  useAutoplay(api, () => (right >= 0 ? [[1700, () => (api.glow(pts[right]!.x, pts[right]!.y), pick(right))]] : [[1000, onDone]]), [j]);

  if (!pair) return null;
  return (
    <>
      <Card
        key={`a-${j}`}
        pic={pair[0]}
        x={top.x}
        y={top.y}
        size={topSize}
        clock={api.clock}
        lang={api.lang}
        to={joined ? { x: pts[right]!.x, y: pts[right]!.y - cell * 0.18 } : null}
        toScale={0.7}
        onDrop={dropAt}
      />
      {choices.map((c, i) => (
        <Card
          key={`b-${j}-${c.key}`}
          pic={c}
          x={pts[i]!.x}
          y={pts[i]!.y}
          size={cell}
          clock={api.clock}
          lang={api.lang}
          delay={i * 100}
          glow={(joined && i === right) || (!joined && ans.glow && i === right)}
          dim={joined && i !== right}
          onTap={() => pick(i)}
        />
      ))}
    </>
  );
}
