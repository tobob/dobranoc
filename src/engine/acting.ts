/**
 * Acting: the reactions and moves a character makes on top of its idle life — the app's take on the channel's
 * `LAYER_ANIMS` (pastelki frontend/src/video/anims.ts: `walk`, `hop`, `jump` landing, `nod`, `lean`, `settle`),
 * written as pure worklets of "seconds since it started" so a scene only stores when something began.
 *
 * Every move follows the same principles, always slow and calm (a bedtime app, Bob 2026-12-08):
 *   - anticipation: a small move the other way first (a crouch before a hop, a breath in before a yawn);
 *   - follow-through: the body arrives, the head and tail a moment later, and everything settles with a heavily
 *     damped wobble (`settle`, never more than one visible swing);
 *   - gentle squash and stretch: volume kept (sx goes the other way, ~0.7 ×), at most 7 %.
 * A picture without parts (no head, no tail) gets the same move on the whole body (lean, tilt, squash).
 *
 * Order in a scene: restPose → travel → reactions → lifeIdle → applyMood.
 *
 * Worklets capture the functions they call when the module runs: define a helper above its first user.
 */
import { clamp, smooth, springEase } from './ease';
import type { Pose } from './life';
import type { Rig } from './rig';
import { partNodes, unionBox } from './rig';

const TAU = Math.PI * 2;

/** which parts a picture has (rigParts) */
export type RigSet = Record<string, boolean>;

/** a damped wobble after an arrival (anims.ts `settle`): 0 at u = 0, dies out over a few `tau` */
export function settle(u: number, hz = 1.6, tau = 0.2): number {
  'worklet';
  return u <= 0 ? 0 : Math.exp(-u / tau) * Math.sin(TAU * hz * u);
}

/** 0 → 1 → 0 over `dur` with eased edges of `e` seconds (anims.ts `edge`) */
export function edge(local: number, dur: number, e = 0.35): number {
  'worklet';
  if (local <= 0 || local >= dur) return 0;
  const w = Math.max(0.01, Math.min(e, dur / 2));
  return smooth(0, 1, Math.min(local, dur - local) / w);
}

/** both ears by `deg` (positive droops outwards, negative perks up), `lag` = the right ear a beat later */
function ears(s: Pose, degL: number, degR: number): void {
  'worklet';
  s.parts.earL = (s.parts.earL ?? 0) + degL;
  s.parts.earR = (s.parts.earR ?? 0) + degR;
}

/** squash (q > 0) or stretch (q < 0) from the feet, keeping the volume */
function squash(s: Pose, q: number): void {
  'worklet';
  s.sy *= 1 - q;
  s.sx *= 1 + q * 0.7;
}

/**
 * Which way the picture is drawn: 1 = looking right (or straight at us), −1 = left. From where the head (or the eyes)
 * sits in the 100-unit box: a head right of the middle looks right. Used so an animal walks in head first.
 */
export function facingOf(rig: Rig | null): 1 | -1 {
  if (!rig) return 1;
  const b = unionBox(partNodes(rig, 'head').map((n) => n.box!).filter(Boolean)) ?? unionBox(partNodes(rig, 'eyes').map((n) => n.box!).filter(Boolean));
  const body = rig.root.box;
  if (!b || !body) return 1;
  const mid = body.x + body.width / 2;
  return b.x + b.width / 2 < mid - body.width * 0.08 ? -1 : 1;
}

// ── reactions ───────────────────────────────────────────────────────────────────────────────────────────────

/** how long a happy bounce lasts, its settle included */
export const HOP_DUR = 1.5;

/**
 * A happy bounce (anims.ts `hop`, softer): a crouch (anticipation), up with a little stretch, a soft landing squash
 * that settles; the head dips in the crouch and lags behind in the air, the tail lifts, wings open a little.
 */
export function happyHop(s: Pose, local: number, rig: RigSet, k = 1): void {
  'worklet';
  if (local <= 0 || local >= HOP_DUR || k <= 0) return;
  const C = 0.26; // crouch until
  const L = 0.7; // lands at
  const h = 0.06 * s.size * k;
  let q = 0;
  let head = 0;
  if (local < C) {
    const c = smooth(0, C, local);
    q = 0.065 * c;
    head = 4 * c;
    ears(s, -6 * c * k, -6 * c * k);
  } else if (local < L) {
    const v = (local - C) / (L - C);
    s.y -= h * 4 * v * (1 - v);
    // released out of the crouch into a little stretch, round again by the landing (continuous at both ends)
    const out = 1 - smooth(0, 0.18, v);
    q = 0.065 * out * out - 0.04 * Math.sin(Math.PI * v) * (1 - out);
    head = 4 * (1 - smooth(0, 0.3, v)) - 5 * Math.sin(Math.PI * v);
    // the ears lag behind the jump: down while going up, up while coming down
    const e = 10 * Math.sin(Math.PI * v - 0.5) * k;
    ears(s, e, e);
    if (rig.tail) s.parts.tail -= 12 * Math.sin(Math.PI * v) * k;
    if (rig.armL || rig.armR) {
      const a = 10 * Math.sin(Math.PI * v) * k;
      s.parts.armL -= a;
      s.parts.armR += a;
    }
  } else {
    const u = local - L;
    // a soft landing: the squash comes in over 70 ms and settles with one damped swing
    q = 0.055 * smooth(0, 0.07, u) * Math.exp(-u / 0.22) * Math.cos(TAU * 1.1 * u);
    head = 6 * settle(u, 1.1, 0.25);
    ears(s, 12 * settle(u, 1.4, 0.3) * k, 12 * settle(u - 0.06, 1.4, 0.3) * k);
  }
  squash(s, q * k);
  if (rig.head) s.parts.head += head * k;
  else s.rot += head * 0.25 * k;
}

export const TILT_DUR = 2.4;

/**
 * Curious head tilt (a cocked head, "ooh?"): a tiny dip the other way, then the head tips over with one damped
 * swing, holds, and comes back slowly; the body leans after it a little. No head part: the whole body tilts.
 */
export function curiousTilt(s: Pose, local: number, rig: RigSet, side: 1 | -1 = 1, k = 1): void {
  'worklet';
  if (local <= 0 || local >= TILT_DUR || k <= 0) return;
  const back = TILT_DUR - 0.8;
  let v: number;
  if (local < 0.16) v = -0.15 * Math.sin((Math.PI * local) / 0.16);
  else if (local < back) v = springEase((local - 0.16) / 0.9, 0.62, 1.1);
  else v = 1 - smooth(back, TILT_DUR, local);
  const deg = 9 * v * side * k;
  if (rig.head) {
    s.parts.head -= deg;
    s.rot -= deg * 0.18;
  } else s.rot -= deg * 0.4;
  s.parts.gazeY -= 0.15 * Math.max(0, v) * k;
  // the ear on the high side perks up, the other one a little
  const up = -10 * Math.max(0, v) * k;
  if (side > 0) ears(s, up * 0.4, up);
  else ears(s, up, up * 0.4);
  // a tiny lift: perked up
  s.sy *= 1 + 0.015 * Math.max(0, v) * k;
}

export const THINK_DUR = 2.8;

/**
 * "Hmm…" thinking: a small breath in (stretch up), the weight goes back on the heels, the head tips up and aside and
 * sways slowly once, then everything comes back. The face (applyMood `think`) looks up-aside at the same time.
 */
export function thinkHmm(s: Pose, local: number, rig: RigSet, side: 1 | -1 = 1, k = 1): void {
  'worklet';
  if (local <= 0 || local >= THINK_DUR || k <= 0) return;
  const e = edge(local, THINK_DUR, 0.7);
  const sway = Math.sin(TAU * 0.4 * Math.max(0, local - 0.5)) * smooth(0.5, 1.1, local);
  s.rot += (-1.6 * e + 0.7 * sway * e) * side * k;
  s.x -= s.size * 0.008 * e * side * k;
  s.sy *= 1 + 0.018 * e * k;
  s.sx *= 1 - 0.008 * e * k;
  if (rig.head) s.parts.head += (6 * e + 2.5 * sway * e) * side * k;
  if (rig.tail) s.parts.tail += 6 * sway * e * k;
  ears(s, 5 * e * k + 3 * sway * e * k, 5 * e * k - 3 * sway * e * k);
}

export const WAVE_DUR = 2.6;

/**
 * Waving hello (Bob 2026-12-10: every main character can wave): the arm — or the wing, the fin, a front leg — dips a
 * little (anticipation), lifts out and up from its joint, waves two and a half times, and comes back down with one
 * damped swing. The head tilts towards it, the body leans a touch the other way and stretches up, the ears perk.
 * `part` = which part waves (anchors.ts), `lift` = degrees, signed so the part rises (StoryAnimal works it out).
 * No limb: the tail wags wide ('tail'), or the whole body sways from the feet ('body').
 */
export function waveHello(s: Pose, local: number, rig: RigSet, part: string, lift: number, k = 1): void {
  'worklet';
  if (local <= 0 || local >= WAVE_DUR || k <= 0) return;
  const v = s.parts;
  const side = lift >= 0 ? 1 : -1;
  // 0 … 1 raised: a dip, up by 0.75 s, held while waving, down from 2.0 s with a settle
  let up: number;
  if (local < 0.25) up = -0.08 * Math.sin((Math.PI * local) / 0.25);
  else if (local < 2.0) up = smooth(0.25, 0.8, local);
  else up = 1 - smooth(2.0, 2.45, local) + 0.06 * settle(local - 2.45, 1.4, 0.12);
  const wav = Math.sin(TAU * 2.1 * Math.max(0, local - 0.7)) * smooth(0.7, 0.95, local) * (1 - smooth(1.8, 2.05, local));
  const amp = Math.min(20, Math.abs(lift) * 0.35);
  if (part === 'body') {
    s.rot += 4.5 * wav * k;
    squash(s, -0.02 * Math.max(0, up) * k);
  } else if (part === 'tail') {
    if (rig.tail) v.tail += (lift * 0.15 * up + Math.min(13, Math.abs(lift) * 0.5) * wav) * k;
    s.rot += 1.2 * wav * k;
  } else {
    const key = part as 'armL' | 'armR' | 'legL' | 'legR';
    v[key] += (lift * up + amp * side * wav) * k;
    s.rot -= 1.4 * side * Math.max(0, up) * k;
    squash(s, -0.015 * Math.max(0, up) * k);
  }
  if (rig.head) v.head += (part === 'body' ? 0 : -5 * side * Math.max(0, up)) * k;
  ears(s, -8 * Math.max(0, up) * k, -8 * Math.max(0, up) * k);
}

export const WIGGLE_DUR = 1.3;

/**
 * The touched part answers (`touch`: "touch my tail / ear / nose / wing…", Bob 2026-12-10): a tail swish, an ear
 * flick, a nose twitch with a tiny sneeze nod, a wing or paw flap, a beak that opens and shuts, a head shake, a
 * body wobble — quick at first, settling with a damped swing (never more than one big move). `part` = the touch
 * part name; a picture without that part wobbles its body instead.
 */
export function wiggle(s: Pose, local: number, rig: RigSet, part: string, winged = false, k = 1): void {
  'worklet';
  if (local <= 0 || local >= WIGGLE_DUR || k <= 0) return;
  const v = s.parts;
  const d = Math.exp(-local / 0.35);
  const w = Math.sin(TAU * 2.4 * local) * d;
  if (part === 'tail' && rig.tail) v.tail += 20 * w * k;
  else if (part === 'ear' && (rig.earL || rig.earR)) ears(s, -18 * w * k, -18 * Math.sin(TAU * 2.4 * (local - 0.08)) * d * k);
  else if (part === 'nose') {
    // a twitch, then a tiny "atchoo" nod
    const n = edge(local, 0.5, 0.12);
    s.sy *= 1 + 0.02 * n * k;
    v.mouth = Math.max(v.mouth, 0.25 * n);
    v.blink = Math.max(v.blink, edge(local - 0.35, 0.35, 0.08));
    const nod = edge(local - 0.4, 0.5, 0.12);
    if (rig.head) v.head += 7 * nod * k;
    else s.rot += 2.5 * nod * k;
    squash(s, 0.03 * nod * k);
  } else if ((part === 'wing' || part === 'paw') && (rig.armL || rig.armR)) {
    if (winged) v.flap = Math.max(v.flap, 0.5 * Math.abs(w));
    v.armL += 16 * w * k;
    v.armR -= 16 * w * k;
  } else if (part === 'paw' && (rig.legL || rig.legR)) {
    v.legR -= 14 * Math.max(0, w) * k;
  } else if (part === 'beak') v.mouth = Math.max(v.mouth, 0.6 * edge(local, 0.7, 0.15));
  else if (part === 'head' && rig.head) v.head += 8 * w * k;
  else {
    s.rot += 3 * w * k;
    squash(s, 0.03 * Math.abs(w) * k);
  }
}

/** the timeline of falling asleep, seconds after it began */
export const SLEEP_T = {
  /** yawn: breath in from 0, the mouth opens from `mouth`, widest at `peak`, shut by `shut` */
  mouth: 0.5,
  peak: 1.5,
  shut: 2.9,
  /** heavy lids: half-shut, fight once, close for good at `closed` */
  closed: 6.2,
  /** the head sinks until `sunk`; slow sleeping breath fully in by `deep` */
  sunk: 8.5,
  deep: 9,
} as const;

/**
 * Falling asleep (`local` = seconds since the scene said "sleep"): a proper yawn — breath in with the head going back
 * and the body stretching up (anticipation), the mouth opening slow and round, eyes squeezed shut at its top, wings
 * or arms stretching out; then the breath out and a sag. Then slow eyelids: they droop, open once more a little,
 * and close for good (the closed arcs ‿ from `asleep`). The head sinks forward and the body settles lower.
 * Returns the sleep weight 0 … 1 for lifeIdle's slow breathing.
 */
export function fallAsleep(s: Pose, local: number, rig: RigSet, k = 1): number {
  'worklet';
  if (local < 0) return 0;
  const v = s.parts;
  const T = SLEEP_T;
  // the yawn
  if (local < T.shut + 0.8) {
    const inhale = smooth(0, T.peak, local) * (1 - smooth(T.peak + 0.2, T.shut + 0.6, local));
    s.sy *= 1 + 0.045 * inhale * k;
    s.sx *= 1 - 0.018 * inhale * k;
    s.rot -= 1.2 * inhale * k;
    if (rig.head) v.head -= 11 * inhale * k;
    else s.rot -= 2 * inhale * k;
    if (rig.armL || rig.armR) {
      v.armL -= 14 * inhale * k;
      v.armR += 14 * inhale * k;
    }
    if (rig.tail) v.tail -= 10 * inhale * k;
    ears(s, 8 * inhale * k, 8 * inhale * k);
    const m = smooth(T.mouth, T.peak, local) * (1 - smooth(T.peak + 0.5, T.shut, local));
    if (m > 0) {
      v.mouth = Math.max(v.mouth, 0.95 * m);
      v.mouthW = 0.12;
    }
    // eyes squeezed shut while the yawn is wide open
    v.blink = Math.max(v.blink, smooth(T.peak - 0.5, T.peak, local) * (1 - smooth(T.peak + 0.5, T.shut + 0.2, local)));
    // breath out: a little sag
    const sag = smooth(T.peak + 0.4, T.shut + 0.4, local) * (1 - smooth(T.shut + 0.4, T.shut + 1.6, local));
    s.sy *= 1 - 0.02 * sag * k;
  }
  // slow, heavy eyelids: droop, open a little once more, then close for good
  const lids =
    local < T.shut ? 0 : local < 4.3 ? 0.8 * smooth(T.shut, 4.3, local) : local < 4.9 ? 0.8 - 0.25 * smooth(4.3, 4.9, local) : 0.55 + 0.45 * smooth(4.9, T.closed, local);
  // heavy lids flutter a little while they fight sleep (slow, 1.4 Hz, a few % of the eye)
  const flutter = 0.07 * Math.sin(TAU * 1.4 * local) * smooth(T.shut, T.shut + 0.6, local) * (1 - smooth(5.4, T.closed - 0.2, local));
  v.sleepy = Math.max(v.sleepy, Math.min(1, lids * 1.6));
  v.blink = Math.max(v.blink, Math.min(1, lids + (lids > 0.05 ? flutter : 0)));
  // the ears go back during the yawn and droop as sleep comes
  ears(s, 16 * Math.min(1, lids * 1.4) * k, 16 * Math.min(1, lids * 1.4) * k);
  v.asleep = local >= T.closed ? 1 : 0;
  v.gazeY = v.gazeY * (1 - lids) + 0.3 * lids;
  // the head sinks, the body settles lower and leans a touch forward
  const sink = smooth(4.6, T.sunk, local);
  if (rig.head) v.head += 9 * sink * k;
  s.rot += (rig.head ? 1 : 2.4) * sink * k;
  s.sy *= 1 - 0.03 * sink * k;
  s.sx *= 1 + 0.012 * sink * k;
  return smooth(5, T.deep, local);
}

/** waking up (seconds since the sleep ended): the lids open slowly, a stretch up, a blink */
export function wakeUp(s: Pose, local: number, rig: RigSet): void {
  'worklet';
  if (local < 0 || local > 1.8) return;
  const open = smooth(0, 1.1, local);
  s.parts.blink = Math.max(s.parts.blink, 1 - open);
  const st = Math.sin(Math.PI * clamp(local / 1.4, 0, 1));
  s.sy *= 1 + 0.03 * st;
  s.sx *= 1 - 0.012 * st;
  if (rig.head) s.parts.head -= 5 * st;
}

/** 0 … 1 at an even speed in the middle with eased ends (`e` = the share each end takes); continuous slope */
export function evenEase(x: number, e: number): number {
  'worklet';
  const t = clamp(x, 0, 1);
  const a = clamp(e, 0.01, 0.5);
  const v = 1 / (1 - a); // top speed
  if (t < a) return (v * t * t) / (2 * a);
  if (t > 1 - a) return 1 - (v * (1 - t) * (1 - t)) / (2 * a);
  return (v * a) / 2 + v * (t - a);
}

// ── travel: walking, hopping or flying into the scene and out ───────────────────────────────────────────────

export type Gait = 'walk' | 'hop' | 'fly';

/** how a picture gets about: legs walk, wings fly, everything else hops */
export function gaitOf(rig: RigSet, winged: boolean): Gait {
  'worklet';
  if (winged) return 'fly';
  if (rig.legL || rig.legR) return 'walk';
  return 'hop';
}

/** seconds a trip of `dist` points takes for a picture `size` points big (slow and calm) */
export function travelDur(dist: number, size: number, gait: Gait): number {
  'worklet';
  const sp = gait === 'fly' ? 0.75 : gait === 'hop' ? 0.6 : 0.55; // sizes per second
  return clamp(Math.abs(dist) / Math.max(1, size * sp), 2.2, 4.2);
}

/**
 * A trip of `dx` points that ends (arrive) or starts (leave) on the pose's spot. `local` = seconds since it began;
 * after `dur` the body carries on a little and settles (follow-through), for one more second.
 * `arrive`: the pose comes from x − dx to x; else it goes from x to x + dx. Returns 1 while moving, else 0 (stillness).
 */
export function travel(s: Pose, local: number, dur: number, dx: number, arrive: boolean, gait: Gait, rig: RigSet, stay = false): number {
  'worklet';
  if (local < 0) {
    if (arrive) s.x -= dx;
    return 0;
  }
  const dir = Math.sign(dx) || 1;
  if (local >= dur) {
    if (!arrive) {
      s.x += dx;
      // a short trip behind something on the stage stays in sight (the stone in front covers it)
      if (!stay) s.visible = false;
      return 0;
    }
    const u = local - dur;
    if (u < 1.2) {
      // stops: the body carries on a little and settles; a soft squash for a landing
      const w = settle(u, 1.3, 0.22);
      s.rot += dir * 2.2 * w;
      if (rig.head) s.parts.head += dir * 4 * settle(u - 0.08, 1.3, 0.25);
      if (rig.tail) s.parts.tail -= dir * 10 * settle(u - 0.12, 1.2, 0.3);
      if (gait !== 'walk') squash(s, 0.05 * smooth(0, 0.06, u) * Math.exp(-u / 0.2));
    }
    return 0;
  }
  // even speed in the middle, eased start and stop
  const p = evenEase(local / dur, 0.22);
  s.x += arrive ? -dx * (1 - p) : dx * p;
  const env = edge(local, dur, 0.45);
  if (gait === 'walk') {
    const hz = 1.7;
    const ph = Math.sin(TAU * (hz / 2) * local);
    const step = Math.abs(ph);
    s.y -= step * s.size * 0.028 * env;
    s.rot += ph * 2.4 * env + dir * 2.5 * env;
    const contact = (1 - step) ** 6;
    s.sy *= (1 - 0.035 * contact * env) * (1 + 0.015 * step * env);
    s.sx *= 1 + 0.022 * contact * env;
    const swing = ph * 20 * env;
    s.parts.legL += swing;
    s.parts.legR -= swing;
    s.parts.armL -= swing * 0.6;
    s.parts.armR += swing * 0.6;
    if (rig.head) s.parts.head += Math.sin(TAU * (hz / 2) * local - 0.6) * 2 * env;
    if (rig.tail) s.parts.tail += Math.sin(TAU * (hz / 2) * local - 1.2) * 9 * env;
  } else if (gait === 'hop') {
    // n soft hops, the same shape as the happy hop: crouch, up, land
    const n = Math.max(2, Math.round(dur / 0.75));
    const x = (local / dur) * n;
    const u = x - Math.floor(x);
    const h = s.size * 0.07 * env;
    if (u < 0.2) squash(s, 0.06 * Math.sin((Math.PI * u) / 0.2) * env);
    else if (u < 0.8) {
      const v = (u - 0.2) / 0.6;
      s.y -= h * 4 * v * (1 - v);
      squash(s, -0.04 * Math.sin(Math.PI * v) * env);
      s.rot += dir * 3 * (1 - 2 * v) * env;
    } else squash(s, 0.05 * Math.sin((Math.PI * (u - 0.8)) / 0.2) * env);
    if (rig.tail) s.parts.tail += 8 * Math.sin(TAU * x) * env;
  } else {
    // flying (Mr Owl): bursts of three slow wing beats from the shoulder, then a short glide with the wings held
    // out; the wing tips follow a beat later, the body bobs against the wings (down as they lift) and the whole
    // trip is a gentle arc down from the sky (arrive) or up into it (leave)
    const lift = arrive ? 1 - p : p;
    const HZ = 2.1;
    const BEATS = 3 / HZ;
    const CYCLE = BEATS + 0.75;
    const u = local % CYCLE;
    const ph = TAU * HZ * u;
    // −1 wings down … 1 wings up; eased into the glide pose (slightly up) at the end of each burst
    const burst = u < BEATS ? smooth(0, 0.12, u) * (1 - smooth(BEATS - 0.12, BEATS, u)) : 0;
    const glide = u >= BEATS ? smooth(BEATS, BEATS + 0.2, u) * (1 - smooth(CYCLE - 0.2, CYCLE, u)) : 0;
    const w = Math.sin(ph) * burst;
    const wTip = Math.sin(ph - 0.9) * burst;
    const up = (26 * w + 10 * glide) * env;
    s.parts.armL += up;
    s.parts.armR -= up;
    s.parts.tipL = (s.parts.tipL ?? 0) + 18 * wTip * env;
    s.parts.tipR = (s.parts.tipR ?? 0) - 18 * wTip * env;
    // the wing reaches out on the downstroke and gathers on the upstroke
    s.parts.flap = Math.max(s.parts.flap, (0.12 + 0.12 * Math.cos(ph)) * burst * env);
    // the wings are held wide open the whole flight (a wing with a shoulder opens big, rig.ts WingK)
    s.parts.spread = Math.max(s.parts.spread ?? 0, env);
    s.y -= s.size * 0.9 * lift * lift;
    s.y += w * s.size * 0.028 * env - glide * s.size * 0.01 * env;
    squash(s, -0.03 * w * env);
    s.rot += dir * (3 + 2 * glide) * env;
  }
  return 1;
}
