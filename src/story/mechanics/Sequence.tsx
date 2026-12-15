/**
 * `sequence`: 3 (or 4) pictures in order — egg → chick → hen, small → big. A drag-to-arrange game: soft numbered
 * slots on top (1, 2, 3), the pictures shuffled below. The child drags any picture into its slot, in any order:
 *   - the card lifts, follows the finger, and the slot under the finger lights up;
 *   - the right slot: it snaps in with a damped spring, a soft landing, a sparkle and a happy bounce;
 *   - a wrong slot: it floats gently back home and the animal says "hmm… maybe another?";
 *   - no losing: after two tries that picture's slot (and the picture) glow softly.
 * Tapping still works: tap the picture that comes next and it floats into the first empty slot.
 * Slots and pictures are at least 2 × 2 cm (the card's touch area grows to it on a small screen).
 */
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { withRepeat, withSequence, withSpring, withTiming } from '@/engine/anim';

import { sfx } from '@/audio';
import { FONT, RADIUS } from '@/constants/ui';

import { Card } from '../stage/Card';
import { trayRows, type Rect } from '../stage/layout';
import { tapHaptic, type MechanicProps } from '../stage/api';
import { dragFeel, mixedOrder, useAnswer, useAutoplay, useDemo, useE2EAnswer, zoneAt } from './common';
import { HandHint, useHint } from '../stage/HandHint';

export function Sequence({ step, api, onDone }: MechanicProps) {
  const steps = (step.steps ?? []).slice(0, 4);
  const n = steps.length;
  const { L } = api;
  // order[pos] = which picture lies at bottom position pos (never already in order)
  const order = mixedOrder(n, n + (step.intro[0]?.id.length ?? 0));
  const rows = trayRows(L);
  // as wide as the screen allows: tiles of 2 cm fit three in a row on a phone
  const gap = 10;
  const rowW = L.wide ? L.tray.w : L.width - L.insets.left - L.insets.right - 16;
  const cx = L.wide ? L.tray.x + L.tray.w / 2 : L.insets.left + 8 + rowW / 2;
  const size = Math.floor(Math.min(L.cell, rows.top.h, (rowW - gap * (n - 1)) / n));
  const left = cx - (n * size + (n - 1) * gap) / 2 + size / 2;
  const xs = Array.from({ length: n }, (_, i) => left + i * (size + gap));
  const slotY = rows.top.y + rows.top.h / 2;
  const cardY = rows.bottom.y + rows.bottom.h / 2;
  const slots = xs.map((x) => ({ x, y: slotY }));
  const cards = xs.map((x) => ({ x, y: cardY }));
  // generous drop zones: the whole column above the cards' row
  const top = slotY - size / 2 - 40;
  const split = (slotY + size / 2 + cardY - size / 2) / 2;
  const zones: Rect[] = xs.map((x) => ({ x: x - (size + gap) / 2, y: top, w: size + gap, h: split - top }));

  const [placed, setPlaced] = useState<boolean[]>(() => steps.map(() => false));
  const placedRef = useRef<boolean[]>(steps.map(() => false));
  const [hinted, setHinted] = useState<number | null>(null);
  const nextSlot = placed.findIndex((p) => !p);
  const handShow = useHint(nextSlot >= 0 && !api.auto, nextSlot);
  const hover = useSharedValue(-1);
  const ans = useAnswer(api, step);
  const { drag, demo } = useDemo(api);
  const feel = dragFeel(api);

  const nextEmpty = () => placedRef.current.findIndex((p) => !p);
  const place = (idx: number) => {
    const next = placedRef.current.map((p, i) => p || i === idx);
    placedRef.current = next;
    setPlaced(next);
    setHinted(null);
    ans.partDone();
    sfx('snap');
    tapHaptic();
    api.later(450, () => api.sparkle(slots[idx]!.x, slots[idx]!.y));
    api.verbs.lookAt(slots[idx]!.x, slots[idx]!.y);
    if (next.every(Boolean)) ans.right(steps[idx]!.line ? steps[idx] : undefined).then(() => api.later(600, onDone));
    else api.verbs.joy();
  };
  const wrong = (idx: number) => {
    setHinted(idx);
    ans.wrong();
  };
  const dropAt = (idx: number, x: number, y: number): boolean => {
    if (ans.blocked() || placedRef.current[idx]) return false;
    const z = zoneAt(zones, x, y);
    if (z < 0 || placedRef.current[z]) return false; // nowhere in particular: it just floats back
    if (z === idx) {
      place(idx);
      return true;
    }
    wrong(idx);
    return false;
  };
  const tap = (idx: number) => {
    if (ans.blocked() || placedRef.current[idx]) return;
    if (idx === nextEmpty()) place(idx);
    else wrong(idx);
  };

  // the hint after two tries: the picture last tried (or the next one) and its slot glow
  const glowIdx = ans.glow ? (hinted != null && !placed[hinted] ? hinted : placed.findIndex((p) => !p)) : -1;

  // DEV e2e probe: tap the picture that comes next (a later one is a wrong try)
  const laterOne = placed.findIndex((p, i) => !p && i !== nextSlot);
  useE2EAnswer(nextSlot >= 0 ? steps[nextSlot]?.key : null, laterOne >= 0 ? steps[laterOne]!.key : null);

  // DEV autoplay: drag the first one in, try one gently in the wrong slot, then finish
  const at = (idx: number) => cards[order.indexOf(idx)]!;
  useAutoplay(api, () => {
    const s: [number, () => void][] = [[1800, () => drag(`c-0`, at(0), slots[0]!)]];
    if (n >= 3) s.push([2700, () => drag(`c-${n - 1}`, at(n - 1), slots[1]!)]);
    for (let i = 1; i < n; i++) s.push([i === 1 && n >= 3 ? 4600 : 2700, () => drag(`c-${i}`, at(i), slots[i]!)]);
    return s;
  });

  return (
    <>
      {slots.map((p, i) => (
        <Slot key={`slot-${i}`} i={i} x={p.x} y={p.y} size={size} hover={hover} glow={glowIdx === i} filled={placed[i]!} />
      ))}
      {order.map((idx, pos) => (
        <Card
          key={`c-${idx}`}
          pic={steps[idx]!}
          x={cards[pos]!.x}
          y={cards[pos]!.y}
          size={size}
          clock={api.clock}
          lang={api.lang}
          delay={pos * 100}
          to={placed[idx] ? slots[idx]! : null}
          glow={glowIdx === idx}
          onTap={() => tap(idx)}
          onDrop={(x, y) => dropAt(idx, x, y)}
          zones={zones}
          hover={hover}
          demo={demo(`c-${idx}`)}
          {...feel}
        />
      ))}
      {nextSlot >= 0 ? <HandHint key={`hand-${nextSlot}`} show={handShow} from={at(nextSlot)} to={slots[nextSlot]!} delay={2500} /> : null}
    </>
  );
}

/** a soft numbered slot: it swells a little and brightens while a card is over it, glows as the hint */
function Slot({ i, x, y, size, hover, glow, filled }: { i: number; x: number; y: number; size: number; hover: SharedValue<number>; glow: boolean; filled: boolean }) {
  const over = useSharedValue(0);
  useAnimatedReaction(
    () => (hover.get() === i ? 1 : 0),
    (on, was) => {
      if (on !== was) over.set(withSpring(on, { duration: 350, dampingRatio: 0.9 }));
    },
  );
  const halo = useSharedValue(0);
  useEffect(() => {
    halo.set(glow ? withRepeat(withSequence(withTiming(1, { duration: 900 }), withTiming(0.35, { duration: 900 })), -1, true) : withTiming(0, { duration: 400 }));
  }, [glow, halo]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 1 + 0.06 * over.get() }] }));
  const light = useAnimatedStyle(() => ({ opacity: Math.max(over.get() * 0.9, halo.get()) }));
  return (
    <Animated.View testID={`seq-slot-${i}`} pointerEvents="none" style={[styles.abs, { left: x - size / 2, top: y - size / 2, width: size, height: size }, style]}>
      <Animated.View style={[styles.light, light]} />
      <View style={[styles.slot, filled && styles.filled]} />
      <View style={[styles.badge, { left: size / 2 - 15, top: size - 15 }]}>
        <Text style={styles.num}>{i + 1}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  slot: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    borderRadius: RADIUS.tile + 6,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 252, 246, 0.6)',
    backgroundColor: 'rgba(255, 252, 246, 0.12)',
  },
  filled: { borderStyle: 'solid', borderColor: 'rgba(255, 252, 246, 0.25)' },
  light: {
    position: 'absolute',
    left: -8,
    top: -8,
    right: -8,
    bottom: -8,
    borderRadius: RADIUS.tile + 12,
    backgroundColor: 'rgba(254, 246, 216, 0.28)',
    boxShadow: '0px 0px 28px rgba(254, 246, 216, 0.7)',
  },
  badge: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 252, 246, 0.85)',
  },
  num: { fontFamily: FONT, fontSize: 17, fontWeight: '800', color: '#6E6677' },
});
