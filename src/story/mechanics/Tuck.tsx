/**
 * `tuck` (the Edyta prototype, generalised): one item — the blanket in the colour picked just before, a pillow, a
 * leaf… Drag it onto the animal (it lifts, the animal watches it come), or just tap it: it floats over and settles
 * (heavily damped, no bounce), lies on the animal under its face and breathes with it, with a light haptic. Let go
 * somewhere else and it floats back. After a quiet while the item glows a little (a hint without words).
 */
import { useEffect, useRef, useState } from 'react';

import { sfx } from '@/audio';

import { Card } from '../stage/Card';
import { overAnimal, softHaptic, type MechanicProps } from '../stage/api';
import { dragFeel, useAutoplay, useDemo } from './common';
import { HandHint, useHint } from '../stage/HandHint';
import { coverSpot } from '../stage/StoryAnimal';

export function Tuck({ step, api, onDone }: MechanicProps) {
  const item = step.item ?? { key: 'blanket', prop: 'blanket' as const };
  // the colour picked just before reaches the cover: a blanket, or a cloud duvet (octopus.colors)
  const chosen = item.prop === 'blanket' ? (api.chosen()?.color ?? item.color) : item.slug === 'cloud' ? api.chosen()?.color : undefined;
  const { L } = api;
  const x = L.tray.x + L.tray.w / 2;
  const y = L.tray.y + L.tray.h / 2;
  const size = Math.min(L.tray.h, L.cell * 1.5);
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);
  const [idle, setIdle] = useState(false);
  const [gone, setGone] = useState(false);
  const handShow = useHint(!done && !api.auto);
  const { drag, demo } = useDemo(api);
  const feel = dragFeel(api);
  // where the worn thing will lie (the picture's anchors: blanket over the body, scarf round the neck, leaf on the
  // back), so the card lands exactly there and the prop takes its place
  const spot = coverSpot(api.animal.pic, item, L.animal);
  const onAnimal = { x: spot.x, y: spot.y };
  useEffect(() => {
    api.verbs.lookAt(x, y);
    api.later(6000, () => setIdle(true));
  }, [api, x, y]);

  const tuck = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    softHaptic();
    api.later(800, () => {
      sfx('snap');
      setGone(true);
      api.setCover({ pic: item, chosen });
      api.verbs.covered();
      api.verbs.lookAway();
      api.verbs.joy();
      api.sparkle(spot.x, spot.y);
      api.say(step.right ?? []).then(() => api.later(600, onDone));
    });
  };

  useAutoplay(api, () => [[1800, () => drag('item', { x, y }, onAnimal)]]);

  if (gone) return null;
  return (
    <>
    <Card
      pic={item}
      chosen={chosen}
      x={x}
      y={y}
      size={size}
      clock={api.clock}
      lang={api.lang}
      glow={idle && !done}
      to={done ? onAnimal : null}
      toScale={spot.box / size}
      bare={done}
      onTap={tuck}
      onDrop={(px, py) => {
        if (!overAnimal(L, px, py)) return false;
        tuck();
        return true;
      }}
      demo={demo('item')}
      {...feel}
    />
    <HandHint show={handShow} from={{ x, y }} to={onAnimal} delay={2500} />
    </>
  );
}
