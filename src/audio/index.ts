/**
 * Sound effects and music for Dobranoc. Shared contract between the parallel work streams.
 * - Mechanics, characters and scenes call `sfx(name)` at the moment something happens. The call is fire-and-forget and never throws.
 * - Scenes call `music.scene(name)`, and the audio module crossfades slowly. Every scene has a few variations
 *   (tools/audio/music.mjs); `music.evening(seed)` picks one per scene for the evening, and the looping scenes start
 *   at a different place every time, so each evening sounds a little different (Bob, 2026-12-10).
 * Keep these names stable: add new ones, don't rename.
 *
 * All audio is our own synthesis (tools/audio, MIT), F major pentatonic, so music, chimes and star notes always fit.
 * Rules (CONCEPT §6, Bob): nothing plays before the child's first touch, except the start screen's quiet night bed
 * (`music.scene('sunset')`, Bob 2026-12-10: crickets and wind while Mr Owl dozes); the music is quiet and ducks to at most 0.12
 * under a voice line; everything follows the silent switch (ambient session, no background audio, no microphone);
 * the grown-ups can switch music and sounds off (./settings).
 */
import * as Device from 'expo-device';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { AppState, Platform, Settings } from 'react-native';

import { rand } from '@/engine/seeded';

import { MUSIC_FILES, MUSIC_SCENES, SFX_FILES } from './files';
import { getAudioSettings, onAudioSettings, setAudioSettings } from './settings';

/**
 * Simulators and emulators play silently (studio rule, Bob 2026-12-20): the agents' test runs would come out of his Mac's
 * speakers. Everything still runs (players, levels, the probe's music scene) - only the output volume is 0. Real devices
 * and store builds are untouched. `EXPO_PUBLIC_SIM_SOUND=1` turns the sound back on for a listening check.
 */
export const SILENT = !Device.isDevice && process.env.EXPO_PUBLIC_SIM_SOUND !== '1';
export const out = (v: number) => (SILENT ? 0 : v);

export { setAudioSettings, useAudioSettings, type AudioSettings } from './settings';

export type SfxName =
  | 'tap' // soft touch on anything interactive
  | 'pick' // a tile, blanket or item lifted (drag start)
  | 'drop' // released somewhere neutral
  | 'snap' // put in the right place (match, sequence slot, tuck)
  | 'right' // an answer found, gentle chime
  | 'hint' // "maybe another one?", very soft
  | 'count' // one counted item (pitch rises a little with n, 1…10)
  | 'light' // a light or star switched on or off (with n: the n-th note of the lullaby's opening, 1…8)
  | 'stroke' // a stroke or pat
  | 'yawn' // an animal yawns (non-verbal)
  | 'sleep' // eyes close, a sleepy shimmer
  | 'whoosh' // slow transition, camera pan
  | 'star' // a single star twinkle in the night sky (with n: the n-th note of the lullaby's opening, 1…8; 9 = the resting note F)
  | 'star-pad' // a soft F-major bed (~16 s) under the stars' tune (starSong.ts)
  | 'shooting-star' // a rare falling star
  | 'goodnight'; // Mr Owl's "Dobranoc" and the pan to the night sky: the lullaby's first phrase, slow (~20 s)

/** sunset = the start screen's night bed (crickets, wind, a rare chime) while Mr Owl dozes */
export type MusicScene = 'sunset' | 'dusk' | 'story' | 'night' | 'lullaby' | 'off';

// ── levels ──────────────────────────────────────────────────────────────────────────────────────────────────────
// The music files are mastered to −28 LUFS (tools/audio). In the app they play at 0.5 (≈ −34 LUFS, well under the
// −18 LUFS voices) and at 0.12 while a voice talks (Bob: music at most 0.12 under voices, never irritating).
const MUSIC_VOLUME = 0.5;
const MUSIC_UNDER_VOICE = 0.12;
const SFX_VOLUME = 0.85;
const CROSSFADE_S = 3.5;
/** the night bed comes in and goes out slower: it starts by itself, so it must never jump in */
const BED_FADE_S = 6;
const DUCK_DOWN_S = 0.35;
const DUCK_UP_S = 1.4;
const MAX_SFX_VOICES = 6;
/** The lullaby plays at its (quiet) level for a while, then sinks to silence (CONCEPT §6: ever quieter). */
const LULLABY_FADE = { after: 40, over: 120 };

/** sounds that only ever come from the child's finger: the first one also wakes the audio */
const TOUCH: ReadonlySet<SfxName> = new Set(['tap', 'pick', 'drop', 'snap', 'stroke', 'count', 'light', 'right']);

interface SfxDef {
  /** file name in assets/audio/sfx for this call */
  file: (n: number | undefined, r: number) => string;
  vol: number;
  /** ± relative playback-rate jitter (pitch); 0 for notes that must stay in tune */
  pitch: number;
  /** ± relative volume jitter */
  jitter: number;
  /** players per file (polyphony) */
  poly: number;
}

const oneOf = (base: string, k = 3) => (_n: number | undefined, r: number) => `${base}-${1 + Math.floor(r * k)}`;
const wrap = (n: number, k: number) => ((((Math.round(n) - 1) % k) + k) % k) + 1;

const SFX: Record<SfxName, SfxDef> = {
  tap: { file: oneOf('tap'), vol: 0.8, pitch: 0.035, jitter: 0.15, poly: 3 },
  pick: { file: oneOf('pick'), vol: 0.75, pitch: 0.04, jitter: 0.15, poly: 2 },
  drop: { file: oneOf('drop'), vol: 0.75, pitch: 0.04, jitter: 0.15, poly: 2 },
  snap: { file: oneOf('snap'), vol: 0.85, pitch: 0.02, jitter: 0.1, poly: 2 },
  right: { file: oneOf('right'), vol: 0.8, pitch: 0.003, jitter: 0.08, poly: 2 },
  hint: { file: () => 'hint', vol: 0.8, pitch: 0.003, jitter: 0.08, poly: 1 },
  count: { file: (n, r) => `count-${n == null ? 1 + Math.floor(r * 3) : Math.min(10, Math.max(1, Math.round(n)))}`, vol: 0.85, pitch: 0, jitter: 0.06, poly: 1 },
  light: { file: (n, r) => `light-${n == null ? 1 + Math.floor(r * 8) : wrap(n, 8)}`, vol: 0.8, pitch: 0, jitter: 0.1, poly: 1 },
  stroke: { file: oneOf('stroke'), vol: 0.8, pitch: 0.06, jitter: 0.2, poly: 2 },
  yawn: { file: oneOf('yawn'), vol: 0.85, pitch: 0.04, jitter: 0.1, poly: 1 },
  sleep: { file: () => 'sleep', vol: 0.8, pitch: 0.003, jitter: 0.05, poly: 1 },
  whoosh: { file: oneOf('whoosh', 2), vol: 0.75, pitch: 0.05, jitter: 0.1, poly: 1 },
  star: { file: (n, r) => (n == null ? `twinkle-${1 + Math.floor(r * 3)}` : `star-${wrap(n, 9)}`), vol: 0.8, pitch: 0, jitter: 0.12, poly: 2 },
  'star-pad': { file: () => 'star-pad', vol: 0.5, pitch: 0, jitter: 0, poly: 1 },
  'shooting-star': { file: () => 'shooting-star', vol: 0.75, pitch: 0.003, jitter: 0.05, poly: 1 },
  goodnight: { file: () => 'goodnight', vol: 0.9, pitch: 0, jitter: 0, poly: 1 },
};

// ── session, first touch, app state ──────────────────────────────────────────────────────────────────────────────

let awake = false;
let modeSet = false;
function audioMode() {
  if (modeSet) return;
  modeSet = true;
  // ambient: follows the silent switch, mixes with others, stops in the background (same mode as the voices)
  setAudioModeAsync({ playsInSilentMode: false, shouldPlayInBackground: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
}

/**
 * The child's first touch: from now on sounds may play (CONCEPT: nothing plays by itself before the first tap).
 * Touch sounds wake it too; the evening's root view calls this on its first touch.
 */
export function wakeAudio(): void {
  if (awake) return;
  awake = true;
  // the native work happens after the touch handler has returned
  setTimeout(() => {
    try {
      audioMode();
      preload();
      applyScene();
    } catch {
      // sound is never the child's problem
    }
  }, 0);
}

let foreground = AppState.currentState !== 'background';
AppState.addEventListener('change', (s) => {
  const fg = s !== 'background';
  if (fg === foreground) return;
  foreground = fg;
  for (const d of decks) {
    try {
      if (!fg) d.player.pause();
      else if (d.target > 0) d.player.play();
      d.playing = fg && d.target > 0;
    } catch {
      // gone
    }
  }
  if (fg && (awake || bedReady)) applyScene();
});

// ── sound effects ───────────────────────────────────────────────────────────────────────────────────────────────
// The hot path (`sfx()`, called from touch and drag handlers) is plain JS bookkeeping: it never creates a player,
// never reads a native property and never waits. The native calls (rate, volume, seek, play) run in a macrotask
// right after, so a drop decision is never held up by audio. All players are created up front, in small batches.

interface Voice {
  player: AudioPlayer;
  file: string;
  /** fixed playback rate (pitch) of this player, set once at creation: never changed while it plays */
  rate: number;
  busyUntil: number;
  /** rewound to 0 and ready for an instant play() (tracked in JS: no currentTime reads) */
  ready: boolean;
  rewind?: ReturnType<typeof setTimeout>;
}
const pools = new Map<string, Voice[]>();
const lastAt = new Map<string, number>();
/** real lengths (ms), learned off the hot path the first time a file plays */
const lengthMs = new Map<string, number>();
const GUESS_MS = 2500;

/** players per file: total polyphony comes from the variants (tap-1…3) and from MAX_SFX_VOICES */
const polyOf = (file: string) => (file.startsWith('tap-') ? 2 : 1);

let preloaded = false;
/** every player of every pool (and the four music decks), created in batches between frames */
function preload() {
  if (preloaded) return;
  preloaded = true;
  const jobs: (() => void)[] = [];
  for (const file of Object.keys(SFX_FILES))
    for (let k = 0; k < polyOf(file); k++)
      jobs.push(() => {
        // keepAudioSessionActive: the session is activated once and stays up, instead of a deactivate/activate
        // round trip (slow, and it can stall AVFoundation) after every short sound
        const player = createAudioPlayer(SFX_FILES[file]!, { keepAudioSessionActive: true });
        // the gentle pitch variation is fixed per player (variants × players give the variety); a rate change on a
        // player that is busy is exactly the kind of native call that must not happen on the fly
        const jit = pitchOf(file);
        const rate = jit ? 1 + jit * (polyOf(file) > 1 ? (k ? 0.7 : -0.7) : Math.random() * 2 - 1) : 1;
        player.shouldCorrectPitch = false; // a playback-rate change is a pitch change (varispeed)
        if (rate !== 1) player.setPlaybackRate(rate);
        const pool = pools.get(file) ?? [];
        pool.push({ player, file, rate, busyUntil: 0, ready: true });
        pools.set(file, pool);
        // learn the real length a little later, off any hot path
        setTimeout(() => {
          try {
            if (!lengthMs.has(file) && player.duration > 0) lengthMs.set(file, player.duration * 1000);
          } catch {
            // not loaded yet: the guess stays
          }
        }, 1500);
      });
  for (const name of PIECES) jobs.push(() => void deckFor(name));
  const batch = () => {
    for (let k = 0; k < 2 && jobs.length; k++) {
      try {
        jobs.shift()!();
      } catch {
        // skip this one
      }
    }
    if (jobs.length) setTimeout(batch, 40);
    else if (awake) applyScene();
  };
  setTimeout(batch, 0);
}
// load the players shortly after start (silently: nothing plays before the first touch)
setTimeout(preload, 1500);

/** pitch jitter of a file's sound (from its name: tap-2 → tap) */
const pitchOf = (file: string) => SFX[file.replace(/-\d+$/, '') as SfxName]?.pitch ?? 0;

/**
 * Native side of one sfx start, outside the caller's handler: only a volume and a play() on a player that is idle
 * and already rewound. Never a seek or a rate change on a busy player. After the sound has ended (plus a margin) the
 * player is rewound, and it only counts as free again once that seek has completed.
 */
function start(v: Voice, volume: number) {
  const p = v.player;
  try {
    p.volume = out(volume);
    p.play();
    const ms = (lengthMs.get(v.file) ?? GUESS_MS) / v.rate + 60;
    v.busyUntil = Date.now() + ms;
    if (v.rewind) clearTimeout(v.rewind);
    v.rewind = setTimeout(() => {
      p.seekTo(0).then(
        () => (v.ready = true),
        () => (v.ready = true),
      );
    }, ms + 60);
  } catch {
    v.ready = true;
  }
}

export function sfx(name: SfxName, opts?: { n?: number; volume?: number }): void {
  if (DEV_FENCE) devFence(name);
  try {
    if (!getAudioSettings().sounds) return;
    if (!awake) {
      if (!TOUCH.has(name)) return;
      wakeAudio();
    }
    if (!foreground) return;
    const def = SFX[name];
    if (!def) return;
    const now = Date.now();
    const file = def.file(opts?.n, Math.random());
    // the same file twice within 45 ms is one sound (double calls from tap + drag)
    if (now - (lastAt.get(file) ?? 0) < 45) return;
    lastAt.set(file, now);

    let busy = 0;
    pools.forEach((vs) => vs.forEach((v) => (busy += v.busyUntil > now ? 1 : 0)));
    const important = name === 'goodnight' || name === 'right';
    if (busy >= MAX_SFX_VOICES && !important) return;

    // a free, rewound player of this file, else of a sibling variant (tap-2 for tap-1); else the sound is dropped
    const pool = pools.get(file);
    if (!pool?.length) return; // not loaded yet: skip, never create here
    const free = (v: Voice) => v.ready && v.busyUntil <= now;
    let voice = pool.find(free);
    if (!voice && /-\d+$/.test(file) && !/^(count|light|star)-/.test(file)) {
      const base = file.replace(/-\d+$/, '-');
      pools.forEach((vs, f) => {
        if (!voice && f.startsWith(base)) voice = vs.find(free);
      });
    }
    if (!voice) return;

    const j = (x: number) => 1 + (Math.random() * 2 - 1) * x;
    const volume = Math.min(1, SFX_VOLUME * def.vol * (opts?.volume ?? 1) * j(def.jitter));
    const v = voice;
    v.ready = false; // reserved now
    v.busyUntil = now + (lengthMs.get(v.file) ?? GUESS_MS) / v.rate;
    setTimeout(() => start(v, volume), 0);
    if (name === 'goodnight') dip(lengthMs.get(v.file) ?? 20000);
  } catch {
    // fire-and-forget: never throws
  }
}

// ── music ───────────────────────────────────────────────────────────────────────────────────────────────────────

type Piece = Exclude<MusicScene, 'off'>;
const PIECES: readonly Piece[] = ['sunset', 'dusk', 'story', 'night', 'lullaby'];
/** looping scenes that start at a random place (the lullaby always starts from its first note) */
const ANYWHERE: ReadonlySet<Piece> = new Set(['sunset', 'dusk', 'story', 'night']);

/** this launch's own salt: the same evening date still sounds different in another session */
const SESSION = Math.floor(Math.random() * 2 ** 31);
/** the variation of every scene tonight (file id in MUSIC_FILES and its loop length) */
let choice = pickVariations(SESSION);
function pickVariations(seed: number): Record<Piece, { id: string; seconds: number }> {
  const out = {} as Record<Piece, { id: string; seconds: number }>;
  PIECES.forEach((p, i) => {
    const list = MUSIC_SCENES[p];
    out[p] = list[Math.floor(rand(seed, 101 + i) * list.length)]!;
  });
  return out;
}

interface Deck {
  name: Piece;
  /** the variation this player plays (dusk-2) */
  id: string;
  player: AudioPlayer;
  /** crossfade position 0..1 and where it is heading */
  mix: number;
  target: number;
  /** what we last told the player (no native reads in the 50 ms tick) */
  vol: number;
  playing: boolean;
}
const decks: Deck[] = [];
let wanted: MusicScene = 'off';
let wantedAt = 0;
let level = 0; // smoothed master music level (duck, dip, lullaby fade, settings)
let ducks = 0;
let duckSafety: ReturnType<typeof setTimeout> | undefined;
let dipUntil = 0;
let calmK = 0; // the evening's wind-down (0 … 1): the music gets softer as it goes (music.calm)
let timer: ReturnType<typeof setInterval> | undefined;
let lastTick = 0;

function deckFor(name: Piece): Deck | null {
  const id = choice[name].id;
  let d = decks.find((x) => x.id === id);
  if (d) return d;
  try {
    const player = createAudioPlayer(MUSIC_FILES[id]!, { keepAudioSessionActive: true });
    player.loop = true; // the files are exact periods: a seamless native loop
    player.volume = 0;
    d = { name, id, player, mix: 0, target: 0, vol: 0, playing: false };
    decks.push(d);
    return d;
  } catch {
    return null;
  }
}

/** the night bed may play before the first touch: set the session up and make its player now */
let bedReady = false;
function primeBed() {
  if (bedReady) return;
  bedReady = true;
  audioMode();
  deckFor('sunset');
}

function applyScene() {
  // before the first touch only the night bed may sound (and fade out again when the scene moves on)
  const allowed = awake || (wanted === 'sunset' && bedReady);
  if (!allowed && !bedReady) return;
  const want = allowed && getAudioSettings().music && wanted !== 'off' ? choice[wanted].id : null;
  for (const d of decks) if (d.id !== want) d.target = 0;
  if (want && wanted !== 'off') {
    // decks come from the preload; before it has made this one, the batch end calls applyScene again
    const d = decks.find((x) => x.id === want) ?? (wanted === 'sunset' || preloaded ? deckFor(wanted) : null);
    if (d && d.target !== 1) {
      d.target = 1;
      try {
        // a scene that had faded out completely starts again: the lullaby from its first note, a looping scene
        // somewhere else each time (every evening hears another part first)
        if (d.mix <= 0.001) {
          const p = d.player;
          const at = ANYWHERE.has(d.name) ? Math.floor(Math.random() * choice[d.name].seconds * 0.9) : 0;
          const go = () => d.target > 0 && foreground && p.play();
          p.seekTo(at).then(go, go);
        } else d.player.play();
        d.playing = true;
      } catch {
        // gone
      }
    }
  }
  if (!timer) {
    lastTick = Date.now();
    timer = setInterval(tick, 50);
  }
  tick();
}

function targetLevel(now: number): number {
  if (!getAudioSettings().music) return 0;
  let l = (ducks > 0 ? MUSIC_UNDER_VOICE : MUSIC_VOLUME) * (1 - 0.35 * calmK);
  if (now < dipUntil) l = Math.min(l, MUSIC_VOLUME * 0.45);
  if (wanted === 'lullaby') {
    const t = (now - wantedAt) / 1000 - LULLABY_FADE.after;
    if (t > 0) {
      const p = Math.min(1, t / LULLABY_FADE.over);
      l *= 10 ** (-2 * p) * (1 - p ** 3); // falls about linearly in dB to −40 dB, then to silence
    }
  }
  return l;
}

function tick() {
  const now = Date.now();
  const dt = Math.min(0.25, (now - lastTick) / 1000);
  lastTick = now;
  const want = targetLevel(now);
  if (want < level) level = Math.max(want, level - (MUSIC_VOLUME / DUCK_DOWN_S) * dt);
  else level = Math.min(want, level + (MUSIC_VOLUME / DUCK_UP_S) * dt);
  for (const d of decks) {
    const step = dt / (d.name === 'sunset' ? BED_FADE_S : CROSSFADE_S);
    d.mix = d.target > d.mix ? Math.min(d.target, d.mix + step) : Math.max(d.target, d.mix - step);
    const v = level * Math.sin((d.mix * Math.PI) / 2); // equal-power crossfade
    try {
      if (Math.abs(d.vol - v) > 0.0005) {
        d.vol = v;
        d.player.volume = out(v);
      }
      if (d.mix <= 0 && d.target === 0 && d.playing) {
        d.player.pause();
        d.playing = false;
      }
    } catch {
      // gone
    }
  }
  // the lullaby has sunk to silence: the music is over for tonight
  if (wanted === 'lullaby' && want === 0 && level === 0 && getAudioSettings().music) {
    wanted = 'off';
    decks.forEach((d) => (d.target = 0));
  }
  // a variation from an earlier evening that has gone quiet: let its player go
  for (let i = decks.length - 1; i >= 0; i--) {
    const d = decks[i]!;
    if (d.mix <= 0 && d.target === 0 && !d.playing && choice[d.name].id !== d.id) {
      decks.splice(i, 1);
      try {
        d.player.remove();
      } catch {
        // gone
      }
    }
  }
  if (timer && decks.every((d) => d.mix <= 0 && d.target === 0)) {
    clearInterval(timer);
    timer = undefined;
  }
}

/** lower the music for a while (the goodnight melody sings over it) */
function dip(ms: number) {
  dipUntil = Math.max(dipUntil, Date.now() + ms);
  applyScene();
}

onAudioSettings(() => applyScene());

export const music = {
  /**
   * Tonight's variations: one per scene, from the evening's seed and this session (EveningScreen, at the start of
   * an evening). A scene already playing keeps going; the new choice is heard from the next scene on.
   */
  evening(seed: number): void {
    try {
      choice = pickVariations((seed ^ SESSION) >>> 0);
      if (preloaded) for (const p of PIECES) deckFor(p);
    } catch {
      // never throws
    }
  },
  /**
   * Change the music scene with a slow equal-power crossfade (~3.5 s; the night bed 6 s). The same scene again is a
   * no-op. 'sunset' (the start screen) may start before the child's first touch, very softly.
   */
  scene(name: MusicScene): void {
    try {
      if (name === wanted) return;
      wanted = name;
      wantedAt = Date.now();
      if (name === 'sunset') primeBed();
      applyScene();
    } catch {
      // never throws
    }
  },
  /** the scene wanted now (read-only; the DEV e2e probe shows it) */
  current(): MusicScene {
    return wanted;
  },
  /** The evening's wind-down level (0 … 1): the music level eases down to 65 % by the ending. */
  calm(k: number): void {
    calmK = Math.max(0, Math.min(1, k));
    try {
      applyScene();
    } catch {
      // never throws
    }
  },
  /** Lower the music under a voice line (to 0.12) and raise it again. Calls nest: pair every on with an off. */
  duck(on: boolean): void {
    try {
      ducks = Math.max(0, ducks + (on ? 1 : -1));
      if (duckSafety) clearTimeout(duckSafety);
      // never stay ducked because of a lost "off"
      if (ducks > 0)
        duckSafety = setTimeout(() => {
          ducks = 0;
          applyScene();
        }, 20000);
      applyScene();
    } catch {
      // never throws
    }
  },
};

// ── DEV self-test (iOS simulator, no effect in release) ─────────────────────────────────────────────────────────
// `xcrun simctl launch booted com.tobob.dobranoc -dobranocAudioTest 1`: wakes the audio without a touch, plays every
// sound once and walks the music scenes, logging what loaded and the levels (we cannot hear the simulator).
if (__DEV__ && Platform.OS === 'ios' && String(Settings.get('dobranocAudioTest')) === '1') {
  setTimeout(() => {
    const log = (...a: unknown[]) => console.log('[audio-test]', ...a);
    wakeAudio();
    music.scene('dusk');
    const names = Object.keys(SFX) as SfxName[];
    const took: number[] = [];
    const timed = (n: SfxName, k: number) => {
      const t0 = performance.now();
      sfx(n, { n: k });
      took.push(performance.now() - t0);
    };
    names.forEach((n, i) => setTimeout(() => timed(n, (i % 8) + 1), 1500 + i * 400));
    // a burst like a fast drag: pick + snap + tap within one frame, repeated
    for (let r = 0; r < 10; r++) setTimeout(() => (timed('pick', 1), timed('snap', 1), timed('tap', 1), timed('drop', 1)), 9000 + r * 120);
    // JS thread lag while the sounds fire (a late drop decision would show up here)
    const lag = [0, 0]; // [while the players load (0–3 s), during the sound bursts (8.5–11 s)]
    let prev = 0;
    const t0 = performance.now();
    const lagTimer = setInterval(() => {
      const t = performance.now();
      const w = t - t0 < 3000 ? 0 : t - t0 > 8500 ? 1 : -1;
      if (prev && w >= 0) lag[w] = Math.max(lag[w]!, t - prev - 16);
      prev = t;
    }, 16);
    setTimeout(() => {
      clearInterval(lagTimer);
      log(`JS thread worst extra delay: loading players ${lag[0]!.toFixed(1)} ms, sound bursts ${lag[1]!.toFixed(1)} ms`);
    }, 11000);
    setTimeout(() => {
      const sorted = [...took].sort((x, y) => x - y);
      log(`sfx() calls ${took.length}: median ${sorted[sorted.length >> 1]!.toFixed(3)} ms, max ${sorted[sorted.length - 1]!.toFixed(3)} ms`);
    }, 11000);
    const state = () => decks.map((d) => `${d.id}:mix=${d.mix.toFixed(2)},vol=${d.player.volume.toFixed(3)},playing=${d.player.playing},t=${d.player.currentTime.toFixed(1)}/${d.player.duration.toFixed(1)}`).join(' | ');
    setTimeout(() => {
      const bad: string[] = [];
      pools.forEach((vs, f) => vs.forEach((v) => (!v.player.isLoaded || !(v.player.duration > 0)) && bad.push(f)));
      log(`sfx players ${[...pools.values()].flat().length}, files ${Object.keys(SFX_FILES).length}, not loaded: ${bad.join(',') || 'none'}`);
      log('music', state());
      music.duck(true);
    }, 8000);
    setTimeout(() => log('ducked', state()), 9500);
    setTimeout(() => {
      music.duck(false);
      music.scene('night');
    }, 10000);
    setTimeout(() => log('crossfading', state()), 11800);
    setTimeout(() => log('night', state()), 15500);
    setTimeout(() => setAudioSettings({ music: false }), 16000);
    setTimeout(() => {
      log('music off', state());
      setAudioSettings({ music: true });
    }, 21000);
    setTimeout(() => log('music on again', state()), 25000);
  }, 3000);
}

// `-dobranocAudioTest pickTap`: the FenceCount pattern (pick, then tap 1.1 s later) six times, while a frame monitor
// logs every requestAnimationFrame gap over 100 ms (rAF is driven by the main thread's display link).
if (__DEV__ && Platform.OS === 'ios' && Settings.get('dobranocAudioTest') === 'pickTap') {
  setTimeout(() => {
    const log = (...a: unknown[]) => console.log('[audio-test]', ...a);
    const t0 = performance.now();
    const at = () => ((performance.now() - t0) / 1000).toFixed(2);
    let last = 0;
    let worst = 0;
    let frames = 0;
    let stop = false;
    const frame = (t: number) => {
      if (last) {
        const gap = t - last;
        worst = Math.max(worst, gap);
        if (gap > 100) log(`frame gap ${gap.toFixed(0)} ms ending at ${at()} s`);
      }
      last = t;
      frames++;
      if (!stop) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    wakeAudio();
    for (let r = 0; r < 6; r++) {
      setTimeout(() => (log(`pick at ${at()} s`), sfx('pick')), 2000 + r * 3000);
      setTimeout(() => (log(`tap at ${at()} s`), sfx('tap')), 3100 + r * 3000);
    }
    setTimeout(() => {
      stop = true;
      log(`pickTap done: ${frames} frames in ${at()} s, worst frame gap ${worst.toFixed(0)} ms`);
    }, 22000);
  }, 3000);
}

// `-dobranocAudioTest fence` (with `-dobranocEnding sheep`): replays the FenceCount freeze report: every sfx('pick')
// is followed by sfx('tap') 1.1 s later, every call is logged, and a frame monitor logs rAF gaps over 100 ms.
const DEV_FENCE = __DEV__ && Platform.OS === 'ios' && Settings.get('dobranocAudioTest') === 'fence';
const fenceT0 = Date.now();
function devFence(name: SfxName) {
  console.log('[audio-test]', `sfx(${name}) at ${((Date.now() - fenceT0) / 1000).toFixed(2)} s`);
  if (name === 'pick') setTimeout(() => sfx('tap'), 1100);
}
if (DEV_FENCE) {
  let last = 0;
  let worst = 0;
  const frame = (t: number) => {
    if (last) {
      worst = Math.max(worst, t - last);
      if (t - last > 100) console.log('[audio-test]', `frame gap ${(t - last).toFixed(0)} ms ending at ${((Date.now() - fenceT0) / 1000).toFixed(2)} s`);
    }
    last = t;
    if (Date.now() - fenceT0 < 90000) requestAnimationFrame(frame);
    else console.log('[audio-test]', `fence done, worst frame gap ${worst.toFixed(0)} ms`);
  };
  requestAnimationFrame(frame);
}
