/**
 * `sequence`: 3 (or 4) pictures in order — egg → chick → hen, small → big. Empty soft slots on top, the pictures
 * mixed below. Tap the one that comes next (or drag it up): it floats into its slot. Two tries, then the next one
 * glows.
 */
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { RADIUS } from '@/constants/ui';

import { Card } from '../stage/Card';
import { grid, trayRows } from '../stage/layout';
import type { MechanicProps } from '../stage/api';
import { mixedOrder, useAnswer, useAutoplay } from './common';

export function Sequence({ step, api, onDone }: MechanicProps) {
  const steps = (step.steps ?? []).slice(0, 4);
  const order = mixedOrder(steps.length, steps.length + (step.intro[0]?.id.length ?? 0));
  const rows = trayRows(api.L);
  const size = Math.min(api.L.cell, rows.top.h, (api.L.tray.w - api.L.gap * (steps.length - 1)) / steps.length);
  const slots = grid(steps.length, rows.top, size, api.L.gap).pts;
  const cards = grid(steps.length, rows.bottom, size, api.L.gap).pts;
  const [placed, setPlaced] = useState(0);
  const placedRef = useRef(0);
  const ans = useAnswer(api, step);

  const pick = (slot: number) => {
    const idx = order[slot]!;
    const now = placedRef.current;
    if (idx < now || ans.busy.current) return;
    if (idx === now) {
      api.sparkle(slots[idx]!.x, slots[idx]!.y);
      const next = now + 1;
      placedRef.current = next;
      setPlaced(next);
      ans.reset();
      if (next >= steps.length) ans.right(steps[idx]!.line ? steps[idx] : undefined).then(() => api.later(600, onDone));
      else api.verbs.joy();
    } else ans.wrong();
  };

  useAutoplay(api, () =>
    steps.map((_, k) => {
      const slot = order.indexOf(k);
      return [k ? 1500 : 1700, () => (api.glow(cards[slot]!.x, cards[slot]!.y), pick(slot))] as [number, () => void];
    }),
  );

  return (
    <>
      {slots.map((p, i) => (
        <View key={`slot-${i}`} pointerEvents="none" style={[styles.slot, { left: p.x - size / 2, top: p.y - size / 2, width: size, height: size }]} />
      ))}
      {order.map((idx, slot) => (
        <Card
          key={`c-${idx}`}
          pic={steps[idx]!}
          x={cards[slot]!.x}
          y={cards[slot]!.y}
          size={size}
          clock={api.clock}
          lang={api.lang}
          delay={slot * 100}
          to={idx < placed ? slots[idx]! : null}
          glow={idx === placed && ans.glow}
          onTap={() => pick(slot)}
          onDrop={(x, y) => {
            if (y < rows.bottom.y) pick(slot);
            return false;
          }}
        />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  slot: {
    position: 'absolute',
    borderRadius: RADIUS.tile + 6,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 252, 246, 0.55)',
    backgroundColor: 'rgba(255, 252, 246, 0.12)',
  },
});
