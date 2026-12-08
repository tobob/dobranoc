# Dobranoc audio generator

All of the app's music and sound effects are synthesised here from code, with no samples. Re-running the scripts
renders the same files, because the noise is seeded.

```bash
node tools/audio/render.mjs              # everything → assets/audio/{music,sfx}/*.m4a + src/audio/files.ts
node tools/audio/render.mjs music night  # one loop
node tools/audio/render.mjs sfx tap      # sound effects whose file name starts with "tap"
node tools/audio/check.mjs /tmp/spec     # loudness, peaks, loop seams; spectrogram PNGs into /tmp/spec
open docs/media/audio-preview.html       # listen (plain <audio> tags)
```

Needs Node 20 or newer and `ffmpeg`. On macOS the files are encoded with Apple's `afconvert` (AAC-LC 64 kbps,
44.1 kHz stereo), which writes the exact gapless length so the loops play without a gap. Other systems fall back
to ffmpeg's `aac`. A full render takes about 2–3 minutes.

## Files

| File | What |
|---|---|
| `lib.mjs` | DSP: additive tones with raised-cosine envelopes, biquads, filtered noise, a Freeverb-style reverb, WAV writing, loudness (ffmpeg `ebur128`) and encoding |
| `instruments.mjs` | music box, celesta, soft bell, harp, glass, warm pad, drone and air |
| `music.mjs` | the four loops and the lullaby melody (`LULLABY`, `STAR_NOTES`) |
| `sfx.mjs` | the sound effects |
| `render.mjs` | renders, normalises, encodes and writes `src/audio/files.ts` |
| `check.mjs` | offline checks (we cannot listen in the simulator) |

## Rules the sounds follow

- **Key:** F major pentatonic (F G A C D) everywhere, so music, chimes, counting notes and star notes never clash,
  even during crossfades.
- **Music:** 60–64 bpm, no percussion, soft attacks, nothing below the drone (high-pass at 55 Hz). Each loop is
  rendered three times in a row and the middle period is kept, so reverb tails and pad releases run across the seam.
  The drone's frequencies are rounded to a whole number of cycles per period. The files are normalised to
  **−28 LUFS** integrated. The app plays them at 0.5 and ducks them to 0.12 under voices (`src/audio/index.ts`).
- **Lullaby:** an original tune in 3/4. Its first 8 notes (`C A G A C D C A`) are the stars' notes
  (`sfx('star', { n })`, `sfx('light', { n })`), so the child "builds" the opening (CONCEPT §6). `goodnight` is the
  same phrase played slowly, for Pan Sowa's "Dobranoc".
- **Sound effects:** every attack is at least 3 ms on a raised cosine. The effects are band-limited to 60 Hz–7 kHz
  and normalised to their own peak, never above −8 dBFS. The app adds a small random pitch (playback rate) and
  volume variation, except for notes that must stay in tune.

All of the audio is MIT licensed and our own work (`assets/audio/LICENSES.md`).
