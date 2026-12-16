# Audio licences

All music and sound effects in `assets/audio/` are **our own**: synthesised from scratch by the scripts in
[`tools/audio/`](../../tools/audio/) (additive tones, filtered noise and a reverb written in plain JavaScript).
No samples, loops, presets or recordings from anyone else are used, and no known melodies: the lullaby is an
original tune (docs/CONCEPT.md §6).

Licence: **MIT**, the same as the rest of this repository (see [`LICENSE`](../../LICENSE)).

| Folder | What | Made with |
|---|---|---|
| `music/` | `sunset-1` (night bed: synthesised crickets, wind, chimes), `dusk-1…4`, `story-1…4`, `night-1…3`, `lullaby-1…3`: seamless loops, seeded original melodies | `tools/audio/music.mjs` |
| `sfx/` | every sound in `SfxName` (`src/audio/index.ts`), with variants | `tools/audio/sfx.mjs` |

Third-party audio: none. If any is ever added, list it here with its source and licence (CC0 or MIT only).

## Voice (`assets/voice/<lang>/`)

Edyta the sheep's lines are synthetic speech: Chatterbox Multilingual by Resemble AI (MIT; the audio carries Resemble
AI's inaudible Perth watermark marking it as AI-made), cloning a synthetic reference voice, with a sheep effect made
with the WORLD vocoder (BSD) via pyworld (MIT). Same voice and pipeline as in Kolorowanki (`tools/voice/` there).
