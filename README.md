<h1 align="center">Dobranoc, zwierzątka</h1>

<p align="center">
  A gentle bedtime wind-down for children aged 2–6 ("Goodnight, little animals"). Offline, no ads, no data collected.<br/>
  <a href="https://pastelki.club/?utm_source=github&utm_medium=readme&utm_campaign=dobranoc">Characters and pictures from Pastelki</a>
</p>

<p align="center">
  <a href="https://apps.apple.com/app/apple-store/id6845745393?pt=124114369&amp;ct=github-readme&amp;mt=8"><img src="https://toolbox.marketingtools.apple.com/api/v2/badges/download-on-the-app-store/black/en-us" height="48" alt="Download on the App Store" /></a>
  <a href="https://play.google.com/store/apps/details?id=com.tobob.dobranoc&amp;referrer=utm_source%3Dgithub-readme"><img src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" height="71" alt="Get it on Google Play" /></a><br/>
  <a href="https://pastelki.club/en/apps/dobranoc?utm_source=github&utm_medium=readme&utm_campaign=dobranoc">pastelki.club/en/apps/dobranoc</a>
</p>

<p align="center">
  <img src="docs/screenshots/evening-1-choice.png" width="200" alt="Pan Sowa offers three sleepy animals" />
  <img src="docs/screenshots/mechanic-hide.png" width="200" alt="Who is hiding? Ears peek out over a cloud" />
  <img src="docs/screenshots/mechanic-tuck.png" width="200" alt="Edyta tucked in under the blanket she chose" />
  <img src="docs/screenshots/valley.png" width="200" alt="Dolina Snów (Valley of Dreams): met animals asleep, new ones in mist" />
</p>
<p align="center">
  <img src="docs/screenshots/mechanic-choose.png" width="200" alt="Edyta names the blanket colour" />
  <img src="docs/screenshots/mechanic-sequence.png" width="200" alt="Egg, hatching chick, chick: put them in order" />
  <img src="docs/screenshots/ending-sheep.png" width="200" alt="Counting sheep with Edyta: lambs hop over a little fence" />
  <img src="docs/screenshots/grown-ups.png" width="200" alt="For grown-ups: what we learned tonight" />
</p>
<p align="center"><em>Simulator screenshots of the development build. Text bubbles stand in for the voices until they are recorded.</em></p>

## What it is

A calm 5–10 minute evening ritual. Pan Sowa (Mr Owl) wakes up at sunset and asks the child to help put the animals to bed. Each animal has one simple thing to do and one true fact about how it sleeps: Edyta the sheep gets a blanket in the colour the child picks, the hedgehog curls up when stroked, the bees go into their hive one by one while the child counts. After each animal the meadow gets a little darker. Then the child counts sheep with Edyta, taps stars that play a lullaby, and the app falls asleep.

- **Not a quiz:** no scores, no rewards, no streaks, nothing to do wrong, always a calm ending.
- **Made for kids:** fully offline, no network requests, no analytics, no accounts and no permissions. Settings sit behind a parental gate (hold for 3 seconds, then a multiplication written in words).
- **17 languages** with pre-recorded voices (planned).
- **Moves like the [Pastelki](https://pastelki.club/?utm_source=github&utm_medium=readme&utm_campaign=dobranoc) videos:** the characters are the same library pictures (MIT) and the animation engine is a port of the channel's video engine.

The plan and every child-facing line (drafts) are in [`docs/CONCEPT.md`](docs/CONCEPT.md) (Polish).

## Status

The story engine plays the whole evening from data:

- **An evening that branches.** At sunset Pan Sowa offers 2–3 sleepy animals (picked by the date, preferring ones the child has not met, always one from another land). Each animal plays one of its short variants, says a true fact about how it sleeps, yawns and falls asleep, and the sky gets one step darker. Then it recommends 2 friends (Sowa adds a third). After 2 (short) or 4 (long) animals comes a short calm ending, counting sheep with Edyta or lighting the stars, alternating, and the app falls asleep. There is no "again?". The whole evening takes about 6 (short) or 10 (long) minutes at a child's pace (measured, docs/RELEASE-1.0.md), with a quiet falling-asleep moment and the lullaby after every animal.
- **It winds down.** The first animal may be the most playful; every next one leans towards calmer stories (stroking, tucking in, lights) chosen from the mechanics in each variant, and the last one asks for no effort. Each step the picture gets warmer and darker (a colour grade over everything), with fewer motes and fireflies, slower clouds and grass, and softer, slower music. The big magical sky is saved for the goodnight ending.
- **Release 1.0 is a small, polished set:** 20 animals with 1–3 variants each ([`content/release-1.0.json`](content/release-1.0.json), the reasons in [`docs/RELEASE-1.0.md`](docs/RELEASE-1.0.md)). Release builds play only those; development builds show every animal and variant. Animals still drawn with a stand-in picture never ship.
- **66 animals in 6 lands, 220+ variants** written as JSON files (`content/scenarios/<land>/<animal>.json`, format in [`docs/scenarios/WORLD.md`](docs/scenarios/WORLD.md)).
- **A library of mini-game mechanics,** each one component driven only by its parameters: `say`, `tuck`, `choose`, `find`, `count`, `match`, `sort`, `sequence`, `hide`, `stroke`, `lights` (`sound` and `memory` are played as `find` for now). Every one works by tap and by drag, with targets of at least 2 × 2 cm, at most 4 choices, no losing: after two tries the right answer glows softly. A dragged card lifts with a soft shadow, follows the finger while the animal watches it, lights up the place under the finger, and snaps in with a damped spring or floats gently back. `sequence` is a drag-to-arrange game with numbered slots.
- **Dolina Snów (Valley of Dreams),** a map of the six lands: every animal the child helped sleeps there, the others wait in a light mist and can be met any time. It is offered only at the start of an evening, never after the ending, and nothing in it says "new!". No points, badges, counters or locks.
- **Low-power mode and a safe fallback:** on Android (or when grown-ups switch it on) the scenes use fewer layers and particles. A device where Skia has no GPU gets a calm night drawn with plain views instead of a blank screen.
- **For grown-ups** (behind the parental gate): "Czego dziś się dowiedzieliśmy" ("What we learned tonight"; tonight's facts and the skills practised), short or long evenings, low-power mode, and a reset. Everything is stored only on the device (`expo-sqlite/kv-store`).
- **Living characters:** 210 library pictures are converted into rigs, so every animal walks (hops, flies) in, breathes, shifts its weight, blinks, looks at what the child holds, bounces happily, tilts its head, thinks, talks, yawns and slowly falls asleep, with real eyelids in its own face colour. Clips: [drag to arrange](docs/media/sequence-drag.mp4), [falling asleep](docs/media/falling-asleep.mp4), [counting sheep over the fence](docs/media/sheep-fence.mp4), [Pan Sowa flying in](docs/media/owl-flight.mp4).

The look is "like being inside a cloud": milky translucent layers, drifting pastel gradients in each land's colours, soft glows and light motes, and an environment that breathes slowly in step with the characters (`src/feel/`).

## Adding a scenario

1. Write `content/scenarios/<land>/<animalId>.json` following [`docs/scenarios/WORLD.md`](docs/scenarios/WORLD.md) §4 (the engine also accepts the variations listed in §5). Use picture slugs from [`docs/scenarios/LIBRARY.md`](docs/scenarios/LIBRARY.md).
2. Run `npm run scenarios`. It validates every file, prints errors (the file is left out), warnings and the places it had to interpret (`guess:`), writes the normalised index to `src/story/generated/`, and converts any new library pictures into rigs. The pictures come from a local copy of the library, never from crawling the website:
   ```bash
   rsync -a --include='*/' --include='*.svg' --exclude='*' janusz:/srv/pastelki/data/public/ ~/.cache/pastelki-library/
   ```
   Newest approved pictures: `npm run sync-art -- --refresh --dry` lists bundled pictures older than the library (and local ones ahead of it, i.e. not approved yet); without `--dry` it copies the newer approved SVGs into `tools/art/src`, bumps `versions.json` and regenerates the rigs.
3. Reload the app. To see one story at once in a development build:
   ```bash
   xcrun simctl launch booted com.tobob.dobranoc -dobranocAnimal hedgehog -dobranocVariant leaves -dobranocLang pl
   ```
   The story plays by itself, including every mini-game (there is no automated tapping in the simulator). Other DEV arguments: `-dobranocAuto evening` (the whole evening), `-dobranocAuto choose` (stop at the first choice), `-dobranocEnding sheep|stars`, `-dobranocScreen valley|grown-ups`, `-dobranocRelease 1` (only the release set), `-dobranocNoHMR 1` (no hot reload during a long run). They do nothing in release builds. An auto-played evening logs its timing to Metro: `[dobranoc timing] 2 animals, 7 min 12 s | …`.

Recorded voices go to `assets/voice/<lang>/<lineId>.m4a`; `npm run scenarios` picks them up. Until a line has a recording it shows as a soft speech bubble.

## Tech stack

- [Expo](https://expo.dev) SDK 58, React Native 0.88, React 19 and TypeScript, [Expo Router](https://docs.expo.dev/router/introduction/).
- [`react-native-skia`](https://wcandillon.github.io/react-native-skia/) 3 (Graphite on Metal/Vulkan) for the scene and the characters. Android needs API 26+ with Vulkan 1.1.
- [`react-native-reanimated`](https://docs.swmansion.com/react-native-reanimated/) 4 worklets for every frame, [`react-native-gesture-handler`](https://docs.swmansion.com/react-native-gesture-handler/) 3 (hooks API) for the drag.
- [`expo-haptics`](https://docs.expo.dev/versions/latest/sdk/haptics/), [`expo-localization`](https://docs.expo.dev/versions/latest/sdk/localization/), [`expo-audio`](https://docs.expo.dev/versions/latest/sdk/audio/) (voices; no microphone), [`expo-sqlite`](https://docs.expo.dev/versions/latest/sdk/sqlite/) key-value store (local memory only).

## The animation engine (`src/engine/`)

A port of the Pastelki video engine (`frontend/src/video` in the Pastelki repo) from DOM SVG to Skia and Reanimated worklets. Every animal scene uses it the same way:

1. `tools/art/rig.mjs` turns a library picture (`tools/art/src/<slug>.svg`, with `pk-*` parts; group transforms and clip paths included) into a rig module in `src/art/rigs/`. A picture it cannot flatten is kept as SVG text and drawn whole.
2. A `Pose` shared value is recomputed every frame: `restPose` → what the scene wants (moods, mouth, gaze) → `lifeIdle` (breathing, blinks, glances, weight shift) → `applyMood`.
3. `<Character rig pose />` and `<Particles />` draw it inside a Skia `<Canvas>`.

| File | Ported from | What |
|---|---|---|
| `seeded.ts`, `ease.ts` | `seeded.ts`, `anims.ts` | seeded randomness, easing curves |
| `face.ts` | `face.ts` | moods (joy, wow, think, sleepy, sad), happy eye arcs, open mouth, lip-sync track, glances, plus sleeping eyes |
| `life.ts` | `anims.ts`, `model.ts` | poses, idle life, blinks, wind gusts, wing kinds |
| `rig.ts`, `Character.tsx` | `scene.ts` | how each `pk-*` part moves, drawn with Skia |
| `acting.ts` | `anims.ts` `LAYER_ANIMS` | walking, hopping or flying in and out; a happy bounce, a curious head tilt, "hmm", a yawn and falling asleep, with anticipation, follow-through and gentle squash |
| `particles.ts`, `ParticleLayer.tsx` | `particles.ts` | the emitter model (sparkles, notes), plus fireflies and light motes |

## Run it locally

Requirements: Node.js 20+ and npm; for iOS, macOS with Xcode 27 and an iOS simulator; for Android, Android Studio with an emulator. The app uses native modules, so it runs as a [development build](https://docs.expo.dev/develop/development-builds/introduction/):

```bash
git clone https://github.com/tobob/dobranoc.git
cd dobranoc
npm install
npx expo run:ios       # or: npx expo run:android
```

The native `ios/` and `android/` folders are generated and not committed ([Continuous Native Generation](https://docs.expo.dev/workflow/continuous-native-generation/)).

In a development build the DEV launch arguments from "Adding a scenario" play the evening or one story by themselves, for screenshots.

### Checks

```bash
npm run check       # scenario validation + lint + typecheck
npm run scenarios   # rebuild the scenario index and the rigs for the pictures they use
npm run rig         # regenerate src/art/rigs from tools/art/src
npm test            # unit tests (jest-expo): the evening state machine, the release set, the riddles
npm run e2e         # headless end-to-end suites on the "Dobranoc E2E" simulator (plan and hooks: docs/E2E.md)
```

## Project structure

```
src/app/              screens (Expo Router): the evening, Dolina Snów, the grown-ups' area
src/story/            the story engine: evening state machine, memory, normalised content, voices
src/story/mechanics/  one component per mini-game mechanic
src/story/stage/      the stage: layout, the living animal, cards, speech bubble, story player
src/story/generated/  the validated, normalised scenario index (generated, do not edit)
src/engine/           the animation engine (port of the Pastelki video engine)
src/feel/             the evening look: dusk meadow per land, light, clouds, touch glow
src/art/rigs/         generated character rigs (do not edit)
src/i18n/             UI strings (pl, en for now; 17 languages planned)
content/scenarios/    one JSON file per animal, per land
tools/scenarios/      the validator and normaliser
tools/art/            library SVGs and the rig converter
docs/scenarios/       the world, the scenario format, the library inventory
docs/CONCEPT.md       the concept, script, voice lines and open questions
```

## License

[MIT](LICENSE). The pictures come from the [Pastelki](https://pastelki.club/?utm_source=github&utm_medium=readme&utm_campaign=dobranoc) library and are MIT too.

Google Play and the Google Play logo are trademarks of Google LLC.
