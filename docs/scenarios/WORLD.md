# Dobranoc — the world, choices and scenario format

> Note: the app's story and dialogue lines quoted below (in quotes, with English glosses in parentheses) are the app's
> Polish content and stay in Polish. The app title is "Dobranoc, zwierzątka" ("Goodnight, little animals").

> Direction from Bob (2026-12-08): the app should be **much richer**. Lots of little animals, choices and branching,
> simple games that smuggle in knowledge and a bit of brain-teasing. The child should want to come back and discover
> more stories, and the parent should see that the child is learning. The calming layer (a quiet end to the evening) stays.
> This file is the shared contract for scenario authors and for the engine (`src/story/`).

## 1. The world: Dolina Snów (Valley of Dreams)

Six lands. Each has its own animals (8–12), its own background and its own evening light:

| id | Land | Who lives there (examples, from the library) |
|---|---|---|
| `farm` | Farm (Zagroda) | Edyta (sheep), cow, piglet, horse, hen and chicks, duck, goat, dog, cat, rabbit |
| `forest` | Forest (Las) | Pan Sowa (Mr Owl), fox, little hedgehog, squirrel, bear, deer, mouse, badger, woodpecker |
| `meadow` | Meadow and pond (Łąka i staw) | Bob's bees, Bob the pheasant, little frog, ladybird, butterfly, snail, fireflies, dragonfly, fish, pond turtle |
| `winter` | Winter hill (Zimowe wzgórze) | bullfinches, snowman, hare, tit, seal, polar bear, reindeer, arctic fox |
| `sea` | Sea (Morze) | whale, octopus, dolphin, seahorse, crab, starfish, sea turtle, penguin |
| `faraway` | Faraway journey (savanna, eucalyptus, bamboo, rainforest, lagoon, long ago: the `habitat` field, §4) | elephant, giraffe, lion, zebra, little monkey, tiger, flamingo, parrot, panda, koala, dinosaurs |

Mr Owl (Pan Sowa) is the guide: he always keeps watch and leads the way through the evening. Edyta (a sheep), Bob the
pheasant and his bees are characters from the channel. Other animals can be friends with them.

## 2. How an evening goes (branching)

1. **Sunset:** Mr Owl wakes up.
2. **Choice:** the Owl shows **2–3 sleepy animals** (large pictures) and asks whom we will help first. The child
   chooses by tapping. The offers are drawn by the day's seed (the date). Animals the child has not met yet come up
   more often, and at least one is from a different land than last time.
3. **The animal's story:** one of the **variants** (2–4 short steps, 1–3 min). Each step is one mechanic from the
   library (§3). At the end there is a fact, a yawn, sleep, and the sky darkens by one step.
4. **Branching:** the falling-asleep animal recommends **2 friends** (the `friends` field, also from other lands),
   e.g. "Mój przyjaciel jeżyk też jest śpiący… a może żabka?" ("My friend the hedgehog is sleepy too… or maybe the
   little frog?"). The child chooses, and the Owl may add a third option.
5. Steps 3–4 repeat **2 times (short) or 4 times (long)**. This is a parent setting. The whole evening takes
   8–10 minutes (Bob, 2026-12-09; measurements in `docs/RELEASE-1.0.md`).
   **Winding down (Bob, 2026-12-09):** the evening calms with every step. The first animal can be the most
   interactive, each next one prefers calmer variants (stroking, tucking in, little lights, just listening) over
   riddles, and the last one and the ending demand no effort. The engine computes a variant's "effort" from its
   mechanics (`src/story/evening.ts`), so the content does not need to change. Every step also makes the screen
   warmer and darker, with fewer fireflies and slower movement, and the music gets quieter and slower. The big magic
   sky is the reward for the ending.
6. **Ending (always calm):** counting sheep with Edyta, or stars playing a lullaby (alternating). Then the app falls
   asleep. There is no "again?".

**Dolina Snów (the map):** every animal the child has helped then sleeps in its place on the map. New animals wait in
a light mist. The Valley is shown **only at the start of the evening** (before the first animal), never after the
ending: no "new!" labels and nothing that calls for "one more evening". After the ending the app just falls asleep
(Bob, 2026-12-09). **No points, badges, day streaks or counters.** The mist is not a padlock: every animal can be met
at any time.

**For the parent (the area behind the gate):** "Czego dziś się dowiedzieliśmy" ("What we learned today"), i.e. the
facts and skills from tonight's evening (colors, counting to 5, nocturnal animals…). Stored locally only.

## 3. The mechanics library (the engine implements each once, scenarios parametrize them)

Every mechanic works by tapping **and** by dragging. Touch targets are at least 2 × 2 cm, and there are at most
4 elements to choose from on screen (2–3 for 2+). **You cannot lose.** On a "wrong" answer the animal gently says
"hmm… może inny?" ("hmm… maybe another one?") or gives a hint, and after 2 tries the correct answer lightly glows by itself.

| mechanic | What the child does | `params` (the important ones) | Teaches |
|---|---|---|---|
| `tuck` | drags a blanket or prop onto the animal | `item` (slug), `target` | caring, routine |
| `choose` | picks 1 of 2–4 (every choice is good), the animal names the choice | `options[]` (slug/color + line) | colors, names |
| `find` | points at the right thing (riddle) | `question`, `options[]`, `answer`, `hint` | logic, knowledge |
| `count` | taps N things (hides, collects), a voice counts | `item`, `n` (1–5, long up to 10), `gender` | counting |
| `match` | matches pairs: mother↔baby, animal↔home, animal↔food, shape↔shadow | `pairs[]` | associations |
| `sort` | splits into 2 groups (big/small, color, day/night, warm/cold) | `groups[2]`, `items[]` | classification |
| `sequence` | puts 3 pictures in order (egg→chick→hen, small→big) | `steps[3]` | order, growth |
| `hide` | "Who is hiding?", i.e. guesses by the ears, tail or shadow | `peek` (part), `options[]`, `answer` | observation |
| `sound` | "Who says that?", i.e. hears a sound and points at the animal. **Not used (Bob, 2026-12-17):** the app has no animal sounds; the generator rejects a sound that is not in `src/audio/files.ts` | `sound` (id), `options[]`, `answer` | animal sounds |
| `stroke` | strokes with a finger, the animal calms down | `strokes` (3–5) | tenderness |
| `lights` | switches little lights off or on (windows, fireflies, stars) | `items`, `n` | counting, night |
| `memory` | 2–3 pairs of cards (long only / 4+) | `pairs[]` | memory |
| `touch` | touches a part of the animal itself on the scene (nose, ear, tail, wing, paw, beak); with `n` > 1 every touch is a hop and a voice counts | `part` (`nose`, `ear`, `tail`, `wing`, `paw`, `head`, `beak`, `body`), `n`, `at` [x, y] (when the rig has no such part) | body parts, counting |
| `say` | no interaction, the animal speaks (fact, yawn, goodnight) | — | — |

**Things are where they really are** (Bob, 2026-12-10): the stars, fireflies, snowflakes, bees and bubbles in `lights`
and `count` hang in the sky (in the water) next to the animal, not in a tray at the bottom.

**A riddle must not be empty** (Bob, 2026-12-10): no matching a picture to the same picture (a `sort` basket is not
one of the things to be sorted, a `match` pair is a relation: mother–baby, animal–food, animal–home), and the `find`
answer is no longer standing on the scene (neither the animal itself nor its home beside it). The validator
(`npm run check`) enforces this: an error for the release, a warning for the rest.

A new mechanic is allowed only as a proposal (`proposed_mechanics` in the land's file, with a description). A scenario
that uses it gets `"needs": ["name"]`.

## 4. Animal file format

Path: `content/scenarios/<region>/<animalId>.json` (UTF-8, indent 2). One file per animal.

Far away only: `"habitat"` (next to `region`) says which place the animal's background shows, since far away is many
places (Google Play test feedback, 2026-12-17): `savanna` (acacias and heat haze; also the default), `eucalyptus`
(koala, kangaroo), `bamboo` under misty mountains (panda), `rainforest` (monkey, sloth, parrot), `lagoon` (flamingo),
`prehistoric` tree ferns (dinosaur). Drawn by `src/feel/Scenery.tsx`; the hills' colours are in `src/story/regions.ts`.
An unknown value is an error; a far-away file without one is a warning.

```json
{
  "id": "hedgehog",
  "region": "forest",
  "name": { "pl": "Jeżyk", "en": "Little hedgehog" },
  "art": { "library": "jez", "version": 4, "home": "lisc-jesienny", "channel": "hedgehog z odcinka bob-pszczoly-sen-zimowy" },
  "voice": "ciepły, cichy, dziecięcy; persona 'hedgehog' w personas.json",
  "age": "2+",
  "learning": ["seasons", "animals", "counting"],
  "friends": ["squirrel", "mouse", "owl"],
  "facts": [
    { "id": "hedgehog.fact.winter", "pl": "Jeże śpią całą zimę, aż do wiosny.", "en": "Hedgehogs sleep all winter, until spring.",
      "source": "https://…", "check": "pewne" }
  ],
  "variants": [
    {
      "id": "leaves",
      "title": { "pl": "Kołderka z liści", "en": "A blanket of leaves" },
      "age": "2+",
      "steps": [
        { "mechanic": "say", "lines": [ { "id": "hedgehog.leaves.1", "who": "hedgehog", "pl": "Brrr… zimno mi w nosek.", "en": "Brrr… my nose is cold." } ] },
        { "mechanic": "count", "params": { "item": "lisc-jesienny", "n": 3, "gender": "m" },
          "lines": [ { "id": "hedgehog.leaves.2", "who": "owl", "pl": "Przynieśmy jeżykowi trzy listki.", "en": "Let's bring the hedgehog three leaves." } ] },
        { "mechanic": "say", "fact": "hedgehog.fact.winter", "lines": [] }
      ],
      "sleep": { "pose": "zwinięty w kulkę w liściach", "lines": [ { "id": "hedgehog.leaves.gn", "who": "hedgehog", "pl": "Dobranoc… do wiosny!", "en": "Goodnight… see you in spring!" } ] },
      "needs": []
    }
  ],
  "assets": {
    "have": ["jez", "lisc-jesienny"],
    "missing": [ { "what": "jeż zwinięty w kulkę (pk-* do snu)", "why": "poza snu", "where": "kanał: HOG_BALL w bobSenZimowy.ts" } ]
  }
}
```

(In the example, the Polish values are the app's content and the file's working notes: `voice` = "warm, quiet,
childlike; persona 'hedgehog' in personas.json"; `pose` = "curled into a ball in the leaves"; `what` = "hedgehog
curled into a ball (pk-* for sleep)", `why` = "sleeping pose", `where` = "channel: HOG_BALL in bobSenZimowy.ts";
`check: "pewne"` = "certain".)

Content rules:
- **Every animal has 3 variants** (channel animals and Mr Owl may have 4–5). The variants differ in mechanic and in
  what they teach, e.g. one with counting, one with a riddle or matching, one tender (tuck, stroke).
- **Lines:** very short (3–8 words, at most 12), warm, with no commands or pressure, with no forms that depend on the
  child's gender (Polish "jest gotowe" ("it is ready") rather than "zrobiłeś" ("you did it", masculine)). Use the Polish vocative
  where it is natural. Numerals agree with the grammatical gender (`gender`). No "click". The whole story lasts at
  most 2–3 minutes.
- **Facts are true and checked** (the `source` field is a reliable source: an encyclopedia, a national park, a natural
  history museum, a university). Nothing scary (hunting, animals eating other animals, death). In `check` put
  `pewne` ("certain") or `do sprawdzenia` ("to be checked") with a short reason. Truth told plainly, with no fairy-tale
  distortions. If an animal sleeps otherwise than "in a bed", we say how it really sleeps (horses standing up,
  dolphins with half the brain, otters holding paws, giraffes briefly).
- **Brain-teasing:** at least 1 variant per animal has `find`, `hide`, `match`, `sort` or `sequence`.
  Level 2+ means 2 options, 3+ means 3, 4+ means 4 or `memory`.
- **Line IDs** have the form `<animalId>.<variantId>.<n>` (`gn` for goodnight). IDs are unique across the whole app
  and are also the names of the recordings.
- **Drawings:** in `art.library` and `params` use slugs from `docs/scenarios/LIBRARY.md`. Whatever is missing, put
  in `assets.missing`, and the studio will draw it (it goes to the library queue for Bob's review).
- **Brand and manifesto:** calm, wise and true, no tricks. No "come back tomorrow", no rewards or rush.
- `friends`: 2–4 ids, including at least one from another land, with a sensible reason (neighbors, a similar sleep,
  the same season).

Each land also has a summary `docs/scenarios/<region>.md`: the list of animals, a table of variants (mechanic and what
it teaches), missing drawings, proposals for new mechanics, `do sprawdzenia` ("to be checked") facts and questions for Bob.

## 5. Engine changes

> Added by the engine (2026-12-08). The format from §4 still applies. The land files were written with small
> differences, so the engine **accepts all the notation variants below** and reduces them to a single shape when
> building the index (`tools/scenarios/normalize.mjs` → `src/story/generated/`, `Canon*` types in `src/story/types.ts`).
> Nobody needs to fix the content files. `npm run scenarios` prints `guess:` lines for each file, i.e. the places
> the engine had to interpret.

**Validation:** `npm run scenarios` (full, writes the index and rigs) or `npm run scenarios:check` (check only,
part of `npm run check`).
- **Error** (the file does not make it into the app): bad JSON, missing `id`/`region`/`name.pl|en`/`art.library`,
  no playable variant, a line without `id`/`who`/`pl`/`en`, the same line `id` or animal in two files.
- **Warning** (the file works): a drawing outside `LIBRARY.md` (a soft cloud with a caption is drawn), `friends`
  pointing at an animal that does not exist yet, an unknown mechanic (the variant is skipped until the engine gets
  it), a missing parameter.

**Canonical shape of a step** (what the engine reads after normalization):

| Field | Meaning |
|---|---|
| `intro[]` | lines spoken at the start of the step (the question first) |
| `options[]` | up to 4 pictures: `{key, slug?, animal?, color?, prop?, shadow?, label?, line?}` |
| `answers[]` | keys of the right answers (`find`, `hide`; in `choose` every one is right) |
| `hint`, `right[]`, `wrong[]` | the hint after the 2nd try, the reaction to a right and to a wrong choice |
| `item`, `target`, `n`, `gender`, `strokes`, `mode` | as in §3 |
| `pairs[[a, b]]`, `groups[2]`, `items[{…, group}]`, `steps[]` | `match`, `sort`, `sequence` |
| `peek` | `top` / `side` / `shadow` (`hide`) |

**Accepted notations:**
- **Picture:** `"slug"`, `"animalId"` (its drawing is rendered), `{slug}`, `{art}`, `{item}`, `{animal}`,
  `{shadow: slug}` (a soft silhouette). Optionally also `color`, `label`, `line`.
- **Color:** `{color: "#hex" | "pink" | "różowy" …, name?, line?}`. Color names are converted to brand tokens.
  Colors chosen before a `tuck` with a blanket are drawn as folded blankets (as in Edyta's prototype).
- **`tuck.item: "blanket-chosen"`** (also `"blanket"`, `"@choice"`): a blanket in the color chosen in the previous
  `choose`. The engine draws the blanket (`src/story/art/blanket.tsx`); it is the only "slug" from outside the library.
- **Pairs (`match`, `memory`):** `[[a, b], …]` or `[{a, b}, …]`. `match` shows one pair at a time (the first picture
  on top, the partner among 2–3 at the bottom), so there are at most 4 things on screen. At most 3 pairs.
- **Groups (`sort`):** `["word-or-slug", …]` or `[{id, art|slug, label?}, …]`. A word that is not a drawing becomes
  the basket's caption.
- **Things to sort:** `[{art|slug, group}, …]`, `[[slug, group], …]` or `["slug", …]`. A thing without a group fits
  both baskets. At most 6 things.
- **`answer`:** text, a list (every listed answer is right) or an option number.
- **`question`, `hint`:** the id of a line from this step's `lines`, or a full line `{id, who, pl, en}`. A `question`
  given as `{pl, en}` without an id gets the id `<animal>.<variant>.q<n>` (the Owl speaks it). A plain word (e.g.
  `"jedzenie"` ("food")) is ignored, and instead of a hint the Owl says: "Popatrz, coś tu świeci." ("Look, something
  is shining here.")
- **`line.on`:** `"right"`, `"wrong"` or an option key. Such a line plays as the reaction to that choice, not at the
  start. A `choose` with no lines on the options but with `lines` numbering options + 1: the first is the question,
  the rest are reactions to the options in order.
- **`hide.peek`:** the engine matches Polish keywords: uszy, rogi, grzebień, szyja, poroże, wąsy, kły etc. (ears,
  horns, comb, neck, antlers, whiskers, tusks) → the top of the picture sticks out from behind the cloud; ogon,
  łapki, płetwa, skorupa, skrzydło etc. (tail, paws, fin, shell, wing) → the side sticks out; anything else → a
  soft shadow.
- **`scene` (variant, 2026-12-17):** `{ "home": "<slug>" | "none", "perch": "branch", "from": <step> | "sleep" }` so that
  what is said matches what is shown: `home` replaces the animal's home picture in this variant, `perch: "branch"`
  sits the animal on a tree branch (`src/story/art/Branch.tsx`), both from step `from` (1-based, default 1; before it
  no home and no branch). Start them after a riddle whose answer they would show (the check flags a `find` answer
  standing on the stage, and a `tree` answer while the animal already sits on a branch). Example: the great tit's
  birdhouse after "Gdzie śpi sikorka?", the koala on a branch after "Gdzie się położę?". Not every animal needs a home
  picture or a companion beside it (Bob, 2026-12-17): `"home": "none"` leaves it alone on its scenery (Bob the
  pheasant on the meadow, the marmot, the dinosaur).
- **Hiding behind its stone:** in a `hide` whose answer is the animal itself and whose words name its own home
  picture (the crab's and the seahorse's `kamien`), the stone slides over the animal and it hides behind it on the
  stage; otherwise it walks off screen.
- **`art.stand_in`:** `"slug (description)"`. The engine draws that slug until the proper drawing is in the library.
- **`needs`:** free text, the engine does not read it (it is a note for the studio). All that matters is whether the
  engine knows every mechanic of the variant. `needs: ["sound:<id>"]` goes to the variant's `sounds` for later.
- **`sound` → `find`:** until there are sound files, "Who says that?" plays as a riddle with animal pictures.
- **`memory` → `find`:** until there is a pairs game, it plays as "find the same one" (a pattern card on top).
- **`count` on parts of a drawing** (a dragonfly's wings), `choose.mode: "bee_follows_choice"` and the firefly's
  `glow` effect: not there yet. The engine plays a plain `count` / `choose` and ignores the mode.
- **`lights.items`:** the engine draws `star`/`gwiazda`, `swietlik`/`firefly`, `okno`/`window`, `latarenka`/`lantern`
  (gwiazda = star, swietlik = firefly, okno = window, latarenka = lantern). Any other slug shows a drawing that dims
  or brightens. `mode`: `off` (default, we switch off) or `on`.
- **Lighting stars up is hide-and-seek** (Bob, 2026-12-17): with `mode: "on"` the stars hide all over the sky (a
  different sky every night) and only one waits at a time, glowing softly (under 1 Hz), until the child finds it;
  then the next one shows somewhere else. Numbered stars (`ordered`) keep the plain arch.
- **Hay as bedding:** a `tuck` with `hay` on an animal whose anchors say `nest` (the marmot) becomes a soft heap it
  sits in, only the head above it; elsewhere it is a bale on the lap. A leaf on the hedgehog lies flat on the ground
  under it (anchors `lap.under`, `lap.flat`).

**Engine lines** (same rules: id = recording name): `sowa.hello`, `sowa.sunset`, `sowa.help`, `sowa.next`,
`sowa.friends`, `sowa.stars`, `sowa.watch`, `sowa.end`, `sowa.shh`, `hint.another` ("Hmm… może inny?" — "Hmm… maybe
another one?"), `hint.look`, `edyta.count`, `edyta.goodnight` and the numerals `count.<m|f|n>.<1–10>`. The Owl
speaks a fact, and the recording is named after the fact's `id`. The texts are in `src/story/text.ts`.

**Voices:** `assets/voice/<lang>/<lineId>.m4a`. `npm run scenarios` adds them to the index. Until a recording exists,
the line is shown in a speech bubble.
