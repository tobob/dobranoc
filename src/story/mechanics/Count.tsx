/**
 * `count`: N things (1–5, long evenings up to 10) to gather one by one — drag each to where it goes (the step's
 * `target`, e.g. the hive, or else the animal), or just tap it. Dragged: it lifts and the animal watches it; let go
 * near the goal (or anywhere up out of the tray) and it snaps there, shrinks and is gathered in; let go in the tray
 * and it floats back. The voice counts in the right gender ("jedna, dwie, trzy…" for owieczki). Any order; nothing
 * to miss. Things that live up in the air (snowflakes, bees, bubbles, stars) float over the animal instead of lying
 * in the tray, without a card round them (layout.ts isAloft / skyArch).
 */
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import { sfx } from '@/audio';

import { Card } from '../stage/Card';
import { grid, isAloft, skyArch, type Rect } from '../stage/layout';
import { tapHaptic, type MechanicProps } from '../stage/api';
import { report } from '../e2e';
import { countLine } from '../text';
import { rigOf } from '../art/Picture';
import { dragFeel, useAnswer, useAutoplay, useDemo } from './common';
import { Sway } from './Sway';
import { bodyRect, partSpots, toScreen } from './touchParts';
import { FenceCount } from './FenceCount';
import { HandHint, useHint } from '../stage/HandHint';

export function Count(props: MechanicProps) {
  // counting sheep over the fence (the sheep ending)
  if (props.step.mode === 'fence') return <FenceCount {...props} />;
  return <GatherCount {...props} />;
}


function GatherCount({ step, api, onDone }: MechanicProps) {
  const n = Math.max(1, Math.min(10, step.n ?? 3));
  const item = step.item ?? { key: 'star', prop: 'star' as const };
  const { L } = api;
  const target = step.target;
  // the target is the animal's own home on the stage (the bees' hive): no second one in the tray, the things go there
  const home = target && api.home && (target.slug ?? target.key) === api.home.slug ? api.home : undefined;
  // a target card sits at the tray's end; the items fill the rest
  const tSize = Math.min(L.cell, L.tray.h * 0.9);
  const tAt = target && !home ? (L.wide ? { x: L.tray.x + L.tray.w / 2, y: L.tray.y + L.tray.h - tSize / 2 } : { x: L.tray.x + L.tray.w - tSize / 2, y: L.tray.y + L.tray.h / 2 }) : null;
  const box: Rect = tAt
    ? L.wide
      ? { x: L.tray.x, y: L.tray.y, w: L.tray.w, h: L.tray.h - tSize - L.gap }
      : { x: L.tray.x, y: L.tray.y, w: L.tray.w - tSize - L.gap, h: L.tray.h }
    : L.tray;
  // snowflakes, bees, bubbles… float in the sky (the water) over the animal, where they really are (Bob, 2026-12-10)
  const aloft = isAloft(item);
  const { pts, cell } = aloft ? (({ pts: p, size }) => ({ pts: p, cell: size }))(skyArch(n, L, 112, bodyRect(rigOf(api.animal.pic), L.animal))) : grid(n, box, Math.min(L.cell, 128), 12);
  // the things go to the target, the animal's home, the part the step names (arcticfox.tail: the tail), or its chest
  const partAt = step.part ? partSpots(rigOf(api.animal.pic), step.part).map((s) => toScreen(s, L.animal))[0] : undefined;
  const goal = tAt ?? (home ? { x: home.x, y: home.y } : partAt ? { x: partAt.x, y: partAt.y } : { x: L.animal.x, y: L.animal.feet - L.animal.size * 0.35 });
  // where a drop counts: round the goal, or anywhere out of the tray towards the animal (above it; in a wide layout
  // left of it, where the animal stands)
  const towardsAnimal = (x: number, y: number) => (L.wide ? x < L.tray.x - 8 : y < L.tray.y - 8);
  const goalZone: Rect = tAt
    ? { x: tAt.x - tSize * 0.75, y: tAt.y - tSize * 0.75, w: tSize * 1.5, h: tSize * 1.5 }
    : home
      ? { x: home.x - home.size * 0.75, y: home.y - home.size * 0.75, w: home.size * 1.5, h: home.size * 1.5 }
      : L.wide
      ? { x: 0, y: 0, w: L.tray.x - 8, h: L.height }
      : { x: 0, y: 0, w: L.width, h: L.tray.y - 8 };
  const hover = useSharedValue(-1);
  const [taken, setTaken] = useState<number[]>([]);
  const takenRef = useRef<number[]>([]);
  const nextFree = pts.findIndex((_, i) => !taken.includes(i));
  const handShow = useHint(nextFree >= 0 && taken.length < n && !api.auto, taken.length);
  const ans = useAnswer(api, step);
  // DEV e2e probe: how many are gathered
  useEffect(() => report({ count: `${taken.length}/${n}` }), [taken.length, n]);
  const { drag, demo } = useDemo(api);
  const feel = dragFeel(api);

  const take = (i: number) => {
    const was = takenRef.current;
    if (was.includes(i) || was.length >= n) return;
    const next = [...was, i];
    takenRef.current = next;
    setTaken(next);
    tapHaptic();
    sfx('snap');
    api.later(350, () => sfx('count', { n: next.length }));
    api.verbs.lookAt(goal.x, goal.y);
    api.later(500, () => api.sparkle(goal.x, goal.y));
    if (next.length < n) api.say([countLine(next.length, step.gender ?? 'm')]);
    else
      api
        .say([countLine(next.length, step.gender ?? 'm')])
        .then(() => ans.right())
        .then(() => api.later(400, onDone));
  };
  const dropAt = (i: number, x: number, y: number) => {
    const z = goalZone;
    const inside = x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
    // a thing up in the sky is taken wherever it is let go (it was already "up"); a tray thing once it is lifted out
    // of the tray towards the animal
    if (inside || aloft || towardsAnimal(x, y)) {
      take(i);
      return true;
    }
    return false;
  };

  // DEV autoplay: the first two are dragged over, the rest tapped
  useAutoplay(api, () =>
    pts.map((p, i) => [i ? (i < 2 ? 2100 : 1500) : 1600, () => (i < 2 ? drag(`i-${i}`, p, goal) : (api.glow(p.x, p.y), take(i)))] as [number, () => void]),
  );

  return (
    <>
      {tAt && target ? <Card key="target" pic={target} x={tAt.x} y={tAt.y} size={tSize} clock={api.clock} lang={api.lang} bare target={{ hover, i: 0 }} /> : null}
      {pts.map((p, i) => (
        <Sway key={`i-${i}`} i={i} on={aloft && !taken.includes(i)}>
          <Card
            pic={item}
            x={p.x}
            y={p.y}
            size={cell}
            clock={api.clock}
            lang={api.lang}
            delay={i * 90}
            bare={aloft || taken.includes(i)}
            to={taken.includes(i) ? goal : null}
            toScale={0.35}
            vanish
            onTap={() => take(i)}
            onDrop={(x, y) => dropAt(i, x, y)}
            zones={tAt ? [goalZone] : undefined}
            hover={tAt ? hover : undefined}
            demo={demo(`i-${i}`)}
            testID={`count-item-${i}`}
            {...feel}
          />
        </Sway>
      ))}
      {/* e2e: where the things go (the target card, or the animal); a flow drags `count-item-<i>` here */}
      <View testID="count-target" pointerEvents="none" style={[styles.spot, { left: goal.x - 6, top: goal.y - 6 }]} />
      {nextFree >= 0 && pts[nextFree] ? <HandHint key={`hand-${nextFree}`} show={handShow} from={pts[nextFree]!} to={goal} delay={2200} /> : null}
    </>
  );
}

const styles = StyleSheet.create({ spot: { position: 'absolute', width: 12, height: 12 } });
