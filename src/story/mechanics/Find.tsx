/**
 * `find` — a little riddle: which one is it? — and its relatives played the same way:
 *   `hide`  "who is hiding?": a part of the answer peeks out over a cloud bush (ears/horns/comb on top, a tail at the
 *           side, anything else as a soft shadow); it comes out when found;
 *   `sound` "who says that?" — played as `find` with the animals' pictures until the sound files exist;
 *   `memory` — played as "find the same one" (the prompt card on top) until a real memory game is built.
 * When the answer is the animal on the stage (`hide`, and a `find` / `sound` about itself) it walks off before the
 * question and comes back when it is found. Tap an option, or drag it onto the animal. Two tries, then the answer glows; nothing is ever lost.
 */
import { useEffect, useState } from 'react';

import { Card } from '../stage/Card';
import { HandHint, useHint } from '../stage/HandHint';
import { grid, trayRows } from '../stage/layout';
import { overAnimal, type MechanicProps } from '../stage/api';
import { answerIsAnimal, coverOf, dragFeel, hidesBehindHome, isAnswer, useAnswer, useAutoplay, useE2EAnswer } from './common';

export function Find({ step, api, onDone }: MechanicProps) {
  const opts = (step.options ?? []).slice(0, 4);
  const hidden = step.mechanic === 'hide' ? opts.find((o) => isAnswer(step, o)) : undefined;
  const prompt = step.prompt ?? hidden;
  const rows = trayRows(api.L);
  const box = prompt ? rows.bottom : api.L.tray;
  const { pts, cell } = grid(opts.length, box, prompt ? Math.min(api.L.cell, rows.bottom.h) : api.L.cell, api.L.gap);
  const [found, setFound] = useState<number | null>(null);
  const ans = useAnswer(api, step);
  // "who is hiding?" is always about the animal on the stage: it walks off to hide while the child guesses, and comes
  // back when it is found; the cover is what the scene names (a stone unless it says a wave, a leaf or a bush)
  // (a riddle whose answer is the animal itself — "who says that?", "who has a house on its back?" — plays the same:
  // it walks off first, so the answer is never standing there while the child guesses)
  const hidesItself = answerIsAnimal(step, api.animal);
  const cover = coverOf(step);
  // its own stone stands on the stage: it hides behind that one (as the question says) instead of walking off
  const behind = hidesBehindHome(step, api.animal, api.home?.slug);
  useEffect(() => {
    if (behind) api.hideBehind(true);
    else if (hidesItself) api.verbs.leave();
    // once per step
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const promptAt = { x: rows.top.x + rows.top.w / 2, y: rows.top.y + rows.top.h / 2 };
  const promptSize = Math.min(rows.top.h, api.L.cell * 1.15);

  const pick = (i: number) => {
    if (found != null || ans.busy.current) return;
    const o = opts[i];
    api.verbs.lookAt(pts[i]!.x, pts[i]!.y);
    if (isAnswer(step, o)) {
      setFound(i);
      if (behind) api.hideBehind(false);
      else if (hidesItself) api.verbs.enter();
      api.sparkle(pts[i]!.x, pts[i]!.y);
      ans.right(o).then(() => api.later(500, onDone));
    } else ans.wrong();
  };

  const right = Math.max(0, opts.findIndex((o) => isAnswer(step, o)));
  const wrongI = opts.findIndex((o) => !isAnswer(step, o));
  useE2EAnswer(found == null ? opts[right]?.key : null, found == null && wrongI >= 0 ? opts[wrongI]!.key : null);
  const idleHand = useHint(found == null && !api.auto, 0, { fromStart: false, idleMs: 9000 });
  const handShow = found == null && !api.auto && (idleHand || ans.glow);
  useAutoplay(api, () => [
    ...(wrongI >= 0 ? ([[1500, () => (api.glow(pts[wrongI]!.x, pts[wrongI]!.y), pick(wrongI))]] as [number, () => void][]) : []),
    [wrongI >= 0 ? 3200 : 1500, () => (api.glow(pts[right]!.x, pts[right]!.y), pick(right))],
  ]);

  return (
    <>
      {prompt ? (
        <Card
          key="prompt"
          pic={prompt}
          x={promptAt.x}
          y={promptAt.y}
          size={promptSize}
          clock={api.clock}
          lang={api.lang}
          peek={step.mechanic === 'hide' && found == null ? step.peek : undefined}
          cover={cover}
          label={step.mechanic === 'hide' && found == null ? '' : undefined}
        />
      ) : null}
      {opts.map((o, i) => (
        <Card
          key={`${o.key}-${i}`}
          pic={o}
          x={pts[i]!.x}
          y={pts[i]!.y}
          size={cell}
          clock={api.clock}
          lang={api.lang}
          delay={i * 120}
          glow={found === i || (found == null && ans.glow && isAnswer(step, o))}
          dim={found != null && found !== i}
          onTap={() => pick(i)}
          {...dragFeel(api)}
          onDrop={(x, y) => {
            if (!overAnimal(api.L, x, y)) return false;
            pick(i);
            return false;
          }}
        />
      ))}
      {pts[right] ? <HandHint show={handShow} from={pts[right]!} delay={ans.glow ? 600 : 0} /> : null}
    </>
  );
}
