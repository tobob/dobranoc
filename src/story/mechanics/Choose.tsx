/**
 * `choose`: 2–4 options (pictures or colours), every one is good. Tap one, or drag it onto the animal: the animal
 * smiles, looks at it and names it (the option's line). The pick is remembered for the next step (a chosen blanket
 * colour → `tuck` item "blanket-chosen").
 */
import { useState } from 'react';

import { Card } from '../stage/Card';
import { HandHint, useHint } from '../stage/HandHint';
import { grid } from '../stage/layout';
import { overAnimal, type MechanicProps } from '../stage/api';
import { dragFeel, useAnswer, useAutoplay } from './common';

export function Choose({ step, api, onDone }: MechanicProps) {
  const opts = (step.options ?? []).slice(0, 4);
  const { pts, cell } = grid(opts.length, api.L.tray, api.L.cell, api.L.gap);
  const [picked, setPicked] = useState<number | null>(null);
  const ans = useAnswer(api, step);
  const handShow = useHint(picked == null && !api.auto);
  const handAt = pts[Math.floor((opts.length - 1) / 2)];

  const pick = (i: number) => {
    if (picked != null || !opts[i]) return;
    setPicked(i);
    api.choose(opts[i]!);
    api.verbs.lookAt(pts[i]!.x, pts[i]!.y);
    api.sparkle(pts[i]!.x, pts[i]!.y);
    ans.right(opts[i]).then(() => api.later(400, onDone));
  };

  useAutoplay(api, () => [[1600, () => (api.glow(pts[0]!.x, pts[0]!.y), pick(0))]]);

  return (
    <>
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
          glow={picked === i}
          dim={picked != null && picked !== i}
          onTap={() => pick(i)}
          {...dragFeel(api)}
          onDrop={(x, y) => {
            if (!overAnimal(api.L, x, y)) return false;
            pick(i);
            return false;
          }}
        />
      ))}
      {handAt ? <HandHint show={handShow} from={handAt} delay={2200} /> : null}
    </>
  );
}
