# Maestro flows (real taps, drags, swipes)

The **M** items of `docs/E2E.md`. They drive the DEV app on the "Dobranoc E2E" simulator with real touch input and read the result
from the e2e probe (tiny texts `e2e-<field>`, `src/story/E2EProbe.tsx`) and the testIDs. The headless suites (`npm run e2e`, `tools/e2e/`)
cover everything the autoplay reaches; these flows cover what only a finger can do.

> **Status (2026-12-10):** written against the source, **not yet run**. Maestro 1.30.4 on this Mac cannot tap (idb) and Simulator.app is
> missing; the first run needs Maestro 2.x (XCTest driver) or a working Xcode. Syntax and references are checked (below); expect to adjust
> a few screen coordinates and the `checked` assertions on the first real run.

## Run

```bash
npx expo start --port 8097          # Metro for the DEV app (or let `npm run e2e` start it); the app must be installed on the booted simulator
npm run e2e:maestro                 # every flow (config.yaml: flows/*.yaml and flows/*/*.yaml), continues after a failure
~/.maestro/bin/maestro test .maestro/flows/mech                 # one group
~/.maestro/bin/maestro test .maestro/flows/gate/07-question-changes.yaml   # one flow
~/.maestro/bin/maestro test --include-tags=settings .maestro    # one tag (start choice gate settings valley life ending goodnight mech + stroke tuck ... hint drag dev)
~/.maestro/bin/maestro test --test-output-dir=.maestro/out .maestro        # keep screenshots/reports in .maestro/out (git-ignored)
.maestro/scripts/check-syntax.sh    # no device needed: Maestro's own YAML reader on every flow + testID / file / env checks (lint.mjs)
```

Needs the **DEV build** (the launch arguments do nothing in a release build), iOS only. One simulator at a time on this Mac.

## Design

* Every flow starts with `subflows/launch.yaml`: fixed date (`2026-12-10` → fixed seed and picks), memory reset, the release set, Polish, no hot
  reload, probe on. Variables (`env:`): `AUTO ANIMAL VARIANT ENDING DATE FAST PACE LAMBS RESET LENGTH RELEASE`. `RESET: "0"` = a relaunch that
  keeps the memory (persistence checks). Without `AUTO` an `ANIMAL` story plays itself (used to get one animal asleep); `AUTO: none` = hands off.
* `subflows/do/story-start.yaml` = one story with real taps (`AUTO: none`, `FAST: 6`). `await-mech.yaml` waits for `e2e-step = <n>:<mechanic>`
  and `e2e-stage = mech`. `await-answer.yaml` waits for the riddle's right answer in `e2e-answer` / `e2e-wrong` (find, hide, match, sort, sequence;
  the key is the card's testID `card-<key>`).
* Taps use testIDs (`card-<key>`, `count-item-<i>`, `light-<i>`, `touch-target`, `stage-animal`, `fence-lamb`, `gate-answer-<n>`, `setting-…`).
  `stage-animal` is the stage animal's picture box (not touchable): `tapOn: { id: stage-animal }` taps the middle of the body (hops), and
  drag flows assert it before dropping. Drags that must END on something use **percent coordinates** (Maestro 1.30 cannot drag
  element-to-element); they assume **iPhone 17 Pro, portrait** (402 × 874): the animal's box (`stage-animal`) runs from 29 % to 57 % down,
  its centre at (50 %, 43 %), so the drop point (50 %, 45 %) lies inside it, the tray cards at 32 % / 68 % across and 67 % / 84 % down (three), 50 %, 75 % (one), the sort baskets at
  28 % / 72 %, 84 %. The numbers are in each flow's header comment. Drags that only need to LEAVE something (count: up out of the tray = gathered,
  down = floats back) use `swipe from: <element>, direction`.
* The gate's 3 s hold is a swipe that barely moves, 4 s long, at (50 %, 54 %) → (51 %, 54 %) (`subflows/gate-hold.yaml`): a swipe *from the
  element* would slide off the button and end the press. Change the two points there (and in `flows/02-…`, `gate/02`, `subflows/gate-hold-short.yaml`)
  if the gate lays out differently.
* The settings screen is a long ScrollView: flows call `scroll-down-to.yaml` / `scroll-up-to.yaml` (`ID`) before touching an option below the fold.
  The back button stays on screen.
* Maestro 1.30 has no sleep: `subflows/pause.yaml` is an optional tap on nothing = ~7 s (Orchestra's optional lookup timeout). A `when: visible`
  that is false also costs up to 7 s.
* Counts: every item has its own testID (`count-item-<i>`); flows tap/drag from the last to the first. `count-target` marks where they go
  (a target card, the animal's own home on the stage such as the bees' hive, or the part the step names).

## Flows and the E2E items they cover

| Group | Flow | Items |
|---|---|---|
| (top) | `01-start-wake-pick`, `03-evening-autoplay`, `04-find-wrong-then-glow` | START-01..05 (with ✅ H), EVE-01, MECH-FIND-02/03, HINT-04 (the first four flows, unchanged except 02) |
| (top) | `02-grownups-gate` | GATE-01, 03 (question + four buttons), 04, 05 |
| start | `02-hint-and-hand` | START-02, START-03, HINT-02 (hand goes at a touch) |
| start | `05-wake-owl`, `06-tap-meadow`, `07-double-tap-owl` | START-05, START-06, START-07 |
| choice | `02-tap-card`, `03-drag-card-to-owl`, `04-two-cards-fast`, `10-tap-during-question` | CHOICE-02 (+ the card shows), CHOICE-03, CHOICE-04, CHOICE-10 |
| gate | `01-gate-in-story`, `01-gate-in-choice`, `01-gate-in-goodnight` | GATE-01 in every phase (cancel returns to the same step / offer / sky) |
| gate | `02-hold-too-short` | GATE-02 |
| gate | `06-cancel`, `07-question-changes` | GATE-06, GATE-07 |
| settings | `01-evening-length` | SET-01 |
| settings | `02-music`, `03-sounds` | SET-02, SET-03 (+ SET-11 for them) |
| settings | `04-tilt`, `06-lowpower` | SET-04, SET-06 (+ screenshots for S) |
| settings | `07-language`, `07b-language-pl-explicit` | SET-07 (en at once incl. gate and owl; auto back; pl chosen beats the phone's en) |
| settings | `08-reset-keeps-settings` | SET-08 |
| settings | `09-reset-after-evening` | SET-09, MEM-04 (partly: tonight's animal, fact, skills) |
| settings | `10-close-keeps-place`, `11-persist-all` | SET-10, SET-11 |
| valley | `01-open-from-sunset`, `02-no-button-after-first-animal` | VALLEY-01, VALLEY-02 |
| valley | `03-pick-animal`, `04-back-keeps-state`, `04b-swipe-back` | VALLEY-03 + EVE-07, VALLEY-04 |
| life | `01-background-mid-story`, `02-background-after-drag`, `03-background-goodnight` | LIFE-01, LIFE-02 (as far as possible), LIFE-03 |
| ending | `04-sheep-tap-lambs` | END-04 |
| ending | `06-stars-out-of-order`, `07-stars-in-order-then-wing` | END-06, END-07 |
| ending | `08-goodnight-taps-do-nothing`, `09-nothing-after-the-ending` | GN-05, END-09 (M half) |
| mech | `choose-01-tap`, `choose-02-colour-reaches-the-blanket`, `choose-03-drag-to-animal` | MECH-CHOOSE-01/02/03 |
| mech | `tuck-01-tap`, `tuck-02-drag-onto-and-elsewhere`, `tuck-03-idle-hand` | MECH-TUCK-01/02/03 |
| mech | `stroke-01-swipe`, `stroke-02-taps-count` | MECH-STROKE-01/02 |
| mech | `touch-01-nose`, `touch-02-miss-is-never-wrong`, `touch-03-hops`, `touch-04a…d` (bob tail, bullfinch beak, koala ear, arctic fox tail) | MECH-TOUCH-01/02/03/04 |
| mech | `count-01-tap-each`, `count-02-drag-and-float-back`, `count-03-drag-bees-to-hive` | MECH-COUNT-01/02 |
| mech | `find-01-right`, `find-05-drag-answer-onto-animal` | MECH-FIND-01/05 (02/03 = top `04`) |
| mech | `hide-02a…e` (cat.ears, bob.tail, snail.peek, seahorse.hide, kangaroo.torba) | MECH-HIDE-02 |
| mech | `match-01-tap-pairs`, `match-02-drag-wrong-then-right`, `match-03-glow-after-two`, `hint-05-right-during-hmm` | MECH-MATCH-01/02/03, HINT-05 |
| mech | `sort-01-tap-baskets`, `sort-02-drag-wrong-basket` | MECH-SORT-01/02 |
| mech | `seq-01-tap-in-order`, `seq-02-drag-wrong-slot` | MECH-SEQ-01/02 (DEV set: `RELEASE: "0"`) |
| mech | `lights-01-tap-each`, `lights-02-sweep`, `lights-03-idle-glow` | MECH-LIGHTS-01/02/03 |

## What Maestro cannot say (stays S / D / H)

Sound of any kind (music off, sfx off, the counting voice and its gender, hush of the question, dusk music crossfade, no double audio after
LIFE-01); how things look (glow, lids getting heavy, the part's wiggle, the blanket's colour, the mist in the valley, low-power's fewer layers,
tilt parallax): the flows only save screenshots (`takeScreenshot`) for the S review; a held touch with the home button pressed *during* it
(LIFE-02: a Maestro swipe is one atomic command); how many lambs have landed / items are gathered (no probe: the step ending is the proof);
the real tilt sensor; Reduce Motion (SET-05); exact simultaneity (CHOICE-04's second tap comes ~0.5 s later, still inside the 0.9 s window).

## Unverified guesses to check on the first real run

1. The gate hold point (50 %, 54 %) really is on the hold button on the target device.
2. `checked:` on the two sound switches (`accessibilityRole="switch"`): if Maestro/iOS reports them as `selected`, change `checked` → `selected`
   in `settings/02-music`, `03-sounds`, `08`, `11`.
3. Count items (`count-item-<i>`) are tapped from the last to the first, so a gathered item can never shift the next one.
4. Probe fields used that exist only in the working tree of the probe work (`e2e-lit`, `e2e-lang`, `e2e-screen`): `lint.mjs` reads them from
   `src/story/E2EProbe.tsx`, so `check-syntax.sh` fails if they go away.
