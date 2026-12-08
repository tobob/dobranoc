/**
 * `tuck` (the Edyta prototype, generalised): one item — the blanket in the colour picked just before, a pillow, a
 * leaf… Drag it onto the animal, or just tap it: it floats over and settles (heavily damped, no bounce), lies on
 * the animal under its face and breathes with it, with a light haptic. After a quiet while the item glows a little
 * (a hint without words).
 */
import { useEffect, useState } from 'react';

import { Card } from '../stage/Card';
import { overAnimal, softHaptic, type MechanicProps } from '../stage/api';
import { useAutoplay } from './common';

export function Tuck({ step, api, onDone }: MechanicProps) {
  const item = step.item ?? { key: 'blanket', prop: 'blanket' as const };
  const chosen = item.prop === 'blanket' ? (api.chosen()?.color ?? item.color) : undefined;
  const { L } = api;
  const x = L.tray.x + L.tray.w / 2;
  const y = L.tray.y + L.tray.h / 2;
  const size = Math.min(L.tray.h, L.cell * 1.5);
  const [done, setDone] = useState(false);
  const [idle, setIdle] = useState(false);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    api.verbs.lookAt(x, y);
    api.later(6000, () => setIdle(true));
  }, [api, x, y]);

  const tuck = () => {
    if (done) return;
    setDone(true);
    softHaptic();
    api.later(700, () => {
      setGone(true);
      api.setCover({ pic: item, chosen });
      api.verbs.covered();
      api.verbs.lookAway();
      api.verbs.joy();
      api.sparkle(L.animal.x, L.animal.feet - L.animal.size * 0.3);
      api.say(step.right ?? []).then(() => api.later(600, onDone));
    });
  };

  useAutoplay(api, () => [[1800, () => (api.glow(x, y), tuck())]]);

  if (gone) return null;
  return (
    <Card
      pic={item}
      chosen={chosen}
      x={x}
      y={y}
      size={size}
      clock={api.clock}
      lang={api.lang}
      glow={idle && !done}
      to={done ? { x: L.animal.x, y: L.animal.feet - L.animal.size * 0.26 } : null}
      toScale={(L.animal.size * 0.86) / size}
      bare={done}
      onTap={tuck}
      onDrop={(px, py) => {
        if (!overAnimal(L, px, py)) return false;
        tuck();
        return true;
      }}
    />
  );
}
