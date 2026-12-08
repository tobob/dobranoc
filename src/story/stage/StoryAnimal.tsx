/**
 * The animal of the story on the stage: the library rig, alive (engine: breathing, blinks, glances, weight shift),
 * plus what the story asks of it — look at a card, a happy face (^^), a surprised one, a thinking one, talking
 * (the mouth moves while its line is said), heavy lids while it is stroked, and falling asleep: a big slow yawn,
 * heavy lids, closed eyes ‿ — exactly as the Edyta prototype did. A tucked item lies over its body, under its face.
 *
 * Everything is UI-thread shared values; `useAnimalCtl` gives the JS side small verbs (joy(), lookAt(x, y), …).
 */
import { Group } from 'react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

import { applyMood, Character, gazeTo, lifeIdle, moodEnvelope, restPose, rigParts, smooth, type Life } from '@/engine';

import { BLANKET_H, BLANKET_W, BlanketShape, blanketColor, TUCK_Y } from '../art/blanket';
import { Picture, rigOf } from '../art/Picture';
import type { Pic } from '../types';

export interface AnimalCtl {
  joyAt: SharedValue<number>;
  wowAt: SharedValue<number>;
  thinkAt: SharedValue<number>;
  talkFrom: SharedValue<number>;
  talkUntil: SharedValue<number>;
  sleepAt: SharedValue<number>;
  stroke: SharedValue<number>;
  look: SharedValue<{ x: number; y: number; on: number }>;
  cover: SharedValue<number>;
}

export function useAnimalCtl(): AnimalCtl {
  return {
    joyAt: useSharedValue(-99),
    wowAt: useSharedValue(-99),
    thinkAt: useSharedValue(-99),
    talkFrom: useSharedValue(-99),
    talkUntil: useSharedValue(-99),
    sleepAt: useSharedValue(-1),
    stroke: useSharedValue(0),
    look: useSharedValue({ x: 0, y: 0, on: 0 }),
    cover: useSharedValue(0),
  };
}

/** small verbs for the JS side */
export function animalVerbs(ctl: AnimalCtl, clock: SharedValue<number>) {
  return {
    joy: () => ctl.joyAt.set(clock.get()),
    wow: () => ctl.wowAt.set(clock.get()),
    think: () => ctl.thinkAt.set(clock.get()),
    talk: (seconds: number) => {
      ctl.talkFrom.set(clock.get());
      ctl.talkUntil.set(clock.get() + seconds);
    },
    lookAt: (x: number, y: number) => ctl.look.set({ x, y, on: 1 }),
    lookAway: () => ctl.look.set({ x: 0, y: 0, on: 0 }),
    sleep: () => ctl.sleepAt.set(clock.get()),
    stroked: (k: number) => ctl.stroke.set(withTiming(Math.min(1, k), { duration: 600 })),
    covered: () => ctl.cover.set(withTiming(1, { duration: 500 })),
  };
}
export type AnimalVerbs = ReturnType<typeof animalVerbs>;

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

export function StoryAnimal({ id, pic, x, feet, size, clock, ctl, cover }: Props) {
  const rig = rigOf(pic);
  const reduced = useReducedMotion();
  const parts = useMemo(() => (rig ? rigParts(rig) : {}), [rig]);
  const life: Life = useMemo(() => ({ id, slug: pic, life: reduced ? 0.35 : 1, calm: 1, rig: parts }), [id, pic, reduced, parts]);

  const pose = useDerivedValue(() => {
    const now = clock.get();
    const p = restPose(x, feet, size);
    const v = p.parts;
    const look = ctl.look.get();
    const sleepAt = ctl.sleepAt.get();
    if (look.on && sleepAt < 0) {
      const g = gazeTo(look.x - x, look.y - (feet - size * 0.45), size);
      v.gazeX = g.x;
      v.gazeY = g.y;
    }
    v.joy = Math.max(v.joy, moodEnvelope(now - ctl.joyAt.get(), 1.4));
    v.wow = Math.max(v.wow, moodEnvelope(now - ctl.wowAt.get(), 0.9));
    v.think = Math.max(v.think, moodEnvelope(now - ctl.thinkAt.get(), 1.5));
    const tf = ctl.talkFrom.get();
    const tu = ctl.talkUntil.get();
    if (now > tf && now < tu) {
      const u = now - tf;
      const env = Math.min(1, u / 0.15, (tu - now) / 0.15);
      v.mouth = Math.max(v.mouth, env * (0.18 + 0.32 * Math.abs(Math.sin(Math.PI * 3.1 * u)) * (0.7 + 0.3 * Math.sin(Math.PI * 1.3 * u))));
      v.mouthW = 0.5 + 0.3 * Math.sin(Math.PI * 2.3 * u);
    }
    v.sleepy = Math.max(v.sleepy, 0.55 * ctl.stroke.get());
    if (sleepAt >= 0) {
      const s = now - sleepAt;
      // a big, slow yawn: the mouth opens round, the head tips back a little, a stretch up
      const yu = (s - 0.4) / 1.9;
      if (yu > 0 && yu < 1) {
        const e = Math.sin(Math.PI * yu);
        v.mouth = Math.max(v.mouth, 0.95 * e);
        v.mouthW = 0.15;
        v.head -= 4 * e;
        p.sy *= 1 + 0.025 * e;
      }
      v.sleepy = Math.max(v.sleepy, smooth(1.6, 2.8, s));
      v.asleep = smooth(3.2, 3.4, s);
      v.gazeY = 0.25 * v.sleepy;
    }
    lifeIdle(p, life, now);
    applyMood(v, 1);
    return p;
  });

  const under = cover ? (
    cover.pic.prop === 'blanket' ? (
      <Group transform={[{ translateX: 50 - BLANKET_W / 2 }, { translateY: TUCK_Y - BLANKET_H / 2 }]}>
        <BlanketShape c={blanketColor(cover.chosen ?? cover.pic.color ?? '#F29BB8')} opacity={ctl.cover} />
      </Group>
    ) : (
      <Group opacity={ctl.cover}>
        <Picture pic={cover.pic} x={18} y={48} size={64} clock={clock} life={0} />
      </Group>
    )
  ) : null;

  if (rig) return <Character rig={rig} pose={pose} beforeHead={under} winged={pic === 'owl' || pic === 'bee' || pic === 'butterfly'} />;
  // no rig (an SVG-only or missing picture): it still breathes; a cover lies over it
  return (
    <Group>
      <Picture pic={{ key: pic, slug: pic }} x={x - size / 2} y={feet - size} size={size} clock={clock} id={id} />
      {under ? <Group transform={[{ translateX: x - size / 2 }, { translateY: feet - size }, { scale: size / 100 }]}>{under}</Group> : null}
    </Group>
  );
}
