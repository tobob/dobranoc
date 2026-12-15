/**
 * Sound effects. Short, soft, no hard transients (every attack ≥ 3 ms on a raised cosine), pitched ones in
 * F major pentatonic like the music. Each entry: name → { seconds, peakDb, render(buf) }; the renderer normalises
 * every file to its own peak (all ≤ −6 dBFS) and the app adds a little random pitch and volume on top.
 */
import { bell, celesta, glass, musicBox, pad } from './instruments.mjs';
import { hz, midi, noise, swell, tone } from './lib.mjs';
import { LULLABY, parse, STAR_NOTES } from './music.mjs';

const PENTA_UP = ['F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5', 'C6', 'D6'].map(midi);

/** a woody, rounded knock (marimba-like ratios, very short upper modes) */
function wood(buf, t, m, v = 1, pan = 0) {
  tone(buf, { t, f: hz(m), amp: 0.3 * v, attack: 0.004, t60: 0.42, pan, partials: [[1, 1, 1], [3.93, 0.12, 0.25], [9.2, 0.02, 0.08]] });
}

const SFX = {};

SFX.tap = (variant) => ({
  seconds: 0.6,
  peakDb: -10,
  render: (b) => {
    const m = midi(['C5', 'A4', 'D5'][variant]);
    wood(b, 0, m, 1);
    tone(b, { t: 0.004, f: hz(m + 12), amp: 0.05, attack: 0.006, t60: 0.5, partials: [[1, 1]] });
  },
});

SFX.pick = (variant) => ({
  seconds: 0.55,
  peakDb: -12,
  render: (b) => {
    const f0 = [650, 720, 600][variant];
    noise(b, { t: 0, dur: 0.42, f: (s) => f0 * 2 ** (s * 3.2), q: 1.6, amp: 0.9, seed: 10 + variant, env: swell(0.06, 0.25, 0.42) });
    tone(b, { t: 0.02, f: hz(midi('C5')), amp: 0.06, attack: 0.03, t60: 0.5, glide: { cents: 500, over: 0.18 }, partials: [[1, 1], [2, 0.2]] });
  },
});

SFX.drop = (variant) => ({
  seconds: 0.6,
  peakDb: -12,
  render: (b) => {
    noise(b, { t: 0, dur: 0.35, f: (s) => 1500 * 2 ** (-s * 4), q: 1.2, amp: 0.7, seed: 20 + variant, env: swell(0.04, 0.22, 0.35) });
    tone(b, { t: 0.12, f: [190, 175, 205][variant], amp: 0.22, attack: 0.008, t60: 0.28, glide: { cents: -300, over: 0.12 }, partials: [[1, 1], [2, 0.15]] });
  },
});

SFX.snap = (variant) => ({
  seconds: 0.9,
  peakDb: -9,
  render: (b) => {
    // a warm "pyk": soft low-mid knock with a falling pitch, then a tiny bell on top
    const m = midi(['F4', 'G4', 'A4'][variant]);
    tone(b, { t: 0, f: hz(m), amp: 0.32, attack: 0.005, t60: 0.35, glide: { cents: -200, over: 0.06 }, partials: [[1, 1], [2, 0.25, 0.6], [3, 0.06, 0.3]] });
    noise(b, { t: 0, dur: 0.06, f: () => 900, q: 0.9, amp: 0.25, seed: 30 + variant, env: swell(0.004, 0.05, 0.06) });
    bell(b, 0.05, m + 24, 0.35);
  },
});

SFX.right = (variant) => ({
  seconds: 2.4,
  peakDb: -9,
  render: (b) => {
    const notes = [['A5', 'C6', 'F6'], ['C6', 'D6', 'F6'], ['F5', 'A5', 'C6']][variant].map(midi);
    notes.forEach((m, i) => celesta(b, i * 0.14, m, 0.9 - i * 0.1, { pan: -0.3 + i * 0.3 }));
    bell(b, 0.28, notes[2] - 12, 0.3);
  },
});

SFX.hint = () => ({
  seconds: 1.2,
  peakDb: -18,
  render: (b) => {
    tone(b, { t: 0, f: hz(midi('D5')), amp: 0.2, attack: 0.07, t60: 0.9, partials: [[1, 1], [2, 0.1]] });
    tone(b, { t: 0.18, f: hz(midi('C5')), amp: 0.15, attack: 0.07, t60: 0.9, partials: [[1, 1], [2, 0.1]] });
  },
});

/** count-1…10: one music-box note per counted item, rising through the pentatonic scale */
for (let i = 0; i < 10; i++)
  SFX[`count-${i + 1}`] = () => ({
    seconds: 2,
    peakDb: -10,
    render: (b) => musicBox(b, 0, PENTA_UP[i], 1),
  });

/** light-1…8: glassy twinkle on the lullaby's opening notes (an octave up) */
STAR_NOTES.forEach((m, i) => {
  SFX[`light-${i + 1}`] = () => ({
    seconds: 2.2,
    peakDb: -11,
    render: (b) => {
      glass(b, 0, m + 12, 1);
      glass(b, 0.05, m + 24, 0.22, { pan: 0.4 });
    },
  });
  /** star-1…8: the same notes as a music box (the stars "build" the lullaby's opening) */
  SFX[`star-${i + 1}`] = () => ({
    seconds: 3,
    peakDb: -11,
    render: (b) => {
      musicBox(b, 0, m + 12, 1);
      celesta(b, 0.02, m + 24, 0.18, { pan: 0.3 });
    },
  });
});

/**
 * star-9: the lullaby's resting note (F4, an octave up like the others). The stars play the tune's opening, then the sky
 * answers A G F (star-2, star-3, star-9) so a few taps always end like a phrase of a lullaby, not on a hanging note
 * (Bob 2026-12-15: "playing on the stars does not make a pretty lullaby").
 */
SFX['star-9'] = () => ({
  seconds: 4.5,
  peakDb: -11,
  render: (b) => {
    const m = midi('F4');
    musicBox(b, 0, m + 12, 1);
    celesta(b, 0.02, m + 24, 0.18, { pan: 0.3 });
    glass(b, 0.03, m + 12, 0.1, { pan: -0.2, t60: 2.6 });
  },
});

/** star-pad: a soft F-major bed (F A C + the low F) that blooms under the first star and keeps the notes together */
SFX['star-pad'] = () => ({
  seconds: 16,
  peakDb: -22,
  render: (b) => {
    const ch = ['F3', 'A3', 'C4', 'G4'].map(midi);
    pad(b, 0.2, ch, 12, 0.9, { attack: 2.4, release: 3.2, seed: 21 });
    pad(b, 7, ['D3', 'F3', 'A3', 'C4'].map(midi), 8, 0.55, { attack: 2.6, release: 4, seed: 23 });
  },
});

/** twinkle-1…3: a tiny high sparkle in the sky (sfx('star') without n) */
for (let i = 0; i < 3; i++)
  SFX[`twinkle-${i + 1}`] = () => ({
    seconds: 1.6,
    peakDb: -16,
    render: (b) => {
      const [a, c] = [['C7', 'F7'], ['A6', 'D7'], ['D7', 'G7']][i].map(midi);
      glass(b, 0, a, 0.8, { t60: 1.2, pan: -0.2 });
      glass(b, 0.09, c, 0.45, { t60: 1.0, pan: 0.3 });
    },
  });

SFX.stroke = (variant) => ({
  seconds: 0.8,
  peakDb: -14,
  render: (b) => {
    const d = [0.6, 0.55, 0.7][variant];
    noise(b, { t: 0, dur: d, f: (s) => 1600 + 900 * Math.sin((Math.PI * s) / d), q: 0.7, amp: 0.6, seed: 40 + variant, env: swell(d * 0.35, d * 0.55, d), pan: (s) => -0.3 + (0.6 * s) / d });
  },
});

SFX.yawn = (variant) => ({
  seconds: 2.4,
  peakDb: -12,
  render: (b) => {
    // a breath in (airy, rising), then a long soft breath out with a hummed falling tone through a vowel-like filter
    noise(b, { t: 0, dur: 0.7, f: (s) => 900 + 700 * s, q: 1.2, amp: 0.35, seed: 50 + variant, env: swell(0.3, 0.3, 0.7) });
    const f0 = hz(midi(['A4', 'G4', 'C5'][variant]));
    const out = 1.5;
    noise(b, { t: 0.6, dur: out, f: (s) => 1100 - 450 * (s / out), q: 2.2, amp: 0.4, seed: 60 + variant, env: swell(0.25, 0.9, out) });
    tone(b, { t: 0.62, f: f0, amp: 0.09, attack: 0.25, hold: 0.55, release: 0.65, glide: { cents: -700, over: 1.3 }, vib: 0.004, vibRate: 4.5, partials: [[1, 1], [2, 0.35], [3, 0.12], [4, 0.04]] });
  },
});

SFX.sleep = () => ({
  seconds: 4,
  peakDb: -12,
  render: (b) => {
    ['F6', 'D6', 'C6', 'A5', 'F5'].map(midi).forEach((m, i) => celesta(b, i * 0.22, m, 0.75 - i * 0.08, { pan: 0.4 - i * 0.2 }));
    pad(b, 0, ['F4', 'A4', 'C5'].map(midi), 1.6, 0.8, { attack: 0.8, release: 1.8 });
  },
});

SFX.whoosh = (variant) => ({
  seconds: 2.6,
  peakDb: -14,
  render: (b) => {
    const d = 2.3;
    noise(b, { t: 0, dur: d, f: (s) => 350 + 900 * Math.sin((Math.PI * s) / d) ** 2, q: 0.9, amp: 0.7, seed: 70 + variant, env: swell(0.9, 1.2, d), pan: (s) => (variant ? 0.6 : -0.6) * (1 - (2 * s) / d) });
  },
});

SFX['shooting-star'] = () => ({
  seconds: 3.2,
  peakDb: -12,
  render: (b) => {
    ['F7', 'D7', 'C7', 'A6', 'G6', 'F6', 'D6', 'C6'].map(midi).forEach((m, i) => glass(b, i * 0.11, m, 0.55 - i * 0.03, { t60: 1.3, pan: 0.7 - i * 0.18 }));
    noise(b, { t: 0, dur: 1.6, f: (s) => 6000 * 2 ** (-s * 1.6), q: 0.8, amp: 0.07, seed: 80, env: swell(0.1, 1.1, 1.6), pan: (s) => 0.7 - s });
  },
});

/** goodnight: the lullaby's first phrase, slow, for Pan Sowa's "Dobranoc" and the pan to the night sky */
SFX.goodnight = () => ({
  seconds: 24,
  peakDb: -10,
  render: (b) => {
    const beat = 60 / 58;
    const { notes } = parse(`${LULLABY.A1} | G4:1 A4:1 G4:1 | F4:3`);
    for (const n of notes) {
      celesta(b, 0.6 + n.beat * beat, n.m, 0.8, { pan: 0.15 });
      musicBox(b, 0.6 + n.beat * beat, n.m + 12, 0.28, { pan: -0.2 });
    }
    const bar = 3 * beat;
    ['F', 'Dm', 'Bb', 'F', 'Csus', 'F'].forEach((c, i) => {
      const ch = { F: ['F3', 'A3', 'C4'], Dm: ['D3', 'F3', 'A3'], Bb: ['D3', 'F3', 'Bb3'], Csus: ['C3', 'F3', 'G3'] }[c].map(midi);
      pad(b, 0.6 + i * bar - (i ? 0.3 : 0.6), ch, bar + (i === 5 ? 2 : 0.4), 0.7, { attack: i ? 1.2 : 1.8, release: i === 5 ? 3.5 : 1.6, seed: 3 + i });
    });
  },
});

/** variants per name (tap-1…3 etc.); names with a number already are single files */
export const SFX_FILES = Object.entries(SFX).flatMap(([name, mk]) => {
  const n = ['tap', 'pick', 'drop', 'snap', 'right', 'stroke', 'yawn'].includes(name) ? 3 : name === 'whoosh' ? 2 : 1;
  return Array.from({ length: n }, (_, v) => ({ file: n > 1 ? `${name}-${v + 1}` : name, def: mk(v) }));
});
