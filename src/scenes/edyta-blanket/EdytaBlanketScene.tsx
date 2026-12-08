/**
 * „Edyta pod kocykiem” — the first animal of the evening (docs/CONCEPT.md, screen 3a). Prototype.
 *
 * 1. pick: Edyta stands on the night meadow, alive (engine: breathing, blinks, glances, weight shift), and looks at
 *    three big folded blankets (≥ 2 × 2 cm). The child taps one: she smiles (joy ^^) and names the colour
 *    (placeholder caption; TODO voice), and the blanket unfolds where it lay.
 * 2. drag: the child drags the blanket over her — her eyes follow it. Let go over her (or just tap the blanket) and it
 *    springs into place with a light haptic; let go elsewhere and it floats back. After a few quiet seconds the
 *    blanket nudges towards her once (a hint without words).
 * 3. sleep: tucked in (the blanket lies under her face and breathes with her), she yawns, her lids get heavy, her
 *    eyes close (‿), „dobranoc”, the meadow dims a little and fireflies drift up. Nothing to read, nothing to win.
 *
 * DEV: `autoPlay` ('pick' | 'full') plays the scene by itself for simulator screenshots (app/index.tsx).
 */
import { Canvas, Group } from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, useExclusiveGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useDerivedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { SHEEP } from '@/art/rigs/sheep';
import { ACCENTS, FONT, INK, RADIUS } from '@/constants/ui';
import {
  applyMood,
  Character,
  gazeTo,
  lifeIdle,
  moodEnvelope,
  Particles,
  restPose,
  rigParts,
  smooth,
  type Emitter,
  type Life,
} from '@/engine';
import { useT } from '@/i18n';

import { DuskMeadow, Vignette } from '@/feel/DuskMeadow';
import { TouchGlow, useTouchGlow } from '@/feel/TouchGlow';
import { BLANKET_H, BLANKET_W, BLANKETS, BlanketShape, type BlanketColor } from './blanket';
import { blanketHalf, sceneLayout, TUCK_Y } from './layout';

type Phase = 'pick' | 'drag' | 'sleep';

/** a soft snap: heavily damped (ratio ≈ 0.87, under 1 % overshoot) — it settles like a blanket, never bounces */
const SNAP = { damping: 19, stiffness: 120, mass: 1 };
const FLOAT_BACK = { damping: 22, stiffness: 80, mass: 1 };
const RIG = rigParts(SHEEP);

function tapHaptic() {
  if (Platform.OS === 'android') Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Context_Click).catch(() => {});
  else Haptics.selectionAsync().catch(() => {});
}
function snapHaptic() {
  if (Platform.OS === 'android') Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm).catch(() => {});
  else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => {});
}

export function EdytaBlanketScene({ autoPlay }: { autoPlay?: 'pick' | 'full' }) {
  const t = useT();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const L = useMemo(() => sceneLayout(width, height, insets), [width, height, insets]);
  const reduced = useReducedMotion();
  const life: Life = useMemo(() => ({ id: 'edyta', slug: 'sheep', life: reduced ? 0.35 : 1, calm: 1, rig: RIG }), [reduced]);

  const [phase, setPhase] = useState<Phase>('pick');
  const phaseRef = useRef<Phase>('pick');
  const [chosen, setChosen] = useState<BlanketColor | null>(null);
  const [caption, setCaption] = useState<{ text: string; color?: string } | null>(null);
  const [sleepStart, setSleepStart] = useState<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = useCallback((ms: number, f: () => void) => {
    timers.current.push(setTimeout(f, ms));
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // ── clock and scene values (UI thread) ─────────────────────────────────────────────────────────────────
  // seconds since the scene opened, from the frame's own timestamp (timeSinceFirstFrame restarts whenever the frame
  // callback is re-registered, which replayed her smile)
  const clock = useSharedValue(0);
  const t0 = useSharedValue(-1);
  useFrameCallback((f) => {
    if (t0.get() < 0) t0.set(f.timestamp);
    clock.set((f.timestamp - t0.get()) / 1000);
  });
  const pickAt = useSharedValue(-1);
  const snapAt = useSharedValue(-1);
  const bx = useSharedValue(0);
  const by = useSharedValue(0);
  const home = useSharedValue({ x: 0, y: 0 });
  const unfold = useSharedValue(0);
  const tucked = useSharedValue(0);
  const dragging = useSharedValue(0);
  const hint = useSharedValue(0);
  const lay = useSharedValue(L);
  useEffect(() => {
    lay.set(L);
    // a resize while tucked in or lying still: put the blanket where it belongs in the new layout
    if (tucked.get()) {
      bx.set(L.target.x);
      by.set(L.target.y);
    }
  }, [L, lay, tucked, bx, by]);

  /** Edyta's pose for this frame: rest → what the scene wants (look, moods, yawn) → idle life → moods on the face. */
  const pose = useDerivedValue(() => {
    const now = clock.get();
    const g = lay.get();
    const p = restPose(g.x, g.feet, g.size);
    const v = p.parts;
    const head = { x: g.x, y: g.feet - g.size * 0.45 };
    if (snapAt.get() < 0) {
      const look =
        pickAt.get() < 0
          ? gazeTo(g.buttons[1]!.x - head.x, g.buttons[1]!.y - head.y, g.size)
          : gazeTo(bx.get() - head.x, by.get() - head.y, g.size);
      v.gazeX = look.x * (pickAt.get() < 0 ? 0.6 : 1);
      v.gazeY = look.y * (pickAt.get() < 0 ? 0.6 : 1);
    }
    if (pickAt.get() >= 0) v.joy = Math.max(v.joy, moodEnvelope(now - pickAt.get(), 1.3));
    if (snapAt.get() >= 0) {
      const s = now - snapAt.get();
      v.joy = Math.max(v.joy, moodEnvelope(s - 0.15, 0.8));
      // a big, slow yawn: the mouth opens round, the head tips back a little, she stretches up
      const yu = (s - 1.0) / 1.9;
      if (yu > 0 && yu < 1) {
        const e = Math.sin(Math.PI * yu);
        v.mouth = 0.95 * e;
        v.mouthW = 0.15;
        v.head -= 4 * e;
        p.sy *= 1 + 0.025 * e;
      }
      v.sleepy = smooth(2.1, 3.2, s);
      v.asleep = smooth(3.6, 3.8, s);
      v.gazeY = 0.25 * v.sleepy;
    }
    lifeIdle(p, life, now);
    applyMood(v, 1);
    return p;
  });

  /** dusk → night: the sun rays fade slowly while she waits, the night comes once she sleeps (feel/DuskMeadow) */
  const night = useDerivedValue(() => {
    const now = clock.get();
    const dusk = 0.04 + 0.3 * smooth(4, 45, now);
    return snapAt.get() < 0 ? dusk : dusk + (0.92 - dusk) * smooth(1.5, 8, now - snapAt.get());
  });
  const glow = useTouchGlow(clock);

  // ── the blanket on screen (free) and tucked in (inside Edyta's picture) ───────────────────────────────────
  const freeTransform = useDerivedValue(() => {
    const k = lay.get().k * (0.55 + 0.45 * unfold.get());
    return [{ translateX: bx.get() }, { translateY: by.get() + hint.get() }, { scale: k }, { translateX: -BLANKET_W / 2 }, { translateY: -BLANKET_H / 2 }];
  });
  const freeOpacity = useDerivedValue(() => (pickAt.get() < 0 ? 0 : (1 - tucked.get()) * Math.min(1, unfold.get() * 3)));
  const half = blanketHalf(L.k);
  const hitStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: bx.get() - half.w - 24 }, { translateY: by.get() + hint.get() - half.h - 24 }],
  }));

  // ── events ─────────────────────────────────────────────────────────────────────────────────────────────────
  const onSnapped = useCallback(() => {
    phaseRef.current = 'sleep';
    setPhase('sleep');
    snapHaptic();
    setSleepStart(snapAt.get());
    // TODO(voice): Edyta's „dobranoc” from the studio voice pipeline (docs/CONCEPT.md §4, line edyta.goodnight)
    later(3300, () => setCaption({ text: t('edyta.goodnight') }));
    later(7000, () => setCaption(null));
  }, [later, snapAt, t]);

  const snap = () => {
    'worklet';
    if (snapAt.get() >= 0) return;
    dragging.set(0);
    hint.set(withTiming(0, { duration: 200 }));
    snapAt.set(clock.get());
    const g = lay.get();
    bx.set(withSpring(g.target.x, SNAP));
    by.set(
      withSpring(g.target.y, SNAP, (done) => {
        if (done) tucked.set(1);
      }),
    );
    scheduleOnRN(onSnapped);
  };

  const pick = useCallback(
    (c: BlanketColor, i: number) => {
      if (phaseRef.current !== 'pick') return;
      phaseRef.current = 'drag';
      tapHaptic();
      const b = L.buttons[i]!;
      bx.set(b.x);
      by.set(b.y);
      home.set({ x: b.x, y: b.y });
      unfold.set(withTiming(1, { duration: 450, easing: Easing.out(Easing.cubic) }));
      pickAt.set(clock.get());
      setChosen(c);
      setPhase('drag');
      // TODO(voice): Edyta names the colour (docs/CONCEPT.md §4, lines color.*); the caption is a placeholder
      setCaption({ text: t(c.name), color: c.fill });
      later(2600, () => setCaption(null));
      // a wordless hint after a few quiet seconds: the blanket nudges towards Edyta, twice
      hint.set(withDelay(5000, withRepeat(withSequence(withTiming(-L.size * 0.08, { duration: 600 }), withTiming(0, { duration: 600 })), 2)));
    },
    [L, bx, by, home, unfold, pickAt, clock, hint, later, t],
  );

  const pan = usePanGesture({
    enabled: phase === 'drag',
    minDistance: 6,
    onActivate: () => {
      dragging.set(1);
      hint.set(0);
    },
    onUpdate: (e) => {
      if (!dragging.get()) return;
      bx.set(bx.get() + e.changeX);
      by.set(by.get() + e.changeY);
    },
    onFinalize: () => {
      if (!dragging.get()) return;
      dragging.set(0);
      const g = lay.get();
      // over her: anywhere above her feet and within her width
      const over = Math.abs(bx.get() - g.target.x) < g.size * 0.45 && by.get() < g.feet && by.get() > g.feet - g.size;
      if (over) snap();
      else {
        bx.set(withSpring(home.get().x, FLOAT_BACK));
        by.set(withSpring(home.get().y, FLOAT_BACK));
      }
    },
  });
  // a tap on the blanket tucks her in too (every task works by tap or by drag)
  const tap = useTapGesture({ enabled: phase === 'drag', onActivate: () => snap() });
  const gesture = useExclusiveGestures(pan, tap);

  // ── DEV auto-play for simulator screenshots ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!__DEV__ || !autoPlay) return;
    later(1800, () => pick(BLANKETS[0], 0));
    if (autoPlay === 'full')
      later(4600, () => {
        const g = lay.get();
        bx.set(withTiming(g.target.x, { duration: 1400, easing: Easing.inOut(Easing.quad) }));
        by.set(withTiming(g.target.y - g.size * 0.1, { duration: 1400, easing: Easing.inOut(Easing.quad) }, (done) => done && snap()));
      });
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const motes: Emitter = useMemo(
    () => ({ id: 'motes', type: 'motes', start: 0, dur: 50, rate: 1.6, area: { x: L.width * 0.15, y: L.height * 0.08, w: L.width * 0.7, h: L.horizon * 0.85 } }),
    [L],
  );
  const emitters: Emitter[] = useMemo(() => {
    if (sleepStart == null) return [motes];
    return [
      motes,
      { id: 'tuck', type: 'sparkles', start: sleepStart + 0.3, dur: 0.9, rate: 7, size: 0.8, area: { x: L.target.x - L.size * 0.4, y: L.target.y - L.size * 0.25, w: L.size * 0.8, h: L.size * 0.3 } },
      { id: 'fireflies', type: 'fireflies', start: sleepStart + 3.5, dur: 3600, rate: 1.1, area: { x: 0, y: L.horizon - L.height * 0.1, w: L.width, h: L.height * 0.45 } },
    ];
  }, [sleepStart, L, motes]);

  return (
    <View style={styles.root} onTouchStart={(e) => glow.add(e.nativeEvent.pageX, e.nativeEvent.pageY)}>
      <Canvas style={StyleSheet.absoluteFill}>
        <DuskMeadow layout={L} t={clock} night={night} breathId="edyta" />
        <Character
          rig={SHEEP}
          pose={pose}
          beforeHead={
            chosen ? (
              <Group transform={[{ translateX: 50 - BLANKET_W / 2 }, { translateY: TUCK_Y - BLANKET_H / 2 }]}>
                <BlanketShape c={chosen} opacity={tucked} />
              </Group>
            ) : null
          }
        />
        {chosen ? (
          <Group transform={freeTransform}>
            <BlanketShape c={chosen} opacity={freeOpacity} />
          </Group>
        ) : null}
        <Particles t={clock} emitters={emitters} short={Math.min(L.width, L.height)} />
        <Vignette layout={L} night={night} />
        <TouchGlow glow={glow} size={Math.min(L.width, L.height) * 0.32} />
      </Canvas>

      {phase === 'pick'
        ? BLANKETS.map((c, i) => (
            <Animated.View
              key={c.id}
              exiting={FadeOut.duration(400)}
              style={[styles.tray, { left: L.buttons[i]!.x - L.button / 2, top: L.buttons[i]!.y - L.button / 2, width: L.button, height: L.button }]}
            >
              <Pressable
                onPress={() => pick(c, i)}
                accessibilityRole="button"
                accessibilityLabel={t('a11y.blanket', { color: t(c.name).replace(/[!.…]/g, '') })}
                style={({ pressed }) => [styles.frost, { boxShadow: `0px 0px 30px ${c.stripe}` }, pressed && styles.pressed]}
              >
                <View style={[styles.folded, { backgroundColor: c.fill }]}>
                  <View style={[styles.hem, { backgroundColor: c.hem }]} />
                  <View style={styles.stripes}>
                    {[0, 1, 2].map((s) => (
                      <View key={s} style={[styles.stripe, { backgroundColor: c.stripe }]} />
                    ))}
                  </View>
                </View>
              </Pressable>
            </Animated.View>
          ))
        : null}

      {phase === 'drag' ? (
        <GestureDetector gesture={gesture}>
          <Animated.View style={[styles.hit, { width: half.w * 2 + 48, height: half.h * 2 + 48 }, hitStyle]} />
        </GestureDetector>
      ) : null}

      {caption ? (
        <Animated.View
          key={caption.text}
          entering={FadeIn.duration(400)}
          exiting={FadeOut.duration(400)}
          pointerEvents="none"
          style={[styles.bubble, { top: L.caption.y - 30, left: 16, right: 16 }]}
        >
          <View style={styles.bubbleInner}>
            {caption.color ? <View style={[styles.swatch, { backgroundColor: caption.color }]} /> : null}
            <Text style={styles.bubbleText}>{caption.text}</Text>
          </View>
        </Animated.View>
      ) : null}

      <Pressable
        onPress={() => router.push('/grown-ups')}
        accessibilityRole="button"
        accessibilityLabel={t('a11y.grownups')}
        hitSlop={8}
        style={[styles.grownups, { top: insets.top + 8, left: insets.left + 12 }]}
      >
        <View style={styles.dot} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: INK.deep },
  tray: { position: 'absolute' },
  frost: {
    flex: 1,
    padding: 10,
    borderRadius: RADIUS.tile + 6,
    backgroundColor: 'rgba(255, 252, 246, 0.28)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 252, 246, 0.55)',
  },
  folded: { flex: 1, borderRadius: RADIUS.tile, overflow: 'hidden', opacity: 0.94 },
  pressed: { transform: [{ scale: 0.97 }], opacity: 0.85 },
  hem: { height: '22%' },
  stripes: { flex: 1, flexDirection: 'row', justifyContent: 'space-evenly' },
  stripe: { width: '13%', height: '100%' },
  hit: { position: 'absolute', left: 0, top: 0 },
  bubble: { position: 'absolute', alignItems: 'center' },
  bubbleInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 252, 246, 0.72)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 24,
    paddingVertical: 12,
    boxShadow: '0px 0px 28px rgba(254, 246, 216, 0.55)',
  },
  swatch: { width: 26, height: 26, borderRadius: 13 },
  bubbleText: { fontFamily: FONT, fontSize: 28, fontWeight: '800', color: INK.DEFAULT },
  grownups: {
    position: 'absolute',
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 248, 236, 0.12)',
  },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: ACCENTS.sun.tint, opacity: 0.6 },
});
