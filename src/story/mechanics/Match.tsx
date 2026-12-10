/**
 * `match`: pairs (mama ↔ baby, animal ↔ home, animal ↔ food, picture ↔ shadow), one pair at a time so the screen
 * never holds more than 4 things: the first of the pair on top, its partner among 2–3 below. Drag the top card onto
 * its partner (it lifts, the animal watches it, the card under the finger lights up; the right one: it snaps onto it;
 * a wrong one: it floats back with a gentle word), or just tap the partner. Two tries, then the partner glows.
 */
import { useMemo, useRef, useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';

import { sfx } from '@/audio';

import { Card } from '../stage/Card';
import { grid, trayRows } from '../stage/layout';
import type { MechanicProps } from '../stage/api';
import { dragFeel, mixedOrder, useAnswer, useAutoplay, useDemo, useE2EAnswer } from './common';
import { HandHint, useHint } from '../stage/HandHint';

export function Match({ step, api, onDone }: MechanicProps) {
  const pairs = useMemo(() => step.pairs ?? [], [step.pairs]);
  const [j, setJ] = useState(0);
  const [joined, setJoined] = useState(false);
  const handShow = useHint(!joined && !api.auto, j, { fromStart: j === 0 });
  const joinedRef = useRef(false);
  const ans = useAnswer(api, step);
  const { drag, demo } = useDemo(api);
  const feel = dragFeel(api);
  const hover = useSharedValue(-1);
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
  const right = choices.findIndex((c) => c.key === pair?.[1].key);

  const pick = (i: number): boolean => {
    if (joinedRef.current || ans.blocked() || !pair) return false;
    if (choices[i]!.key === pair[1].key) {
      joinedRef.current = true;
      setJoined(true);
      sfx('snap');
      api.verbs.lookAt(pts[i]!.x, pts[i]!.y);
      api.later(500, () => api.sparkle(pts[i]!.x, pts[i]!.y));
      ans.right(pair[0].line ? pair[0] : undefined).then(() =>
        api.later(500, () => {
          if (j + 1 >= pairs.length) onDone();
          else {
            ans.busy.current = false;
            ans.reset();
            joinedRef.current = false;
            setJoined(false);
            setJ(j + 1);
          }
        }),
      );
      return true;
    }
    ans.wrong();
    return false;
  };
  // the drop zones: each choice card, a little bigger than drawn
  const zones = pts.map((p) => ({ x: p.x - cell * 0.6, y: p.y - cell * 0.6, w: cell * 1.2, h: cell * 1.2 }));
  const dropAt = (x: number, y: number) => {
    const i = zones.findIndex((z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h);
    return i >= 0 ? pick(i) : false;
  };

  // DEV autoplay: drag the top card onto its partner; on the first pair, one gentle wrong try first
  const wrongI = choices.findIndex((_, i) => i !== right);
  useE2EAnswer(!joined ? choices[right]?.key : null, !joined && wrongI >= 0 ? choices[wrongI]!.key : null);
  useAutoplay(
    api,
    () => {
      if (right < 0) return [[1000, onDone]];
      const s: [number, () => void][] = [];
      if (j === 0 && wrongI >= 0) s.push([1700, () => drag(`a-${j}`, top, pts[wrongI]!)]);
      s.push([s.length ? 4400 : 1700, () => drag(`a-${j}`, top, pts[right]!)]);
      return s;
    },
    [j],
  );

  if (!pair) return null;
  return (
    <>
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
          target={{ hover, i }}
        />
      ))}
      <Card
        key={`a-${j}`}
        pic={pair[0]}
        x={top.x}
        y={top.y}
        size={topSize}
        clock={api.clock}
        lang={api.lang}
        to={joined && right >= 0 ? { x: pts[right]!.x, y: pts[right]!.y - cell * 0.18 } : null}
        toScale={0.7}
        onDrop={dropAt}
        zones={zones}
        hover={hover}
        demo={demo(`a-${j}`)}
        {...feel}
      />
      <HandHint show={handShow} from={top} to={{ x: top.x, y: rows.bottom.y + rows.bottom.h / 2 }} delay={2500} />
    </>
  );
}
