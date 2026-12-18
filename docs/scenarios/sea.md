# The `sea` land (Sea): scenarios

Note: variant titles are the app's Polish content; English glosses are in parentheses.

Status: draft for Bob's evaluation (2026-12-08). Files: `content/scenarios/sea/<animalId>.json` (12 animals, 36 variants, all lines pl + en).
Drawing category: `morze`. Validation: `python3 -m json.tool` for each file, line IDs unique, every slug from `LIBRARY.md` (exception: `wodorost`, see "Missing drawings").

## 1. Animals

| id | Animal | Drawing | How it really sleeps (fact) | Friends (`friends`) |
|---|---|---|---|---|
| `whale` | Whale | `whale` | sperm whales sleep vertically just below the surface | dolphin, sea-turtle, polarbear (winter) |
| `dolphin` | Dolphin | `delfin` | sleeps with one half of its brain | whale, sea-otter, duck (farm: ducks also keep watch with one eye) |
| `sea-otter` | Sea otter | `wydra-morska` | wraps itself in kelp so it doesn't drift away | harbor-seal, dolphin, beaver (forest/meadow: also lives by the water) |
| `octopus` | Octopus | `octopus` | changes colors in its sleep | seahorse, jellyfish, parrot (faraway lands: colorful) |
| `seahorse` | Seahorse | `konik-morski` | holds on to seagrass with its little tail | octopus, sea-otter, koala (also holds on to a branch in its sleep) |
| `crab` | Crab | `krab`, `rak-pustelnik` | hides under a rock; walks sideways | starfish, octopus, snail (meadow: also has a little house) |
| `starfish` | Starfish | `rozgwiazda` | has no brain, has little eyes on its arms | crab, jellyfish, hedgehog (forest: a prickly neighbor) |
| `sea-turtle` | Sea turtle | `zolw-morski` | sleeps underwater, surfaces for air | whale, seahorse, turtle (meadow: European pond turtle) |
| `penguin` | Penguin | `pingwinek-na-lodzie` + 2 | some nap for a few seconds; they keep warm together | walrus, whale, arcticfox (winter) |
| `harbor-seal` | Seal | `foka`, `foka-maluch` | sleeps on the shore or in the water | walrus, sea-otter, polarbear (winter) |
| `walrus` | Walrus | `mors`, `mors-2`, `mors-maluch` | rests in a group, close together | harbor-seal, penguin, reindeer (winter) |
| `jellyfish` | Jellyfish | `meduza` | has no brain, yet it sleeps | starfish, seahorse, firefly (meadow: also glows) |

Note on IDs: the seal and the walrus also appear in the table of the `winter` land (WORLD.md §1). I gave them the IDs `harbor-seal` and `walrus` to avoid file collisions. The coordinator should decide who keeps them (question 1).

## 2. Variants (mechanics and what they teach)

All variants have 2–3 steps, so they fit within 1–2 min. The first step is always `say` (introduction); the last ends with a fact or a second activity.

| Animal | Variant (`id`) | Age | Mechanics | What it teaches |
|---|---|---|---|---|
| Whale | `song` Piosenka wieloryba (The whale's song) | 3+ | say, **sound** (whale-song), say+fact | animal sounds |
| | `mama` Mama i maluch (Mama and baby) | 3+ | **match** (whale↔calf, seal↔pup), stroke | family, tenderness |
| | `bubbles` Bąbelki na dobranoc (Bubbles for goodnight) | 2+ | **count** (3, f), say+fact | counting |
| Dolphin | `half` Jedna połowa śpi (One half sleeps) | 2+ | **find** (2 options), say+fact | recognition, knowledge |
| | `jump` Skok i fala (A jump and a wave) | 3+ | **sequence** (wave→jump→dolphin), count | order, counting |
| | `whistle` Gwizd delfina (The dolphin's whistle) | 3+ | **hide** (fin), tuck (wave) | observation |
| Sea otter | `kelp` Wodorost na kołderkę (Kelp for a blanket) | 2+ | tuck (kelp), say+fact | caring, knowledge |
| | `paws` Trzymamy się za łapki (We hold paws) | 3+ | **hold** (new), say+fact | friendship, tenderness |
| | `shell` Muszelka na brzuszku (A little shell on the tummy) | 3+ | choose (3), **sort** (water/shore) | names, classification |
| Octopus | `colors` Kolorowe sny (Colorful dreams) | 2+ | choose (pink/blue), say+fact | colors |
| | `arms` Osiem ramion (Eight arms) | 4+ | count (8, n), say+fact | counting to 8 |
| | `hat` Kto ma kapelusz? (Who has a hat?) | 3+ | **find** (3 options), tuck | observation |
| Seahorse | `tail` Ogonek na kotwicy (A little tail on an anchor) | 3+ | **find** (3 options), say+fact | knowledge, logic |
| | `dad` Tata konik (Daddy seahorse) | 3+ | count (4, m), say+fact | counting, family |
| | `hide` Kto wyjrzał? (Who peeked out?) | 2+ | **hide** (2 options), stroke | observation |
| Crab | `side` Krok w bok (A step sideways) | 2+ | count (3), say+fact | counting, movement |
| | `home` Gdzie czyj domek? (Whose home is where?) | 3+ | **match** (hermit crab↔shell, crab↔rock), say+fact | associations |
| | `claws` Dwa szczypce (Two claws) | 2+ | **hide**, tuck | observation |
| Starfish | `arms` Pięć ramion (Five arms) | 3+ | count (5, n), say+fact | counting, shapes |
| | `stars` Gwiazdy w morzu i na niebie (Stars in the sea and in the sky) | 3+ | **match**, **sort** (sky/sea) | shapes, classification |
| | `peek` Ramię wyjrzało (An arm peeked out) | 2+ | **hide**, stroke | observation |
| Sea turtle | `breath` Oddech i bąbelki (Breath and bubbles) | 2+ | count (3, f), say+fact | counting |
| | `mama` Mama i maluszek (Mama and little one) | 3+ | **match**, stroke | family |
| | `size` Duże i małe (Big and small) | 3+ | **sort** (big/small), **hide** | size, classification |
| Penguin | `naps` Drzemki po cztery sekundy (Four-second naps) | 3+ | count (3, f), say+fact | counting |
| | `huddle` Razem jest cieplej (It's warmer together) | 3+ | **huddle** (new), say+fact | warm/cold, community |
| | `cold` Ciepło i zimno (Warm and cold) | 3+ | **sort** (warm/cold), **find** | concepts, knowledge |
| Seal | `float` Kołysanie na fali (Rocking on a wave) | 2+ | tuck (wave), say+fact | caring |
| | `pup` Foczka i mama (The little seal and mama) | 3+ | **match** (seal, walrus), stroke | family |
| | `bark` Kto tak szczeka? (Who is barking?) | 3+ | **sound** (seal-bark), count (rocks) | sounds, counting |
| Walrus | `together` Razem na lodzie (Together on the ice) | 2+ | count (4, m), say+fact | counting, community |
| | `tusks` Kły i lód (Tusks and ice) | 3+ | **hide** (tusks), say+fact | observation |
| | `pup` Maluch i kocyk (The little one and a blanket) | 3+ | **match**, tuck | family |
| Jellyfish | `glow` Zgaś światełka (Turn off the little lights) | 2+ | **lights** (3 stars), say+fact | counting, night |
| | `colors` Kolorowa meduza (A colorful jellyfish) | 2+ | choose (3 colors), say+fact, tuck (a cloud in the chosen colour) | colors |
| | `peek` Kto się kołysze? (Who is swaying?) | 3+ | **hide** (tentacles), tuck | observation |

Bold marks the "thinking" variant (each animal has at least one). 2+ has at most 2 options, 3+ at most 3.

## 3. Missing drawings

| Drawing | For | Note |
|---|---|---|
| **seaweed / kelp** (prop) | otter (tuck) | required; the library has no algae |
| a second otter (two holding paws) | otter `paws` | required for this variant |
| seagrass (green leaves underwater) | seahorse | today replaced by `kepka-trawy` (land grass) |
| clownfish in an anemone | (not written) | see question 3 |
| whale vertical (below the surface) | whale (sleep pose) | rotating `whale` may be enough |
| sea turtle underwater | turtle (sleep pose) | |
| penguins in a group, several positions | penguin `huddle` | |
| walrus in the water with tusks on the ice | walrus | |
| starfish in the sand | starfish | |
| octopus / jellyfish in several colors | octopus, jellyfish | the engine can tint an existing drawing |
| penguin chick, young otters | optional | additional family variants |

Sound recordings (`sound` engine, the ids do not exist yet in any database): `whale-song` (humpback song), `seal-bark` (seal). Recordings under a free licence (e.g. NOAA, public domain) have to be found, or commissioned.

## 4. Proposed new mechanics (`proposed_mechanics`)

- **`hold`**: the child holds two spots on the screen with a finger for about 3 s (two otters, two paws), and the drawings join. Parameters: `items[2]`, `seconds`. Teaches tenderness, patience. Used in `sea-otter.paws` (`"needs": ["hold"]`). Could also be used for the seahorse (little tail on the grass).
- **`huddle`**: the child drags 3 penguins into a pile, and it gets warm in the middle (a brightening). Parameters: `items[]`, `n`. Teaches warm/cold and community. Used in `penguin.huddle` (`"needs": ["huddle"]`).

All the other variants use only mechanics from the library.

## 5. Facts "to verify"

| Fact | Reason |
|---|---|
| `sea-otter.fact.paws` (otters hold paws) | known mainly from aquariums and popular articles, rare in the wild, no scientific paper. Safer: keep only the kelp |
| `dolphin.fact.whistle` (own whistle) | general knowledge (signature whistles), NOAA URL not verified. The fact is not yet used in any step |
| `crab.fact.rest` (resting under rocks) | general, with no specific source page. Can be removed |
| `starfish.fact.eyes` (little eyes on the arms) | the study concerns the species Linckia laevigata; we say "starfish" |
| `starfish.fact.five` (five arms) | not all have 5; URL not verified (could not be opened) |
| `penguin.fact.naps` (micro-naps) | study on chinstrap penguins (Science 2023), we say "some penguins"; no mention of threats |
| `walrus.fact.tusks` (tusks on the ice) | a single observation (USGS via Live Science), no scientific source |
| `sea-turtle.fact.hours` | sources differ, from 2 to 7 hours; we give no number in the line |
| `seahorse.fact.dad` | the Britannica URL returned 403 on fetch (content confirmed by other sources) |

`pewne` (certain) facts: whale (St Andrews, NOAA), dolphin (Smithsonian), otter and kelp (NOAA Monterey Bay), octopus (Smithsonian), seahorse `tail` (IFAW), crab `side` (UT Marine Science), penguin `huddle` (Australian Antarctic Division), seal (NOAA), walrus `together` (Smithsonian Ocean), jellyfish (Nature news, NOAA).

## 6. Notes on the format (WORLD.md)

The format is sufficient. A few things I had to fill in and the engine should confirm:
- `find`/`sound`/`hide`: `question` is the **line id** from this step (not separate text, because every text must have a recording). The choice lines in `choose` are `options[].line` (a line id from this step).
- `hide.peek` is the name of a part of the drawing (e.g. `płetwa` (fin), `kły` (tusks), `czułki` (tentacles)); the engine either crops the drawing, or a separate asset is needed.
- `sort.groups`/`items`, `lights.items` (slug) and `lights.n` used according to the mechanics table.
- `choose` with a color: `{ "color": "różowy", "line": … }` (a color without a slug; `różowy` = pink).
- Pan Sowa (Mr Owl, `owl`) appears in the lines as a guide. None of the sea animals has a persona in `personas.json` (voices to be determined).
- `art.home` for the penguin and the walrus is `iceberg`; for the rest `sea`.

## DRAFT 2026-12-19 (Claude, waiting for Bob's approval; not in the release set)

Every line, title and fact below is a draft. DEV builds play them; release builds do not, because they are not in `content/release-1.0.json`. Facts were checked against the opened source on 2026-12-19 (quote in each fact's `check`).

**New variants for existing animals** (facts already checked, no new facts):

| Animal | Variant | Age | Mechanics | What it teaches |
|---|---|---|---|---|
| Whale | `fale` Fale kołyszą (The waves rock me) | 2+ | touch (head), count (3 fish), say+fact `whale.fact.upright`, stroke | body parts, counting, how whales sleep |
| Octopus | `schowek` Gdzie jest ośmiornica? (Where is the octopus?) | 3+ | hide (shadow: octopus / crab / seahorse), say+fact `octopus.fact.hearts`, count (3 shells), stroke | observation, counting |

The whale gets its third variant; the octopus gets a second playable story next to `colors` (its `hat` is out of the release).

## 7. Questions for Bob

1. **Seal and walrus: which land?** One ID is enough.
   - a) they stay in `sea` (here they have `harbor-seal` and `walrus`), and `winter` shows them as guests, as friends;
   - b) they move to `winter` (only links in `friends` remain in `sea`);
   - c) they have two versions: a sea one (sleeping on a wave) and a winter one (sleeping on ice), each with a different ID.
2. **Otters hold paws: do we use it despite "to verify"?**
   - a) yes, it is the best-known fact about otters, we add "sometimes";
   - b) no, only the kelp remains (the `paws` variant is replaced by another idea);
   - c) yes, but after confirmation by a marine biologist (e.g. Monterey Bay Aquarium).
3. **Clownfish in an anemone** (from the task list): no drawing, facts about its sleep are uncertain. What do we do?
   - a) commission a drawing of an anemone and a clownfish, add the animal (library queue);
   - b) skip it, add a whale shark instead (there is a `rekin-wielorybi` drawing, a gentle giant);
   - c) add a stingray (`plaszczka`) instead, it sleeps gently buried in the sand (fact to verify).
4. **Sounds for `sound`** (humpback song, seal bark): where do we get them?
   - a) free recordings from NOAA (public domain), the studio selects and trims;
   - b) the studio's own synthesis;
   - c) no `sound` in the sea, `find` instead (the `song` and `bark` variants change mechanics).
5. **New mechanics `hold` and `huddle`:** do we build them in the engine?
   - a) yes, both (they are tender and suit the evening);
   - b) only `hold` (also useful in other lands);
   - c) neither, we replace the `paws` and `huddle` variants with `tuck` and `count`.
6. **Number lessons:** the octopus `arms` counts to 8 (4+), and the starfish to 5 (3+). Is the limit "1–5, long up to 10" right for 4+?
   - a) yes, 8 stays only in the long mode;
   - b) limit to 5 everywhere (I change it to "five arms" or "three hearts");
   - c) it stays, but only for children 5+.
