# Dobranoc, zwierzątka (Goodnight, little animals) — release 1.0

> Bob's decisions from the critical review (2026-12-09): **fewer adventures, each one truly polished**, visually
> and in how it works. More scenarios only if the app catches on. The release list is in
> [`content/release-1.0.json`](../content/release-1.0.json): release builds play only these animals and only the chosen
> variants, DEV builds show everything (`-dobranocRelease 1` in the simulator pretends to be a release). `npm run check` makes sure
> that every animal on the list exists, every variant is playable, with no stand-in drawing (`stand_in`) and with no
> missing images (soft placeholder clouds).

## 1. The 1.0 set: 20 animals, 43 variants

> 2026-12-19 (Bob, form): + the alpaca (`welna`, `stado`) and the beaver (`ogon`, `domek`; it falls asleep at dawn,
> because beavers are active at night), and a new variant each for the whale (`fale`) and the octopus (`schowek`).
> Then (Bob, same day): + the alpaca's `nucenie` and the swan (`szyja`, `skrzydlo`, `maluchy`), with the wing turning at
> its shoulder (`labedz` in `src/art/anchors.ts`).
> Texts and facts approved by Bob 2026-12-19; de fr it es pt nl machine-translated like the rest of the set.
> Until 2026-12-19 the set was 17 animals and 33 variants; the measurements below are from that set.

Selection rules: characters from the channel (Edyta, Bob the pheasant, the bees; Mr Owl (Pan Sowa) leads the evening but is not a card to choose), only real drawings from the library,
facts marked `pewne` (certain) (exceptions described), different mechanics. 1–2 variants per animal: usually one with
thinking or counting and one calm one (stroking, tucking in, little lights), so that winding down the evening (§3) has
something to choose from.
**Deliberately left out:** `sound` variants (“Kto tak mówi?” — “Who says that?”), because without sound files the question makes no sense, `memory`
(plays as a substitute “find the same one”), variants with missing drawings (panda: bamboo, dragonfly, frog, otter),
unknown mechanics (penguin `huddle`, otter `hold`) and all animals with a stand-in drawing (§5).

| Region | Animal | Variants (mechanic) | Why |
|---|---|---|---|
| Farmyard | **Edyta** (sheep) | `blanket` (choosing a color + tucking in), `wool` (stroking) | a character from the channel, the app prototype; a blanket in the chosen color is the best scene |
| Farmyard | Kitten | `ears` (who is hiding: the ears), `nap` (tucking in with a blanket) | familiar to every child; a fact about 12–16 hours of sleep |
| Farmyard | Pony | `foal` (mother and little one), `doze` (stroking) | the best sleep fact: it dozes standing up |
| Farmyard | Alpaca (2026-12-19) | `welna` (stroking + counting balls of wool), `stado` (who is hiding: the ears), `nucenie` (touch an ear, hay, stars) | soft and calm; mother and baby hum; lives in a herd |
| Forest | Hedgehog | `leaves` (counting leaves), `stroke` (stroking) | winter sleep, a nest of leaves, very sensitive |
| Forest | Squirrel | `home` (where I sleep: the drey), `count` (nuts to the pantry) | the new word “gajno” (drey), counting to five |
| Forest | Beaver (2026-12-19) | `ogon` (touch the flat tail), `domek` (where is my home: the pond) | some animals sleep by day; a home entered under water |
| Meadow | **Bob’s bees** | `colors` (which flower they see), `home` (counting to the hive) | characters from the channel; a color fact from an episode |
| Meadow | **Bob the pheasant** | `tail` (who is hiding: the tail), `feathers` (feather color + blanket) | a character from the channel, humor |
| Meadow | Swan (2026-12-19) | `szyja` (who is hiding: the neck), `skrzydlo` (touch the wing + fireflies), `maluchy` (mothers and babies) | calm on the pond; tired cygnets ride on a parent's back; grey babies |
| Meadow | Snail | `peek` (whose antennae), `stroke` (stroking the shell) | the slowest and calmest |
| Meadow | Firefly | `daynight` (day and night), `light` (lighting the little lights) | a natural hero of the night |
| Winter hill | Bullfinch | `red` (which one has the red chest), `scarf` (scarf + stroking) | a simple, true fact; the most beautiful colors of winter |
| Winter hill | Snowman | `warm-cold` (warm and cold), `stars` (lighting the stars) | a favorite; a fact about the shortest day of the year |
| Winter hill | Arctic fox | `seasons` (winter and summer), `tail` (stroking the tail) | the fur changes color; sleeps covered by its tail |
| Sea | Whale | `mama` (mothers and little ones + stroking), `bubbles` (counting bubbles), `fale` (touch the head, counting fish, 2026-12-19) | big and gentle; mother and little one |
| Sea | Octopus | `colors` (a color for the night), `schowek` (who is hiding: the shadow, 2026-12-19) | a fact about changing colors in sleep; `hat` stays out, because its story does not hold together (§2) |
| Sea | Seahorse | `tail` (what it will grab), `hide` (who peeked out + stroking) | holds on to the grass so the current does not carry it away |
| Far away | Koala | `drzewo` (where it sleeps + stroking), `liscie` (eucalyptus leaves) | the sleep record holder, 18 hours |
| Far away | Kangaroo | `torba` (who is in the pouch), `skoki` (counting hops) | a baby the size of a bean in its mother’s pouch |

Facts marked `do sprawdzenia` (to be checked) in the set: **0**. The bees’ `home` now tells a fact about the queen (Britannica, `pewne`)
instead of “W nocy pszczoły odpoczywają w ulu” (“At night bees rest in the hive”; no source, stays out of the release). Bob’s `tail` fact has a source
(Wikipedia, Common pheasant: the male’s tail is about 50 cm, the female’s about 20 cm) and now reads: “Bażant-tata ma bardzo długi
ogon. Bażantka ma krótszy.” (“Daddy pheasant has a very long tail. Mummy pheasant has a shorter one.”)

**Mr Owl is not a card to choose** (Bob, 2026-12-09): `GUIDE` in `src/story/evening.ts`, never in the Owl’s or
friends’ proposals. He leads the evening and keeps watch in the ending with the little stars. His stories (`watch`, `head`) are outside
the release.

**Longer stories** (Bob, 2026-12-09): each of the 33 variants got 1–2 new steps (generator:
`content/scenarios/*`, lines with new ids `<animal>.<variant>.<n>`), always something to do or a true fact, with no
empty gaps:
- a second small activity that fits the story (dewdrops for the snail, hay for the pony, rowan berries for the bullfinch,
  shells for the octopus, grass for the kangaroo, “Gdzie bażant śpi w nocy?” (“Where does the pheasant sleep at night?”), “Który kwiatek pszczółki widzą
  najlepiej?” (“Which flower do bees see best?”));
- a goodnight ritual matched to the animal (stroking, a blanket or a leaf as a quilt, a scarf, putting out the light
  in the barn or in the stable, lighting the stars above the region);
- where a fact was missing: squirrel `count` (hides nuts for winter), whale `mama` (“Mama śpiewa mi
  piosenkę” (“Mummy sings me a song”), a fact about humpback song), seahorse `hide` (the father looks after the little ones), firefly `light`
  (its light hardly gives off any heat).
Calm variants got calm steps (stroking, tucking in, little lights), so that winding down (§3) still works.
On top of that, **a shared engine ritual**: after every story the Owl and the child light one little star (“Zapalmy gwiazdkę
na dobranoc.” (“Let’s light a little star for goodnight.”), `sowa.star`), unless the story already ends with little lights.

**Homes in the sea:** since the sea animals swim underwater (sky agent), the “sea” image next to them looked
like a wave icon. Now: the whale, seal, crab, otter and sea turtle have a stone, the octopus, dolphin, jellyfish
and starfish a shell, the seahorse also a stone (the tuft of grass next to it was the answer to “Czego złapie się konik ogonkiem?” (“What will the seahorse grab with its tail?”)). There is no `wodorost` (seaweed) drawing in the library.

## 2. Polishing the variants (checklist)

Every variant was played through in the simulator (autoplay, a frame every 2–3 s, `-dobranocRelease 1`) and looked over.

**Fixed in the engine (applies to all):**
- [x] “Who is hiding?”: the animal first hides, and only then is the question asked (previously the question came while the
      answer was still standing on the stage).
- [x] The Valley of Dreams (Dolina Snów) only at the start of the evening (§6).

**Fixed in the content:**
- [x] Kitten: the “home” next to the kitten was a second, sleeping kitten (`kot-drzemie`). Now a ball of wool. In `nap` the kitten
      gets a blanket instead of a pillow: the pillow was drawn like a bib on the little belly.
- [x] Snail: the “home” was a second snail. Now a leaf.
- [x] Snowman: the “home” was a second snowman. Now a fir tree.
- [x] Kangaroo: the “home” was a mother kangaroo with a baby, i.e. a hint for the puzzle “Kto w torbie?” (“Who is in the pouch?”). Now a stone.
- [x] Bob `feathers`: the chosen feather color changed nothing, and the blanket was checkered. Now the blanket has the color of the chosen
      feather (“Kocyk w kolorze piórka. Przykryjesz mnie?” — “A blanket the color of the feather. Will you tuck me in?”).
- [x] Firefly `daynight`: the “day” and “night” baskets were empty misty blobs with a tiny caption (the child
      does not read). Now the baskets are a sun and a moon, and the things to sort are a bee, a butterfly, a firefly and a star (previously
      a sun and a moon, i.e. things identical to the baskets).
- [x] Whale `bubbles`: the whale said “Teraz śpię pionowo” (“Now I sleep upright”), but the fact is about sperm whales. The line was removed, the fact
      is spoken by the Owl.

**Puzzles without infantile pairs and new interactions (Bob, 2026-12-10, `docs/FEEDBACK.md` 3–4):**
- [x] Snowman `warm-cold`: the baskets were a snowball and a radiator, and the things to sort were also a snowball and a radiator. Now the baskets are a
      snowflake and a little sun, and we sort icicles, ice cream, cocoa and a radiator (“Zimne do płatka śniegu, ciepłe do słoneczka.” — “Cold to the snowflake, warm to the little sun.”).
- [x] Bullfinch `red`: the answer was the bullfinch standing on the stage. Now “Gdzie jest gil-mama? Ona nie ma czerwonej piersi.” (“Where is the mother bullfinch? She has no red chest.”)
- [x] Bob the pheasant `tail`: “Gdzie bażant śpi?” (“Where does the pheasant sleep?”) = the tree, and the tree stood next to it as a home. The home is now a tuft of grass.
- [x] Seahorse `tail`: the answer (a tuft of grass) was the home next to it; the home is now a stone, and a shell instead of a cloud under the water.
- [x] Kangaroo `skoki`: we were counting pictures of kangaroos as “hops”. Now the child touches the kangaroo, it hops, and a voice counts.
- [x] The new `touch` mechanic (touch the animal itself): the nose of the kitten (`nap`) and hedgehog (`leaves`), the koala’s ear (`liscie`),
      the bullfinch’s beak (`scarf`), the tail of Bob (`feathers`) and of the arctic fox (`tail`, instead of a second stroking), Mr Owl’s
      wing in the ending with the little stars.
- [x] Little stars and fireflies (`lights`), snowflakes, bees and bubbles (`count`) are in the sky next to the animal.
- [x] The validator (`tools/scenarios/build-index.mjs`, `quizIssues`): the same image in the basket and in the things to sort, a pair
      with the same image, “find the same one”, an answer standing on the stage, a `touch` part that the rig does not have. An error
      for the release. Outside the release it prints 49 warnings (mostly `sound` variants, where the answer is the animal from the scene).
- [x] Puzzles outside the release were also fixed (Bob, 2026-12-10), and the validator now reports an error for every variant:
      in `sound` (“Kto tak mówi?” — “Who says that?”) and in the puzzle about itself (“Kto ma dom na plecach?” — “Who has a house on its back?”) the animal first leaves,
      as in “Who is hiding?”, and comes back when the child finds it (together with its home); the `memory` of the parrot, bees
      and firefly is now “Kto co je?” (“Who eats what?”); zebra `cien` and lion: mothers and little ones; zebra `paski`: “Kto jeszcze ma paski?” (“Who else has stripes?”)
      (the tiger); sorting without things from the basket (sloth, bear, ermine with a rainbow basket, tit); homes that were
      the answer replaced (monkey: tree, badger: stone, woodpecker: leaf, dragonfly: little leaf, mountain hare: frosted
      grass, lion: stone). Kangaroo `torba`: a bunny instead of a lamb (also long ears).
- [x] `touch`: the touched part responds (`wiggle`: the tail wags, the ear flicks, the nose twitches and sneezes), the nose from
      `src/art/anchors.ts` (measured by hand), guessing only when there is no entry.

**Replaced variants (they looked bad and cannot be fixed without drawings or a new engine feature):**
- [x] Snowman `hat` → `warm-cold`: tucking in always puts the thing on the belly, so the hat landed on the belly
      and replaced the scarf.
- [x] Squirrel `nut` → `count`: the nut landed on the squirrel’s belly, and the “home” next to it was the answer to the puzzle
      `home` (now a tree).
- [x] Octopus without `hat`: first “Gdzie jest mój kapelusz?” (“Where is my hat?”), then we look for another octopus in a hat
      and cover it with a cloud. The story does not hold together.

**Left for a decision or for drawing (the release works without it):**
- [x] The sea animals swim in an underwater scene (sky agent, commit 2f37540). Their homes are matched.
- [ ] Tucking in only knows “onto the belly”: the blanket, scarf and cloud look good, but the hat, pillow and nut
      do not. A place on the head or under the head is an engine feature for later (then `snowman.hat`,
      `squirrel.nut`, `koala.mama`, `kangaroo.kocyk` will return).
- [ ] Octopus `colors`: the chosen color does not change the octopus. With a tint added to the engine it would
      look beautiful, because the fact is exactly about changing colors in sleep.
- [x] Kangaroo `skoki`: we now count the kangaroo’s hops after a tap (the `touch` mechanic with `n`), not dragged
      pictures (see “Puzzles without infantile pairs” above).
- [x] Whale `mama`: now has a fact (humpback song).
- [x] Mr Owl no longer appears on the choice cards.
- [ ] Voices: until there are recordings, the lines are in speech bubbles. The release needs pl and en recordings (§7).

Checked and fine: Edyta (a blanket in the chosen color, wool), kitten (ears, blanket), pony (foal,
doze), hedgehog, bees, Bob (tail, blanket in the feather color),
snail, firefly, bullfinch, arctic fox, koala, kangaroo `torba`, seahorse.

## 3. Winding down the evening

- **Choosing a variant by position in the evening** (`src/story/evening.ts`): each variant has an “effort” computed from its
  mechanics (`say` 0, `stroke` 0.4, `lights`/`tuck` 0.5, `choose` 0.8, `count` 1.4, `hide`/`find` 2, `match` 2.6,
  `sort` 2.8, `sequence` 3; the hardest step + 35% of the rest). A variant’s weight is e^(−1.6 · position · effort),
  position 0 for the first animal, 1 for the last. The last one always gets the calmest variant. The Owl
  and friends later more often propose animals that have a calm story. The content does not change,
  the mechanics in the files are enough.
- **A global “night” level** (`src/story/calm.ts`, 0 at sunset → 1 in the ending): a warm, dimmed layer
  of color over the whole evening (amber from the brand tokens, `multiply`, up to 55%; lighter on the goodnight sky),
  fewer motes and fireflies (up to −50%), a slower background world (sky, clouds, grass, breathing: down to 60% of the pace;
  the characters play in real time, because their movements are synchronized with the lines). The music fades to 65% volume,
  and later stories get a slower track `night` (`music.calm`, `music.scene`).
- **Screen brightness:** no `expo-brightness`. On Android the module declares `WRITE_SETTINGS`, and on iOS the brightness that was set
  stays after leaving the app until the phone is locked. Only the in-app layer remains.
- **The big magical sky only in the ending:** it belongs to the sky agent (`src/feel/`, a separate task). This stage
  passes it the `CALM` level and a low-power-mode flag.

## 4. Length of the evening

“Short” = 2 animals, “Long” = 4 (`EVENING_LENGTH` in `src/story/evening.ts`). The ending is shorter:
sheep 4 (short) or 5 (long) instead of 5/10, little stars 5 instead of 7.

**Time report (DEV):** `xcrun simctl launch <udid> com.tobob.dobranoc -dobranocAuto evening -dobranocRelease 1
-dobranocPace 2.5 -dobranocNoHMR 1` plays the whole evening by itself and prints `[dobranoc timing] …` in the Metro log: the time of every
phase and of the whole (until the screen dims on the goodnight sky). Lines last as long as a calm voice
(`readMs`: 0.7 s + 75 ms per character, about 13 characters per second, like the Pastelki voices), and `-dobranocPace 2.5` gives the
child 2.5 times more time for every move than the fast autoplay for screenshots.

Measurements (2026-12-09, iPhone 17 Pro simulator, the 1.0 set, child’s pace 2.5, voice about 13 characters/s; time until
the screen dims on the goodnight sky):

| Evening | Animals (variant) | Ending | Before | Longer stories | + falling-asleep moment |
|---|---|---|---|---|---|
| Short (2) | Bob `feathers` → snail `stroke` | little stars | 3 min 17 s | 4 min 18 s | **5 min 47 s** |
| Long (4) | snowman `warm-cold` → Edyta `wool` → hedgehog `stroke` → squirrel `count` | sheep | 5 min 17 s | 7 min 32 s | **10 min 2 s** |

Stories now last about 60–85 s at the child’s pace (previously 35–60 s), e.g. snowman `warm-cold` 84 s,
Bob `feathers` 82 s, snail `stroke` 75 s, hedgehog `stroke` and squirrel `count` 72 s each, Edyta `wool` 59 s. Each animal together
with the choice adds about 1½ minutes to the evening. Fixed parts: sunset and the first choice about 20 s, the ending
35 s (little stars) or 65–75 s (sheep), the goodnight sky about 37 s.

Winding down works in the measurements: the first animals get puzzles, the last one always the calmest variant,
and the pauses around falling asleep grow with every step.

**The falling-asleep moment** (Bob, 2026-12-09, no new lines): after the goodnight line each animal falls asleep
for longer, to a lullaby phrase (`sfx('goodnight')`, the music fades beneath it). It breathes with its eyes closed,
fireflies drift by, and about every 7 s a little star twinkles somewhere high up (a sparkle and a quiet sound). It lasts 25 s for the first
animal and grows with the winding down to about 35 s for the last (`SLEEP_BEAT` in `src/story/stage/StoryPlayer.tsx`).
A gentle tap moves things on. The goodnight sky floats up with the lullaby for longer before the screen dims
(`GOODNIGHT.dimAt` 24 → 56 s, `dimDur` 26 → 30 s). In autoplay nobody taps, so the measurement counts the full moment.

**Target reached without voices, at the child’s pace:** short about 6 min (5 min 47 s), long about 10 min (10 min 2 s).
Recorded voices with natural pauses may lengthen this a little more. Then it is enough to shorten `SLEEP_BEAT.base`.

**Sheep fitted to the time (calibration 2026-12-10).** An evening with sheep picks its own flock (3–9, `lambsFor`
in `src/story/evening.ts`), so that a short one lasts about 7 min and a long one about 9½ min. The old model (9 s per sheep, 62 s
of tail) was too short: a short evening hit the upper limit of 9 sheep and lasted 7 min 44 s. Measurement from the suites
`timing-short` / `timing-long` (child’s pace 2.5, real waiting): from the start of the ending until the screen dims
179 s with 6 sheep and 228 s with 9. The fixed parts are about 114 s (Edyta’s invitation about 5 s, her goodnight
about 24 s, the goodnight sky until dimming 86 s), the sheep at the child’s pace: the first about 6 s, then 9.5 s and each
next one 12% slower. The simple `tail + n · perLamb` = **94 s + n · 14.6 s** fits every flock of 3–9 to
within ±3 s. Result: a short evening (stories about 3 min 56 s) gets 6 sheep → about 6 min 55 s. A long one
(4 stories about 7 min 38 s) is already too long on its own for 9½ min: it gets the lower limit, 3 sheep → about 10 min.
A child faster than pace 2.5 will get more sheep and also land near 9½ min. A long evening with little stars
(no sheep) is shorter. Up to Bob, if the long one should be shorter: a target of 10 min or a shorter falling-asleep
moment in the long evening (`SLEEP_BEAT`).

## 5. To be drawn

These animals have a stand-in drawing (`art.stand_in`) in the files and do not make it into the release until a
real drawing exists and Bob approves it. The library style: thick ink outlines, flat fills from the palette,
`pk-*` parts (eyes with eyelids, `pk-ear-l`/`pk-ear-r`, `pk-beak-top`/`pk-beak-bottom` on birds, a tail, paws), a
standing pose for rigging and a calm expression.

| Animal | Stand-in for now | Brief |
|---|---|---|
| Badger (`badger`) | bear | a stocky badger from the side, gray fur, a white head with two black stripes across the eyes, short paws; `pk-ear-l/r`, `pk-eye-*`, `pk-tail` |
| Bat (`bat`) | little bird | a small brown bat with spread wings (membrane, fingers) and big ears, a gentle face; a second pose: hanging upside down, wrapped in its wings; `pk-ear-*`, `pk-wing-l/r` |
| Ermine (`ermine`) | little mouse | a slender ermine in white winter fur with a black tail tip, standing on its hind legs; summer version: brown back, cream belly; `pk-ear-*`, `pk-tail` |
| Marmot (`marmot`) | squirrel | a plump alpine marmot, brown-gray, sitting upright with its paws at its chest, small round ears; `pk-ear-*`, `pk-arm-*` |
| Polar bear with a cub (`polarbear`) | brown bear | a white (cream) polar bear with a black nose and small ears, a cub next to her; the cub separately; `pk-ear-*`, `pk-eye-*` |
| Snowy owl (`snowyowl`) | Mr Owl | a white owl with fine gray dots, yellow eyes, a round head without ear tufts; `pk-wing-l/r`, `pk-beak-top/bottom`, `pk-eye-*` |

Missing images outside the release (placeholders in DEV): `bambus` (panda), `wazka-skrzydlo` (dragonfly), `ikra` (spawn), `kijanka` (tadpole)
(frog), `wodorost` (seaweed; sea otter).

## 6. The Valley does not tempt

The Valley of Dreams (Dolina Snów) is available only at the start of the evening (the moon button at sunset and at the first choice),
never after the first animal or after the ending. No “new!” labels and no encouragement to come back for another evening. After the
ending the app just falls asleep.

## 7. Recordings (pl and en)

For the 1.0 set alone, **254 lines per language** have to be recorded (pl and en): 194 lines of variants and reactions,
32 facts (spoken by the Owl), 15 engine lines (`sowa.*` with the new `sowa.star`, `hint.*`, `edyta.*`) and 13 numerals
(`count.f.1–5`, `count.m.1–5`, `count.n.1–3`). In total about 6.6 thousand characters in Polish and 7.3 thousand in English, i.e.
roughly 11 minutes of recordings per language. 123 lines are spoken by Mr Owl.

| Who speaks | Lines |
|---|---|
| Mr Owl (lines, facts, numerals, engine) | 123 |
| Edyta (variants and ending) | 15 |
| Bob the pheasant | 12 |
| Hedgehog, bees | 9 each |
| Squirrel, snail, whale, seahorse | 8 each |
| Kitten, firefly | 7 each |
| Pony, bullfinch, snowman, koala, kangaroo | 6 each |
| Arctic fox, octopus | 5 each |

## 8. Testing on devices

- **Low-power mode** (`src/engine/power.ts`): automatic on Android, in the grown-ups area selectable as
  Automatic / On / Off. Now fewer motes and fireflies (by half). Fewer sky layers (e.g. 4
  instead of 8) and no live shader updates are the sky agent’s job: it reads `useLowPower()` or
  `settings.lowPower` in memory (a mirror of this flag).
- **No GPU** (`Skia.gpu.isAvailable` false, e.g. Android without Vulkan 1.1): instead of an empty screen a calm night
  made of plain RN views (a gradient, moon, little stars, “Dobranoc. Kolorowych snów.” (“Goodnight. Sweet dreams.”), a lullaby) and a grown-ups corner
  (`src/story/GpuFallback.tsx`). The Vulkan 1.1 requirement in the manifest stays (Bob’s decision,
  2026-12-09), so Google Play will not show the app to such phones. The fallback stays just in case (GPU loss,
  installation from outside the store).
- **Android (Pixel 9 emulator, API 36, 16 KB):** `npx expo run:android --port 8098` builds (about 10 min the
  first time) and plays the whole evening: sunset, choice, two stories, sheep, goodnight sky. Skia draws via
  Vulkan (Dawn). Notes: for the first 1–3 s after launch the screen is dark (loading and shader compilation), the emulator
  reports `Cannot create AudioTrack` errors (sound has to be checked on a real Android phone).
- **Bob’s iPhone (cable):** the commands in the 2026-12-09 report and below.

```bash
cd ~/.openclaw/workspace/studio/apps/dobranoc
# once: Xcode → Settings → Accounts signed in to Bob's Apple Developer account, iPhone unlocked, “Trust” and Settings → Privacy → Developer Mode on
npx expo run:ios --device --configuration Release   # pick the iPhone from the list; the release build = the 1.0 set only
# for measurements and DEV arguments, instead a debug build with Metro:
npx expo run:ios --device --port 8099
```
