#!/usr/bin/env node
/**
 * Offline checks of the rendered audio (we cannot listen in the simulator):
 *   node tools/audio/check.mjs [pngDir]
 * - loudness (EBU R128 integrated, true peak) of every file;
 * - loop seam of every music file: the jump from the last sample to the first, compared with the largest
 *   sample-to-sample step inside the piece (a click would stand out), and the level just before / after the seam;
 * - with pngDir: a spectrogram PNG per music file and one of all sound effects in a row.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { loudness, validFrames } from './lib.mjs';

const ROOT = resolve(fileURLToPath(import.meta.url), '../../..');
const A = join(ROOT, 'assets/audio');
const png = process.argv[2];
if (png) mkdirSync(png, { recursive: true });

function decode(file) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '2', '-ar', '44100', '-'], { maxBuffer: 1 << 30 });
  return new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
}
const rms = (x, a, b) => {
  let s = 0;
  for (let i = a; i < b; i++) s += x[i] * x[i];
  return 20 * Math.log10(Math.sqrt(s / (b - a)) + 1e-12);
};

console.log('music: file, LUFS, true peak, seam step / p99.9 step inside, rms last 50 ms → first 50 ms');
for (const f of readdirSync(join(A, 'music')).filter((x) => x.endsWith('.m4a'))) {
  const p = join(A, 'music', f);
  const { I, P } = loudness(p);
  const full = decode(p);
  // ffmpeg skips the priming but keeps the encoder's end padding: cut to the gapless length the players use
  const vf = validFrames(p);
  const x = vf ? full.subarray(0, vf * 2) : full;
  const n = x.length / 2;
  const steps = [];
  for (let i = 1; i < n; i += 7) steps.push(Math.abs(x[2 * i] - x[2 * i - 2]));
  steps.sort((a, b) => a - b);
  const p999 = steps[Math.floor(steps.length * 0.999)];
  const seam = Math.max(Math.abs(x[0] - x[2 * n - 2]), Math.abs(x[1] - x[2 * n - 1]));
  const w = 2 * 2205;
  console.log(`  ${f.padEnd(12)} ${I} LUFS  ${P} dBFS  seam ${(seam / p999).toFixed(2)}× p99.9  ${(n / 44100).toFixed(2)} s  ${rms(x, x.length - w, x.length).toFixed(1)} → ${rms(x, 0, w).toFixed(1)} dB`);
  if (png) execFileSync('ffmpeg', ['-v', 'error', '-y', '-stream_loop', '1', '-i', p, '-lavfi', 'showspectrumpic=s=1600x500:legend=1:scale=log:fscale=log:stop=12000', join(png, f.replace('.m4a', '.png'))]);
}
console.log('sfx: file, true peak');
const sfx = readdirSync(join(A, 'sfx')).filter((x) => x.endsWith('.m4a')).sort();
let worst = -99;
for (const f of sfx) {
  const { P } = loudness(join(A, 'sfx', f));
  worst = Math.max(worst, P);
  console.log(`  ${f.padEnd(20)} ${P} dBFS`);
}
console.log(`loudest sfx peak ${worst} dBFS (limit −6)`);
if (png) {
  const args = sfx.flatMap((f) => ['-i', join(A, 'sfx', f)]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...args, '-lavfi', `${sfx.map((_, i) => `[${i}:a]apad=pad_dur=0.3[a${i}]`).join(';')};${sfx.map((_, i) => `[a${i}]`).join('')}concat=n=${sfx.length}:v=0:a=1,showspectrumpic=s=2400x500:legend=1:scale=log:fscale=log:stop=14000`, join(png, 'sfx.png')]);
}
