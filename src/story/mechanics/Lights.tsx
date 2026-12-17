/**
 * `lights`: put out (or light up) N lights — windows, fireflies, stars. Tap each, or sweep a finger across them.
 * The voice counts them. The endings use it too: the stars that play the lullaby.
 *
 * Stars and fireflies hang in the sky over the animal (layout.ts skyArch: where they really are, Bob 2026-12-10) and
 * light up where they are; windows and lanterns wait in the tray and a lit one floats up beside the animal.
 *
 * Both ways, if nothing is touched for a few seconds the next light glows and a hand taps it (Bob 2026-12-09: putting
 * the window lights out had no hint). Lighting up (`mode: 'on'`): the waiting lights already shimmer softly (never a grey "disabled" outline) and the next
 * one breathes; a tapped light flares and floats up into the sky beside the animal. If nothing is touched for a few
 * seconds the next light glows with a touch glow on it (a finger shows where), and once the owl says “Popatrz…” (“Look…”).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureDetector, useExclusiveGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';
import { withTiming } from '@/engine/anim';
import { scheduleOnRN } from 'react-native-worklets';

import { sfx } from '@/audio';
import { FONT } from '@/constants/ui';
import { callJs, useJsCall } from '@/engine/jsCall';
import { translate } from '@/i18n';

import { Card } from '../stage/Card';
import { HandHint } from '../stage/HandHint';
import { grid, isAloft, skyArch, skyScatter, type StageLayout } from '../stage/layout';
import { tapHaptic, type MechanicProps } from '../stage/api';
import { DEV_AUTO_WRONG_ORDER, report } from '../e2e';
import { countLine, ENGINE_LINES } from '../text';
import { StarSong } from '../starSong';
import { rigOf } from '../art/Picture';
import { useAnswer, useAutoplay } from './common';
import { Sway } from './Sway';
import { bodyRect } from './touchParts';

const MAX = 8;
/** how bright a waiting light is before it is lit (a faint shimmer, so it reads as "touch me", not as switched off) */
const WAITING = 0.35;
/** quiet time before the first hint, and between hints (ms) */
const IDLE_FIRST = 4500;
const IDLE_AGAIN = 4000;

/** spots in the sky beside the animal (two columns, left and right of it) where lit lights float up to */
function skySpots(n: number, L: StageLayout, size: number): { x: number; y: number }[] {
  const half = L.animal.size * 0.4;
  const leftEdge = L.insets.left + 12;
  const rightEdge = L.wide ? L.tray.x - 8 : L.width - L.insets.right - 12;
  const lx = Math.max(leftEdge + size / 2, (leftEdge + L.animal.x - half) / 2);
  const rx = Math.min(rightEdge - size / 2, (L.animal.x + half + rightEdge) / 2);
  const top = L.bubbleTop + 96 + size * 0.6;
  const bottom = Math.max(top + size, Math.min(L.wide ? L.animal.feet - L.animal.size * 0.3 : L.tray.y - size * 0.6, L.horizon + size));
  const perSide = Math.ceil(n / 2);
  const step = (bottom - top) / Math.max(1, perSide - 1 || 1);
  return Array.from({ length: n }, (_, i) => {
    const right = i % 2 === 1;
    const j = Math.floor(i / 2);
    const y = perSide === 1 ? top + (right ? size * 0.5 : 0) : top + step * j + (right ? step * 0.45 : 0);
    const wobble = ((i * 37) % 7) - 3;
    return { x: (right ? rx : lx) + wobble * 3, y: Math.min(bottom, y) };
  });
}

export function Lights({ step, api, onDone }: MechanicProps) {
  const n = Math.max(1, Math.min(MAX, step.n ?? 3));
  const on = step.mode === 'on';
  const ordered = !!step.ordered;
  const item = step.item ?? { key: 'star', prop: 'star' as const };
  const { L } = api;
  // stars sing the lullaby's tune (starSong.ts); windows, lanterns and fireflies keep their glassy twinkle
  const starTune = item.prop === 'star' || item.key === 'star';
  const song = useMemo(() => new StarSong((k, soft) => sfx('star', { n: k, volume: soft ? 0.7 : 1 }), () => sfx('star-pad')), []);
  useEffect(() => () => song.stop(), [song]);
  // stars and fireflies are where they really are, up in the sky over the animal (Bob, 2026-12-10); windows and
  // lanterns stay in the tray
  const aloft = isAloft(item);
  // lighting stars up is hide-and-seek (Bob, 2026-12-17): the stars hide all over the sky, a different sky every night,
  // and only one waits at a time, twinkling softly, until the child finds it; then the next one shows somewhere else.
  // Numbered (ordered) stars keep the plain arch, so the numbers read in order.
  const seek = on && starTune && aloft && !ordered;
  const arch = useMemo(() => {
    if (!aloft) return null;
    const body = bodyRect(rigOf(api.animal.pic), L.animal);
    return seek ? skyScatter(n, L, Math.random, 92, body) : skyArch(n, L, 104, body);
  }, [aloft, seek, n, L, api.animal.pic]);
  const tray = useMemo(() => grid(n, L.tray, Math.min(L.cell, 128), 12), [n, L]);
  const { pts, cell } = arch ? { pts: arch.pts, cell: arch.size } : tray;
  const area = arch ? arch.band : L.tray;
  const off = on ? WAITING : 1;
  const lits: SharedValue<number>[] = [
    useSharedValue(off), useSharedValue(off), useSharedValue(off), useSharedValue(off),
    useSharedValue(off), useSharedValue(off), useSharedValue(off), useSharedValue(off),
  ];
  const skySize = Math.round(Math.min(cell * 0.62, 84));
  const sky = useMemo(() => (on && !aloft ? skySpots(n, L, skySize) : []), [on, aloft, n, L, skySize]);
  const done = useRef<boolean[]>([]);
  const [count, setCount] = useState(0);
  const [doneList, setDoneList] = useState<number[]>([]);
  const countRef = useRef(0);
  const ans = useAnswer(api, step);
  /** lighting up: the light the hint points at (the next one waiting), or −1 */
  const [hintAt, setHintAt] = useState(-1);
  const lastTouch = useRef(0);
  const saidLook = useRef(false);
  useEffect(() => {
    if (api.auto) return;
    if (!lastTouch.current) lastTouch.current = Date.now();
    const id = setInterval(() => {
      if (countRef.current >= n) return;
      const quiet = Date.now() - lastTouch.current;
      if (quiet < (hintAt < 0 ? IDLE_FIRST : IDLE_AGAIN)) return;
      const next = pts.findIndex((_, i) => !done.current[i]);
      if (next < 0) return;
      lastTouch.current = Date.now();
      setHintAt(next);
      api.glow(pts[next]!.x, pts[next]!.y);
      if (!saidLook.current) {
        saidLook.current = true;
        void api.say([ENGINE_LINES.look]);
      }
    }, 500);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, n, hintAt]);

  /** hide-and-seek: the star still hiding (not shown, not touchable) */
  const hidden = (i: number) => seek && !done.current[i] && i !== pts.findIndex((_, k) => !done.current[k]);
  const toggle = (i: number) => {
    if (i < 0 || done.current[i] || countRef.current >= n || hidden(i)) return;
    if (ordered) {
      const next = pts.findIndex((_, k) => !done.current[k]);
      if (i !== next) {
        // not this one yet: the right number glows and the hand points at it (nothing is wrong)
        report({ litSkip: i });
        setHintAt(next);
        lastTouch.current = Date.now();
        return;
      }
    }
    done.current[i] = true;
    lastTouch.current = Date.now();
    setHintAt(-1);
    setDoneList((d) => [...d, i]);
    const c = ++countRef.current;
    setCount(c);
    report({ lit: `${c}/${n}#${i}` });
    tapHaptic();
    if (starTune) {
      song.tap();
      // the last star: the sky answers and the phrase comes home (starSong.ts)
      if (c >= n) song.answer();
    } else sfx('light', { n: c });
    lits[i]!.set(withTiming(on ? 1 : 0, { duration: 700 }));
    api.verbs.lookAt(pts[i]!.x, pts[i]!.y);
    const say = api.say([countLine(c, step.gender ?? 'f')]);
    if (c >= n) say.then(() => ans.right()).then(() => api.later(500, onDone));
  };
  /** x, y inside the touch area (its own coordinates, so nothing depends on where the stage sits on the screen) */
  const at = (x: number, y: number) => {
    const sx = area.x + x;
    const sy = area.y + y;
    // the nearest light within a generous reach (a toddler's finger lands near, not exactly on, the star)
    let best = -1;
    let bestD = Math.max(cell * 0.62, aloft ? 56 : 0);
    pts.forEach((p, i) => {
      if (done.current[i] || hidden(i)) return;
      const d = Math.hypot(p.x - sx, p.y - sy);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    toggle(best);
  };
  // a touch lights the star under the finger at once (tap), and sweeping across lights every star it passes
  const atId = useJsCall(at);
  const pan = usePanGesture({ minDistance: 4, onActivate: (e) => scheduleOnRN(callJs, atId, e.x, e.y), onUpdate: (e) => scheduleOnRN(callJs, atId, e.x, e.y) });
  const tap = useTapGesture({ maxDuration: 1500, onActivate: (e) => scheduleOnRN(callJs, atId, e.x, e.y) });
  const gesture = useExclusiveGestures(pan, tap);

  useAutoplay(api, () => [
    // DEV `-dobranocAutoOrder wrong`: ordered stars, the last one first (it must not light; the next one glows)
    ...(ordered && DEV_AUTO_WRONG_ORDER && n > 1 ? [[1600, () => (api.glow(pts[n - 1]!.x, pts[n - 1]!.y), toggle(n - 1))] as [number, () => void]] : []),
    ...pts.map((p, i) => [i ? 1300 : 1600, () => (api.glow(p.x, p.y), toggle(i))] as [number, () => void]),
  ]);

  return (
    <>
      {pts.map((p, i) => (seek && !doneList.includes(i) && i !== doneList.length ? null : (
        <Sway key={i} i={i} on={aloft}>
          <Card
            pic={item}
            x={p.x}
            y={p.y}
            size={cell}
            clock={api.clock}
            lang={api.lang}
            delay={seek ? 250 : i * 80}
            bare
            lit={lits[i]}
            dim={!item.prop && (on ? !doneList.includes(i) : doneList.includes(i))}
            glow={(on ? hintAt === i || ans.glow || (seek && i === doneList.length) : hintAt === i) && !doneList.includes(i)}
            to={on && !aloft && doneList.includes(i) ? sky[i] : null}
            toScale={on && !aloft ? skySize / cell : undefined}
          />
        </Sway>
      )))}
      {ordered
        ? pts.map((p, i) =>
            doneList.includes(i) ? null : (
              <Sway key={`num-${i}`} i={i} on={aloft}>
                <View pointerEvents="none" style={[styles.num, { left: p.x + cell * 0.12, top: p.y + cell * 0.14 }]}>
                  <Text style={styles.numText}>{i + 1}</Text>
                </View>
              </Sway>
            ),
          )
        : null}
      {hintAt >= 0 && pts[hintAt] ? <HandHint key={`hand-${hintAt}`} show from={pts[hintAt]!} delay={0} /> : null}
      {/* e2e: where each light is (a tap on the spot reaches the touch area over it); `-on` once it is done */}
      {pts.map((p, i) => (
        <View key={`e2e-${i}`} testID={`light-${i}${doneList.includes(i) ? '-on' : ''}`} pointerEvents="none" style={[styles.spot, { left: p.x - 6, top: p.y - 6 }]} />
      ))}
      <GestureDetector gesture={gesture}>
        <View testID="mech-lights" accessibilityRole="button" accessibilityLabel={translate(api.lang, 'a11y.lights', { count, n })} style={[styles.area, { left: area.x, top: area.y, width: area.w, height: area.h }]} />
      </GestureDetector>
    </>
  );
}

const styles = StyleSheet.create({
  spot: { position: 'absolute', width: 12, height: 12 },
  // above the star cards (zIndex 1, 10 while flying) — Bob 2026-12-09: the cards sat on top and swallowed every tap, so
  // only a swipe started between the stars worked; the hand (zIndex 1000) still draws over it
  area: { position: 'absolute', zIndex: 20, elevation: 20 },
  // the order badge: a small cream disc with the ink number, at the star's top-left
  // the order number: a small, soft moonlit dot at the star's lower right, swaying with it (Bob 2026-12-10: the
  // cream discs with the thick ink ring were too loud) — readable for the grown-up, quiet for the child
  num: { position: 'absolute', width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(255, 248, 236, 0.28)', borderWidth: 1, borderColor: 'rgba(255, 248, 236, 0.45)', alignItems: 'center', justifyContent: 'center' },
  numText: { color: 'rgba(255, 248, 236, 0.92)', fontFamily: FONT, fontSize: 13, fontWeight: '700', lineHeight: 16 },
});
