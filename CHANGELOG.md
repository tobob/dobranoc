# Changelog

All notable changes to this app. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions are the store versions (`expo.version`). Store "What's New" texts per language live in
`store/whats-new.json`.

## [Unreleased]

## [1.0.7] - 2026-12-27

### Changed
- The little hand that shows a drag now leaves a dotted path and no longer looks like a tap.
- The octopus takes the colour you choose right away.
- A card that cannot be used now answers a tap with a small shake.
- The Valley of Dreams says that any animal can be tapped to meet it tonight.

### Fixed
- An animal counts as met as soon as it falls asleep, even if the app is closed during the lullaby.
- Android: one back swipe no longer leaves the evening; a second one does.

## [1.0.6] - 2026-12-19

### Added
- Three new animals to tuck in: a soft alpaca on the farm, a beaver in the forest, who falls asleep at dawn because beavers are busy at night, and a swan gliding on the pond. The whale and the octopus have new games too: a gentle touch, counting fish and finding the octopus by its shadow. Their German, Spanish, French, Italian, Portuguese and Dutch texts are machine translation.

### Changed
- Smoother animations on the evening meadow, especially on tablets: the hills are drawn once instead of blurred again on every frame, and the moon, the stars and the sun are left out while the sky is too light or too dark to show them.

## [1.0.5] - 2026-12-17

### Changed
- Refreshed pictures from Pastelki.

### Fixed
- Scarves and blankets fit better: the bullfinch's scarf sits under its head, and blankets cover the whole lower body.
- Far-away animals now sleep in their own home: koala and kangaroo among eucalyptus trees, panda in bamboo under misty mountains, monkey, sloth and parrot in the rainforest, flamingo by a lagoon and the dinosaur among tree ferns. The savanna stays for the elephant, giraffe, lion and zebra.
- The Valley of Dreams is sharp again: no more frosted haze over the animal cards; the animals not met yet are just a little faded.
- Screen readers (VoiceOver, TalkBack) now name the story cards, the animals on stage and in the Valley of Dreams, and read Mr Owl's words aloud as they appear. New labels in German, Spanish, French, Italian, Portuguese and Dutch are machine translation.
- Removed the "Who makes this sound?" games: the app has no animal sounds, so they asked about a sound nobody could hear. The elephant, lion, parrot, seal and Bob stories keep their other steps.
- Stories that make sense: every animal fact is now checked against a real source (a few were not quite true, like seahorse dads looking after their babies or mum whales singing), riddles have just one right answer, counting games count the animal's own arms, hops and wings, and blankets go on the animal that needs them. Small fixes to the bee, whale, seahorse, firefly, Bob, sheep, horse and snowman stories.
- The pictures now match the words: the koala sleeps on a branch, the whale's baby, the foal, the squirrel's nest and the seahorse's seagrass appear when the story mentions them, and the seahorse hides behind its stone.
- Stars now play hide-and-seek in the sky, the marmot snuggles into a heap of hay, Bob the pheasant sleeps on the meadow, and the ermine, polar bears, snowy owl, bat and badger have their own pictures.
- Grown-ups area: links to our pages on pastelki.club (help, privacy policy, terms of use), each opened in the browser only after a short notice.

## [1.0.4] - 2026-12-17

### Added
- Grown-ups' area: a tip that a parent can pick a language other than the phone's, so the child slowly gets to know new words at bedtime (Bob, r43).

### Fixed
- On the iPhone Duo Mr Owl, the animals and the speech bubbles are centred in the free space next to the side status bar, and the corner buttons stay clear of the rounded corners and of the window controls when the app runs in a resizable window on iPad.

## [1.0.3] - 2026-12-16

### Added
- German, Spanish, French, Italian, Portuguese and Dutch: the interface and the stories of the release set (machine translation, not yet reviewed by native speakers).
- Playing on the stars now makes a lullaby: the tune keeps its own rhythm, over a soft bed, and ends on an answering phrase.

### Fixed
- With the phone's Reduce Motion on, the goodnight sky no longer goes dark at once; it rises and dims slowly as intended. The "Move with tilt" switch wins over Reduce Motion.

## [1.0.1] - 2026-12-12

### Changed
- Maintenance release, no user-facing changes.

## [1.0.0] - 2026-12-12

### Fixed

- An app left open overnight on the dimmed goodnight sky starts tonight's evening at sunset when it comes back the next day (after 6:00), instead of staying on yesterday's dark screen. Within the same evening it still carries on where it was.
- Polish wake hint: "Dotknij Pana Sowy, żeby go obudzić" ("Tap Mr Owl to wake him up"; was the ungrammatical "Pana Sowę").
- A long session no longer grows in memory: every card, light and stroke area of every story stayed in memory with its stage (a gesture callback held by native code), about 14 MB more after each evening; now the memory stays flat over 8 evenings in a row.
- Story fixes from the frame review: the seahorse peeks out from behind its stone (the text said grass); the whale's stories light glowing jellyfish under water instead of stars, and the goodnight light of every sea story is a jellyfish; the octopus's colour choice now dyes its cloud duvet pink or blue; the bees fly into their own hive on the stage instead of a second hive in the tray; the arctic fox's three snowflakes land on its tail.
- The sheep count fits the evening again: the flock is sized from measured times (a lamb takes about 15 s at a child's pace, not 9 s), so a short evening with the sheep lasts about 7 minutes instead of hitting the 9-lamb cap.

### Changed

- Release 1.0 speaks Polish and English, so the iOS and Android language lists (the per-app language setting, the languages the App Store shows) name only those two until the other 15 languages arrive.
- The iOS privacy manifest also declares the required-reason APIs of React Native and expo-file-system (file timestamps, system boot time, disk space) next to UserDefaults. Still no tracking and no collected data.
- VoiceOver names the mini-games' touch areas in words ("Stroke gently", "Touch the nose", "Lights: 2 of 5", "A lamb hops over the fence") instead of symbols and English ids.
- `expo-asset` is a direct dependency (a peer of `expo-audio`, flagged by expo-doctor; it was already installed and linked through `expo`).

- Music that is a little different every evening (Bob, 2026-12-10): 14 own calm variations (dusk 4, story 4, night 3, lullaby 3; soft pads that breathe, a seeded original melody, music box, soft piano, celesta, harp or bell, 52–62 bpm), one picked per scene for each evening and started at a different place; the lullaby keeps the stars' opening.
- The start screen has a soft night bed while Pan Sowa dozes (crickets near and far, wind in the grass, a rare wind chime), fading into the dusk music when he wakes, and a line under him says "Tap Mr Owl to wake him up" (the little hand shows the tap after a moment).
- The evening winds down: the first animal may be the most playful, every next one prefers calmer stories (chosen from the mechanics in each variant), and the last one asks for no effort. Each step the picture gets warmer and darker, with fewer motes and fireflies, a slower world and softer, slower music.
- Shorter evenings: 2 animals (short) or 4 (long), a shorter sheep count (4 or 5 lambs) and 5 stars.
- Longer, calmer stories: every release variant gained 1–2 steps (a second small task, a goodnight ritual such as stroking, a blanket or leaf, turning off the lights or lighting stars, or a true fact where one was missing), and after every story Pan Sowa and the child light one star for goodnight.
- Pan Sowa only guides the evening and keeps watch at the end: he is never one of the sleepy animals on the cards.
- A longer falling-asleep moment after every animal (about 25 s, up to 35 s later in the evening): a phrase of the lullaby, closed eyes and breathing, fireflies and a twinkling star; a tap moves on. The goodnight sky floats a little longer before the screen sinks. Evenings now take about 6 (short) and 10 (long) minutes at a child's pace.
- Facts: the bees' night-rest line (no source yet) is replaced by the queen fact; Bob's tail fact now has a source and says a mummy pheasant's tail is shorter.
- Sea animals get homes that fit under water (a stone, a shell, sea grass) instead of a wave picture.
- Release 1.0 is a small polished set: 17 animals with 1–2 variants each (`content/release-1.0.json`, `docs/RELEASE-1.0.md`). Release builds play only those, and animals still drawn with a stand-in picture never ship.
- Dolina Snów (Valley of Dreams) is offered only at the start of an evening, never after the first animal or the ending.
- "Who is hiding?" hides first and asks after, so the answer is never on the stage during the question.
- Polish: no second copy of the animal as its "home" picture (cat, snail, snowman, kangaroo), the cat gets a blanket instead of a pillow, Bob's blanket takes the colour of the chosen feather, the whale no longer claims the sperm whale's upright sleep, the squirrel's nest is no longer shown next to the question about it, the fireflies sort into sun and moon baskets.
- Drawing moved to React Native Skia 3 (`react-native-skia` 3.14, Graphite on Metal/Vulkan). Android now needs API 26+ with Vulkan 1.1.

### Added

- The screen stays on during the evening, from waking Pan Sowa until the goodnight sky has sunk to dark (then it may sleep); never on the start screen, in the grown-ups area or in the background (Bob, 2026-12-10).
- "Start over" in the grown-ups area asks once more ("Sure? Tap once more") before it forgets the animals met.
- The name under the app icon is "Dobranoc"; the stores keep the full name.
- Card titles in the grown-ups area stop growing at 1.7× the text size, so the largest text sizes no longer break words in two.

- For grown-ups: "How it works" (the evening explained for a parent, with a note to read the speech bubbles aloud while a language has no recorded voices) and "About and privacy" (the version, what stays on the device, the privacy policy address and the source code, as plain text: nothing links out of the app). Drafts for Bob.
- If something on a screen fails while drawing, the child sees a calm night with the lullaby and a quiet "Try again" instead of a blank screen (Expo Router error boundaries).
- Store drafts: `store.config.json` (pl, en-US, en-GB listing, age rating for Kids 5 and under, review notes with the Kids Category answers; no review contact), `store/whats-new.json` and the app's privacy policy text (`store/privacy-policy.md`) for the app site.
- The sea's swimmers (whale, octopus, seahorse…) now float underwater instead of standing on a beach: light rays from the surface, swaying kelp, a sandy bottom with shells, a caustic shimmer and rising bubbles, deep teal turning to dusk plum as the evening darkens (lighter in low-power mode; crab, walrus, seal and penguin keep the shore). The stories keep a calm dusk-to-night sky with stars and the moon; the deep magical sky is saved for the goodnight ending.
- The goodnight sky is different every evening: seven designed moods (a teal-and-rose nebula garden, an aurora rising behind the hills, a slow meteor shower, a big moonrise with a halo, a cloud sea under the moon, a Milky Way arch, snow drifting into the stars in winter) picked by the date and tonight's animals, never the same mood two evenings in a row, each with its own palette, moon pose, camera drift and reveal order. The first star lights up and the sky fills from it, the moon slowly opens one eye, smiles and sleeps again; now and then a soft comet, or tonight's animals drawn as constellations that glow and fade. Lighter in low-power mode, slower with Reduce Motion (DEV: `-dobranocSky`, `-dobranocSkySpecial`).
- Low-power mode for grown-ups (automatic on Android): fewer layers and particles. On a device where Skia has no GPU the app shows a calm night drawn with plain views instead of a blank screen.
- DEV timing report: an auto-played evening logs how long each phase and the whole evening take at a calm voice pace (`-dobranocPace`, `-dobranocRelease`, `-dobranocNoHMR`).
- Goodnight sky: distinct teal and peach nebula clouds around a rose core (smoother, no grain), a moonlit rim on the cloud bank, and a staged reveal (sparse at first, blooming in over the rise); land foregrounds with shells, pebbles and foam, snow drifts, ferns and fallen leaves, more grass and flowers.
- Real eyelids in each animal's own face colour (a slow blink, sleepy drooping lids, a proper yawn with the eyes squeezed shut), ears and two-part beaks that move on their own once the pictures have those parts, Pan Sowa flying in with wing beats and glides, and counting sheep with Edyta as lambs hopping one by one over a little wooden fence and falling asleep in a growing flock. In "who is hiding?" the animal really hides: it walks off while only its ears, tail or claws peek out from behind a stone (or the wave, leaf or bush the scene names).
- A deeper goodnight sky (five parallax nebula layers with filaments, dust lanes and a pulsing core, star clusters with bloom, hero stars with chromatic spikes, god-rays, an aurora curtain, drifting dust, slow colour cycling, revealed layer by layer on the rise) and richer animal-scene backgrounds: atmospheric hills that keep their colour at night, flowers, fireflies, and each land's signature (sea waves and shimmer, snowfall, falling leaves and a tree line, acacias and heat haze, a pond, a fence).
- Animals walk, hop or fly in, and act every reaction with anticipation and follow-through (a happy bounce, a curious head tilt, a "hmm", a real yawn and slow falling asleep); their eyes follow a dragged card. Every drag lifts, follows the finger, snaps in softly or floats back, and putting pictures in order is now a drag-to-arrange game with numbered slots.
- Our own music and sounds, all synthesised (no samples): four calm looping pieces in F pentatonic (dusk, story, night and an original lullaby that slowly sinks to silence), a gentle goodnight melody, and soft effects for every touch, chime, count, star, yawn and sleep. Music crossfades, ducks under voices, follows the silent switch and starts only after the first touch; grown-ups can turn music or sounds off.
- The goodnight ending rises into a living pastel sky (nebulae, Milky Way, twinkling and spiked stars, a falling star, puffy parallax clouds, a sleepy moon that peeks), the evening's night stages share it step by step, and the background follows a very gentle tilt parallax (grown-ups switch, off with Reduce Motion).
- Story engine that plays any scenario file: an evening that branches (Pan Sowa offers 2–3 sleepy animals, each sleeping animal recommends friends), 2 or 4 animals, then counting sheep with Edyta or lighting the stars, then the app falls asleep.
- 66 animals in six lands with 220+ short variants, built from a library of mini-games: tuck in, choose, find, count, match, sort, put in order, who is hiding, stroke, lights (every one by tap or drag, nothing to lose, a soft hint after two tries).
- Dolina Snów: a map where every animal the child helped sleeps; new ones wait in a light mist.
- For grown-ups: what we learned tonight (facts and skills), short or long evenings, start over. Stored only on the device.
- Every animal breathes, blinks, smiles, talks and falls asleep (210 library pictures turned into rigs). Each land has its own evening colours.
- Prototype scene "Edyta under her blanket": pick one of three blankets, drag it over Edyta, she yawns and falls asleep (now one of Edyta's variants).
- Animation engine ported from the Pastelki videos (idle life, faces, particles, wind, wings) on Skia.
