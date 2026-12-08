/**
 * The four music loops. All in F major pentatonic (F G A C D) so every piece, every crossfade and every chime
 * (src/audio sfx) is consonant with every other. Slow (60–64 bpm), no percussion, soft attacks.
 *
 * Seamless loops: the score is rendered three times in a row and the middle period is kept, so reverb tails, pad
 * releases and the drone (whole cycles per period) continue across the seam exactly as inside the piece.
 *
 * Melody notation: "C5:2 A4:1 | G4:2 r:1" = note:beats, r = rest, | only for reading.
 */
import { air, bell, celesta, drone, harp, musicBox, pad } from './instruments.mjs';
import { buffer, highpass, lowpass, midi, reverb, rng, slice, SR } from './lib.mjs';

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

// chords as MIDI notes in a warm middle register (pads; nothing under C3, the drone holds the bass)
const CH = {
  F: ['F3', 'A3', 'C4'],
  Dm: ['D3', 'F3', 'A3'],
  Bb: ['D3', 'F3', 'Bb3'],
  Csus: ['C3', 'F3', 'G3'],
  C: ['C3', 'G3', 'C4'],
  Gm7: ['D3', 'F3', 'G3', 'Bb3'],
};
const chord = (name) => CH[name].map(midi);
const root = (name) => chord(name)[0];

/** The lullaby (3/4). Its first 8 notes are the stars' notes (CONCEPT §6: the child "builds" the opening). */
export const LULLABY = {
  A1: 'C5:2 A4:1 | G4:2 A4:1 | C5:1 D5:1 C5:1 | A4:3',
  A2: 'C5:2 A4:1 | G4:2 F4:1 | G4:1 A4:1 G4:1 | F4:3',
  B1: 'D5:2 C5:1 | A4:2 C5:1 | D5:1 F5:1 D5:1 | C5:3',
  B2: 'D5:2 C5:1 | A4:2 G4:1 | A4:1 G4:1 D4:1 | F4:3',
};
export const STAR_NOTES = parse(LULLABY.A1).notes.map((n) => n.m); // C5 A4 G4 A4 C5 D5 C5 A4

/**
 * A piece = { bpm, meter, bars, chords: [name per bar], parts: (buf, at(bar, beat), period) => void, rev }.
 * Rendered over three periods; the middle one is returned.
 */
function render(piece) {
  const beat = 60 / piece.bpm;
  const bar = beat * piece.meter;
  const L = piece.bars * bar;
  const buf = buffer(L * 3);
  for (let k = 0; k < 3; k++) {
    const t0 = k * L;
    const at = (b, bt = 0) => t0 + b * bar + bt * beat;
    // pads: one event per run of equal chords
    let i = 0;
    while (i < piece.bars) {
      let j = i;
      while (j + 1 < piece.bars && piece.chords[j + 1] === piece.chords[i]) j++;
      const dur = (j - i + 1) * bar;
      pad(buf, at(i), chord(piece.chords[i]), dur + 0.6, piece.padVol ?? 1, { attack: Math.min(3, dur * 0.45), release: 3.2, seed: 11 + 7 * i });
      i = j + 1;
    }
    piece.parts(buf, at, { beat, bar, L, k });
  }
  drone(buf, 0, piece.drone ?? midi('F2'), L * 3, piece.droneVol ?? 1, { attack: 0.5, release: 0.5, period: L });
  lowpass(buf, piece.lowpass ?? 5200);
  highpass(buf, 55); // nothing below the drone: no rumble
  const wet = reverb(buf, piece.rev ?? { room: 0.88, damp: 0.5, wet: 0.32 });
  return { buf: slice(wet, L, L), seconds: L, samples: Math.round(L * SR) };
}

/** play a parsed melody from (bar, beat) with an instrument */
function melody(at, startBar, score, inst, buf, v = 1, o = {}) {
  const { notes } = parse(score);
  const meter = o.meter ?? 3;
  for (const n of notes) inst(buf, at(startBar + Math.floor(n.beat / meter), n.beat % meter), n.m + (o.shift ?? 0), v * (o.accent && n.beat % meter === 0 ? 1 : 0.85), o.inst ?? {});
}

export const PIECES = {
  /** dusk — the evening begins: warm pad, a slow singing music-box tune, a soft rocking harp in the second half */
  dusk: () =>
    render({
      bpm: 64,
      meter: 4,
      bars: 24,
      chords: ['F', 'Dm', 'F', 'Dm', 'Bb', 'F', 'Dm', 'Bb', 'F', 'F', 'Bb', 'Csus', 'Dm', 'Bb', 'F', 'Csus', 'F', 'Dm', 'Csus', 'F', 'Bb', 'F', 'Dm', 'Csus'],
      parts: (buf, at) => {
        const A = 'A4:2 C5:2 | D5:3 C5:1 | A4:2 G4:2 | F4:4 | G4:2 A4:2 | C5:2 D5:1 C5:1 | A4:4';
        const B = 'D5:2 F5:2 | D5:3 C5:1 | A4:2 C5:2 | G4:4 | A4:2 G4:1 F4:1 | D4:2 F4:2 | G4:2 A4:1 G4:1 | F4:4';
        melody(at, 2, A, musicBox, buf, 0.9, { meter: 4 });
        melody(at, 12, B, musicBox, buf, 0.85, { meter: 4 });
        // a few high echoes, very quiet
        for (const [b, bt, n] of [[9, 2, 'C6'], [11, 2, 'A5'], [21, 0, 'F5'], [23, 2, 'G5']]) celesta(buf, at(b, bt), midi(n), 0.35, { pan: 0.4 });
        // rocking harp under phrase B: root on 1, fifth on 3
        const ch = ['Dm', 'Bb', 'F', 'Csus', 'F', 'Dm', 'Csus', 'F', 'Bb', 'F', 'Dm', 'Csus'];
        ch.forEach((c, i) => {
          const r = root(c) + 12;
          harp(buf, at(12 + i, 0), r, 0.4, { pan: -0.3 });
          harp(buf, at(12 + i, 2), r + 7, 0.28, { pan: -0.2 });
        });
      },
    }),

  /** story — under the mini-games and voices: drone, pad and a single soft note now and then */
  story: () =>
    render({
      bpm: 60,
      meter: 4,
      bars: 20,
      padVol: 0.85,
      chords: ['F', 'F', 'F', 'F', 'Dm', 'Dm', 'Dm', 'Dm', 'Bb', 'Bb', 'Bb', 'Bb', 'F', 'F', 'F', 'F', 'Csus', 'Csus', 'Csus', 'Csus'],
      parts: (buf, at) => {
        const r = rng(42);
        const tones = { 0: ['A4', 'C5', 'F5'], 4: ['D5', 'A4', 'F4'], 8: ['D5', 'F5', 'C5'], 12: ['C5', 'A4', 'F5'], 16: ['G4', 'C5', 'F5'] };
        for (let b = 0; b < 20; b += 2) {
          const pool = tones[Math.floor(b / 4) * 4];
          const n = pool[Math.floor(r() * pool.length)];
          const inst = r() < 0.5 ? bell : celesta;
          inst(buf, at(b, 1 + Math.floor(r() * 2)), midi(n), 0.38 + r() * 0.12, { pan: (r() - 0.5) * 0.8 });
        }
      },
    }),

  /** night — the darkened sky: deeper chords, slow high twinkles, the lullaby's first phrase far away */
  night: () =>
    render({
      bpm: 60,
      meter: 4,
      bars: 24,
      drone: midi('D2'),
      droneVol: 0.85,
      lowpass: 4600,
      rev: { room: 0.92, damp: 0.55, wet: 0.4 },
      chords: ['Dm', 'Dm', 'Dm', 'Bb', 'Bb', 'Bb', 'F', 'F', 'F', 'Csus', 'Csus', 'Csus', 'Dm', 'Dm', 'Dm', 'Bb', 'Bb', 'Bb', 'Gm7', 'Gm7', 'Gm7', 'Csus', 'Csus', 'Csus'],
      parts: (buf, at, { L, k }) => {
        const r = rng(77);
        for (let b = 0; b < 24; b++) {
          if (r() < 0.35) continue;
          const n = ['F5', 'G5', 'A5', 'C6', 'D6', 'F6'][Math.floor(r() * 6)];
          celesta(buf, at(b, Math.floor(r() * 4) + (r() < 0.5 ? 0.5 : 0)), midi(n), 0.22 + r() * 0.1, { pan: (r() - 0.5) * 1.2 });
        }
        // the lullaby, far away, in bars 12–15 (4/4 here, so stretched: one 3/4 bar per 4/4 bar)
        const { notes } = parse(LULLABY.A1);
        for (const n of notes) musicBox(buf, at(12 + Math.floor(n.beat / 3), (n.beat % 3) * (4 / 3)), n.m, 0.42, { pan: 0.25 });
        air(buf, k * L - 2, L + 4, 1, 5); // same noise every period
      },
    }),

  /** lullaby — the ending: our own simple tune (3/4), music box over a rocking harp; celesta on the repeat */
  lullaby: () =>
    render({
      bpm: 64,
      meter: 3,
      bars: 28,
      chords: [
        'F', 'Csus', // intro
        'F', 'Dm', 'Bb', 'F', // A1
        'F', 'Dm', 'Csus', 'F', // A2
        'Bb', 'F', 'Dm', 'Csus', // B1
        'Bb', 'F', 'Csus', 'F', // B2
        'F', 'Dm', 'Bb', 'F', // A1'
        'F', 'Dm', 'Csus', 'F', // A2'
        'Bb', 'Csus', // outro
      ],
      parts: (buf, at) => {
        melody(at, 2, LULLABY.A1, musicBox, buf, 1, { accent: true });
        melody(at, 6, LULLABY.A2, musicBox, buf, 1, { accent: true });
        melody(at, 10, LULLABY.B1, musicBox, buf, 0.95, { accent: true });
        melody(at, 14, LULLABY.B2, musicBox, buf, 0.95, { accent: true });
        melody(at, 18, LULLABY.A1, celesta, buf, 0.85, { accent: true, inst: { pan: 0.2 } });
        melody(at, 22, LULLABY.A2, celesta, buf, 0.85, { accent: true, inst: { pan: 0.2 } });
        // a quiet music box an octave lower doubles the repeat
        melody(at, 18, LULLABY.A1, musicBox, buf, 0.35, { shift: -12, inst: { pan: -0.3 } });
        melody(at, 22, LULLABY.A2, musicBox, buf, 0.35, { shift: -12, inst: { pan: -0.3 } });
        // rocking accompaniment: low root on 1, two soft chord tones on 2 and 3
        const chords = ['F', 'Csus', 'F', 'Dm', 'Bb', 'F', 'F', 'Dm', 'Csus', 'F', 'Bb', 'F', 'Dm', 'Csus', 'Bb', 'F', 'Csus', 'F', 'F', 'Dm', 'Bb', 'F', 'F', 'Dm', 'Csus', 'F', 'Bb', 'Csus'];
        chords.forEach((c, b) => {
          const [r0, a, bb] = chord(c);
          harp(buf, at(b, 0), r0, 0.5, { pan: -0.35 });
          harp(buf, at(b, 1), a + 12, 0.24, { pan: -0.15 });
          harp(buf, at(b, 2), bb + 12, 0.24, { pan: -0.15 });
        });
      },
    }),
};
