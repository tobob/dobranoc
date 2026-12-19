# Dobranoc — end-to-end test plan

Everything a child or a grown-up can reach in the app, as a numbered checklist. Every item says how it is checked.
Release scope: the 1.0 set (`content/release-1.0.json`, 19 animals, 39 variants since 2026-12-19; `-dobranocRelease 1` in DEV).

**How an item is automated** (column "Auto"):

| Code | What | Where |
|---|---|---|
| **U** | unit test (jest-expo), pure logic | `tests/unit/*.test.ts`, `npm test` |
| **H** | headless e2e: the DEV build launched with launch arguments, the DEV autoplay plays the mechanics, the runner follows the app's probe history (no UI driver) | `tools/e2e/suites.mjs`, `npm run e2e` |
| **M** | Maestro flow with real taps and the probe/testIDs | `.maestro/flows/*.yaml`, `npm run e2e:maestro` |
| **S** | DEV autoplay run + screenshots (`xcrun simctl io … screenshot`) reviewed by an agent or Bob | ad hoc, `tools/e2e/.out/*.png` |
| **D** | manual, on a real device only (sound, haptics, sensors, real performance) | Bob's iPhone / an Android phone |

Status column: ✅ implemented and passing, ⬜ to implement (the workstreams at the end split them).

## Harness

### Test hooks (DEV builds on iOS only; `devArg` in `src/story/e2e.ts` returns nothing when `__DEV__` is false)

| Launch argument | Effect |
|---|---|
| `-dobranocE2E 1` | the **probe**: tiny texts bottom-left with testIDs `e2e-<field>` (phase, sowa, options, by, story, done, stage, step, answer, wrong, tries, glow, hand, ending, lambs, night, date, errors, lastError); every change is also written to the key-value store (`dobranoc.e2e.log`, one `<ms> <field>=<value> …` per line, cleared at launch) and logged `[e2e] …` to Metro. console.error and uncaught errors are counted (`e2e-errors`), LogBox toasts hidden |
| `-dobranocDate 2026-12-10` (`-dobranocTime 21:30`) | the clock starts there (Date is shifted, time runs on): fixed evening date → fixed seed → fixed picks; another date = the next day |
| `-dobranocReset 1` | memory wiped at launch (met animals, last ending, tonight, settings → defaults) |
| `-dobranocLength short\|long` | evening length at launch (persisted like the real setting) |
| `-dobranocFast N` | story waits N× faster (bubble lines, pauses, sleep beat, goodnight timeline); animations keep their speed |
| `-dobranocLambs N` | sheep ending flock (3…9) instead of the time-based count |
| `-dobranocRun <id>` | tag written in the `launch` line (the runner tells launches apart) |
| `-dobranocNoDevTools 1` | React DevTools' commit hooks off (the soak): in DEV its backend keeps every Skia node it has seen (`publicInstanceToDevToolsInstanceMap`), ≈ 25 MB of JS heap per evening that a release build never has |
| existing | `-dobranocAuto evening\|choose\|goodnight\|none`, `-dobranocAnimal a -dobranocVariant v`, `-dobranocEnding sheep\|stars`, `-dobranocAnimals N`, `-dobranocPace x` (autoplay tap gaps; 0.5 = twice as fast), `-dobranocRelease 1`, `-dobranocLang pl\|en`, `-dobranocNight 0…1`, `-dobranocTilt sweep`, `-dobranocScreen valley\|grown-ups`, `-dobranocNoHMR 1`, `-dobranocAudioTest 1\|pickTap\|fence` |
| `-RCT_jsLocation localhost:8097` | (React Native) load the bundle from Metro on port 8097, so e2e never fights another agent's Metro |

**Probe `stage` values:** `enter` (the animal walks in) → per step `intro` (its lines) → `mech` (waiting for the child) → `fact` → … → `sleep` (yawn, goodnight line) → `beat` (falling-asleep moment) → `finished`. `step` = `<index from 1>:<mechanic>` over the variant's steps plus the engine's ritual star (`lights`) when the story does not end with lights. `answer`/`wrong` = card key to tap (find, hide, sort, match, sequence). `night=dim` = the goodnight screen has sunk to dark (the evening is over).

**testIDs:** `owl` (Pan Sowa at sunset), `grownups-corner`, `valley-button`, `card-<key>` (every card: choice cards = animal id, options, baskets, pairs, sequence pictures, lights), `count-item-<i>` / `count-target` (count: each thing, and where they go), `stage-animal` (the story animal's picture box, not touchable: Maestro taps / drop point), `mech-stroke`, `mech-touch` + `touch-target` / `touch-target-done` (the part's spot), `mech-lights` + `light-<i>` / `light-<i>-on`, `fence-lamb`, `valley-<animalId>`, `valley-back`. Grown-ups and gate (committed by the language agent, ea280cd): `grownups-screen`, `grownups-close`, `setting-lang-auto|pl|en`, `setting-length-short|long`, `setting-music`, `setting-sounds`, `setting-reset`, `setting-tilt-on|off`, `setting-lowpower-auto|on|off`, `gate`, `gate-hold`, `gate-question`, `gate-answer-<n>`, `gate-cancel`.

### Commands

```bash
npm test                                   # unit (jest-expo), ~5 s
npm run e2e:list                           # the headless suites
npm run e2e                                # all headless suites on the "Dobranoc E2E" simulator (starts Metro :8097)
npm run e2e:one -- var-edyta.blanket       # one suite (prefix or regex: `npm run e2e:one -- var-` = all 39 variants)
npm run e2e:maestro                        # all Maestro flows (needs working simulator taps, see below)
~/.maestro/bin/maestro test .maestro/flows/02-grownups-gate.yaml   # one flow
```

Setup once: `xcrun simctl create "Dobranoc E2E" "iPhone 17 Pro"`, boot it, install the DEV app
(`npx expo run:ios` or `xcrun simctl install <udid> …/Debug-iphonesimulator/Dobranoczwierzatka.app`). Only one
simulator at a time on this Mac; `xcrun simctl shutdown <udid>` when done. Runner output: `tools/e2e/.out/`
(`<suite>.log` = launch args + probe history, `<suite>.png` = last screen, `results.json`).

**Known limit (2026-12-10):** Maestro 1.30.4 on this Mac cannot tap (`idb_companion is not able dispatch successful
tap events`; Xcode's Simulator.app is missing). Flows **M** are written against the probe/testIDs but unverified here.
Fix: Maestro ≥ 2.x (XCTest driver, no idb) and/or reinstalling Xcode — both need Bob. Until then the **H** runner covers
everything the autoplay can reach.

---

## 1. Start (first launch) — E2E-START

| ID | Precondition | Steps | Expected | Auto | Status |
|---|---|---|---|---|---|
| E2E-START-01 | fresh install / `-dobranocReset 1` | launch | splash fades, sunset meadow, Pan Sowa dozing, no permission dialog of any kind (no notifications, mic, tracking, location) | H `start-choose` (phase=sunset, sowa=asleep) + S + D (fresh install on device: no system dialog) | ✅ H |
| E2E-START-02 | as 01 | wait 2 s | the hint line „Dotknij Pana Sowy, żeby go obudzić” fades in under the owl, the owl glows softly | S (screenshot) ; M (probe sowa=asleep; text is hidden from a11y) | ✅ S |
| E2E-START-03 | as 01 | wait ~5 s without touching | the little hand taps on the owl (probe `hand=1`) | H (`start-choose` sees hand=1 in history) / M | ⬜ |
| E2E-START-04 | as 01 | — | the night bed (crickets, wind) plays softly before the first touch, music never loud | D (+ `-dobranocAudioTest 1` log) | ⬜ |
| E2E-START-05 | as 01 | tap the owl | he wakes (eyes open, wow), hint + hand go, dusk music crossfades in, he says hello + the sunset line, then the choice | M `01-start-wake-pick` ; H (autoplay wake) | ✅ H / ⬜ M |
| E2E-START-06 | as 01 | tap elsewhere on the meadow | touch glow only, owl stays asleep, nothing breaks | M | ⬜ |
| E2E-START-07 | as 01 | tap the owl twice quickly | wakes once (one greeting, one choice) | M | ⬜ |
| E2E-START-08 | language pl / en (device or `-dobranocLang`) | launch | hint and lines in that language | H (lang=en suite) + S | ⬜ |
| E2E-START-09 | airplane mode | launch, play an evening | everything works (no network needed anywhere) | D + see E2E-OFF | ⬜ |

## 2. Pan Sowa's choice — E2E-CHOICE

| ID | Precondition | Steps | Expected | Auto | Status |
|---|---|---|---|---|---|
| E2E-CHOICE-01 | evening start | wake | 2–3 cards, all different, never Pan Sowa (`owl`), release animals only, `by=owl` | U `evening.test` + H `start-choose` | ✅ |
| E2E-CHOICE-02 | — | tap a card | the card glows, others dim, owl joy, story of that animal starts (phase=story) | M `01` | ⬜ |
| E2E-CHOICE-03 | — | drag a card onto the owl | same as tap | M (swipe from `card-<id>` to `owl`) | ⬜ |
| E2E-CHOICE-04 | — | tap two cards fast | only the first counts | M | ⬜ |
| E2E-CHOICE-05 | fixed date | relaunch the same evening | the same offer (seeded) | U + H (two launches, compare `options`) | ✅ U / ⬜ H |
| E2E-CHOICE-06 | last region known | wake | at least one card from another land than last time | U `choice-ending-date.test` (DEV + release catalog) | ✅ U |
| E2E-CHOICE-07 | after animal 1 | story ends | friends screen: `by=<animal>`, ≥2 of its friends still awake (if it has them) + one from Sowa, never an animal asleep tonight | U `evening.test` + H `var-*` (by=animal) | ✅ |
| E2E-CHOICE-08 | wind-down | later choices | calmer animals are preferred later; the last animal plays its calmest variant | U | ✅ |
| E2E-CHOICE-09 | — | each card | caption = animal name in the UI language, card ≥ 2 × 2 cm | S + M (assertVisible text) | ⬜ |
| E2E-CHOICE-10 | the owl asks while cards appear | tap a card mid-question | speech stops (hush), story starts | M | ⬜ |

## 3. Every release story played to the end — E2E-VAR

Each: precondition `-dobranocReset 1 -dobranocRelease 1`; steps: `-dobranocAnimal <a> -dobranocVariant <v>` (autoplay);
expected: the animal walks in, every step in order (`step=<i>:<mech>`, incl. the engine's ritual star), the fact(s),
yawn and sleep (`stage=sleep`), the falling-asleep beat (`stage=beat`), `finished`, then the friends' choice
(`by=<a>`); `errors=0`. Auto: **H** `var-<a>.<v>` (generated from the scenario JSON) + **S** frames for visual review
(prop placement, nothing floating off, FEEDBACK.md 1–2).

| ID | Land | Animal.variant | Steps (+ ritual) | Status |
|---|---|---|---|---|
| E2E-VAR-01 | farm | edyta.blanket | say, choose, tuck, say, stroke, lights:off | ✅ H |
| E2E-VAR-02 | farm | edyta.wool | say, stroke, say, say, tuck, +lights | ✅ H |
| E2E-VAR-03 | farm | cat.ears | hide, say, count, say, stroke, +lights | ✅ H |
| E2E-VAR-04 | farm | cat.nap | say, touch:nose, tuck, lights:off, say, stroke, +lights | ✅ H |
| E2E-VAR-05 | farm | horse.foal | match, say, count, say, stroke, +lights | ✅ H |
| E2E-VAR-06 | farm | horse.doze | say, stroke, count, say, lights:off | ✅ H |
| E2E-VAR-07 | forest | hedgehog.leaves | say, touch:nose, count, find, say, stroke, +lights | ✅ H |
| E2E-VAR-08 | forest | hedgehog.stroke | stroke, count, say, tuck, +lights | ✅ H |
| E2E-VAR-09 | forest | squirrel.home | find, say, count, stroke, +lights | ✅ H |
| E2E-VAR-10 | forest | squirrel.count | count, say, say, stroke, +lights | ✅ H |
| E2E-VAR-11 | meadow | bees.colors | say, find, say, count, say, +lights | ✅ H |
| E2E-VAR-12 | meadow | bees.home | say, count, find, say, stroke, +lights | ✅ H |
| E2E-VAR-13 | meadow | bob.tail | say, hide, find, say, tuck, +lights | ✅ H |
| E2E-VAR-14 | meadow | bob.feathers | say, choose, touch:tail, tuck, lights:on, say, stroke, +lights | ✅ H |
| E2E-VAR-15 | meadow | snail.peek | say, hide, count, say, tuck, +lights | ✅ H |
| E2E-VAR-16 | meadow | snail.stroke | say, stroke, count, say, tuck, +lights | ✅ H |
| E2E-VAR-17 | meadow | firefly.daynight | say, sort, say, lights:on, stroke, +lights | ✅ H |
| E2E-VAR-18 | meadow | firefly.light | say, lights:on, say, say, lights:off | ✅ H |
| E2E-VAR-19 | winter | bullfinch.red | say, find, count, say, tuck, +lights | ✅ H |
| E2E-VAR-20 | winter | bullfinch.scarf | say, touch:beak, tuck, stroke, count, say, lights:on | ✅ H |
| E2E-VAR-21 | winter | snowman.warm-cold | say, sort, say, tuck, lights:on | ✅ H |
| E2E-VAR-22 | winter | snowman.stars | say, lights:on, count, say, tuck, +lights | ✅ H |
| E2E-VAR-23 | winter | arcticfox.seasons | say, match, count, say, stroke, +lights | ✅ H |
| E2E-VAR-24 | winter | arcticfox.tail | say, touch:tail, count, say, lights:on | ✅ H |
| E2E-VAR-25 | sea | whale.mama | say, match, stroke, say, say, count, +lights | ✅ H |
| E2E-VAR-26 | sea | whale.bubbles | say, count, say, lights:on, stroke, +lights | ✅ H |
| E2E-VAR-27 | sea | octopus.colors | say, choose, count, say, tuck, +lights | ✅ H |
| E2E-VAR-28 | sea | seahorse.tail | say, find, count, say, stroke, +lights | ✅ H |
| E2E-VAR-29 | sea | seahorse.hide | say, hide, stroke, count, say, +lights | ✅ H |
| E2E-VAR-30 | faraway | koala.drzewo | say, find, stroke, count, say, lights:on | ✅ H |
| E2E-VAR-31 | faraway | koala.liscie | say, touch:ear, count, say, lights:on, stroke, +lights | ✅ H |
| E2E-VAR-32 | faraway | kangaroo.torba | say, hide, count, say, stroke, +lights | ✅ H |
| E2E-VAR-33 | faraway | kangaroo.skoki | say, touch:body (n hops), say, say, lights:on, stroke, +lights | ✅ H |
| E2E-VAR-34 | all 33 | the same with `-dobranocLang en` | every line has English text, no empty bubble, no `undefined` | H (lang en) + U (texts present) | ✅ H `en-<animal>.<variant>` ×33 (`-dobranocLang en`; every line said is checked in the app: `badLine` when it has no English text or leaves `undefined`/`{…}`; 33/33, 0 bad lines) / U by stream C |
| E2E-VAR-35 | all 33 | visual pass at pace 2.5, a frame every 2–3 s | props sit on the animal, the hiding animal really leaves, answers never stand on the stage, sea animals underwater | S `node tools/e2e/shots.mjs var` (screen recording → a frame every 2.5 s → `tools/e2e/.out/shots/iphone/var-*.sheet.jpg`), all 33 reviewed 2026-12-10; the 7 stories fixed after that review (seahorse.hide, whale.mama, whale.bubbles, octopus.colors, bees.colors, bees.home, arcticfox.tail) shot again the same evening (`.out/shots/review-1210`, octopus `review-1210b`) | ✅ S |
| E2E-VAR-36 | DEV (no release flag) | every playable non-release variant | plays to the end without errors (regression net for the next releases) | H (generated, optional nightly) | ✅ H `dev-<animal>.<variant>` ×205, nightly (`npm run e2e -- --all` or `npm run e2e:one -- dev-`, FAST 10, ~70 min): 205/205 on 2026-12-10 (owl.* stories: Pan Sowa stays awake, no sleep beat) |

## 4. Mechanics, with real input — E2E-MECH

Each mechanic is checked once with real taps/drags in a representative release variant (Maestro, `AUTO: none`), plus
its autoplay path in E2E-VAR. Common rules (WORLD.md §3) per mechanic: tap works, drag works, nothing can be lost,
wrong → gentle line (`tries=1`), second wrong → hint line and the right answer glows (`glow=true`), the idle hand
appears after a quiet while (`hand≥1`) and goes when the child acts, targets ≥ 2 × 2 cm, ≤ 4 choices.

| ID | Mechanic | Variant (step) | Steps | Expected | Auto | Status |
|---|---|---|---|---|---|---|
| E2E-MECH-CHOOSE-01 | choose | edyta.blanket (2) | tap any colour | it glows, animal names it, step done | M | ⬜ |
| E2E-MECH-CHOOSE-02 | choose | edyta.blanket (2→3) | pick pink, then tuck | the blanket in the tuck step has the chosen colour | M + S | ⬜ |
| E2E-MECH-CHOOSE-03 | choose | bob.feathers (2) | drag a feather onto Bob | same as tap; the blanket later has the feather's colour | M + S | ⬜ |
| E2E-MECH-TUCK-01 | tuck | edyta.blanket (3) | tap the blanket | floats over, settles on the body, breathes with it | M + S | ⬜ |
| E2E-MECH-TUCK-02 | tuck | cat.nap (3) | drag onto the cat; then drag elsewhere and let go | on the cat: done; elsewhere: floats back | M | ⬜ |
| E2E-MECH-TUCK-03 | tuck | any | wait | the item glows a little, the hand shows the drag | M (hand=1) | ⬜ |
| E2E-MECH-STROKE-01 | stroke | hedgehog.stroke (1) | swipe across `mech-stroke` n times | lids heavier each stroke, done after n | M | ⬜ |
| E2E-MECH-STROKE-02 | stroke | edyta.wool (2) | tap instead of swipe | taps count too | M | ⬜ |
| E2E-MECH-TOUCH-01 | touch | cat.nap (2, nose) | tap `touch-target` | nose twitches, line, done (`touch-target-done`) | M | ⬜ |
| E2E-MECH-TOUCH-02 | touch | cat.nap (2) | tap far from the nose, twice on the body | ring on the nose + hand, after the 2nd miss on the animal the hint line once; never "wrong" | M (hand, no tries) | ⬜ |
| E2E-MECH-TOUCH-03 | touch (n hops) | kangaroo.skoki (2) | tap the body n times (> HOP_GAP apart) | a hop and a counted number per touch, done after n | M | ⬜ |
| E2E-MECH-TOUCH-04 | touch | bob.feathers (tail), bullfinch.scarf (beak), koala.liscie (ear), arcticfox.tail | tap `touch-target` | the right part answers (wiggle) | M | ⬜ |
| E2E-MECH-COUNT-01 | count | squirrel.count (1) | tap each item | the voice counts 1…n in the right gender, all gathered, done | M | ⬜ |
| E2E-MECH-COUNT-02 | count | bees.home (2) | drag items to the hive target | snaps in (the bees' own hive on the stage: no second hive in the tray, 2026-12-10); dropped in the tray: floats back | M | ⬜ |
| E2E-MECH-COUNT-03 | count aloft | whale.bubbles, snowman.stars | — | bubbles/flakes float in the sky beside the animal, not in the tray | S | ⬜ |
| E2E-MECH-FIND-01 | find | squirrel.home (1) | tap `card-<answer>` | sparkle, right line, done | M | ⬜ |
| E2E-MECH-FIND-02 | find | squirrel.home (1) | tap `card-<wrong>` once | gentle "hmm… może inny?", `tries=1`, think face | M `04` | ⬜ |
| E2E-MECH-FIND-03 | find | squirrel.home (1) | wrong twice | hint line, right card glows (`glow=true`), hand points at it | M `04` | ⬜ |
| E2E-MECH-FIND-04 | find (about itself) | any find whose answer is the animal | — | the animal walks off before the question, comes back when found | S + H (stage order mech→intro) | ⬜ |
| E2E-MECH-FIND-05 | find | any | drag the answer onto the animal | same as tap | M | ⬜ |
| E2E-MECH-HIDE-01 | hide | cat.ears (1) | wait | the animal hides first, then the question; ears peek over the cover | S + H (`step=1:hide` stage mech before the intro line ends) | ⬜ |
| E2E-MECH-HIDE-02 | hide | cat.ears, bob.tail, snail.peek, seahorse.hide, kangaroo.torba | wrong, then right | as FIND-02/03; found: the animal comes back with its home | M | ⬜ |
| E2E-MECH-MATCH-01 | match | horse.foal (1) | tap `card-<answer>` for each pair | snaps, next pair, done after all pairs | M | ⬜ |
| E2E-MECH-MATCH-02 | match | arcticfox.seasons (2) | drag top card onto a wrong partner | floats back, gentle line, `tries=1` | M | ⬜ |
| E2E-MECH-MATCH-03 | match | whale.mama (2) | wrong twice | partner glows | M | ⬜ |
| E2E-MECH-SORT-01 | sort | firefly.daynight (2) | tap the right basket for each thing | goes in, next thing, done | M | ⬜ |
| E2E-MECH-SORT-02 | sort | snowman.warm-cold (2) | drag into the wrong basket | floats back, gentle word; twice: right basket glows | M | ⬜ |
| E2E-MECH-SEQ-01 | sequence | DEV only (no release variant uses it; e.g. dinosaur.jajko) | tap pictures in order | each floats into the next slot | M (DEV set) | ⬜ |
| E2E-MECH-SEQ-02 | sequence | DEV | drag a picture into a wrong slot; twice | floats back; after 2 the slot and picture glow | M (DEV set) | ⬜ |
| E2E-MECH-LIGHTS-01 | lights off | edyta.blanket (6), horse.doze, firefly.light | tap `light-<i>` each | goes out, voice counts, done | M | ⬜ |
| E2E-MECH-LIGHTS-02 | lights on | firefly.light (2), snowman.stars (2) | sweep a finger across the stars | every star passed lights up | M (swipe over `mech-lights`) | ⬜ |
| E2E-MECH-LIGHTS-03 | lights | any | wait 4.5 s | the next light glows, a touch glow on it, the owl says „Popatrz…” once | M (hand=1) | ⬜ |
| E2E-MECH-LIGHTS-04 | ritual star | every story not ending with lights | — | one star „Zapalmy gwiazdkę na dobranoc” after the last step; underwater (the sea's stories) a glowing jellyfish „Niech meduza zaświeci na dobranoc” instead (2026-12-10) | H (step `+lights` in every `var-*`) | ✅ (in H var suites) |
| E2E-MECH-SAY-01 | say | any | — | no interaction, lines then next step | H | ✅ |
| E2E-MECH-ALL-01 | all | any card mechanic | count the choices on screen | ≤ 4 | U `quiz.test` + S | ✅ U |

## 5. Hints — E2E-HINT

| ID | Precondition | Steps | Expected | Auto | Status |
|---|---|---|---|---|---|
| E2E-HINT-01 | a mechanic waiting (`AUTO: none`) | do nothing | the hand appears (`hand=1`) after the mechanic's idle time | H `idle-hand` (choose) | ✅ |
| E2E-HINT-02 | the hand showing | touch the screen | hand fades within 0.4 s (`hand=0`) | M | ⬜ |
| E2E-HINT-03 | every mechanic type | idle | a hand per mechanic (choose, tuck, stroke, touch, count, find, hide, match, sort, sequence, lights, fence) | H (one `idle-<mech>` suite each, `AUTO: none`) | ✅ H `idle-tuck`, `-stroke`, `-touch`, `-count`, `-find`, `-hide`, `-match`, `-sort`, `-sequence`, `-lights`, `-fence`, `-stars` (12/12) (+ `idle-hand` choose; tuck and sequence from DEV variants bear.pillow, dinosaur.jajko) |
| E2E-HINT-04 | two wrong tries | — | right answer glows (`glow=true`) and the hand points at it | M `04` | ⬜ |
| E2E-HINT-05 | a right answer arrives while "hmm…" is said | — | the hmm stops, the right answer is taken | M | ⬜ |

## 6. Endings — E2E-END

| ID | Precondition | Steps | Expected | Auto | Status |
|---|---|---|---|---|---|
| E2E-END-01 | sheep evening | autoplay to the ending | Edyta invites, lambs hop the fence one by one, counted, each sleeps on the far side, Edyta „Dobranoc…”, then goodnight | H `evening-short` | ✅ |
| E2E-END-02 | `-dobranocEnding sheep -dobranocLambs N` for N = 3…9 | autoplay | exactly N lambs, counted 1…N (gender f) | H (one suite per N) | ✅ H `end-sheep-3`…`-9` (probe `said=count.f.k` exactly 1…N) + `end-sheep-bounds` (2 and 10 ignored → default 4) |
| E2E-END-03 | time-based flock | — | lambsFor clamps 3…9, quick evening → more lambs | U | ✅ |
| E2E-END-04 | sheep, `AUTO: none` | tap `fence-lamb` N times | one lamb per tap; idle → the hand on the next lamb | M | ⬜ |
| E2E-END-05 | stars ending | autoplay | 5 numbered stars light in order 1…5 over Pan Sowa, then „touch my wing”, he waves, stays awake | H (`-dobranocEnding stars`) | ✅ H `end-stars` (`lit=1/5#0`…`5/5#4`, wing, Pan Sowa awake) + `end-stars-order` (DEV `-dobranocAutoOrder wrong`: star 5 first → `litSkip=4`, nothing lights, then 1…5) |
| E2E-END-06 | stars, `AUTO: none` | tap `light-3` first | nothing lights; star 1 glows and the hand points at it (ordered) | M | ⬜ |
| E2E-END-07 | stars | tap `light-0` … `light-4` in order, then the wing (`touch-target`) | each lights (`light-i-on`), wing wave, goodnight | M | ⬜ |
| E2E-END-08 | short vs long | `-dobranocLength long` | sheep default 5 (long) vs 4 (short) without the time-based count | U `choice-ending-date.test` (endingPlan) | ✅ U |
| E2E-END-09 | after the ending | — | no "again?", no valley button, no call to play more | H (valley-button never visible after phase=story) + M | ⬜ |

## 7. Goodnight sky — E2E-GN

| ID | Precondition | Steps | Expected | Auto | Status |
|---|---|---|---|---|---|
| E2E-GN-01 | ending done | wait | Pan Sowa „Dobranoc. Kolorowych snów.”, camera rises into the sky, lullaby, screen sinks to almost dark (`night=dim`) | H `evening-short` | ✅ |
| E2E-GN-02 | `-dobranocAuto goodnight` | wait 90 s at real speed | dims at 56 s over 30 s; no stall, no flash | H (goodnight suite, FAST 1) + S | ✅ H `goodnight-timing` (FAST 1: dim at 86 s ±2, no stall) |
| E2E-GN-03 | different dates / animals | goodnight | the sky mood differs (skyMood) | S (two dates) + U `sky.test` (pickSky deterministic, never the same mood two evenings in a row) | ✅ U / ⬜ S |
| E2E-GN-04 | dimmed | leave the app open 10 min | stays dark and calm, no audio restart, no crash | D (+ S at 10 min) | ⬜ |
| E2E-GN-05 | dimmed | tap the screen | nothing restarts the evening (only the grown-ups corner works) | M | ⬜ |
| E2E-GN-06 | low power on | goodnight | the lighter sky (fewer layers), still smooth | S + D | ⬜ |

## 8. Whole evenings — E2E-EVE

| ID | Precondition | Steps | Expected | Auto | Status |
|---|---|---|---|---|---|
| E2E-EVE-01 | short (default) | autoplay evening | 2 animals → ending → goodnight; `done` 0/2 → 1/2 → 2/2 | H `evening-short`, M `03` | ✅ H |
| E2E-EVE-02 | `-dobranocLength long` | autoplay | 4 animals, then the ending | H (evening-long) | ✅ H `evening-long` (done 1/4…4/4, 4 different animals, ending, dim) |
| E2E-EVE-03 | — | — | the sky one step darker per animal, a warmer grade, fewer particles, softer music | S (frames at each phase) + D | ⬜ |
| E2E-EVE-04 | timing | `-dobranocPace 2.5`, FAST 1 | short ≈ 7 min, long ≈ 9½ min to the dim (RELEASE-1.0 §4) | H (timing suite reads the `[dobranoc timing]` total or the probe ms) | ✅ H `timing-short` 6 min 54 s (6 lambs) / `timing-long` 9 min 56 s (3 lambs, the floor: its 4 stories alone take ≈ 7 min 38 s); bounds 4.5–8 / 8–12 min. 2026-12-10: `LAMBS` recalibrated from these suites (94 s + 14.6 s per lamb, was 62 s + 9 s, when the short evening hit the 9-lamb cap at 7 min 44 s) |
| E2E-EVE-05 | — | 30 dates × short/long, pure | never the same animal twice in an evening, never Pan Sowa, always 2–3 options | U | ✅ |
| E2E-EVE-06 | DEV `-dobranocAnimals 1` | autoplay | one animal then the ending | H | ✅ H `evening-one` |
| E2E-EVE-07 | wish from the valley | pick an animal in the valley | the evening starts with that animal's story | M (valley) | ⬜ |

## 9. Memory and the next day — E2E-MEM, E2E-DAY

| ID | Precondition | Steps | Expected | Auto | Status |
|---|---|---|---|---|---|
| E2E-MEM-01 | met animals | wake | unmet animals are preferred | U | ✅ |
| E2E-MEM-02 | a met animal picked again | — | an unseen variant is preferred | U | ✅ |
| E2E-MEM-03 | evening 1 ended with sheep | next evening | stars (and back) | U + H `evening-alternates` | ✅ |
| E2E-MEM-04 | after an evening | grown-ups → „Czego dziś się dowiedzieliśmy” | tonight's animals, their facts, the skills practised | M (gate + assert texts) | ⬜ |
| E2E-MEM-05 | app killed mid-evening | relaunch the same evening | same date → same offer; already-asleep animals stay in the valley and in tonight's facts | H (two launches) | ✅ H `mem-relaunch-asleep` (memory keeps tonight's animal; Pan Sowa no longer offers it again: fixed in evening.ts sowaOptions 2026-12-10) |
| E2E-MEM-06 | evening runs past midnight | clock 00:30 next day (`-dobranocTime 00:30`) | still yesterday's evening (until 6:00) | U `choice-ending-date.test` (eveningDate) + H | ✅ U / ✅ H `mem-past-midnight` (00:30 next day = same date, seed and offer; 06:30 = new day) |
| E2E-DAY-01 | evening done on D | launch on D+1 | new offer (different seed), tonight's facts empty, ending alternated | H `evening-alternates` | ✅ |
| E2E-DAY-02 | 7 evenings in a row | — | variety: lands rotate, endings alternate, animals mostly new | H (7 launches) or U | ✅ H `days-7` (endings alternate 7/7, 11 different animals in 14, every first offer has another land) |
| E2E-MEM-07 | corrupted store | write garbage to `dobranoc.memory.v1` | app starts fresh, no crash | H (sqlite write before launch) | ✅ H `mem-corrupt` (garbage, null, array, number, wrong types; fixed: `settings: null` crashed at launch → memory.ts saneMemory 2026-12-10) |

## 10. Dolina Snów (Valley of Dreams) — E2E-VALLEY

| ID | Precondition | Steps | Expected | Auto | Status |
|---|---|---|---|---|---|
| E2E-VALLEY-01 | sunset or first choice | tap `valley-button` | the map of six lands; met animals asleep, others in mist, no "new!" | M + S | ⬜ |
| E2E-VALLEY-02 | after the first animal | — | no valley button (only at the start of the evening) | H/M (assertNotVisible `valley-button` once `done≥1`) | ⬜ |
| E2E-VALLEY-03 | in the valley | tap `valley-<id>` | back to the evening, that animal's story starts | M | ⬜ |
| E2E-VALLEY-04 | in the valley | `valley-back` or swipe back | back to the evening, state kept | M | ⬜ |

## 11. Grown-ups and the parental gate — E2E-GATE, E2E-SET

| ID | Precondition | Steps | Expected | Auto | Status |
|---|---|---|---|---|---|
| E2E-GATE-01 | any phase | tap `grownups-corner` | the gate (`gate`), the evening pauses behind it | M `02` | ⬜ |
| E2E-GATE-02 | gate | hold `gate-hold` < 3 s, let go | the fill runs back, no question | M | ⬜ |
| E2E-GATE-03 | gate | hold ≥ 3 s, let go | the question in words, 4 number buttons | M `02` | ⬜ |
| E2E-GATE-04 | question | tap the right `gate-answer-<n>` | the grown-ups screen opens (`grownups-screen`) | M `02` | ⬜ |
| E2E-GATE-05 | question | tap a wrong answer | quietly back to the evening, no hint | M `02` | ⬜ |
| E2E-GATE-06 | gate | `gate-cancel` | back | M | ⬜ |
| E2E-GATE-07 | — | the question changes every time | new numbers each opening | M (two openings, compare) | ⬜ |
| E2E-SET-01 | grown-ups | `setting-length-long`, close, next evening | 4 animals (the change counts from the next evening) | M + H | ⬜ |
| E2E-SET-02 | grown-ups | `setting-music` off | no music, sounds and voices stay; persists after relaunch | M + D (hearing) | ⬜ |
| E2E-SET-03 | grown-ups | `setting-sounds` off | no sfx; music stays | M + D | ⬜ |
| E2E-SET-04 | grown-ups | `setting-tilt-off` | sky does not follow the tilt; on: it does (`-dobranocTilt sweep` in sim) | M + S + D (real sensor) | ⬜ |
| E2E-SET-05 | Reduce Motion on | grown-ups | tilt is off by default (the switch shows “off”); switching it on there turns it on | D / S (sim accessibility setting) | ⬜ |
| E2E-SET-06 | grown-ups | `setting-lowpower-on/off/auto` | fewer particles/layers when on; auto = off on iOS, on on Android | M + S | ⬜ |
| E2E-SET-07 | grown-ups | `setting-lang-en`, close | the whole app (hint, bubbles, captions, gate) in English at once; `-auto` back to the phone's | M + H (`-dobranocLang`) | ⬜ |
| E2E-SET-08 | lang chosen | reset | language back to automatic, other settings stay | M | ⬜ |
| E2E-SET-09 | after an evening | `setting-reset` twice (the first tap only asks „Na pewno? Dotknij jeszcze raz”, for 6 s) | „Gotowe. Dolina jest znów świeża.”; met animals and tonight's facts gone; the valley all misty | M | ⬜ |
| E2E-SET-10 | grown-ups | `grownups-close` | back to the same phase of the evening, nothing restarted | M | ⬜ |
| E2E-SET-11 | each setting | relaunch | persisted (expo-sqlite kv) | M | ⬜ |

## 12. Life cycle — E2E-LIFE

| ID | Precondition | Steps | Expected | Auto | Status |
|---|---|---|---|---|---|
| E2E-LIFE-01 | mid-story | home button, wait 10 s, back (`xcrun simctl launch` again or Maestro `launchApp` without stop) | same story, same step; music resumes (paused in background), no double audio | M + D | ⬜ |
| E2E-LIFE-02 | mid-mechanic drag | background during the drag | card floats back on return, mechanic still works | M | ⬜ |
| E2E-LIFE-03 | goodnight | background, return | stays on the goodnight sky (no restart) | M | ⬜ |
| E2E-LIFE-04 | sunset | lock the phone 1 min | returns asleep owl, night bed resumes softly | D | ⬜ |
| E2E-LIFE-05 | an incoming call / Siri | — | audio pauses and resumes; app state kept | D | ⬜ |
| E2E-LIFE-06 | kill mid-evening | relaunch | starts at sunset of the same evening (same offer), memory of asleep animals kept | H | ✅ H `life-kill-relaunch` (killed at a mechanic: sunset again, same offer) |
| E2E-LIFE-07 | an evening without touches (Bob 2026-12-10) | wake Pan Sowa, let the evening play | the screen stays on from the wake until the goodnight sky has dimmed (`expo-keep-awake`, probe `keep=1`), then may sleep (`keep=0`); off on the sunset screen, in the grown-ups area / valley and in the background | H `evening-short` (keep=1 only after sowa=awake, keep=0 after night=dim) + D (auto-lock 30 s on a phone) | ✅ H / ⬜ D |

## 13. Audio — E2E-AUDIO (as far as testable)

| ID | Precondition | Steps | Expected | Auto | Status |
|---|---|---|---|---|---|
| E2E-AUDIO-01 | DEV `-dobranocAudioTest 1` | launch | every sound loads, every scene plays, levels logged (`[audio-test]`) | H (Metro log) | ⬜ |
| E2E-AUDIO-02 | scenes | an evening | sunset bed → dusk on wake → story / night (later) → night (ending) → lullaby (goodnight), slow crossfades | D + H (expose `music` scene in the probe) | ✅ H `audio-scenes` (probe `music`: sunset → dusk → story → dusk → night (later story) → night in the ending → lullaby) |
| E2E-AUDIO-03 | voice line | a recorded line plays | music ducks to 0.12 and comes back (never stays ducked: 20 s safety) | D (needs recorded voices) | ⬜ |
| E2E-AUDIO-04 | silent switch on | evening | everything silent (follows the mute switch) | D | ⬜ |
| E2E-AUDIO-05 | another app playing music | open the app | mixes, does not stop the other app | D | ⬜ |
| E2E-AUDIO-06 | sleep beat | after each animal | lullaby phrase, music dips under it, a star twinkle sound every ~7 s | D | ⬜ |
| E2E-AUDIO-07 | wind-down | later animals | music level eases down to 65 % | D + probe | ⬜ |

## 14. Accessibility and layouts — E2E-A11Y, E2E-LAYOUT

| ID | Precondition | Steps | Expected | Auto | Status |
|---|---|---|---|---|---|
| E2E-A11Y-01 | Reduce Motion on (sim: `xcrun simctl ui <udid> …` / Settings) | evening | no sway of sky things, no tilt; everything still playable | S `shots.mjs screens … --reduce-motion` (sets the accessibility default; sunset, choice, cat.ears, goodnight all playable) + U `a11y.test` (useReducedMotion in tilt, sky, sway, animal) + D (how much still moves) | ✅ S / U (code) / ⬜ D |
| E2E-A11Y-02 | VoiceOver | sunset, choice | owl „Pan Sowa” with the wake hint; cards named; corner „Dla dorosłych” | D | ⬜ |
| E2E-A11Y-03 | large text (Dynamic Type XXL) | grown-ups, gate | readable, nothing cut off, buttons reachable | S `shots.mjs grownups --text accessibility-extra-extra-extra-large` (`simctl ui content_size`); the gate needs a tap (M) + U `a11y.test` (every touchable has a role and a name) | ✅ S grown-ups / ⬜ gate |
| E2E-LAYOUT-01 | iPhone 17 Pro landscape | sunset, choice, every mechanic type, endings, goodnight | wide layout: owl left, cards right; nothing off screen | S `shots.mjs screens --landscape` (rotation via a one-test XCUITest, simctl cannot rotate) | ✅ S |
| E2E-LAYOUT-02 | iPad (portrait + landscape) | the same | scales up, targets not tiny, bubble ≤ 640 pt | S `shots.mjs screens --name "Dobranoc Shots iPad" --type "iPad Pro 11-inch (M5)" [--landscape]` | ✅ S |
| E2E-LAYOUT-03 | iPhone SE (3rd gen) | the same | 4 cards fit, tray ≥ 2 cm targets, bubble not over the cards, grown-ups scroll | S `shots.mjs screens … grownups --name "Dobranoc Shots SE" --type "iPhone SE (3rd generation)"` | ✅ S |
| E2E-LAYOUT-04 | rotate mid-mechanic | — | layout recomputes, the mechanic keeps its state | S (cat.ears: rotated in the hide step and again in the count step, story finished; `.out/shots/layout-04`) + M | ✅ S / ⬜ M |
| E2E-LAYOUT-05 | Android (Pixel emulator) | an evening | as iOS (low power auto on), no `AudioTrack` crash | D (no emulator running on this Mac; the DEV mute is iOS-only, an Android run would be audible) + S on an emulator later | ⬜ D |

## 15. Offline, privacy, stability, performance — E2E-OFF, E2E-STAB, E2E-PERF, E2E-REL

| ID | Precondition | Steps | Expected | Auto | Status |
|---|---|---|---|---|---|
| E2E-OFF-01 | release build, network off | full evening | works; no request attempted | D (Release build + Charles/`nettop`) | ⬜ |
| E2E-OFF-02 | source | grep the bundle for `fetch(`/`http` outside DEV | none in release code paths | U `offline-privacy.test` (no fetch/XHR/WebSocket/URLs/openURL in src, no network packages) | ✅ U |
| E2E-OFF-03 | app.json | — | no permissions requested (no mic, camera, location, tracking; Android no INTERNET-dependent features) | U `offline-privacy.test` (app.json, privacy manifest, expo-audio without mic, Android blocked permissions, no analytics/ads SDKs, generated Info.plist/Manifest) | ✅ U |
| E2E-STAB-01 | every H/M run | — | `e2e-errors = 0` (console.error, uncaught) | H, M (every flow ends with it) | ✅ H |
| E2E-STAB-02 | every H/M run | — | no red box / LogBox fatal | H (errors), S | ✅ H |
| E2E-STAB-03 | 20 evenings back to back (`npm run e2e` loop, different dates) | — | no crash, no memory growth that stalls | H (soak) | ✅ H `soak` (8 evenings in one process, DEV `-dobranocSoak 8 -dobranocNoDevTools 1`): JS heap flat, 55 → 64 MB (first vs last quarter; every evening 37–48 MB at its lowest, max 94), RSS 0.8–0.9 GB flat. Was (2026-12-10 morning) ≈ +35 MB per evening (104 → 384 MB, RSS 0.9 → 1.3 GB). Two causes found with Hermes heap snapshots over CDP: (1) **app, every build**: a component's own closure passed to `scheduleOnRN` from a gesture worklet (Card's `tapped/lifted/dropped`, Lights, Stroke, Touch) was held by native code for good (a cycle through react-native-worklets' remote-function cache): 170 cards an evening with their whole stage never freed → `src/engine/jsCall.ts` (worklets call one module-level dispatcher with a number); measured with DevTools off (what a release build sees), without this fix the heap still grew ≈ 14 MB an evening (lowest 48 → 100 MB over 5 evenings), with it flat; (2) **DEV only**: React DevTools' backend keeps every Skia node it has seen (`publicInstanceToDevToolsInstanceMap`), ≈ 25 MB an evening; a release build has no DevTools hook, the soak turns its commit hooks off |
| E2E-STAB-04 | no GPU (`gpuOk` false) | DEV force | the calm plain-view fallback, grown-ups corner works | S (DEV flag needed) | ✅ H `gpu-fallback` (DEV `-dobranocNoGpu 1`: `gpu=fallback`, lullaby (fixed: it played the sunset bed), grown-ups route opens) / ⬜ S |
| E2E-PERF-01 | sim, autoplay evening | measure JS/UI frame drops (`useFrameCallback` dt > 50 ms counter in the probe) | ≤ 1 % long frames, no stall > 500 ms (the pick → tap freeze regression) | H (probe `stalls`) | ✅ H `perf-evening` (0–0.05 % long frames, worst UI frame 42–390 ms) and every suite fails on `stall=` (UI frame > 500 ms or JS blocked > 1.5 s; JS 0.5–1.5 s logged as `jsSlow`: scene mounts in a DEV build take 0.5–0.9 s). A stall while other simulators run or the host load is > 1.5/core is retried once (another agent's `simctl io` froze our frames for 15–30 s) |
| E2E-PERF-02 | older iPhone / Android mid-range | full evening | smooth enough, low power helps | D | ⬜ |
| E2E-PERF-03 | cold start | release build | first frame < 2 s, splash fades | D | ⬜ |
| E2E-REL-01 | release catalog (`__DEV__` false) | — | exactly 19 animals, 39 variants, no Pan Sowa, no stand-ins, all playable | U `release.test` | ✅ |
| E2E-REL-02 | release build | DEV launch args passed | ignored (no autoplay, no probe, real date) | S (Release-configuration simulator build launched with `-dobranocE2E 1 -dobranocAuto evening -dobranocAnimal edyta -dobranocScreen grown-ups …`: owl stays asleep, no probe, no e2e log in the store; `.out/shots/rel-02`) + U `offline-privacy.test` (every Settings.get behind `__DEV__`) | ✅ S + U |
| E2E-REL-03 | `npm run check` | — | scenario validation (quizIssues) passes for the release | CI (`npm run check`) | ✅ |
| E2E-QUIZ-01…05 | release riddles | — | sort baskets ≠ items, pairs not identical, one right answer among 2–4 not the home on stage, choose 2–4, counts 1–10 | U `quiz.test` | ✅ |

---

## Size

| Group | Items | U | H | M | S | D |
|---|---|---|---|---|---|---|
| START | 9 | – | 3 | 4 | 2 | 3 |
| CHOICE | 10 | 5 | 3 | 5 | 1 | – |
| VAR | 36 | 1 | 35 | – | 2 | – |
| MECH | 35 | 1 | 2 | 30 | 6 | – |
| HINT | 5 | – | 2 | 3 | – | – |
| END | 9 | 2 | 4 | 4 | – | – |
| GN | 6 | 1 | 2 | 1 | 4 | 2 |
| EVE | 7 | 1 | 4 | 2 | 1 | 1 |
| MEM/DAY | 9 | 4 | 5 | 1 | – | – |
| VALLEY | 4 | – | 1 | 4 | 1 | – |
| GATE/SET | 18 | – | 2 | 17 | 3 | 4 |
| LIFE | 6 | – | 1 | 3 | – | 3 |
| AUDIO | 7 | – | 2 | – | – | 6 |
| A11Y/LAYOUT | 8 | – | – | 2 | 7 | 3 |
| OFF/STAB/PERF/REL/QUIZ | 15 | 5 | 4 | 1 | 2 | 4 |
| **Total** | **184** | | | | | |

(An item can have more than one way of checking; the counts are per way.)
