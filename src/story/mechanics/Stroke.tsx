/**
 * `stroke`: stroke the animal with a finger (or tap it) a few times; each stroke makes it calmer — its lids get
 * heavy, it smiles. A soft glow over its back shows where until the first stroke.
 */
import { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { GestureDetector, useExclusiveGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { withRepeat, withSequence, withTiming } from '@/engine/anim';
import { scheduleOnRN } from 'react-native-worklets';

import { sfx } from '@/audio';
import { RADIUS } from '@/constants/ui';
import { callJs, useJsCall } from '@/engine/jsCall';
import { translate } from '@/i18n';

import { tapHaptic, type MechanicProps } from '../stage/api';
import { useAnswer, useAutoplay } from './common';
import { HandHint, useHint } from '../stage/HandHint';

export function Stroke({ step, api, onDone }: MechanicProps) {
  const n = Math.max(1, Math.min(6, step.strokes ?? 3));
  const { L } = api;
  const a = L.animal;
  const box = { x: a.x - a.size * 0.45, y: a.feet - a.size * 0.85, w: a.size * 0.9, h: a.size * 0.8 };
  const [count, setCount] = useState(0);
  const countRef = useRef(0);
  const ans = useAnswer(api, step);
  const handShow = useHint(count < n && !api.auto, count);
  const hint = useSharedValue(0);
  const dist = useSharedValue(0);
  useEffect(() => {
    hint.set(withRepeat(withSequence(withTiming(1, { duration: 1100 }), withTiming(0.3, { duration: 1100 })), -1, true));
  }, [hint]);

  const stroke = (x: number, y: number) => {
    if (countRef.current >= n) return;
    const c = ++countRef.current;
    setCount(c);
    hint.set(withTiming(0, { duration: 500 }));
    tapHaptic();
    sfx('stroke');
    api.glow(x, y);
    api.verbs.stroked(c / n);
    if (c >= n) {
      api.sparkle(a.x, a.feet - a.size * 0.5);
      ans.right().then(() => api.later(500, onDone));
    } else api.verbs.joy();
  };

  const strokeId = useJsCall(stroke);
  const pan = usePanGesture({
    minDistance: 6,
    onActivate: () => dist.set(0),
    onUpdate: (e) => {
      dist.set(dist.get() + Math.hypot(e.changeX, e.changeY));
      if (dist.get() > a.size * 0.4) {
        dist.set(0);
        scheduleOnRN(callJs, strokeId, e.absoluteX, e.absoluteY);
      }
    },
  });
  const tap = useTapGesture({ onActivate: (e) => scheduleOnRN(callJs, strokeId, e.absoluteX, e.absoluteY) });
  const gesture = useExclusiveGestures(pan, tap);
  const hintStyle = useAnimatedStyle(() => ({ opacity: hint.get() * 0.8 }));

  useAutoplay(api, () =>
    Array.from({ length: n }, (_, i) => [i ? 1300 : 1500, () => stroke(a.x - a.size * 0.15 + i * a.size * 0.1, a.feet - a.size * 0.45)] as [number, () => void]),
  );

  // a hand shows the stroke (a swipe across the back) until the first one
  const backY = a.feet - a.size * 0.48;
  return (
    <>
    <GestureDetector gesture={gesture}>
      <Animated.View testID="mech-stroke" accessibilityRole="button" accessibilityLabel={translate(api.lang, 'a11y.stroke')} style={[styles.area, { left: box.x, top: box.y, width: box.w, height: box.h }]}>
        {count < n ? <Animated.View pointerEvents="none" style={[styles.hint, { borderRadius: RADIUS.card * 3 }, hintStyle]} /> : null}
      </Animated.View>
    </GestureDetector>
    <HandHint show={handShow} from={{ x: a.x - a.size * 0.22, y: backY }} to={{ x: a.x + a.size * 0.22, y: backY - a.size * 0.04 }} delay={1800} />
    </>
  );
}

const styles = StyleSheet.create({
  area: { position: 'absolute' },
  hint: {
    position: 'absolute',
    left: '18%',
    right: '18%',
    top: '30%',
    bottom: '30%',
    backgroundColor: 'rgba(254, 246, 216, 0.22)',
    boxShadow: '0px 0px 40px rgba(254, 246, 216, 0.6)',
  },
});
