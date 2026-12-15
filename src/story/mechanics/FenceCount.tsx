/**
 * `count` with `mode: "fence"` — counting sheep with Edyta, the sheep ending (Bob 2026-12-08). The lambs wait in a
 * line on one side of a little wooden fence; a tap on the line sends the front lamb: it trots to the fence, crouches
 * (anticipation), hops over in an arc with a little stretch, lands with a soft squash and a wool bounce, walks on and
 * lies down to sleep on the far side, so the sleeping flock grows. Each lamb is a little slower and softer than the
 * one before; the voice counts each landing; Edyta watches every jump and gets sleepier. Taps during a jump queue
 * up. Nothing to get wrong.
 *
 * The fence is drawn like a library picture: flat wood fill, the ink outline (#4B4453, width 4 in 100 units).
 *
 * Bob 2026-12-09: the flock is not identical — one black lamb, and the others differ a little (a cream fleece, a
 * darker fringe, a cool grey one), recoloured from the library lamb (same shapes and ink); a few wear a red bow or a
 * black bow tie, and the flock is 3–9 lambs, sized so every evening comes out about as long (evening.ts lambsFor). The lambs are drawn on a
 * full-screen canvas so a jump or the waiting line is never cut off at the tray's edge, and when the counting ends
 * the whole scene (lambs and fence) fades out softly before the story goes on.
 */
import { Canvas, Group, Path, Skia } from 'react-native-skia';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { Easing, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { withRepeat, withSequence, withTiming } from '@/engine/anim';

import { RIGS } from '@/art/rigs';
import { sfx } from '@/audio';
import { translate } from '@/i18n';
import { isNode, type RigNode } from '@/engine/rig';
import { Character, clamp, evenEase, lifeIdle, restPose, rigParts, settle, smooth, applyMood, type Life, type Pose, type Rig } from '@/engine';

import { tapHaptic, type MechanicProps } from '../stage/api';
import { HandHint, useHint } from '../stage/HandHint';
import type { Look } from '../stage/StoryAnimal';
import { report } from '../e2e';
import { countLine } from '../text';
import { useAnswer, useAutoplay } from './common';

const INK = '#4B4453';
const WOOD = '#D9A877';
const TAU = Math.PI * 2;

/** fleece variants: body wool, the fringe on the head, the face and ears (library lamb: #FAF7F0 / #FAF7F0 / #E3D6CC) */
type Fleece = { body: string; fringe: string; face: string };
const FLEECE: Record<string, Fleece> = {
  white: { body: '#FAF7F0', fringe: '#FAF7F0', face: '#E3D6CC' },
  fringe: { body: '#FAF7F0', fringe: '#E6D3BE', face: '#E3D6CC' },
  cream: { body: '#F6EAD3', fringe: '#EBD9BB', face: '#E3D0C2' },
  grey: { body: '#ECE6EE', fringe: '#D9CFDD', face: '#E0D4CF' },
  black: { body: '#5E5768', fringe: '#6E6677', face: '#E3D6CC' },
};
/** which lamb wears which fleece: the third one is the black lamb (or the last one in a short flock) */
function fleeceOf(i: number, n: number): Fleece {
  if (i === Math.min(2, n - 1)) return FLEECE.black!;
  return [FLEECE.white!, FLEECE.fringe!, FLEECE.cream!, FLEECE.white!, FLEECE.grey!][i % 5]!;
}
const LIB = FLEECE.white!;
/** the library lamb with another fleece (only fill colours change) */
function recolor(rig: Rig, f: Fleece): Rig {
  if (f === LIB) return rig;
  const paint = (n: RigNode, inHead: boolean): RigNode => ({
    ...n,
    items: n.items.map((it) => {
      if (isNode(it)) return paint(it, inHead || it.part === 'head');
      const fill = (it as { fill?: string }).fill;
      if (!fill) return it;
      const up = fill.toUpperCase();
      if (up === LIB.body) return { ...it, fill: inHead ? f.fringe : f.body };
      if (up === LIB.face) return { ...it, fill: f.face };
      return it;
    }),
  });
  return { ...rig, root: paint(rig.root, false) };
}

/**
 * a little something some lambs wear (Bob 2026-12-09): a red bow on the wool of the head, or a black bow tie under the
 * chin — library style (palette fill, ink outline 3, round joins), in the head group so it moves with the head
 */
type Extra = 'bow' | 'tie' | null;
const EXTRA: Record<'bow' | 'tie', { d: string; fill: string }[]> = {
  bow: [
    { d: 'M68 22 C62 13 54 15 55 22 C56 29 63 30 68 22 Z', fill: '#E5534B' },
    { d: 'M68 22 C74 13 82 15 81 22 C80 29 73 30 68 22 Z', fill: '#E5534B' },
    { d: 'M64.5 22 A3.5 3.5 0 1 0 71.5 22 A3.5 3.5 0 1 0 64.5 22 Z', fill: '#C9433C' },
  ],
  tie: [
    { d: 'M50 69 C45 62 39 62 39 69 C39 76 45 76 50 69 Z', fill: '#3A3A44' },
    { d: 'M50 69 C55 62 61 62 61 69 C61 76 55 76 50 69 Z', fill: '#3A3A44' },
    { d: 'M47 69 A3 3 0 1 0 53 69 A3 3 0 1 0 47 69 Z', fill: '#5E5768' },
  ],
};
/** who wears what: the black lamb a red bow, then every third lamb a bow and every fourth a bow tie (most wear nothing) */
function extraOf(i: number, n: number): Extra {
  if (i === Math.min(2, n - 1)) return 'bow';
  if (i % 4 === 3) return 'tie';
  if (i % 3 === 1) return 'bow';
  return null;
}
function dress(rig: Rig, extra: Extra): Rig {
  if (!extra) return rig;
  const items = EXTRA[extra].map((e) => ({ d: e.d, fill: e.fill, stroke: INK, sw: 3, cap: 'round' as const, join: 'round' as const }));
  const put = (n: RigNode): RigNode =>
    n.part === 'head' ? { ...n, items: [...n.items, ...items] } : { ...n, items: n.items.map((it) => (isNode(it) ? put(it) : it)) };
  return { ...rig, root: put(rig.root) };
}

/** the fence in its 100-unit box: two posts with round tops, two rails */
const FENCE = {
  posts: ['M17 28 Q23 16 29 28 V95 H17 Z', 'M71 28 Q77 16 83 28 V95 H71 Z'],
  rails: ['M7 40 H93 V52 H7 Z', 'M7 66 H93 V78 H7 Z'],
};

/** seconds of one lamb's trip (× its slowness): trot, crouch, air, landing, walk on, lie down */
const T = { trot: 0.9, crouch: 0.3, air: 0.9, land: 0.7, walk: 1.1, lie: 1.2 };
const LAND_AT = T.trot + T.crouch + T.air;

interface Geo {
  /** canvas origin on screen */
  ox: number;
  oy: number;
  w: number;
  h: number;
  ground: number;
  S: number;
  fx: number;
  fw: number;
  fh: number;
  takeoff: number;
  landing: number;
}

export function FenceCount({ step, api, onDone }: MechanicProps) {
  const n = Math.max(1, Math.min(10, step.n ?? 5));
  const { L } = api;
  const rig = useMemo(() => RIGS[step.item?.slug ?? 'lamb']?.() ?? RIGS.lamb!(), [step.item?.slug]);
  const a = L.tray;
  const S = Math.round(Math.min(a.h * 0.4, a.w * 0.24, 124));
  // the canvas covers the whole screen (no clipping at the tray's edge); the scene itself sits in the tray
  const g: Geo = useMemo(() => {
    const ground = a.y + a.h * 0.66;
    const fx = a.x + a.w * 0.44;
    return { ox: 0, oy: 0, w: L.width, h: L.height, ground, S, fx, fw: S * 0.95, fh: S * 0.6, takeoff: fx - S * 0.8, landing: fx + S * 0.8 };
  }, [a.x, a.y, a.w, a.h, S, L.width, L.height]);
  const rigs = useMemo(() => Array.from({ length: n }, (_, i) => dress(recolor(rig, fleeceOf(i, n)), extraOf(i, n))), [rig, n]);
  // the soft goodbye: everything fades out before the story goes on
  const fade = useSharedValue(1);
  const fadeStyle = useAnimatedStyle(() => ({ opacity: fade.get() }));
  const finish = () => {
    fade.set(withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.quad) }));
    api.later(1450, onDone);
  };

  // where each lamb waits (front first): the line runs back to the left and on off the screen (more lambs coming)
  const queueX = (q: number) => g.takeoff - S * 0.4 - q * S * 0.55;
  // where each lamb sleeps: a growing flock on the far side, row behind row up the meadow
  const beds = useMemo(() => {
    const x0 = Math.min(g.landing + S * 0.5, a.x + a.w - S * 1.25);
    return Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / 2);
      const col = i % 2;
      return { x: x0 + col * S * 0.62 + (row % 2) * S * 0.28, y: g.ground - row * S * 0.2, k: Math.pow(0.93, row) };
    });
  }, [n, g, S, a.x, a.w]);

  const clock = api.clock;
  const startAt = useRef<number[]>(Array.from({ length: n }, () => -1));
  const starts = useSharedValue<number[]>(Array.from({ length: n }, () => -1));
  const started = useSharedValue(0);
  const [landed, setLanded] = useState(0);
  const [tapped, setTapped] = useState(false);
  const flying = useRef(false);
  const pending = useRef(0);
  const next = useRef(0);
  const ans = useAnswer(api, step);
  // DEV e2e probe: lambs over the fence
  useEffect(() => report({ landed: `${landed}/${n}` }), [landed, n]);
  // a hand taps the front lamb at the start and whenever the counting waits (Bob 2026-12-09: a hint for every action)
  const handShow = useHint(landed < n && !api.auto, landed, { idleMs: 7000 });

  const launch = () => {
    const i = next.current;
    if (i >= n) return;
    next.current = i + 1;
    flying.current = true;
    const f = 1 + 0.12 * i;
    const now = clock.get();
    startAt.current[i] = now;
    starts.set(startAt.current.slice());
    started.set(i + 1);
    sfx('pick');
    api.later(Math.round(LAND_AT * f * 1000), () => {
      const c = i + 1;
      setLanded(c);
      sfx('count', { n: c });
      tapHaptic();
      api.verbs.stroked((c / n) * 0.9);
      const line = api.say([countLine(c, step.gender ?? 'f')]);
      if (c >= n) line.then(() => api.later(Math.round((T.land + T.walk + T.lie) * f * 1000), () => ans.right().then(() => api.later(300, finish))));
    });
    // the next one may go once this one has landed and walked on a little
    api.later(Math.round((LAND_AT + 0.5) * f * 1000), () => {
      flying.current = false;
      if (pending.current > 0) {
        pending.current--;
        launch();
      }
    });
  };
  const tap = () => {
    setTapped(true);
    if (next.current + pending.current >= n) return;
    if (flying.current) pending.current++;
    else launch();
  };

  // DEV autoplay: one tap per lamb, the gaps growing like the lambs' slowness
  useAutoplay(api, () =>
    Array.from({ length: n }, (_, i) => [i ? Math.round((LAND_AT + 1.6) * (1 + 0.12 * (i - 1)) * 1000) : 1500, () => (api.glow(g.ox + queueX(0), g.oy + g.ground - S * 0.5), tap())] as [number, () => void]),
  );

  useEffect(() => {
    api.verbs.lookAt(g.ox + queueX(0), g.oy + g.ground - S * 0.5);
    // once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fence = useMemo(() => ({ posts: FENCE.posts.map((d) => Skia.Path.MakeFromSVGString(d)!), rails: FENCE.rails.map((d) => Skia.Path.MakeFromSVGString(d)!) }), []);
  const fk = g.fw / 100;
  const queueRight = g.takeoff - S * 0.1;

  return (
    <>
      <Animated.View pointerEvents="none" style={[styles.abs, { left: g.ox, top: g.oy, width: g.w, height: g.h }, fadeStyle]}>
        <Canvas style={StyleSheet.absoluteFill}>
          {/* the far (sleeping) side first, then the fence, then the waiting line and the jumper on top */}
          <Group transform={[{ translateX: g.fx - g.fw / 2 }, { translateY: g.ground - g.fh * 1.02 }, { scaleX: fk }, { scaleY: (g.fh / 100) * 1.02 }]}>
            {fence.posts.map((p, i) => (
              <Group key={`p${i}`}>
                <Path path={p} color={WOOD} />
                <Path path={p} color={INK} style="stroke" strokeWidth={4} strokeJoin="round" />
              </Group>
            ))}
            {fence.rails.map((p, i) => (
              <Group key={`r${i}`}>
                <Path path={p} color={WOOD} />
                <Path path={p} color={INK} style="stroke" strokeWidth={4} strokeJoin="round" />
              </Group>
            ))}
          </Group>
          {Array.from({ length: n }, (_, k) => n - 1 - k).map((i) => (
            <Lamb key={i} i={i} n={n} rig={rigs[i]!} g={g} clock={clock} starts={starts} started={started} queueX={queueX} bed={beds[i]!} follow={api.follow} />
          ))}
        </Canvas>
      </Animated.View>
      {landed < n ? (
        <Pressable
          testID="fence-lamb"
          accessibilityRole="button"
          accessibilityLabel={translate(api.lang, 'a11y.lamb')}
          onPress={tap}
          style={[styles.abs, { left: a.x, top: g.oy + g.ground - S * 1.6, width: Math.max(queueRight - a.x, 122), height: Math.max(S * 1.9, 122) }]}
        >
          <Hint on={!tapped} x={queueX(0) - a.x} y={S * 1.6 - S * 0.5} S={S} />
        </Pressable>
      ) : null}
      {landed < n ? <HandHint show={handShow} from={{ x: g.ox + queueX(0), y: g.oy + g.ground - S * 0.5 }} delay={2000} /> : null}
    </>
  );
}

/** a soft pulsing glow behind the front lamb until the first tap */
function Hint({ on, x, y, S }: { on: boolean; x: number; y: number; S: number }) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.set(on ? withRepeat(withSequence(withTiming(1, { duration: 1100 }), withTiming(0.3, { duration: 1100 })), -1, true) : withTiming(0, { duration: 500 }));
  }, [on, v]);
  const style = useAnimatedStyle(() => ({ opacity: v.get() * 0.8, transform: [{ scale: 1 + 0.05 * v.get() }] }));
  return <Animated.View pointerEvents="none" style={[styles.hint, { left: x - S * 0.75, top: y - S * 0.7, width: S * 1.5, height: S * 1.4, borderRadius: S }, style]} />;
}

interface LambProps {
  i: number;
  n: number;
  rig: Rig;
  g: Geo;
  clock: SharedValue<number>;
  starts: SharedValue<number[]>;
  started: SharedValue<number>;
  queueX: (q: number) => number;
  bed: { x: number; y: number; k: number };
  follow: SharedValue<Look>;
}

/** one lamb: waiting (stepping up as the line moves), its trip over the fence, then asleep on the far side */
function Lamb({ i, n, rig, g, clock, starts, started, queueX, bed, follow }: LambProps) {
  const parts = useMemo(() => rigParts(rig), [rig]);
  const life: Life = useMemo(() => ({ id: `lamb${i}`, slug: rig.slug, life: 0.9, calm: 1, rig: parts }), [i, rig.slug, parts]);
  const qx = useMemo(() => Array.from({ length: n }, (_, q) => queueX(q)), [n, queueX]);
  // the line steps up softly when a lamb leaves it (the queue place, animated)
  const place = useSharedValue(i);
  useAnimatedReaction(
    () => started.get(),
    (s) => {
      const q = Math.max(0, i - s);
      if (q !== place.get() && s <= i) place.set(withTiming(q, { duration: 900 }));
    },
  );
  const { S, ground, takeoff, landing, fh } = g;
  const pose = useDerivedValue(() => {
    const now = clock.get();
    const t0 = starts.get()[i] ?? -1;
    const f = 1 + 0.12 * i;
    const p: Pose = restPose(0, ground, S);
    const v = p.parts;
    let sleep = 0;
    let calm = 1;
    if (t0 < 0) {
      // waiting in the line (a little smaller and higher further back, so the line reads as depth)
      const q = place.get();
      const lo = Math.floor(q);
      const fr = q - lo;
      p.x = qx[Math.min(n - 1, lo)]! + ((qx[Math.min(n - 1, lo + 1)] ?? qx[lo]!) - qx[Math.min(n - 1, lo)]!) * fr;
      const back = Math.min(1, q / 4);
      p.y = ground - S * 0.1 * back;
      p.size = S * (1 - 0.1 * back);
      if (fr > 0.02) {
        // stepping up: a little trot
        const ph = Math.sin(TAU * 1.6 * now);
        p.y -= Math.abs(ph) * S * 0.03;
        v.legL += ph * 18;
        v.legR -= ph * 18;
        calm = 0;
      }
    } else {
      const u = (now - t0) / f;
      calm = 0;
      if (u < T.trot) {
        const e = evenEase(u / T.trot, 0.3);
        p.x = qx[0]! + (takeoff - qx[0]!) * e;
        const ph = Math.sin(TAU * 1.7 * u);
        p.y -= Math.abs(ph) * S * 0.035;
        v.legL += ph * 22;
        v.legR -= ph * 22;
        p.rot += 2;
      } else if (u < T.trot + T.crouch) {
        // anticipation: a crouch, the head down, the eyes on the fence
        const c = Math.sin((Math.PI / 2) * smooth(0, T.crouch * 0.8, u - T.trot));
        p.x = takeoff;
        p.sy *= 1 - 0.12 * c;
        p.sx *= 1 + 0.08 * c;
        v.head += 6 * c;
        v.gazeX = 0.5;
      } else if (u < LAND_AT) {
        const w = (u - T.trot - T.crouch) / T.air;
        p.x = takeoff + (landing - takeoff) * w;
        p.y -= (fh + S * 0.38) * 4 * w * (1 - w);
        // out of the crouch into a stretch along the arc, round at the top, stretching again into the landing
        const out = 1 - smooth(0, 0.15, w);
        const st = 0.08 * Math.abs(1 - 2 * w) * (1 - out) - 0.12 * out;
        p.sy *= 1 + st;
        p.sx *= 1 - st * 0.6;
        p.rot += 10 * (2 * w - 1);
        v.legL += 26 * Math.sin(Math.PI * w);
        v.legR -= 26 * Math.sin(Math.PI * w);
        v.head -= 5 * Math.sin(Math.PI * w);
        v.gazeX = 0.4;
        v.gazeY = 0.3 * w;
        v.joy = w > 0.35 && w < 0.8 ? 1 : 0;
      } else if (u < LAND_AT + T.land) {
        // a soft landing: squash and a wool bounce that settles
        const s = u - LAND_AT;
        p.x = landing;
        const q = 0.12 * smooth(0, 0.05, s) * Math.exp(-s / 0.17) * Math.cos(TAU * 2.1 * s);
        p.sy *= 1 - q;
        p.sx *= 1 + q * 0.8;
        p.rot += 4 * settle(s, 1.4, 0.2);
        v.head += 7 * settle(s - 0.05, 1.4, 0.25);
      } else if (u < LAND_AT + T.land + T.walk) {
        const s = (u - LAND_AT - T.land) / T.walk;
        const e = evenEase(s, 0.35);
        p.x = landing + (bed.x - landing) * e;
        p.y = ground + (bed.y - ground) * e;
        p.size = S * (1 + (bed.k - 1) * e);
        const ph = Math.sin(TAU * 1.4 * (u - LAND_AT - T.land));
        p.y -= Math.abs(ph) * S * 0.025 * (1 - e * 0.5);
        v.legL += ph * 16;
        v.legR -= ph * 16;
        v.sleepy = 0.5 * e;
      } else {
        // lies down and falls asleep: lower, rounder, the head sinking, the eyes closing to ‿
        const s = u - LAND_AT - T.land - T.walk;
        const d = smooth(0, T.lie, s);
        p.x = bed.x;
        p.y = bed.y;
        p.size = S * bed.k;
        p.sy *= 1 - 0.13 * d;
        p.sx *= 1 + 0.06 * d;
        v.head += 7 * d;
        v.legL *= 1 - d;
        v.legR *= 1 - d;
        v.sleepy = 0.5 + 0.5 * d;
        v.blink = Math.max(v.blink, smooth(0.3, T.lie, s));
        v.asleep = s > T.lie ? 1 : 0;
        sleep = smooth(0.5, T.lie + 1, s);
        calm = 1;
      }
    }
    lifeIdle(p, life, now, { calm, sleep });
    applyMood(v, 1);
    p.x = clamp(p.x, -S, g.w + S);
    return p;
  });
  // Edyta watches the lamb on its way over
  useAnimatedReaction(
    () => {
      const t0 = starts.get()[i] ?? -1;
      if (t0 < 0) return null;
      const u = (clock.get() - t0) / (1 + 0.12 * i);
      if (u >= LAND_AT + T.land + T.walk) return null;
      const p = pose.get();
      return { x: g.ox + p.x, y: g.oy + p.y - p.size * 0.5 };
    },
    (now, was) => {
      if (now) follow.set({ x: now.x, y: now.y, on: 1 });
      else if (was) follow.set({ x: 0, y: 0, on: 0 });
    },
  );
  return <Character rig={rig} pose={pose} />;
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  hint: { position: 'absolute', backgroundColor: 'rgba(254, 246, 216, 0.25)', boxShadow: '0px 0px 30px rgba(254, 246, 216, 0.7)' },
});
