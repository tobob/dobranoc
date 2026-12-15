/**
 * `touch` (Bob, 2026-12-10, docs/FEEDBACK.md 4): the animal asks to touch its nose, ear, tail, wing, paw or beak and
 * the child touches that part of the animal itself — no card, the character on the stage. The part's spot comes from
 * the rig (touchParts.ts) in screen points; a toddler's finger lands near, so the reach is generous.
 *   right part: a sparkle on it, that part answers (verbs.wiggle: tail swish, ear flick, nose twitch…), the line;
 *   anywhere else: nothing is wrong — a soft ring glows on the right part and the hand taps it; after a second miss
 *   on the animal the owl says where it is (the step's hint) once;
 *   `n` > 1 (part `body` usually): every touch is a hop and the voice counts them (“Policzmy skoki” (“Let’s count the hops”)).
 * The hand shows the tap at the start and whenever the child waits, like every other mechanic.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { withRepeat, withSequence, withTiming } from '@/engine/anim';
import { scheduleOnRN } from 'react-native-worklets';

import { sfx } from '@/audio';
import { CREAM } from '@/constants/ui';
import { callJs, useJsCall } from '@/engine/jsCall';
import { translate } from '@/i18n';

import { rigOf } from '../art/Picture';
import { overAnimal, tapHaptic, type MechanicProps } from '../stage/api';
import { HandHint, useHint } from '../stage/HandHint';
import { countLine, ENGINE_LINES } from '../text';
import { useAnswer, useAutoplay } from './common';
import { partSpots, toScreen, type Spot } from './touchParts';

/** the smallest reach round a part (screen points): a fingertip's width each side */
const MIN_REACH = 46;
/** a counted touch waits for the hop before the next one counts (ms) */
const HOP_GAP = 650;
/** the wiggle plays alone this long before the happy bounce (ms) */
const WIGGLE_FIRST = 900;

export function Touch({ step, api, onDone }: MechanicProps) {
  const { L } = api;
  const part = step.part ?? 'head';
  const n = Math.max(1, Math.min(10, step.n ?? 1));
  const spots: Spot[] = useMemo(() => {
    const s = partSpots(rigOf(api.animal.pic), part, step.at).map((p) => toScreen(p, L.animal));
    // no such part (the validator refuses it in the release): the head, so the step can never get stuck
    return s.length ? s : partSpots(rigOf(api.animal.pic), 'head').map((p) => toScreen(p, L.animal));
  }, [api.animal.pic, part, step.at, L.animal]);
  const main = spots[0] ?? { x: L.animal.x, y: L.animal.feet - L.animal.size * 0.5, r: L.animal.size * 0.3 };
  const ans = useAnswer(api, step);
  const [count, setCount] = useState(0);
  const countRef = useRef(0);
  const lastHop = useRef(0);
  const misses = useRef(0);
  const saidHint = useRef(false);
  const [ring, setRing] = useState(false);
  const [pointNow, setPointNow] = useState(0);
  const done = count >= n;
  const idleHand = useHint(!done && !api.auto, count);
  const handShow = !done && !api.auto && (idleHand || pointNow > 0);

  // the soft ring on the right part (after a miss, and while the hand shows it)
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.set(withRepeat(withSequence(withTiming(1, { duration: 900 }), withTiming(0.35, { duration: 900 })), -1, true));
  }, [pulse]);
  const ringStyle = useAnimatedStyle(() => ({ opacity: pulse.get() * 0.9, transform: [{ scale: 0.9 + 0.15 * pulse.get() }] }));

  const hitOf = (x: number, y: number): Spot | null => {
    if (part === 'body') return overAnimal(L, x, y) ? main : null;
    let best: Spot | null = null;
    let bestD = Infinity;
    for (const s of spots) {
      const d = Math.hypot(x - s.x, y - s.y);
      if (d <= Math.max(MIN_REACH, s.r * 1.25) && d < bestD) {
        best = s;
        bestD = d;
      }
    }
    return best;
  };

  const touch = (x: number, y: number) => {
    if (countRef.current >= n || ans.blocked()) return;
    const hit = hitOf(x, y);
    if (!hit) {
      // nothing is wrong: the right part glows and the hand taps it
      misses.current += 1;
      setRing(true);
      setPointNow((k) => k + 1);
      api.glow(main.x, main.y);
      api.verbs.curious();
      if (misses.current >= 2 && !saidHint.current && overAnimal(L, x, y)) {
        saidHint.current = true;
        void api.say([step.hint ?? ENGINE_LINES.look]);
      }
      return;
    }
    const now = Date.now();
    if (n > 1 && now - lastHop.current < HOP_GAP) return;
    lastHop.current = now;
    const c = ++countRef.current;
    setCount(c);
    setRing(false);
    setPointNow(0);
    tapHaptic();
    api.sparkle(hit.x, hit.y);
    // the touched part answers: a tail swish, an ear flick, a nose twitch with a tiny sneeze, a wing flap…
    api.verbs.wiggle(part);
    if (n === 1) {
      // the touched part answers first; the happy bounce and the line come a moment later, so the wiggle reads
      api.later(WIGGLE_FIRST, () => ans.right().then(() => api.later(500, onDone)));
      return;
    }
    // counted touches: a hop each, the voice counts
    api.verbs.joy();
    sfx('count', { n: c });
    const say = api.say([countLine(c, step.gender ?? 'm')]);
    if (c >= n) say.then(() => ans.right()).then(() => api.later(500, onDone));
  };

  const touchId = useJsCall(touch);
  const tap = useTapGesture({ maxDuration: 1500, onActivate: (e) => scheduleOnRN(callJs, touchId, e.absoluteX, e.absoluteY) });

  // DEV autoplay: one gentle miss beside the animal (the ring and the hand show), then the part itself
  useAutoplay(api, () => {
    const miss: [number, () => void] = [1600, () => (api.glow(L.animal.x - L.animal.size * 0.45, L.animal.feet - L.animal.size * 0.2), touch(L.animal.x - L.animal.size * 0.45, L.animal.feet - L.animal.size * 0.2))];
    const hits = Array.from({ length: n }, (_, i) => [i ? 1400 : 2800, () => (api.glow(main.x, main.y), touch(main.x, main.y))] as [number, () => void]);
    return n > 1 ? hits.map(([ms, f], i) => [i ? ms : 1600, f] as [number, () => void]) : [miss, ...hits];
  });

  const ringR = Math.max(MIN_REACH * 0.8, Math.min(main.r, L.animal.size * 0.22));
  return (
    <>
      <GestureDetector gesture={tap}>
        <View testID="mech-touch" accessibilityRole="button" accessibilityLabel={translate(api.lang, `a11y.touch.${part}`)} style={StyleSheet.absoluteFill} />
      </GestureDetector>
      {/* e2e: where the part is (a tap on this spot reaches the touch area under it) */}
      <View testID={done ? 'touch-target-done' : 'touch-target'} pointerEvents="none" style={[styles.target, { left: main.x - 6, top: main.y - 6 }]} />
      {ring && !done ? (
        <Animated.View pointerEvents="none" style={[styles.ring, { left: main.x - ringR, top: main.y - ringR, width: ringR * 2, height: ringR * 2, borderRadius: ringR }, ringStyle]} />
      ) : null}
      <HandHint key={`hand-${pointNow}`} show={handShow} from={{ x: main.x, y: main.y }} delay={pointNow > 0 ? 0 : 1800} />
    </>
  );
}

const styles = StyleSheet.create({
  target: { position: 'absolute', width: 12, height: 12 },
  ring: {
    position: 'absolute',
    borderWidth: 3,
    borderColor: CREAM[50],
    backgroundColor: 'rgba(254, 246, 216, 0.18)',
    boxShadow: '0px 0px 24px rgba(254, 246, 216, 0.7)',
  },
});
