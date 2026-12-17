/**
 * The animal of the story on the stage: the library rig, alive (engine: breathing, blinks, glances, weight shifts,
 * tail and wings), plus what the story asks of it, acted with anticipation, follow-through and gentle squash
 * (engine acting.ts): it walks, hops or flies in; a happy bounce (^^), a curious head tilt, a "hmm" think, talking,
 * heavy lids while it is stroked, and falling asleep — a real yawn with the head going back, slow eyelids, the head
 * sinking and slow sleeping breaths. Its eyes (and a little its head) follow a dragged card or a finger.
 * A tucked item lies over its body, under its face. A picture without a rig moves the same way as a whole.
 *
 * Everything is UI-thread shared values; `useAnimalCtl` gives the JS side small verbs (joy(), lookAt(x, y), …).
 */
import { Group } from 'react-native-skia';
import { useMemo, type ReactNode } from 'react';
import { useAnimatedReaction, useDerivedValue, useReducedMotion, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { withTiming } from '@/engine/anim';

import { scheduleOnRN } from 'react-native-worklets';

import { anchorsOf, DEFAULT_BODY, type RigAnchors } from '@/art/anchors';
import { sfx } from '@/audio';
import {
  applyMood,
  Character,
  curiousTilt,
  facingOf,
  fallAsleep,
  gaitOf,
  gazeTo,
  happyHop,
  lifeIdle,
  moodEnvelope,
  restPose,
  rigJoints,
  rigParts,
  partNodes,
  unionBox,
  SLEEP_T,
  thinkHmm,
  travel,
  travelDur,
  wakeUp,
  waveHello,
  wiggle,
  WINGS,
  type Gait,
  type Life,
  type Pose,
  type Rig,
  type RigSet,
} from '@/engine';

import { BLANKET_H, BLANKET_W, BlanketShape, blanketColor } from '../art/blanket';
import { HAY_H, HAY_W, HayPile, hayBox } from '../art/hayPile';
import { Picture, rigOf } from '../art/Picture';
import { ScarfWrap } from '../art/scarf';
import type { Pic } from '../types';

const warnOnce = { done: false };
/** a pose worklet must never take the canvas down: on an error the animal just stands still (DEV says why) */
const poseError = (m: string) => {
  if (__DEV__ && !warnOnce.done) {
    warnOnce.done = true;
    console.warn('StoryAnimal pose: ' + m);
  }
};

/** a point the animal looks at (screen points); `on` 0/1 */
export interface Look {
  x: number;
  y: number;
  on: number;
}

/** a trip in or out: from `at` (clock seconds); the distances to get off screen on the left and on the right */
export interface Trip {
  at: number;
  arrive: number;
  left: number;
  right: number;
  /** 1: a leave that stays in sight where it ends (hiding behind a stone on the stage) */
  stay?: number;
}

export interface AnimalCtl {
  joyAt: SharedValue<number>;
  wowAt: SharedValue<number>;
  thinkAt: SharedValue<number>;
  tiltAt: SharedValue<number>;
  /** a hello wave (paw, wing, fin, front leg, tail or the whole body — the picture's anchors say which) */
  waveAt: SharedValue<number>;
  /** a touched part answering (wiggle): when and which (`touch` part name) */
  wiggle: SharedValue<{ at: number; part: string }>;
  talkFrom: SharedValue<number>;
  talkUntil: SharedValue<number>;
  /** −1 = awake; else the clock time it began falling asleep (a negative time = asleep long ago) */
  sleepAt: SharedValue<number>;
  stroke: SharedValue<number>;
  /** where the story wants it to look (lookAt) */
  look: SharedValue<Look>;
  /** a card being dragged (written on the UI thread by the card's pan) — wins over `look` */
  follow: SharedValue<Look>;
  /** the last touch: looked at for a moment */
  touch: SharedValue<{ x: number; y: number; at: number }>;
  trip: SharedValue<Trip>;
  cover: SharedValue<number>;
}

const PENDING = 1e9;

/** `arrive`: the animal starts off screen and walks in when `enter()` is called (distances to each edge) */
export function useAnimalCtl(arrive?: { left: number; right: number }): AnimalCtl {
  return {
    joyAt: useSharedValue(-99),
    wowAt: useSharedValue(-99),
    thinkAt: useSharedValue(-99),
    tiltAt: useSharedValue(-99),
    waveAt: useSharedValue(-99),
    wiggle: useSharedValue({ at: -99, part: 'body' }),
    talkFrom: useSharedValue(-99),
    talkUntil: useSharedValue(-99),
    sleepAt: useSharedValue(-1),
    stroke: useSharedValue(0),
    look: useSharedValue({ x: 0, y: 0, on: 0 }),
    follow: useSharedValue({ x: 0, y: 0, on: 0 }),
    touch: useSharedValue({ x: 0, y: 0, at: -99 }),
    trip: useSharedValue<Trip>(arrive ? { at: PENDING, arrive: 1, left: arrive.left, right: arrive.right } : { at: -99, arrive: 1, left: 0, right: 0 }),
    cover: useSharedValue(0),
  };
}

/** small verbs for the JS side */
export function animalVerbs(ctl: AnimalCtl, clock: SharedValue<number>) {
  return {
    /** a happy face and a little bounce */
    joy: () => ctl.joyAt.set(clock.get()),
    /** surprise: big eyes and a curious head tilt */
    wow: () => {
      ctl.wowAt.set(clock.get());
      ctl.tiltAt.set(clock.get());
    },
    /** a curious head tilt only (something was picked up) */
    curious: () => {
      if (clock.get() - ctl.tiltAt.get() > 1.6) ctl.tiltAt.set(clock.get());
    },
    /** waves hello with a paw (wing, fin, front leg; a tail wag or a happy sway when it has none) */
    wave: () => {
      if (clock.get() - ctl.waveAt.get() > 2) ctl.waveAt.set(clock.get());
    },
    /** the touched part answers: tail swish, ear flick, nose twitch + tiny sneeze, wing/paw flap, beak, head, body */
    wiggle: (part: string) => ctl.wiggle.set({ at: clock.get(), part }),
    /** "hmm…": thinking face, a lean back and a slow sway */
    think: () => ctl.thinkAt.set(clock.get()),
    talk: (seconds: number) => {
      ctl.talkFrom.set(clock.get());
      ctl.talkUntil.set(clock.get() + seconds);
    },
    lookAt: (x: number, y: number) => ctl.look.set({ x, y, on: 1 }),
    lookAway: () => ctl.look.set({ x: 0, y: 0, on: 0 }),
    /** a glance at a touch */
    touched: (x: number, y: number) => ctl.touch.set({ x, y, at: clock.get() }),
    /** walk / hop / fly in (needs `arrive` on useAnimalCtl, or the distances here) */
    enter: (dist?: { left: number; right: number }) => {
      const t = ctl.trip.get();
      ctl.trip.set({
        at: clock.get(),
        arrive: 1,
        left: dist?.left ?? t.left,
        right: dist?.right ?? t.right,
      });
    },
    /** walk / hop / fly out, head first */
    leave: (dist?: { left: number; right: number }) => {
      const t = ctl.trip.get();
      ctl.trip.set({
        at: clock.get(),
        arrive: 0,
        left: dist?.left ?? t.left,
        right: dist?.right ?? t.right,
      });
    },
    /** a yawn, slow eyelids, the head sinks; slow sleeping breaths */
    sleep: () => {
      ctl.sleepAt.set(clock.get());
      setTimeout(() => sfx('yawn'), SLEEP_T.mouth * 1000);
      setTimeout(() => sfx('sleep'), SLEEP_T.closed * 1000);
    },
    stroked: (k: number) => ctl.stroke.set(withTiming(Math.min(1, k), { duration: 900 })),
    covered: () => ctl.cover.set(withTiming(1, { duration: 500 })),
  };
}
export type AnimalVerbs = ReturnType<typeof animalVerbs>;

/** how long the animal takes to arrive (seconds, its settle included), for the script to wait */
export function arrivalTime(pic: string, size: number, dist: number): number {
  const rig = rigOf(pic);
  const gait = gaitOf(rig ? rigParts(rig) : {}, !!WINGS[pic]);
  return travelDur(dist, size, gait) + 0.6;
}

interface Props {
  id: string;
  pic: string;
  x: number;
  feet: number;
  size: number;
  clock: SharedValue<number>;
  ctl: AnimalCtl;
  /** the tucked item (blanket in its colour, or any picture) */
  cover: { pic: Pic; chosen?: string } | null;
}

/** smoothed attention, kept between frames: eyes fast (a saccade), the head slow */
interface Seen {
  gx: number;
  gy: number;
  head: number;
  on: number;
  /** clock time the animal woke up (sleep ended) */
  wokeAt: number;
  wasAsleep: number;
}

interface PoseArgs {
  x: number;
  feet: number;
  size: number;
  facing: 1 | -1;
  gait: Gait;
  parts: RigSet;
  life: Life;
  act: number;
  ctl: AnimalCtl;
  seen: Seen;
  /** the part that waves and its lift (degrees, signed so it rises) */
  wave: { part: string; lift: number };
  mouthMax: number;
  winged: boolean;
}

/** the animal's pose at `now`: rest → the trip → attention → reactions → sleep → idle life → the face */
function animalPose(now: number, a: PoseArgs): Pose {
  'worklet';
  const { x, feet, size, facing, gait, parts, life, act, ctl, seen, wave } = a;
  const p: Pose = restPose(x, feet, size);
  const v = p.parts;
  const at = seen;
  // the trip in or out (head first: it comes from behind its back and leaves the way it looks)
  const trip = ctl.trip.get();
  let moving = 0;
  if (trip.at > -50) {
    const arrive = trip.arrive > 0;
    const dist = arrive ? (facing > 0 ? trip.left : trip.right) : facing > 0 ? trip.right : trip.left;
    const dx = facing * dist;
    const dur = travelDur(dist, size, gait);
    moving = travel(p, trip.at >= PENDING ? -1 : now - trip.at, dur, dx, arrive, gait, parts, !!trip.stay);
    if (trip.at >= PENDING) moving = 1;
    if (moving) {
      v.gazeX = 0.35 * facing;
      v.gazeY = 0.1;
    }
  }
  if (!p.visible) return p;
  // attention: eyes and a little of the head and body towards what it watches
  if (at.on > 0.01 && !moving) {
    v.gazeX = at.gx * at.on;
    v.gazeY = at.gy * at.on;
    if (parts.head) v.head += at.head * at.on;
    // ears perk up towards what it watches
    v.earL = (v.earL ?? 0) - 7 * at.on;
    v.earR = (v.earR ?? 0) - 7 * at.on;
    p.rot += at.head * 0.15 * at.on;
  }
  // reactions
  const joyL = now - ctl.joyAt.get();
  v.joy = Math.max(v.joy, moodEnvelope(joyL, 1.4));
  happyHop(p, joyL, parts, act);
  const wowL = now - ctl.wowAt.get();
  v.wow = Math.max(v.wow, moodEnvelope(wowL, 0.9));
  curiousTilt(p, now - ctl.tiltAt.get(), parts, at.gx * facing >= 0 ? 1 : -1, act);
  waveHello(p, now - ctl.waveAt.get(), parts, wave.part, wave.lift, act);
  const wg = ctl.wiggle.get();
  // "touch my wing, I'll wave": a touched wing waves goodnight (the waving part is that wing), not a small flutter
  if (wg.part === 'wing' && (wave.part === 'armL' || wave.part === 'armR')) waveHello(p, now - wg.at, parts, wave.part, wave.lift, act);
  else wiggle(p, now - wg.at, parts, wg.part, a.winged, act);
  const thinkL = now - ctl.thinkAt.get();
  v.think = Math.max(v.think, moodEnvelope(thinkL, 1.8));
  thinkHmm(p, thinkL, parts, 1, act);
  const tf = ctl.talkFrom.get();
  const tu = ctl.talkUntil.get();
  if (now > tf && now < tu) {
    const u = now - tf;
    const env = Math.min(1, u / 0.15, (tu - now) / 0.15);
    v.mouth = Math.max(v.mouth, env * (0.18 + 0.32 * Math.abs(Math.sin(Math.PI * 3.1 * u)) * (0.7 + 0.3 * Math.sin(Math.PI * 1.3 * u))));
    v.mouthW = 0.5 + 0.3 * Math.sin(Math.PI * 2.3 * u);
    // a talking head nods along a little
    if (parts.head) v.head += 1.5 * Math.sin(Math.PI * 1.7 * u) * env;
  }
  const st = ctl.stroke.get();
  v.sleepy = Math.max(v.sleepy, 0.55 * st);
  if (st > 0) {
    p.rot += 1.2 * st * Math.sin(now * 1.3); // leans into the hand, slowly
    v.earL = (v.earL ?? 0) + 12 * st;
    v.earR = (v.earR ?? 0) + 12 * st;
  }
  const sleepAt = ctl.sleepAt.get();
  let sleep = 0;
  if (sleepAt !== -1) sleep = fallAsleep(p, now - sleepAt, parts, act);
  else wakeUp(p, now - at.wokeAt, parts);
  lifeIdle(p, life, now, { calm: moving ? 0 : 1, sleep });
  applyMood(v, 1);
  if (v.mouth > a.mouthMax) v.mouth = a.mouthMax;
  return p;
}

export function StoryAnimal({ id, pic, x, feet, size, clock, ctl, cover }: Props) {
  const rig = rigOf(pic);
  const reduced = useReducedMotion();
  const parts = useMemo(() => (rig ? rigParts(rig) : {}), [rig]);
  const winged = pic === 'owl' || pic === 'bee' || pic === 'butterfly';
  const facing = useMemo(() => facingOf(rig), [rig]);
  const gait = useMemo(() => gaitOf(parts, !!WINGS[pic] || winged), [parts, pic, winged]);
  const life: Life = useMemo(() => ({ id, slug: pic, life: reduced ? 0.35 : 1, calm: 1, rig: parts }), [id, pic, reduced, parts]);
  const act = reduced ? 0.5 : 1;
  const anchors = useMemo(() => anchorsOf(pic), [pic]);
  const wave = useMemo(() => waveOf(rig, anchors, parts, facing), [rig, anchors, parts, facing]);
  const kind = cover ? coverKind(cover.pic, anchors) : null;
  const hide = kind ? anchors.hide?.[kind === 'scarf' ? 'scarf' : 'blanket'] : undefined;

  const seen = useSharedValue<Seen>({
    gx: 0,
    gy: 0,
    head: 0,
    on: 0,
    wokeAt: -99,
    wasAsleep: 0,
  });
  const headY = feet - size * 0.45;
  // stepped with the evening clock (every frame), so it needs no frame callback of its own
  useAnimatedReaction(
    () => clock.get(),
    (now, before) => {
      const dt = Math.min(0.05, Math.max(0, now - (before ?? now)));
      const asleep = ctl.sleepAt.get() !== -1;
      const fo = ctl.follow.get();
      const lo = ctl.look.get();
      const to = ctl.touch.get();
      let tx = 0;
      let ty = 0;
      let on = 0;
      if (!asleep) {
        if (fo.on) {
          tx = fo.x;
          ty = fo.y;
          on = 1;
        } else if (now - to.at < 1.6 && now >= to.at) {
          tx = to.x;
          ty = to.y;
          on = 1;
        } else if (lo.on) {
          tx = lo.x;
          ty = lo.y;
          on = 1;
        }
      }
      const s = seen.get();
      const g = on ? gazeTo(tx - x, ty - headY, size) : { x: 0, y: 0 };
      const eye = 1 - Math.exp(-dt / 0.07);
      const slow = 1 - Math.exp(-dt / 0.4);
      const k = 1 - Math.exp(-dt / 0.25);
      const woke = s.wasAsleep && !asleep;
      seen.set({
        gx: s.gx + (g.x - s.gx) * eye,
        gy: s.gy + (g.y - s.gy) * eye,
        head: s.head + (g.x * 6 + g.y * 2 - s.head) * slow,
        on: s.on + (on - s.on) * k,
        wokeAt: woke ? now : s.wokeAt,
        wasAsleep: asleep ? 1 : 0,
      });
    },
  );

  const pose = useDerivedValue(() => {
    try {
      return animalPose(clock.get(), { x, feet, size, facing, gait, parts, life, act, ctl, seen: seen.get(), wave, mouthMax: anchors.mouthMax ?? 1, winged });
    } catch (e) {
      scheduleOnRN(poseError, String((e as Error).message));
      return restPose(x, feet, size);
    }
  });

  const worn = cover ? <Cover cover={cover} anchors={anchors} clock={clock} opacity={ctl.cover} /> : null;
  // a scarf on a bird goes over the bottom of its head; everything else lies under the face
  const overHead = kind === 'scarf' && anchors.neck?.over ? worn : null;
  const onTop = kind === 'item' && anchors.lap?.top ? worn : null;
  // a leaf lying flat on the ground under a hedgehog (Bob, 2026-12-17): under the whole picture
  const underAll = kind === 'item' && anchors.lap?.under ? worn : null;
  const under = overHead || onTop || underAll ? null : worn;

  if (rig) return <Character rig={rig} pose={pose} beforeHead={under} overHead={overHead} onTop={onTop} underAll={underAll} winged={winged} anchors={anchors} hide={hide} />;
  return <WholeBody pic={pic} pose={pose} clock={clock} under={worn} />;
}

/** no rig (an SVG-only or missing picture): the whole picture moves with the pose — breath, sway, hops, the trip */
function WholeBody({ pic, pose, clock, under }: { pic: string; pose: SharedValue<Pose>; clock: SharedValue<number>; under: ReactNode }) {
  const transform = useDerivedValue(() => {
    const p = pose.get();
    const k = p.size / 100;
    return [
      { translateX: p.x },
      { translateY: p.y },
      { rotate: (p.rot * Math.PI) / 180 },
      { scaleX: p.face * p.sx * k },
      { scaleY: p.sy * k },
      { translateX: -50 },
      { translateY: -100 },
    ];
  });
  const opacity = useDerivedValue(() => (pose.get().visible ? pose.get().opacity : 0));
  return (
    <Group transform={transform} opacity={opacity}>
      <Picture pic={{ key: pic, slug: pic }} x={0} y={0} size={100} clock={clock} life={0} />
      {under}
    </Group>
  );
}

type CoverKind = 'blanket' | 'scarf' | 'item' | 'hay';
/** a library blanket picture (the picnic blanket) is worn like a blanket too: over the whole lower body, not on the lap
 * (Bob 2026-12-17: a blanket covers the whole lower body, no legs sticking out) */
const isBlanketPicture = (p: Pic): boolean => /^koc(-|$)|blanket/.test(p.slug ?? '');
const coverKind = (p: Pic, an?: RigAnchors): CoverKind =>
  p.slug === 'hay' && an?.nest ? 'hay' : p.prop === 'blanket' || isBlanketPicture(p) ? 'blanket' : /szalik|scarf/.test(p.slug ?? p.key) ? 'scarf' : 'item';
/** where the cloth lies inside a blanket picture's 100-unit box (the picnic blanket: 84 × 57 around (50, 51.5)) */
const BLANKET_PIC = { x: 50, y: 51.5, w: 84, h: 57 };

/**
 * A tucked thing on the animal, in its own 100-unit box (drawn under its head, breathing with it), placed by the
 * picture's anchors (src/art/anchors.ts): a blanket over the body, a scarf wrapped round the neck, anything else
 * (a leaf, a cloud) lying on its lap or back at the anchor's size and tilt.
 */
function Cover({ cover, anchors, clock, opacity }: { cover: { pic: Pic; chosen?: string }; anchors: RigAnchors; clock: SharedValue<number>; opacity: SharedValue<number> }) {
  const kind = coverKind(cover.pic, anchors);
  if (kind === 'hay') {
    // hay becomes a soft heap the animal sits in, only the head above it (Bob, 2026-12-17)
    const h = hayBox(anchors.body ?? DEFAULT_BODY);
    return (
      <Group transform={[{ translateX: h.x }, { translateY: h.y }, { scaleX: h.w / HAY_W }, { scaleY: h.h / HAY_H }]}>
        <HayPile opacity={opacity} />
      </Group>
    );
  }
  if (kind === 'scarf' && anchors.neck) return <ScarfWrap a={anchors.neck} opacity={opacity} />;
  if (kind === 'blanket' || (kind === 'scarf' && !anchors.lap)) {
    const b = anchors.body ?? DEFAULT_BODY;
    if (isBlanketPicture(cover.pic)) {
      // the library picture stretched over the same box as the drawn blanket, so it covers the body the same way
      return (
        <Group opacity={opacity} transform={[{ translateX: b.x }, { translateY: b.y }, { rotate: ((b.rot ?? 0) * Math.PI) / 180 }, { scaleX: b.w / BLANKET_PIC.w }, { scaleY: b.h / BLANKET_PIC.h }, { translateX: -BLANKET_PIC.x }, { translateY: -BLANKET_PIC.y }]}>
          <Picture pic={cover.pic} x={0} y={0} size={100} clock={clock} life={0} chosen={cover.chosen} />
        </Group>
      );
    }
    return (
      <Group transform={[{ translateX: b.x }, { translateY: b.y }, { rotate: ((b.rot ?? 0) * Math.PI) / 180 }, { scaleX: b.w / BLANKET_W }, { scaleY: b.h / BLANKET_H }, { translateX: -BLANKET_W / 2 }, { translateY: -BLANKET_H / 2 }]}>
        <BlanketShape c={blanketColor(cover.chosen ?? cover.pic.color ?? '#F29BB8')} opacity={opacity} />
      </Group>
    );
  }
  const l = anchors.lap ?? { x: 50, y: 80, size: 64 };
  return (
    <Group opacity={opacity} transform={[{ translateX: l.x }, { translateY: l.y }, { scaleY: l.flat ?? 1 }, { rotate: ((l.rot ?? 0) * Math.PI) / 180 }]}>
      <Picture pic={cover.pic} x={-l.size / 2} y={-l.size / 2} size={l.size} clock={clock} life={0} chosen={cover.chosen} />
    </Group>
  );
}

/**
 * Where a tucked thing lands on the animal (screen points) and how big its card is there (the size of the card's
 * 100-unit picture box), so the flying card ends exactly where the worn prop appears. `a` = the stage's animal box.
 */
export function coverSpot(pic: string, item: Pic, a: { x: number; feet: number; size: number }): { x: number; y: number; box: number } {
  const an = anchorsOf(pic);
  const k = a.size / 100;
  const at = (px: number, py: number) => ({ x: a.x + (px - 50) * k, y: a.feet + (py - 100) * k });
  const kind = coverKind(item, an);
  if (kind === 'scarf' && an.neck) return { ...at(an.neck.x, an.neck.y + an.neck.h * 0.6), box: (an.neck.w * k) / 0.8 };
  if (kind === 'hay') {
    const h = hayBox(an.body ?? DEFAULT_BODY);
    return { ...at(h.x + h.w / 2, h.y + h.h / 2), box: (h.w * k) / 0.946 };
  }
  if (kind === 'blanket' || (kind === 'scarf' && !an.lap)) {
    const b = an.body ?? DEFAULT_BODY;
    return { ...at(b.x, b.y), box: (b.w * k) / 0.946 };
  }
  const l = an.lap ?? { x: 50, y: 80, size: 64 };
  return { ...at(l.x, l.y), box: l.size * k };
}

/** which part waves and how far, signed so it rises (the turn that lifts the part's far end) */
function waveOf(rig: Rig | null, an: RigAnchors, parts: RigSet, facing: 1 | -1): { part: string; lift: number } {
  const want = an.wave ?? (parts.armR ? { part: 'armR' as const, lift: 90 } : parts.armL ? { part: 'armL' as const, lift: 90 } : parts.tail ? { part: 'tail' as const, lift: 24 } : { part: 'body' as const, lift: 1 });
  if (!rig || want.part === 'body' || want.part === 'tail' || !parts[want.part]) return parts[want.part] || want.part === 'body' ? want : { part: 'body', lift: 1 };
  const joint = rigJoints(rig, an)[want.part];
  const box = unionBox(partNodes(rig, want.part).map((n) => n.box!).filter(Boolean));
  if (!joint || !box) return want;
  const vx = box.x + box.width / 2 - joint[0];
  const right = want.part.endsWith('R');
  const sign = Math.abs(vx) > 1.5 ? -Math.sign(vx) : want.part.startsWith('leg') ? -facing : right ? -1 : 1;
  return { part: want.part, lift: sign * want.lift };
}
