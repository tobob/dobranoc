/**
 * `lights`: put out (or light up) N lights — windows, fireflies, stars. Tap each, or sweep a finger across them.
 * The voice counts them. The endings use it too: the stars that play the lullaby.
 */
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, useExclusiveGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import { useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { sfx } from '@/audio';

import { Card } from '../stage/Card';
import { grid } from '../stage/layout';
import { tapHaptic, type MechanicProps } from '../stage/api';
import { countLine } from '../text';
import { useAnswer, useAutoplay } from './common';

const MAX = 8;

export function Lights({ step, api, onDone }: MechanicProps) {
  const n = Math.max(1, Math.min(MAX, step.n ?? 3));
  const on = step.mode === 'on';
  const item = step.item ?? { key: 'star', prop: 'star' as const };
  const { L } = api;
  const { pts, cell } = grid(n, L.tray, Math.min(L.cell, 128), 12);
  const lits: SharedValue<number>[] = [
    useSharedValue(on ? 0 : 1), useSharedValue(on ? 0 : 1), useSharedValue(on ? 0 : 1), useSharedValue(on ? 0 : 1),
    useSharedValue(on ? 0 : 1), useSharedValue(on ? 0 : 1), useSharedValue(on ? 0 : 1), useSharedValue(on ? 0 : 1),
  ];
  const done = useRef<boolean[]>([]);
  const [count, setCount] = useState(0);
  const [doneList, setDoneList] = useState<number[]>([]);
  const countRef = useRef(0);
  const ans = useAnswer(api, step);

  const toggle = (i: number) => {
    if (i < 0 || done.current[i] || countRef.current >= n) return;
    done.current[i] = true;
    setDoneList((d) => [...d, i]);
    const c = ++countRef.current;
    setCount(c);
    tapHaptic();
    sfx('light', { n: c });
    lits[i]!.set(withTiming(on ? 1 : 0, { duration: 700 }));
    api.verbs.lookAt(pts[i]!.x, pts[i]!.y);
    const say = api.say([countLine(c, step.gender ?? 'f')]);
    if (c >= n) say.then(() => ans.right()).then(() => api.later(500, onDone));
  };
  const at = (x: number, y: number) => {
    const i = pts.findIndex((p) => Math.abs(p.x - x) < cell / 2 && Math.abs(p.y - y) < cell / 2);
    toggle(i);
  };
  const pan = usePanGesture({ minDistance: 4, onUpdate: (e) => scheduleOnRN(at, e.absoluteX, e.absoluteY) });
  const tap = useTapGesture({ onActivate: (e) => scheduleOnRN(at, e.absoluteX, e.absoluteY) });
  const gesture = useExclusiveGestures(pan, tap);

  useAutoplay(api, () => pts.map((p, i) => [i ? 1300 : 1600, () => (api.glow(p.x, p.y), toggle(i))] as [number, () => void]));

  return (
    <>
      {pts.map((p, i) => (
        <Card key={i} pic={item} x={p.x} y={p.y} size={cell} clock={api.clock} lang={api.lang} delay={i * 80} bare lit={lits[i]} dim={!item.prop && (on ? !doneList.includes(i) : doneList.includes(i))} />
      ))}
      <GestureDetector gesture={gesture}>
        <View accessibilityRole="button" accessibilityLabel={`${count} / ${n}`} style={[styles.area, { left: L.tray.x, top: L.tray.y, width: L.tray.w, height: L.tray.h }]} />
      </GestureDetector>
    </>
  );
}

const styles = StyleSheet.create({ area: { position: 'absolute' } });
