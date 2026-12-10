/**
 * The instruments: soft attacks everywhere, upper partials decay fast, nothing bright or percussive.
 * Each takes (buf, t seconds, midi note, velocity 0..1, extra options).
 */
import { hz, noise, rng, swell, tone } from './lib.mjs';

/** music box: a strong fundamental, a quiet octave and two short inharmonic tine modes */
export function musicBox(buf, t, m, v = 1, o = {}) {
  const f = hz(m);
  const t60 = Math.max(1.2, 3.2 - (m - 60) * 0.06);
  tone(buf, { t, f, amp: 0.28 * v, attack: 0.006, t60, pan: o.pan ?? 0, partials: [[1, 1, 1], [2, 0.16, 0.45], [4.97, 0.035, 0.12], [6.27, 0.015, 0.07]], ...o });
  // the second tine of a real comb is a touch out of tune: a faint beating gives it life
  tone(buf, { t, f, amp: 0.07 * v, attack: 0.008, t60: t60 * 0.8, pan: -(o.pan ?? 0), detune: 4, partials: [[1, 1]] });
}

/** celesta: rounder, a little longer, gentle octave */
export function celesta(buf, t, m, v = 1, o = {}) {
  tone(buf, { t, f: hz(m), amp: 0.22 * v, attack: 0.009, t60: 2.6, pan: o.pan ?? 0, partials: [[1, 1, 1], [2, 0.28, 0.5], [3, 0.06, 0.25], [4.1, 0.03, 0.12]], ...o });
}

/** soft bell: slightly inharmonic, long */
export function bell(buf, t, m, v = 1, o = {}) {
  tone(buf, { t, f: hz(m), amp: 0.14 * v, attack: 0.012, t60: 3.4, pan: o.pan ?? 0, partials: [[1, 1, 1], [2.0, 0.35, 0.6], [2.76, 0.16, 0.35], [5.4, 0.04, 0.15]], ...o });
}

/** harp-ish pluck for the low rocking accompaniment */
export function harp(buf, t, m, v = 1, o = {}) {
  tone(buf, { t, f: hz(m), amp: 0.16 * v, attack: 0.012, t60: 2.2, pan: o.pan ?? 0, partials: [[1, 1, 1], [2, 0.3, 0.5], [3, 0.12, 0.3], [4, 0.05, 0.2]], ...o });
}

/** glass: pure with a slow shimmer (lights) */
export function glass(buf, t, m, v = 1, o = {}) {
  tone(buf, { t, f: hz(m), amp: 0.16 * v, attack: 0.02, t60: 1.8, trem: 0.12, tremRate: 5.5, pan: o.pan ?? 0, partials: [[1, 1, 1], [2.0, 0.12, 0.5], [2.98, 0.08, 0.3], [5.2, 0.02, 0.1]], ...o });
}

/**
 * Warm pad: three slightly detuned voices of a soft harmonic stack (1/n^1.7, up to 7 harmonics), spread in stereo,
 * a long raised-cosine attack and release. `notes` = MIDI notes of the chord.
 */
export function pad(buf, t, notes, dur, v = 1, o = {}) {
  const { attack = 2.5, release = 3, seed = 7 } = o;
  const r = rng(seed); // the same seed for the same chord event in every loop period: periodic
  const parts = [1, 2, 3, 4, 5, 6, 7].map((n) => [n, 1 / n ** 1.7]);
  for (const m of notes) {
    for (const [det, pan] of [[-5, -0.55], [0, 0], [5, 0.55]]) {
      tone(buf, { t, f: hz(m), amp: 0.022 * v, attack, hold: Math.max(0, dur - attack), release, detune: det + (r() - 0.5) * 2, pan, partials: parts, phase: r() * 6.28 });
    }
  }
}

/** low drone: root + fifth, sine with a soft second harmonic, breathing slowly */
export function drone(buf, t, root, dur, v = 1, o = {}) {
  const { attack = 3, release = 3, period = 0 } = o;
  // in a loop, every continuous frequency is a whole number of cycles per period: the seam is invisible
  const q = (f) => (period ? Math.max(1, Math.round(f * period)) / period : f);
  for (const [m, a, pan, lfo] of [[root, 1, -0.2, 9.5], [root + 7, 0.45, 0.2, 13], [root + 12, 0.18, 0, 7.5]]) {
    tone(buf, { t, f: q(hz(m)), amp: 0.05 * v * a, attack, hold: Math.max(0, dur - attack), release, pan, trem: 0.25, tremRate: q(1 / lfo), partials: [[1, 1], [2, 0.22], [3, 0.05]] });
  }
}

/** air: very soft wind-like bed (filtered noise), used under night */
export function air(buf, t, dur, v = 1, seed = 3) {
  noise(buf, { t, dur, f: (s) => 700 + 300 * Math.sin(s * 0.31) + 150 * Math.sin(s * 0.13), q: 0.8, amp: 0.012 * v, seed, env: swell(4, 4, dur), pan: (s) => 0.5 * Math.sin(s * 0.07) });
}

/**
 * Soft (felt) piano: a slightly stretched harmonic stack (a little string stiffness), upper partials short, a soft
 * 12 ms attack (the felt), two strings a hair apart for a slow beating.
 */
export function softPiano(buf, t, m, v = 1, o = {}) {
  const B = 0.0004;
  const parts = [1, 2, 3, 4, 5, 6, 7].map((n) => [n * Math.sqrt(1 + B * n * n), n === 1 ? 1 : 0.75 / n ** 1.7, 1 / (1 + 0.7 * (n - 1))]);
  const t60 = Math.max(2.4, 6 - (m - 60) * 0.12);
  const pan = o.pan ?? 0;
  tone(buf, { t, f: hz(m), amp: 0.19 * v, attack: 0.012, t60, pan, partials: parts, ...o });
  tone(buf, { t, f: hz(m), amp: 0.07 * v, attack: 0.016, t60: t60 * 0.85, pan: -pan * 0.5, detune: 1.6, partials: parts.slice(0, 3) });
}

/**
 * A warm pad with options: `bright` is the harmonic roll-off exponent (smaller = airier), `spread` the detune of the
 * outer voices in cents, `breath` a very slow tremolo (rate in Hz, must divide the loop period in a loop).
 */
export function softPad(buf, t, notes, dur, v = 1, o = {}) {
  const { attack = 3, release = 3.5, seed = 7, bright = 1.8, spread = 6, breath = 0 } = o;
  const r = rng(seed);
  const parts = [1, 2, 3, 4, 5, 6].map((n) => [n, 1 / n ** bright]);
  for (const m of notes) {
    for (const [det, pan] of [[-spread, -0.6], [0, 0], [spread, 0.6]]) {
      tone(buf, { t, f: hz(m), amp: 0.021 * v, attack, hold: Math.max(0, dur - attack), release, detune: det + (r() - 0.5) * 2, pan, partials: parts, phase: r() * 6.28, trem: breath ? 0.18 : 0, tremRate: breath || 4 });
    }
  }
}

/**
 * One field cricket chirp: a few short sine pulses near 4–5 kHz (soft 4 ms edges, no clicks). `pulses` per chirp,
 * `rate` pulses per second.
 */
export function cricket(buf, t, f, v = 1, o = {}) {
  const { pulses = 3, rate = 30, pan = 0 } = o;
  for (let p = 0; p < pulses; p++) {
    const a = p === 0 || p === pulses - 1 ? 0.75 : 1;
    tone(buf, { t: t + p / rate, f: f * (1 - 0.004 * p), amp: 0.045 * v * a, attack: 0.005, hold: 0.008, release: 0.009, pan, partials: [[1, 1], [2, 0.04]] });
  }
}

/** a gust of soft wind in the grass (filtered noise, slow swell); same `seed` → same gust */
export function gust(buf, t, dur, v = 1, o = {}) {
  const { seed = 9, f = 520, pan = 0 } = o;
  noise(buf, { t, dur, type: 'bp', q: 0.55, f: (s) => f + 160 * Math.sin(s * 0.7 + seed) + 90 * Math.sin(s * 1.9), amp: 0.016 * v, seed, env: swell(dur * 0.45, dur * 0.5, dur), pan: (s) => pan + 0.3 * Math.sin(s * 0.4 + seed) });
}
