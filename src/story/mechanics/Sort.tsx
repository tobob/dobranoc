/**
 * `sort`: two baskets (big/small, day/night, warm/cold, a picture or a word) and the things to put in them, one at a
 * time on top. Tap a basket, or drag the thing into one. A thing without a group fits either basket. Two tries,
 * then the right basket glows.
 */
import { useEffect, useState } from 'react';

import { Card } from '../stage/Card';
import { grid, trayRows } from '../stage/layout';
import type { MechanicProps } from '../stage/api';
import { tx } from '../text';
import type { Pic } from '../types';
import { useAnswer, useAutoplay } from './common';

export function Sort({ step, api, onDone }: MechanicProps) {
  const groups = (step.groups ?? []).slice(0, 2);
  const items = step.items ?? [];
  const [k, setK] = useState(0);
  const [placed, setPlaced] = useState<number | null>(null);
  const ans = useAnswer(api, step);
  const rows = trayRows(api.L);
  const { pts, cell } = grid(groups.length, rows.bottom, Math.min(api.L.cell * 1.1, rows.bottom.h), api.L.gap * 2);
  const item = items[k];
  const top = { x: rows.top.x + rows.top.w / 2, y: rows.top.y + rows.top.h / 2 };
  const topSize = Math.min(rows.top.h, api.L.cell);
  const basketPic = (g: (typeof groups)[number]): Pic => g.pic ?? { key: g.key, label: g.label };

  const put = (gi: number) => {
    if (!item || placed != null || ans.busy.current) return;
    if (item.group < 0 || item.group >= groups.length || item.group === gi) {
      setPlaced(gi);
      api.sparkle(pts[gi]!.x, pts[gi]!.y);
      ans.right(item.line ? item : undefined).then(() =>
        api.later(300, () => {
          if (k + 1 >= items.length) onDone();
          else {
            ans.busy.current = false;
            ans.reset();
            setPlaced(null);
            setK(k + 1);
          }
        }),
      );
    } else ans.wrong();
  };
  const dropAt = (x: number, y: number) => {
    const gi = pts.findIndex((p) => Math.abs(p.x - x) < cell * 0.7 && Math.abs(p.y - y) < cell * 0.7);
    if (gi >= 0) put(gi);
    return false;
  };

  const rightG = item && item.group >= 0 && item.group < groups.length ? item.group : 0;
  useAutoplay(api, () => (item && pts[rightG] ? [[1600, () => (api.glow(pts[rightG]!.x, pts[rightG]!.y), put(rightG))]] : [[800, onDone]]), [k]);

  useEffect(() => {
    // fewer than two baskets: nothing to sort, go on gently
    if (groups.length < 2) onDone();
    // once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!item || groups.length < 2) return null;
  return (
    <>
      {groups.map((g, i) => (
        <Card
          key={`g-${g.key}`}
          pic={basketPic(g)}
          label={g.pic ? undefined : tx(g.label, api.lang) || g.key}
          x={pts[i]!.x}
          y={pts[i]!.y}
          size={cell}
          clock={api.clock}
          lang={api.lang}
          glow={placed === i || (placed == null && ans.glow && i === rightG)}
          onTap={() => put(i)}
        />
      ))}
      <Card
        key={`item-${k}`}
        pic={item}
        x={top.x}
        y={top.y}
        size={topSize}
        clock={api.clock}
        lang={api.lang}
        to={placed != null ? pts[placed]! : null}
        toScale={0.45}
        onDrop={dropAt}
      />
    </>
  );
}
