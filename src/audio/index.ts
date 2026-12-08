/**
 * Sound effects and music for Dobranoc. Shared contract between the parallel work streams.
 * - Mechanics, characters and scenes call `sfx(name)` at the moment something happens. The call is fire-and-forget and never throws.
 * - Scenes call `music.scene(name)`, and the audio module crossfades slowly.
 * Keep these names stable: add new ones, don't rename.
 *
 * All audio is our own synthesis (tools/audio, MIT), F major pentatonic, so music, chimes and star notes always fit.
 * Rules (CONCEPT §6, Bob): nothing plays before the child's first touch; the music is quiet and ducks to at most 0.12
 * under a voice line; everything follows the silent switch (ambient session, no background audio, no microphone);
 * the grown-ups can switch music and sounds off (./settings).
 */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { AppState, Platform, Settings } from 'react-native';

import { MUSIC_FILES, SFX_FILES } from './files';
import { getAudioSettings, onAudioSettings, setAudioSettings } from './settings';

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
  | 'star' // a single star twinkle in the night sky (with n: the n-th note of the lullaby's opening, 1…8)
  | 'shooting-star' // a rare falling star
  | 'goodnight'; // Pan Sowa's "Dobranoc" and the pan to the night sky: the lullaby's first phrase, slow (~20 s)

export type MusicScene = 'dusk' | 'story' | 'night' | 'lullaby' | 'off';

// ── levels ──────────────────────────────────────────────────────────────────────────────────────────────────────
// The music files are mastered to −28 LUFS (tools/audio). In the app they play at 0.5 (≈ −34 LUFS, well under the
// −18 LUFS voices) and at 0.12 while a voice talks (Bob: music at most 0.12 under voices, never irritating).
const MUSIC_VOLUME = 0.5;
const MUSIC_UNDER_VOICE = 0.12;
const SFX_VOLUME = 0.85;
const CROSSFADE_S = 3.5;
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
  star: { file: (n, r) => (n == null ? `twinkle-${1 + Math.floor(r * 3)}` : `star-${wrap(n, 8)}`), vol: 0.8, pitch: 0, jitter: 0.12, poly: 2 },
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
  try {
    audioMode();
    preload();
    applyScene();
  } catch {
    // sound is never the child's problem
  }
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
    } catch {
      // gone
    }
  }
  if (fg && awake) applyScene();
});

// ── sound effects ───────────────────────────────────────────────────────────────────────────────────────────────

interface Voice {
  player: AudioPlayer;
  busyUntil: number;
  rewind?: ReturnType<typeof setTimeout>;
}
const pools = new Map<string, Voice[]>();
const lastAt = new Map<string, number>();

function newVoice(file: string): Voice | null {
  const src = SFX_FILES[file];
  if (src == null) return null;
  const player = createAudioPlayer(src);
  player.shouldCorrectPitch = false; // a playback-rate change is a pitch change (varispeed)
  return { player, busyUntil: 0 };
}

let preloaded = false;
/** one player per sound file, created in small batches so the first frames stay smooth */
function preload() {
  if (preloaded) return;
  preloaded = true;
  const files = Object.keys(SFX_FILES);
  let i = 0;
  const batch = () => {
    for (let k = 0; k < 6 && i < files.length; k++, i++) {
      const f = files[i]!;
      if (pools.has(f)) continue;
      try {
        const v = newVoice(f);
        if (v) pools.set(f, [v]);
      } catch {
        // skip this one
      }
    }
    if (i < files.length) setTimeout(batch, 60);
  };
  batch();
  // the music too, silent until a scene asks
  for (const name of ['dusk', 'story', 'night', 'lullaby'] as const) setTimeout(() => deckFor(name), 400);
}
// load the players shortly after start (silently: nothing plays before the first touch)
setTimeout(preload, 1500);

const durationMs = (p: AudioPlayer) => (p.duration > 0 ? p.duration * 1000 : 1800);

function restart(p: AudioPlayer) {
  if (p.currentTime > 0.01) p.seekTo(0).then(() => p.play(), () => p.play());
  else p.play();
}

export function sfx(name: SfxName, opts?: { n?: number; volume?: number }): void {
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
    if (busy >= MAX_SFX_VOICES && name !== 'goodnight' && name !== 'right') return;

    let pool = pools.get(file);
    if (!pool) {
      const v = newVoice(file);
      if (!v) return;
      pool = [v];
      pools.set(file, pool);
    }
    let voice = pool.find((v) => v.busyUntil <= now);
    if (!voice && pool.length < def.poly) {
      voice = newVoice(file) ?? undefined;
      if (voice) pool.push(voice);
    }
    // all busy: restart the one that ends first
    voice ??= pool.reduce((a, b) => (a.busyUntil < b.busyUntil ? a : b));

    const j = (x: number) => 1 + (Math.random() * 2 - 1) * x;
    const rate = def.pitch ? j(def.pitch) : 1;
    const p = voice.player;
    p.setPlaybackRate(rate);
    p.volume = Math.min(1, SFX_VOLUME * def.vol * (opts?.volume ?? 1) * j(def.jitter));
    restart(p);
    const ms = durationMs(p) / rate + 40;
    const v = voice;
    v.busyUntil = now + ms;
    if (v.rewind) clearTimeout(v.rewind);
    // rewind when done, so the next start is instant
    v.rewind = setTimeout(() => {
      if (Date.now() >= v.busyUntil) p.seekTo(0).catch(() => {});
    }, ms + 30);
    if (name === 'goodnight') dip(ms);
  } catch {
    // fire-and-forget: never throws
  }
}

// ── music ───────────────────────────────────────────────────────────────────────────────────────────────────────

type Piece = Exclude<MusicScene, 'off'>;
interface Deck {
  name: Piece;
  player: AudioPlayer;
  /** crossfade position 0..1 and where it is heading */
  mix: number;
  target: number;
}
const decks: Deck[] = [];
let wanted: MusicScene = 'off';
let wantedAt = 0;
let level = 0; // smoothed master music level (duck, dip, lullaby fade, settings)
let ducks = 0;
let duckSafety: ReturnType<typeof setTimeout> | undefined;
let dipUntil = 0;
let timer: ReturnType<typeof setInterval> | undefined;
let lastTick = 0;

function deckFor(name: Piece): Deck | null {
  let d = decks.find((x) => x.name === name);
  if (d) return d;
  try {
    const player = createAudioPlayer(MUSIC_FILES[name]);
    player.loop = true; // the files are exact periods: a seamless native loop
    player.volume = 0;
    d = { name, player, mix: 0, target: 0 };
    decks.push(d);
    return d;
  } catch {
    return null;
  }
}

function applyScene() {
  if (!awake) return;
  const on = getAudioSettings().music && wanted !== 'off';
  for (const d of decks) if (!(on && d.name === wanted)) d.target = 0;
  if (on) {
    const d = deckFor(wanted as Piece);
    if (d && d.target !== 1) {
      d.target = 1;
      try {
        d.player.volume = level * Math.sin((d.mix * Math.PI) / 2);
        // a scene that had faded out completely starts again from the top
        if (d.mix <= 0.001) restart(d.player);
        else d.player.play();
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
  let l = ducks > 0 ? MUSIC_UNDER_VOICE : MUSIC_VOLUME;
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
    const step = dt / CROSSFADE_S;
    d.mix = d.target > d.mix ? Math.min(d.target, d.mix + step) : Math.max(d.target, d.mix - step);
    const v = level * Math.sin((d.mix * Math.PI) / 2); // equal-power crossfade
    try {
      if (Math.abs(d.player.volume - v) > 0.0005) d.player.volume = v;
      if (d.mix <= 0 && d.target === 0 && d.player.playing) d.player.pause();
    } catch {
      // gone
    }
  }
  // the lullaby has sunk to silence: the music is over for tonight
  if (wanted === 'lullaby' && want === 0 && level === 0 && getAudioSettings().music) {
    wanted = 'off';
    decks.forEach((d) => (d.target = 0));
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
  /** Change the music scene with a slow equal-power crossfade (~3.5 s). The same scene again is a no-op. */
  scene(name: MusicScene): void {
    try {
      if (name === wanted) return;
      wanted = name;
      wantedAt = Date.now();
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
if (__DEV__ && Platform.OS === 'ios' && Settings.get('dobranocAudioTest')) {
  setTimeout(() => {
    const log = (...a: unknown[]) => console.log('[audio-test]', ...a);
    wakeAudio();
    music.scene('dusk');
    const names = Object.keys(SFX) as SfxName[];
    names.forEach((n, i) => setTimeout(() => sfx(n, { n: (i % 8) + 1 }), 600 + i * 450));
    const state = () => decks.map((d) => `${d.name}:mix=${d.mix.toFixed(2)},vol=${d.player.volume.toFixed(3)},playing=${d.player.playing},t=${d.player.currentTime.toFixed(1)}/${d.player.duration.toFixed(1)}`).join(' | ');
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
