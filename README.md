<h1 align="center">Dobranoc, zwierzątka</h1>

<p align="center">
  A gentle bedtime wind-down for children aged 2–6. Offline, no ads, no data collected.<br/>
  <a href="https://pastelki.club/?utm_source=github&utm_medium=readme&utm_campaign=dobranoc">Characters and pictures from Pastelki</a>
</p>

<p align="center">
  <img src="docs/screenshots/1-zmierzch.png" width="200" alt="Dusk: Edyta and three blankets" />
  <img src="docs/screenshots/2-kocyk.png" width="200" alt="The pink blanket is picked" />
  <img src="docs/screenshots/3-zasypia.png" width="200" alt="Tucked in, falling asleep" />
  <img src="docs/screenshots/4-noc.png" width="200" alt="Night, Edyta asleep" />
</p>
<p align="center"><em>Early prototype of one scene (simulator screenshots).</em></p>

## What it is

A calm 5–10 minute evening ritual. Pan Sowa (Mr Owl) wakes up at sunset and asks the child to help put the animals to bed. Each animal has one simple thing to do and one true fact about how it sleeps: Edyta the sheep gets a blanket in the colour the child picks, the hedgehog curls up when stroked, the bees go into their hive one by one while the child counts. After each animal the meadow gets a little darker. Then the child counts sheep with Edyta, taps stars that play a lullaby, and the app falls asleep.

- **Not a quiz:** no scores, no rewards, no streaks, nothing to do wrong, always a calm ending.
- **Made for kids:** fully offline, no network requests, no analytics, no accounts and no permissions. Settings sit behind a parental gate (hold for 3 seconds, then a multiplication written in words).
- **17 languages** with pre-recorded voices (planned).
- **Moves like the [Pastelki](https://pastelki.club/?utm_source=github&utm_medium=readme&utm_campaign=dobranoc) videos:** the characters are the same library pictures (MIT) and the animation engine is a port of the channel's video engine.

The plan and every child-facing line (drafts) are in [`docs/CONCEPT.md`](docs/CONCEPT.md) (Polish).

## Status

Prototype of one scene, "Edyta pod kocykiem" (Edyta under her blanket): Edyta stands on the night meadow, breathing and blinking. The child taps one of three big folded blankets, Edyta smiles and the colour's name appears (a placeholder for her voice), then the child drags the blanket over her (or taps it). It settles into place with a soft haptic, she yawns, closes her eyes, says goodnight, the sky slides from golden dusk into a lavender night with the moon and fireflies.

The look is "like being inside a cloud": milky translucent layers, drifting pastel gradients, soft glows and light motes, and an environment that breathes slowly in step with the characters (`src/feel/`).

## Tech stack

- [Expo](https://expo.dev) SDK 58, React Native 0.88, React 19 and TypeScript, [Expo Router](https://docs.expo.dev/router/introduction/).
- [`react-native-skia`](https://wcandillon.github.io/react-native-skia/) 3 (Graphite on Metal/Vulkan) for the scene and the characters. Android needs API 26+ with Vulkan 1.1.
- [`react-native-reanimated`](https://docs.swmansion.com/react-native-reanimated/) 4 worklets for every frame, [`react-native-gesture-handler`](https://docs.swmansion.com/react-native-gesture-handler/) 3 (hooks API) for the drag.
- [`expo-haptics`](https://docs.expo.dev/versions/latest/sdk/haptics/), [`expo-localization`](https://docs.expo.dev/versions/latest/sdk/localization/).

## The animation engine (`src/engine/`)

A port of the Pastelki video engine (`frontend/src/video` in the Pastelki repo) from DOM SVG to Skia and Reanimated worklets. Every animal scene uses it the same way:

1. `tools/art/rig.mjs` turns a library picture (`tools/art/src/<slug>.svg`, with `pk-*` parts) into a rig module in `src/art/rigs/`.
2. A `Pose` shared value is recomputed every frame: `restPose` → what the scene wants (moods, mouth, gaze) → `lifeIdle` (breathing, blinks, glances, weight shift) → `applyMood`.
3. `<Character rig pose />` and `<Particles />` draw it inside a Skia `<Canvas>`.

| File | Ported from | What |
|---|---|---|
| `seeded.ts`, `ease.ts` | `seeded.ts`, `anims.ts` | seeded randomness, easing curves |
| `face.ts` | `face.ts` | moods (joy, wow, think, sleepy, sad), happy eye arcs, open mouth, lip-sync track, glances, plus sleeping eyes |
| `life.ts` | `anims.ts`, `model.ts` | poses, idle life, blinks, wind gusts, wing kinds |
| `rig.ts`, `Character.tsx` | `scene.ts` | how each `pk-*` part moves, drawn with Skia |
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

In a development build, `xcrun simctl launch booted com.tobob.dobranoc -dobranocAuto full` plays the scene by itself (`pick` stops after picking a blanket). This is for screenshots and does nothing in release builds.

### Checks

```bash
npm run check       # lint + typecheck
npm run rig         # regenerate src/art/rigs from tools/art/src
```

## Project structure

```
src/app/            screens (Expo Router): the evening, the grown-ups' area
src/engine/         the animation engine (port of the Pastelki video engine)
src/feel/           the evening look: dusk meadow, light, clouds, touch glow
src/scenes/         one folder per animal scene
src/art/rigs/       generated character rigs (do not edit)
src/i18n/           UI strings (pl, en for now; 17 languages planned)
tools/art/          library SVGs and the rig converter
docs/CONCEPT.md     the concept, script, voice lines and open questions
```

## License

[MIT](LICENSE). The pictures come from the [Pastelki](https://pastelki.club/?utm_source=github&utm_medium=readme&utm_campaign=dobranoc) library and are MIT too.
