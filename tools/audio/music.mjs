/**
 * The music loops (Bob, 2026-12-10: "unique for each session, nice, ambient, really putting the child to sleep").
 *
 * Every scene has several variations (dusk-1…4, story-1…4, night-1…3, lullaby-1…3) plus the start screen's night
 * bed (sunset-1). The app picks one variation per scene for each evening (src/audio: `music.evening(seed)`), and
 * starts the looping scenes at a different place each time, so no two evenings sound the same.
 *
 * The variations differ in their tonal centre, chord colours, the generated melody (seeded phrases, never a known
 * tune), the lead and echo instruments (music box, soft piano, celesta, harp, soft bell), the accompaniment and the
 * tempo. All of them use only the notes of F major (melodies: F major pentatonic, F G A C D), so every piece, every
 * crossfade and every chime or star note of the sound effects is consonant with every other. The centre changes the
 * mood (F: warm, D: tender minor, Bb: dreamy, C: floating) without a single clashing note.
 *
 * Calm by design: 52–62 bpm, no percussion, slow harmony (a chord lasts two bars), soft attacks (≥ 14 ms in the
 * melody instruments), a master low-pass, pads that breathe through a slow filter. The energy sinks through the
 * evening: dusk sings, story only drops a note now and then (voices talk over it), night is lower and sparser, and
 * the lullaby is the ending (src/audio fades it to silence).
 *
 * Seamless loops: the score is rendered three times in a row and the middle period is kept, so reverb tails, pad
 * releases and the drone (whole cycles per period) continue across the seam exactly as inside the piece.
 *
 * Melody notation (lullaby): "C5:2 A4:1 | G4:2 r:1" = note:beats, r = rest, | only for reading.
 */
import { air, bell, celesta, cricket, drone, glass, gust, harp, musicBox, softPad, softPiano } from './instruments.mjs';
import { Biquad, buffer, highpass, lowpass, midi, reverb, rng, slice, SR, TAU } from './lib.mjs';

export function parse(score) {
  const out = [];
  let beat = 0;
  for (const tok of score.split(/[\s|]+/).filter(Boolean)) {
    const [n, d] = tok.split(':');
    if (n !== 'r') out.push({ beat, m: midi(n), beats: Number(d) });
    beat += Number(d);
  }
  return { notes: out, beats: beat };
}

// ── harmony ─────────────────────────────────────────────────────────────────────────────────────────────────────
// chords as MIDI notes in a warm middle register (pads); only notes of F major, never E (it would rub against the
// stars' F) — nothing under Bb2, the drone holds the bass
const CH = {
  F: ['F3', 'A3', 'C4'],
  Fadd9: ['F3', 'C4', 'G4', 'A4'],
  F6: ['F3', 'A3', 'D4'],
  Dm: ['D3', 'F3', 'A3'],
  Dm7: ['D3', 'A3', 'C4', 'F4'],
  Bbmaj7: ['Bb2', 'F3', 'A3', 'D4'],
  Csus: ['C3', 'F3', 'G3'],
  C9sus: ['C3', 'G3', 'Bb3', 'D4'],
  Gm7: ['D3', 'F3', 'G3', 'Bb3'],
  Gsus: ['G2', 'D3', 'G3', 'C4'],
};
const chord = (name) => CH[name].map(midi);
const PENTA = new Set([5, 7, 9, 0, 2]); // F G A C D
/** the chord's notes a pentatonic melody may land on (pitch classes) */
const landing = (name) => [...new Set(chord(name).map((m) => m % 12))].filter((pc) => PENTA.has(pc));

/** tonal centres: drone root and a few slow progressions (one chord = two bars) */
const CENTRES = {
  F: { drone: 'F2', tonic: 5, progs: [['Fadd9', 'Dm7', 'Bbmaj7', 'Csus'], ['F6', 'Bbmaj7', 'Dm7', 'Csus'], ['Fadd9', 'Gm7', 'Fadd9', 'C9sus']] },
  D: { drone: 'D2', tonic: 2, progs: [['Dm7', 'Bbmaj7', 'Fadd9', 'Csus'], ['Dm7', 'Gm7', 'Bbmaj7', 'Dm7'], ['Dm', 'Bbmaj7', 'Dm7', 'C9sus']] },
  Bb: { drone: 'Bb1', tonic: 5, progs: [['Bbmaj7', 'Fadd9', 'Bbmaj7', 'Csus'], ['Bbmaj7', 'Dm7', 'Gm7', 'Fadd9'], ['Bbmaj7', 'F6', 'Gsus', 'Bbmaj7']] },
  C: { drone: 'C2', tonic: 0, progs: [['Csus', 'C9sus', 'Fadd9', 'Csus'], ['C9sus', 'Gm7', 'Bbmaj7', 'Csus'], ['Csus', 'Dm7', 'C9sus', 'Fadd9']] },
};

/** the pentatonic notes between two note names */
function scale(lo, hi) {
  const out = [];
  for (let m = midi(lo); m <= midi(hi); m++) if (PENTA.has(m % 12)) out.push(m);
  return out;
}

// ── melodies: seeded phrases with a lullaby arch ────────────────────────────────────────────────────────────────
const RHY = {
  4: [[2, 2], [3, 1], [2, 1, 1], [1, 1, 2], [4], [2, 2], [3, 1]],
  3: [[2, 1], [3], [1, 1, 1], [2, 1], [1, 2]],
};

/**
 * One phrase of `bars` bars: notes of `sc`, mostly steps, rising in the first half and sinking in the second, every
 * bar's first note on a note of its chord, the last note long on a chord note (`end: 'home'` = the centre's tonic).
 * Returns [{ bar, beat, m, beats }].
 */
function phrase(r, { bars, meter, sc, chordOf, startBar, from, end = 'open', tonic }) {
  const out = [];
  let i = from ?? Math.floor(sc.length / 2);
  const nearest = (pcs, around, preferDown = false) => {
    let best = around;
    let bd = 99;
    sc.forEach((m, k) => {
      if (!pcs.includes(m % 12)) return;
      const d = Math.abs(k - around) + (preferDown && k > around ? 0.5 : 0);
      if (d < bd) [bd, best] = [d, k];
    });
    return best;
  };
  for (let b = 0; b < bars; b++) {
    const last = b === bars - 1;
    const pcs = landing(chordOf(startBar + b));
    const rhythm = last ? (r() < 0.6 ? [meter] : [meter - 1, -1]) : RHY[meter][Math.floor(r() * RHY[meter].length)];
    let beat = 0;
    rhythm.forEach((d, k) => {
      if (d < 0) return; // a rest
      if (last) i = nearest(end === 'home' ? [tonic] : pcs, i, true);
      else if (k === 0) i = nearest(pcs, i);
      else {
        const up = b < bars / 2 ? 0.62 : 0.32;
        const step = r() < 0.18 ? 0 : r() < 0.82 ? 1 : 2;
        i += r() < up ? step : -step;
      }
      i = Math.max(0, Math.min(sc.length - 1, i));
      out.push({ bar: startBar + b, beat, m: sc[i], beats: d });
      beat += d;
    });
  }
  return out;
}

const INST = { musicBox, softPiano, celesta, harp, bell, glass };
/** melody instruments, a bit softer at the start than their sound-effect cousins */
const SOFT_ATTACK = { musicBox: 0.014, celesta: 0.016, bell: 0.02, harp: 0.014, glass: 0.025, softPiano: 0.014 };
function play(buf, at, notes, inst, v, o = {}) {
  const f = INST[inst];
  for (const n of notes) f(buf, at(n.bar, n.beat), n.m + (o.shift ?? 0), v * (n.beat === 0 ? 1 : 0.86), { attack: SOFT_ATTACK[inst], pan: o.pan ?? 0 });
}
/** a quiet answer: the phrase's last two notes an octave up, a beat or two after it ends */
function echo(buf, at, notes, inst, v, { pan = 0.4, meter, gapBeats = 1 }) {
  const tail = notes.slice(-2);
  if (!tail.length) return;
  const last = tail[tail.length - 1];
  const t0 = last.bar * meter + last.beat + last.beats + gapBeats;
  tail.forEach((n, k) => {
    const b = t0 + k * 1.5;
    INST[inst](buf, at(Math.floor(b / meter), b % meter), n.m + 12, v * (k ? 0.8 : 1), { attack: SOFT_ATTACK[inst], pan });
  });
}

/** accompaniment under a bar of `name` */
function accompany(buf, at, kind, b, name, meter, v = 1) {
  const [r0, a, c] = chord(name);
  if (kind === 'rock') {
    harp(buf, at(b, 0), r0 + 12, 0.36 * v, { pan: -0.3 });
    if (meter === 4) harp(buf, at(b, 2), (c ?? a) + 12, 0.24 * v, { pan: -0.2 });
    else {
      harp(buf, at(b, 1), a + 12, 0.2 * v, { pan: -0.15 });
      harp(buf, at(b, 2), (c ?? a) + 12, 0.2 * v, { pan: -0.15 });
    }
  } else if (kind === 'arp') {
    const tones = chord(name).map((m) => m + 12);
    for (let k = 0; k < meter; k++) harp(buf, at(b, k), tones[k % tones.length], (k ? 0.17 : 0.24) * v, { pan: -0.35 + 0.15 * k });
  } else if (kind === 'piano') {
    softPiano(buf, at(b, 0), r0, 0.34 * v, { pan: -0.25 });
    softPiano(buf, at(b, meter === 4 ? 2 : 1), a + 12, 0.2 * v, { pan: 0.15 });
  }
}

// ── rendering ───────────────────────────────────────────────────────────────────────────────────────────────────

/** a time-varying low-pass (the pads breathe): `f(t)` in Hz, periodic in the loop period */
function sweep(buf, f) {
  for (const side of ['L', 'R']) {
    const a = new Biquad();
    const b = new Biquad();
    const x = buf[side];
    for (let i = 0; i < buf.n; i++) {
      if (i % 64 === 0) {
        const fc = f(i / SR);
        a.set('lp', fc, 0.6);
        b.set('lp', fc, 0.6);
      }
      x[i] = b.run(a.run(x[i]));
    }
  }
}

/**
 * A piece = { bpm, meter, bars, chords: [name per bar], parts(buf, at, ctx), pad: {…}, drone, droneVol, lowpass, rev }.
 * Rendered over three periods; the middle one is returned.
 */
function render(piece) {
  const beat = 60 / piece.bpm;
  const bar = beat * piece.meter;
  const L = piece.bars * bar;
  const buf = buffer(L * 3);
  const pads = buffer(L * 3);
  for (let k = 0; k < 3; k++) {
    const t0 = k * L;
    const at = (b, bt = 0) => t0 + b * bar + bt * beat;
    // pads: one event per run of equal chords (the same seeds in every period: periodic)
    let i = 0;
    while (i < piece.bars) {
      let j = i;
      while (j + 1 < piece.bars && piece.chords[j + 1] === piece.chords[i]) j++;
      const dur = (j - i + 1) * bar;
      softPad(pads, at(i), chord(piece.chords[i]), dur + 0.8, piece.pad?.vol ?? 1, { attack: Math.min(3.5, dur * 0.5), release: 3.8, seed: 11 + 7 * i, bright: piece.pad?.bright ?? 1.8, spread: piece.pad?.spread ?? 6 });
      i = j + 1;
    }
    piece.parts(buf, at, { beat, bar, L, k, t0 });
  }
  // the pads breathe: a slow low-pass sweep, whole cycles per period
  const cyc = Math.max(1, Math.round(L / 24));
  const [lo, hi] = piece.pad?.sweep ?? [700, 1900];
  sweep(pads, (t) => lo * (hi / lo) ** (0.5 - 0.5 * Math.cos((TAU * cyc * t) / L)));
  for (let n = 0; n < buf.n; n++) {
    buf.L[n] += pads.L[n];
    buf.R[n] += pads.R[n];
  }
  if (piece.droneVol !== 0) drone(buf, 0, midi(piece.drone ?? 'F2'), L * 3, piece.droneVol ?? 0.8, { attack: 0.5, release: 0.5, period: L });
  lowpass(buf, piece.lowpass ?? 4400);
  highpass(buf, 50); // nothing below the drone: no rumble
  const wet = reverb(buf, piece.rev ?? { room: 0.9, damp: 0.5, wet: 0.36 });
  return { buf: slice(wet, L, L), seconds: L, samples: Math.round(L * SR) };
}

/** two bars per chord of a progression, repeated to fill `bars` */
const spell = (prog, bars) => Array.from({ length: bars }, (_, b) => prog[Math.floor(b / 2) % prog.length]);

// ── the scenes ──────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * dusk: the evening begins. Pads only for two bars, then a sung phrase A, its answer A', a breath with an echo,
 * phrase B, and A'' that comes home; a soft accompaniment under the second half.
 */
function dusk(o) {
  const c = CENTRES[o.centre];
  const bars = 20;
  const chords = spell(c.progs[o.prog], bars);
  return {
    bpm: o.bpm,
    meter: 4,
    bars,
    chords,
    drone: c.drone,
    pad: { bright: o.bright ?? 1.8, vol: 1 },
    parts: (buf, at) => {
      const r = rng(o.seed); // the same melody in every period
      const sc = scale('F4', 'F5');
      const ch = (b) => chords[b % bars];
      const A = phrase(r, { bars: 4, meter: 4, sc, chordOf: ch, startBar: 2, tonic: c.tonic });
      const head = (p, shift) => p.filter((n) => n.bar < 4).map((n) => ({ ...n, bar: n.bar + shift }));
      const A2 = [...head(A, 4), ...phrase(r, { bars: 2, meter: 4, sc, chordOf: ch, startBar: 8, from: sc.indexOf(A[A.length - 1].m), end: 'home', tonic: c.tonic })];
      const B = phrase(r, { bars: 4, meter: 4, sc, chordOf: ch, startBar: 12, from: sc.length - 3, tonic: c.tonic });
      const A3 = [...head(A, 14), ...phrase(r, { bars: 2, meter: 4, sc, chordOf: ch, startBar: 18, from: 3, end: 'home', tonic: c.tonic })];
      for (const [p, v] of [[A, 0.9], [A2, 0.85], [B, 0.85], [A3, 0.8]]) play(buf, at, p, o.lead, v);
      echo(buf, at, A2, o.echo, 0.32, { meter: 4 });
      echo(buf, at, B, o.echo, 0.28, { meter: 4, pan: -0.4 });
      for (let b = 10; b < bars; b++) accompany(buf, at, o.acc, b, chords[b], 4, 0.9);
    },
  };
}

/** story: under the mini-games and the voices: pads, drone and a small motif of two or three notes now and then */
function story(o) {
  const c = CENTRES[o.centre];
  const bars = 16;
  const chords = spell(c.progs[o.prog], bars);
  return {
    bpm: o.bpm,
    meter: 4,
    bars,
    chords,
    drone: c.drone,
    droneVol: 0.75,
    pad: { bright: o.bright ?? 1.9, vol: 0.9, sweep: [650, 1600] },
    lowpass: 4000,
    parts: (buf, at) => {
      const r = rng(o.seed);
      const sc = scale('A4', 'D6');
      for (let b = 0; b < bars; b += 2) {
        if (r() < 0.25) continue; // some bars stay empty
        const pcs = landing(chords[b]);
        let i = sc.findIndex((m) => pcs.includes(m % 12) && m >= midi('C5') + Math.floor(r() * 5));
        if (i < 0) i = 3;
        const n = 1 + Math.floor(r() * 3);
        let beat = 1 + Math.floor(r() * 2);
        for (let k = 0; k < n; k++) {
          const inst = k === 0 ? o.lead : o.echo;
          INST[inst](buf, at(b, beat), sc[Math.max(0, Math.min(sc.length - 1, i))], (0.34 + r() * 0.1) * (k ? 0.8 : 1), { attack: SOFT_ATTACK[inst], pan: (r() - 0.5) * 0.9 });
          i += r() < 0.6 ? -1 : 1;
          beat += 1 + Math.floor(r() * 2);
        }
      }
    },
  };
}

/** night: the darkened sky, deeper and slower: a low phrase far apart, rare high twinkles, a breath of air */
function night(o) {
  const c = CENTRES[o.centre];
  const bars = 16;
  const chords = spell(c.progs[o.prog], bars);
  return {
    bpm: o.bpm,
    meter: 4,
    bars,
    chords,
    drone: c.drone,
    droneVol: 0.85,
    pad: { bright: 2.1, vol: 1, sweep: [550, 1300], spread: 7 },
    lowpass: 3600,
    rev: { room: 0.93, damp: 0.55, wet: 0.42 },
    parts: (buf, at, { L, k }) => {
      const r = rng(o.seed);
      const sc = scale('D4', 'A5');
      const ch = (b) => chords[b % bars];
      const A = phrase(r, { bars: 4, meter: 4, sc, chordOf: ch, startBar: 2, from: 3, tonic: c.tonic });
      const B = phrase(r, { bars: 4, meter: 4, sc, chordOf: ch, startBar: 10, from: 4, end: 'home', tonic: c.tonic });
      play(buf, at, A, o.lead, 0.62);
      play(buf, at, B, o.lead, 0.56);
      if (o.lullaby) {
        // the lullaby's opening, far away, stretched (one 3/4 bar per 4/4 bar)
        for (const n of parse(LULLABY.A1).notes) musicBox(buf, at(6 + Math.floor(n.beat / 3), (n.beat % 3) * (4 / 3)), n.m, 0.3, { attack: 0.016, pan: 0.3 });
      }
      const high = scale('F5', 'F6');
      for (let b = 0; b < bars; b++) {
        if (r() < 0.55) continue;
        celesta(buf, at(b, Math.floor(r() * 4) + (r() < 0.5 ? 0.5 : 0)), high[Math.floor(r() * high.length)], 0.18 + r() * 0.08, { attack: 0.018, pan: (r() - 0.5) * 1.2 });
      }
      air(buf, k * L - 2, L + 4, 0.9, 5); // the same noise every period
    },
  };
}

/** The lullaby (3/4). Its first 8 notes are the stars' notes (CONCEPT §6: the child "builds" the opening). */
export const LULLABY = {
  A1: 'C5:2 A4:1 | G4:2 A4:1 | C5:1 D5:1 C5:1 | A4:3',
  A2: 'C5:2 A4:1 | G4:2 F4:1 | G4:1 A4:1 G4:1 | F4:3',
  B1: 'D5:2 C5:1 | A4:2 C5:1 | D5:1 F5:1 D5:1 | C5:3',
  B2: 'D5:2 C5:1 | A4:2 G4:1 | A4:1 G4:1 D4:1 | F4:3',
};
export const STAR_NOTES = parse(LULLABY.A1).notes.map((n) => n.m); // C5 A4 G4 A4 C5 D5 C5 A4

/** lullaby: the ending, our own tune; the arrangements differ (lead, accompaniment, the colour of the repeat) */
function lullaby(o) {
  const chords = ['Fadd9', 'Csus', 'F', 'Dm7', 'Bbmaj7', 'F', 'F', 'Dm7', 'Csus', 'F', 'Bbmaj7', 'F', 'Dm7', 'Csus', 'Bbmaj7', 'F', 'Csus', 'F', 'F', 'Dm7', 'Bbmaj7', 'F', 'F', 'Dm7', 'Csus', 'F', 'Bbmaj7', 'Csus'];
  return {
    bpm: o.bpm,
    meter: 3,
    bars: 28,
    chords,
    drone: 'F2',
    droneVol: 0.7,
    pad: { bright: o.bright ?? 1.9, vol: o.padVol ?? 0.9 },
    lowpass: 4200,
    parts: (buf, at) => {
      const tune = (start, score, inst, v, opt = {}) => {
        for (const n of parse(score).notes) INST[inst](buf, at(start + Math.floor(n.beat / 3), n.beat % 3), n.m + (opt.shift ?? 0), v * (n.beat % 3 === 0 ? 1 : 0.85), { attack: SOFT_ATTACK[inst], pan: opt.pan ?? 0 });
      };
      tune(2, LULLABY.A1, o.lead, 1);
      tune(6, LULLABY.A2, o.lead, 1);
      tune(10, LULLABY.B1, o.lead, 0.95);
      tune(14, LULLABY.B2, o.lead, 0.95);
      tune(18, LULLABY.A1, o.repeat, 0.85, { pan: 0.2 });
      tune(22, LULLABY.A2, o.repeat, 0.85, { pan: 0.2 });
      tune(18, LULLABY.A1, o.lead, 0.3, { shift: -12, pan: -0.3 });
      tune(22, LULLABY.A2, o.lead, 0.3, { shift: -12, pan: -0.3 });
      chords.forEach((c, b) => accompany(buf, at, o.acc, b, c, 3, o.accVol ?? 1));
    },
  };
}

/**
 * sunset: the start screen, while Pan Sowa dozes: a summer night meadow. Crickets near and far, a soft wind in the
 * grass, now and then a wind chime, and a very quiet pad underneath. No melody: the dusk music begins when he wakes.
 */
function sunset(o) {
  const bars = 12;
  const chords = spell(['Fadd9', 'Dm7', 'Bbmaj7'], bars);
  return {
    bpm: 60,
    meter: 4,
    bars,
    chords,
    drone: 'F2',
    droneVol: 0.3,
    pad: { bright: 2.2, vol: 0.5, sweep: [500, 1200], spread: 8 },
    lowpass: 6500,
    rev: { room: 0.9, damp: 0.45, wet: 0.4 },
    parts: (buf, _at, { L, t0 }) => {
      const r = rng(o.seed);
      // crickets: each its own pitch, place, chirp length and rhythm; the far ones quieter
      const crickets = [
        { f: 4350, v: 0.9, pan: -0.55, every: 0.92, pulses: 3 },
        { f: 4720, v: 0.6, pan: 0.6, every: 1.27, pulses: 4 },
        { f: 3980, v: 0.35, pan: 0.15, every: 0.71, pulses: 2 },
        { f: 5050, v: 0.28, pan: -0.2, every: 1.63, pulses: 3 },
      ];
      for (const c of crickets) {
        // chirping in spells with small pauses, like real ones
        let t = r() * c.every;
        while (t < L) {
          const end = Math.min(L, t + 4 + r() * 10);
          while (t < end) {
            cricket(buf, t0 + t, c.f * (1 + (r() - 0.5) * 0.004), c.v * (0.85 + r() * 0.3), { pulses: c.pulses, rate: 28 + r() * 4, pan: c.pan });
            t += c.every * (0.94 + r() * 0.12);
          }
          t += 1.5 + r() * 4;
        }
      }
      // wind in the grass: slow gusts
      let g = 0;
      let id = 0;
      while (g < L) {
        const dur = 7 + r() * 7;
        gust(buf, t0 + g, dur, 0.7 + r() * 0.5, { seed: 30 + id++, f: 420 + r() * 260, pan: (r() - 0.5) * 0.8 });
        g += dur * (0.55 + r() * 0.3);
      }
      // a wind chime now and then: two or three high notes, very soft
      const notes = scale('C5', 'D6');
      let w = 3 + r() * 4;
      while (w < L - 2) {
        let i = Math.floor(r() * notes.length);
        const n = 2 + Math.floor(r() * 2);
        for (let k = 0; k < n; k++) {
          glass(buf, t0 + w + k * (0.35 + r() * 0.4), notes[Math.max(0, Math.min(notes.length - 1, i))], 0.16 + r() * 0.08, { attack: 0.03, pan: 0.5 * (r() - 0.5) });
          i += r() < 0.5 ? -1 : -2;
        }
        w += 8 + r() * 8;
      }
    },
  };
}

// ── the variations ──────────────────────────────────────────────────────────────────────────────────────────────

const V = {
  sunset: [{ seed: 9001 }],
  dusk: [
    { seed: 101, centre: 'F', prog: 0, bpm: 62, lead: 'musicBox', echo: 'celesta', acc: 'rock' },
    { seed: 202, centre: 'D', prog: 0, bpm: 58, lead: 'softPiano', echo: 'bell', acc: 'piano', bright: 2 },
    { seed: 303, centre: 'Bb', prog: 1, bpm: 60, lead: 'celesta', echo: 'harp', acc: 'arp', bright: 1.6 },
    { seed: 404, centre: 'C', prog: 2, bpm: 60, lead: 'harp', echo: 'musicBox', acc: 'piano' },
  ],
  story: [
    { seed: 111, centre: 'F', prog: 1, bpm: 60, lead: 'bell', echo: 'celesta' },
    { seed: 222, centre: 'D', prog: 1, bpm: 58, lead: 'softPiano', echo: 'softPiano', bright: 2 },
    { seed: 333, centre: 'Bb', prog: 0, bpm: 60, lead: 'celesta', echo: 'musicBox', bright: 1.7 },
    { seed: 444, centre: 'C', prog: 1, bpm: 58, lead: 'harp', echo: 'bell' },
  ],
  night: [
    { seed: 121, centre: 'D', prog: 0, bpm: 54, lead: 'musicBox', lullaby: true },
    { seed: 232, centre: 'Bb', prog: 2, bpm: 52, lead: 'softPiano' },
    { seed: 343, centre: 'F', prog: 2, bpm: 54, lead: 'harp' },
  ],
  lullaby: [
    { bpm: 62, lead: 'musicBox', repeat: 'celesta', acc: 'rock' },
    { bpm: 58, lead: 'softPiano', repeat: 'musicBox', acc: 'piano', accVol: 0.9, bright: 2 },
    { bpm: 60, lead: 'celesta', repeat: 'harp', acc: 'arp', accVol: 0.85, padVol: 1.1, bright: 1.7 },
  ],
};
const MAKE = { sunset, dusk, story, night, lullaby };

/** name (dusk-2) → { scene, seconds, make() → { buf, seconds, samples } } */
export const PIECES = Object.fromEntries(
  Object.entries(V).flatMap(([scene, list]) =>
    list.map((o, i) => {
      const spec = () => MAKE[scene](o);
      const s = spec();
      return [`${scene}-${i + 1}`, { scene, seconds: (s.bars * s.meter * 60) / s.bpm, make: () => render(spec()) }];
    }),
  ),
);
