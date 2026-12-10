/**
 * `sort`: two baskets (big/small, day/night, warm/cold, a picture or a word) and the things to put in them, one at a
 * time on top. Drag the thing into a basket (it lifts, the basket under the finger lights up; the right basket: it
 * snaps in and shrinks into it; the other one: it floats back with a gentle word), or tap a basket. A thing without
 * a group fits either basket. Two tries, then the right basket glows.
 */
import { useEffect, useRef, useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';

import { sfx } from '@/audio';

import { Card } from '../stage/Card';
import { grid, trayRows } from '../stage/layout';
import type { MechanicProps } from '../stage/api';
import { tx } from '../text';
import type { Pic } from '../types';
import { dragFeel, useAnswer, useAutoplay, useDemo, useE2EAnswer, zoneAt } from './common';
import { HandHint, useHint } from '../stage/HandHint';

export function Sort({ step, api, onDone }: MechanicProps) {
  const groups = (step.groups ?? []).slice(0, 2);
  const items = step.items ?? [];
  const [k, setK] = useState(0);
  const [placed, setPlaced] = useState<number | null>(null);
  // every round: at the start of the first one, then whenever the child waits
  const handShow = useHint(placed == null && !api.auto, k, { fromStart: k === 0 });
  const placedRef = useRef<number | null>(null);
  const ans = useAnswer(api, step);
  const { drag, demo } = useDemo(api);
  const feel = dragFeel(api);
  const hover = useSharedValue(-1);
  const rows = trayRows(api.L);
  const { pts, cell } = grid(groups.length, rows.bottom, Math.min(api.L.cell * 1.1, rows.bottom.h), api.L.gap * 2);
  const item = items[k];
  const top = { x: rows.top.x + rows.top.w / 2, y: rows.top.y + rows.top.h / 2 };
  const topSize = Math.min(rows.top.h, api.L.cell);
  const basketPic = (g: (typeof groups)[number]): Pic => g.pic ?? { key: g.key, label: g.label };
  // generous zones round each basket
  const zones = pts.map((p) => ({ x: p.x - cell * 0.7, y: p.y - cell * 0.75, w: cell * 1.4, h: cell * 1.5 }));

  const put = (gi: number): boolean => {
    if (!item || placedRef.current != null || ans.blocked()) return false;
    if (item.group < 0 || item.group >= groups.length || item.group === gi) {
      placedRef.current = gi;
      setPlaced(gi);
      sfx('snap');
      api.verbs.lookAt(pts[gi]!.x, pts[gi]!.y);
      api.later(500, () => api.sparkle(pts[gi]!.x, pts[gi]!.y));
      ans.right(item.line ? item : undefined).then(() =>
        api.later(300, () => {
          if (k + 1 >= items.length) onDone();
          else {
            ans.busy.current = false;
            ans.reset();
            placedRef.current = null;
            setPlaced(null);
            setK(k + 1);
          }
        }),
      );
      return true;
    }
    ans.wrong();
    return false;
  };
  const dropAt = (x: number, y: number) => {
    const gi = zoneAt(zones, x, y);
    return gi >= 0 ? put(gi) : false;
  };

  const rightG = item && item.group >= 0 && item.group < groups.length ? item.group : 0;
  // DEV e2e probe: the basket for the thing on top (a thing without a group fits either: no wrong basket)
  useE2EAnswer(item && placed == null ? groups[rightG]?.key : null, item && placed == null && item.group >= 0 && groups.length > 1 ? groups[1 - rightG]?.key : null);
  // DEV autoplay: drag the thing into its basket; the first thing tries the other basket gently first
  useAutoplay(
    api,
    () => {
      if (!item || !pts[rightG]) return [[800, onDone]];
      const s: [number, () => void][] = [];
      const other = 1 - rightG;
      if (k === 0 && item.group >= 0 && pts[other]) s.push([1600, () => drag(`item-${k}`, top, pts[other]!)]);
      s.push([s.length ? 4400 : 1600, () => drag(`item-${k}`, top, pts[rightG]!)]);
      return s;
    },
    [k],
  );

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
          target={{ hover, i }}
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
        zones={zones}
        hover={hover}
        demo={demo(`item-${k}`)}
        {...feel}
      />
      <HandHint show={handShow} from={top} to={{ x: top.x, y: rows.bottom.y + rows.bottom.h / 2 }} delay={2500} />
    </>
  );
}
