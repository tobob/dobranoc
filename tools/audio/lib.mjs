/**
 * Tiny offline DSP for Dobranoc's own audio (no samples, no dependencies): oscillators with envelopes, biquad
 * filters, a Freeverb-style stereo reverb, mixing, loudness normalisation and AAC encoding through ffmpeg.
 * Everything is deterministic (seeded noise), so a re-render gives the same files.
 */
import { Buffer } from 'node:buffer';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export const SR = 44100;
export const TAU = Math.PI * 2;

/** MIDI note → Hz */
export const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "F4", "Bb3", "C#5" → MIDI */
export function midi(name) {
  const m = /^([A-G])([b#]?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`bad note ${name}`);
  return 12 * (Number(m[3]) + 1) + NAMES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}

export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    // mulberry32
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A stereo buffer of `sec` seconds. */
export function buffer(sec) {
  const n = Math.ceil(sec * SR);
  return { L: new Float32Array(n), R: new Float32Array(n), n };
}

const panGains = (pan) => [Math.cos(((pan + 1) * Math.PI) / 4), Math.sin(((pan + 1) * Math.PI) / 4)];

/**
 * Additive tone: `partials` = [[ratio, amp, decayScale]], an attack (s) with a raised-cosine ramp (no click),
 * then either an exponential decay (t60 seconds) or a hold + release (pads). `wrap` (samples) folds anything past
 * the buffer end back to the start, so loops stay seamless.
 */
export function tone(buf, o) {
  const { t, f, partials = [[1, 1, 1]], amp = 0.2, attack = 0.005, t60 = 1.5, hold = null, release = 0.5, pan = 0, detune = 0, vib = 0, vibRate = 5, trem = 0, tremRate = 4, glide = null, phase = 0 } = o;
  const start = Math.round(t * SR);
  const total = hold == null ? t60 * 1.2 : attack + hold + release;
  const len = Math.round(total * SR);
  const [gl, gr] = panGains(pan);
  const k60 = Math.log(1000);
  const f0 = f * 2 ** (detune / 1200);
  // partials that fit under Nyquist; decays run as per-sample multipliers
  const P = partials.filter(([ratio]) => f0 * ratio * (glide && glide.cents > 0 ? 2 ** (glide.cents / 1200) : 1) < SR * 0.45);
  const np = P.length;
  const ratio = Float64Array.from(P, (p) => p[0]);
  const amps = Float64Array.from(P, (p) => p[1]);
  const mul = Float64Array.from(P, (p) => (hold == null ? Math.exp(-k60 / (t60 * (p[2] ?? 1) * SR)) : 1));
  const dec = new Float64Array(np).fill(1);
  const ph = new Float64Array(np).fill(phase);
  const w0 = (TAU * f0) / SR;
  for (let i = 0; i < len; i++) {
    const s = i / SR;
    let env;
    if (s < attack) env = 0.5 - 0.5 * Math.cos((Math.PI * s) / attack);
    else if (hold == null) env = 1;
    else if (s < attack + hold) env = 1;
    else env = 0.5 + 0.5 * Math.cos((Math.PI * (s - attack - hold)) / release);
    let w = w0;
    if (glide) w *= 2 ** ((glide.cents * Math.min(1, s / glide.over)) / 1200);
    if (vib) w *= 1 + vib * Math.sin(TAU * vibRate * s);
    let v = 0;
    for (let p = 0; p < np; p++) {
      ph[p] += w * ratio[p];
      v += amps[p] * dec[p] * Math.sin(ph[p]);
      dec[p] *= mul[p];
    }
    if (trem) v *= 1 - trem * (0.5 + 0.5 * Math.sin(TAU * tremRate * s));
    // the decaying tail fades to exact zero over its last 10 %
    if (hold == null && s > total * 0.9) env *= 0.5 + 0.5 * Math.cos((Math.PI * (s - total * 0.9)) / (total * 0.1));
    const x = v * env * amp;
    let j = start + i;
    if (o.wrap) j %= o.wrap;
    if (j < 0 || j >= buf.n) continue;
    buf.L[j] += x * gl;
    buf.R[j] += x * gr;
  }
}

/** RBJ biquad, coefficients updated on demand */
export class Biquad {
  constructor() {
    this.x1 = this.x2 = this.y1 = this.y2 = 0;
  }
  set(type, f, q = 0.707) {
    const w = (TAU * Math.min(f, SR * 0.45)) / SR;
    const c = Math.cos(w);
    const al = Math.sin(w) / (2 * q);
    let b0, b1, b2;
    if (type === 'lp') [b0, b1, b2] = [(1 - c) / 2, 1 - c, (1 - c) / 2];
    else if (type === 'hp') [b0, b1, b2] = [(1 + c) / 2, -(1 + c), (1 + c) / 2];
    else [b0, b1, b2] = [al, 0, -al]; // band-pass, 0 dB peak
    const a0 = 1 + al;
    this.b0 = b0 / a0;
    this.b1 = b1 / a0;
    this.b2 = b2 / a0;
    this.a1 = (-2 * c) / a0;
    this.a2 = (1 - al) / a0;
    return this;
  }
  run(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1;
    this.x1 = x;
    this.y2 = this.y1;
    this.y1 = y;
    return y;
  }
}

/**
 * Filtered noise: `f(s)` (Hz) and `env(s)` (0..1) are functions of time in the event, `pan(s)` optional.
 * Two cascaded filters for a softer slope.
 */
export function noise(buf, o) {
  const { t, dur, type = 'bp', q = 1, amp = 0.1, seed = 1 } = o;
  const r = rng(seed);
  const a = new Biquad();
  const b = new Biquad();
  const start = Math.round(t * SR);
  const len = Math.round(dur * SR);
  let pink = 0;
  for (let i = 0; i < len; i++) {
    const s = i / SR;
    if (i % 32 === 0) {
      const f = o.f(s);
      a.set(type, f, q);
      b.set(type, f, q);
    }
    // gently tilted noise (white → a one-pole smoothing mixed in): less hiss
    const w = r() * 2 - 1;
    pink = 0.94 * pink + 0.06 * w;
    const x = b.run(a.run(0.55 * w + 2.2 * pink)) * o.env(s) * amp;
    const [gl, gr] = panGains(o.pan ? o.pan(s) : 0);
    const j = start + i;
    if (j < 0 || j >= buf.n) continue;
    buf.L[j] += x * gl;
    buf.R[j] += x * gr;
  }
}

/** smooth 0→1→0 envelope helpers (seconds) */
export const swell = (a, d, total) => (s) => (s < a ? 0.5 - 0.5 * Math.cos((Math.PI * s) / a) : s < total - d ? 1 : s < total ? 0.5 + 0.5 * Math.cos((Math.PI * (s - total + d)) / d) : 0);

/** Freeverb-style stereo reverb (8 damped combs + 4 allpasses per side), returns a new wet buffer. */
export function reverb(buf, { room = 0.86, damp = 0.45, wet = 0.3, dry = 1, preDelay = 0.02 } = {}) {
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
  const alls = [556, 441, 341, 225];
  const scale = SR / 44100;
  const pre = Math.round(preDelay * SR);
  const out = { L: new Float32Array(buf.n), R: new Float32Array(buf.n), n: buf.n };
  for (const [side, spread] of [['L', 0], ['R', 23]]) {
    const inp = buf[side === 'L' ? 'L' : 'R'];
    const cs = combs.map((d) => ({ b: new Float32Array(Math.round((d + spread) * scale)), i: 0, st: 0 }));
    const as = alls.map((d) => ({ b: new Float32Array(Math.round((d + spread) * scale)), i: 0 }));
    const o = out[side];
    for (let n = 0; n < buf.n; n++) {
      const x = (n >= pre ? (buf.L[n - pre] + buf.R[n - pre]) * 0.5 : 0) * 0.015;
      let y = 0;
      for (const c of cs) {
        const v = c.b[c.i];
        c.st = v * (1 - damp) + c.st * damp;
        c.b[c.i] = x + c.st * room;
        if (++c.i >= c.b.length) c.i = 0;
        y += v;
      }
      for (const a of as) {
        const v = a.b[a.i];
        a.b[a.i] = y + v * 0.5;
        y = v - y;
        if (++a.i >= a.b.length) a.i = 0;
      }
      o[n] = inp[n] * dry + y * wet;
    }
  }
  return out;
}

/** gentle low-pass (one biquad per side) */
export function lowpass(buf, f, q = 0.6) {
  for (const side of ['L', 'R']) {
    const bq = new Biquad().set('lp', f, q);
    const a = buf[side];
    for (let i = 0; i < buf.n; i++) a[i] = bq.run(a[i]);
  }
  return buf;
}
export function highpass(buf, f, q = 0.6) {
  for (const side of ['L', 'R']) {
    const bq = new Biquad().set('hp', f, q);
    const a = buf[side];
    for (let i = 0; i < buf.n; i++) a[i] = bq.run(a[i]);
  }
  return buf;
}

export function slice(buf, from, len) {
  const a = Math.round(from * SR);
  const n = Math.round(len * SR);
  return { L: buf.L.slice(a, a + n), R: buf.R.slice(a, a + n), n };
}

export function peak(buf) {
  let p = 0;
  for (let i = 0; i < buf.n; i++) p = Math.max(p, Math.abs(buf.L[i]), Math.abs(buf.R[i]));
  return p;
}
export function gain(buf, g) {
  for (let i = 0; i < buf.n; i++) {
    buf.L[i] *= g;
    buf.R[i] *= g;
  }
  return buf;
}
export const db = (x) => 20 * Math.log10(x);

/** Fade the very start and end (sfx only; loops must not be faded). */
export function edges(buf, inMs = 2, outMs = 30) {
  const a = Math.round((inMs / 1000) * SR);
  const b = Math.round((outMs / 1000) * SR);
  for (let i = 0; i < a; i++) {
    const g = i / a;
    buf.L[i] *= g;
    buf.R[i] *= g;
  }
  for (let i = 0; i < b; i++) {
    const g = i / b;
    buf.L[buf.n - 1 - i] *= g;
    buf.R[buf.n - 1 - i] *= g;
  }
  return buf;
}

/** Trim trailing near-silence of an sfx (keeps 40 ms), returns a new buffer. */
export function trimTail(buf, floorDb = -70) {
  const th = 10 ** (floorDb / 20);
  let end = buf.n - 1;
  while (end > 0 && Math.abs(buf.L[end]) < th && Math.abs(buf.R[end]) < th) end--;
  const n = Math.min(buf.n, end + Math.round(0.04 * SR));
  return { L: buf.L.slice(0, n), R: buf.R.slice(0, n), n };
}

/** Write a 32-bit float WAV (stereo, or mono = average). */
export function writeWav(path, buf, { mono = false } = {}) {
  const ch = mono ? 1 : 2;
  const data = Buffer.alloc(buf.n * ch * 4);
  for (let i = 0; i < buf.n; i++) {
    if (mono) data.writeFloatLE((buf.L[i] + buf.R[i]) * 0.5, i * 4);
    else {
      data.writeFloatLE(buf.L[i], i * 8);
      data.writeFloatLE(buf.R[i], i * 8 + 4);
    }
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(3, 20); // IEEE float
  h.writeUInt16LE(ch, 22);
  h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * ch * 4, 28);
  h.writeUInt16LE(ch * 4, 32);
  h.writeUInt16LE(32, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, Buffer.concat([h, data]));
}

/** Integrated loudness (LUFS) and true-ish peak of a file, via ffmpeg ebur128. */
export function loudness(path) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', path, '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' });
  const s = r.stderr;
  const I = Number(/I:\s+(-?[\d.]+) LUFS/.exec(s.slice(s.lastIndexOf('Summary')))?.[1]);
  const P = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(s.slice(s.lastIndexOf('Summary')))?.[1]);
  return { I, P };
}

/**
 * AAC in .m4a. On macOS Apple's afconvert: better at low bitrates, and it writes the exact gapless length
 * (iTunSMPB: priming + remainder), so a loop of N samples plays back as exactly N samples (AVPlayer, ExoPlayer).
 * Elsewhere ffmpeg's aac with an edit list.
 */
let tool = null;
export function encode(wav, out, { kbps = 64, mono = false, vbrq = 0 } = {}) {
  tool ??= spawnSync('which', ['afconvert']).status === 0 ? 'afconvert' : 'ffmpeg';
  mkdirSync(dirname(out), { recursive: true });
  rmSync(out, { force: true });
  // Apple's AAC encoder takes no constant bitrate under 64 kbps for 44.1 kHz stereo: smaller files use its
  // quality VBR (`vbrq` 0…127; 60 ≈ 45 kbps for our soft music)
  const rate = vbrq ? ['-s', '3', '-u', 'vbrq', String(vbrq)] : ['-b', String(kbps * 1000)];
  if (tool === 'afconvert') execFileSync('afconvert', ['-f', 'm4af', '-d', `aac@${SR}`, ...rate, '-c', mono ? '1' : '2', wav, out]);
  else execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-ac', mono ? '1' : '2', '-ar', String(SR), '-c:a', 'aac', '-b:a', `${vbrq ? 48 : kbps}k`, '-movflags', '+faststart', out]);
}

/** the number of valid (gapless) sample frames of an .m4a, when the platform can tell (afinfo) */
export function validFrames(file) {
  const r = spawnSync('afinfo', [file], { encoding: 'utf8' });
  const m = /audio (\d+) valid frames/.exec(r.stdout ?? '');
  return m ? Number(m[1]) : null;
}
