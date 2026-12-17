# Far Away (`faraway`): savanna, jungle, mountains and "once upon a time"

Note: quoted story lines (e.g. "Daleko stąd, na sawannie…") are the app's Polish content; English glosses are in parentheses.

Author: scenarios agent, 2026-12-08. Files: `content/scenarios/faraway/<animalId>.json` (12 files, 36 variants, 160 pl+en lines). Lines have unique ids (`<animal>.<variant>.<n>`, `gn` for goodnight). All slugs were checked against `LIBRARY.md`, except for two missing drawings (below).

**Journey frame:** Pan Sowa (Mr Owl, `owl`) opens each variant with a single sentence ("Daleko stąd, na sawannie…" / "Far from here, on the savanna…", "Dawno, dawno temu…" / "Once upon a time…"). The child travels on a little cloud (the `cloud` drawing exists). Nothing is scary: no hunting, no death. All facts are simple "sleeps like this, eats that, has this many".

## Animals

| id | Animal | Drawing (`art.library`) | How it sleeps (fact) | Friends |
|---|---|---|---|---|
| `elephant` | Elephant | `slon` | about 2 hours a day, standing; the calf stays close to its mother | giraffe, zebra, whale |
| `giraffe` | Giraffe | `giraffe` | very short naps, a few minutes each | elephant, horse, owl |
| `lion` | Lion | `lew` | rests most of the day (up to 20 hours), the family together | zebra, cat, elephant |
| `zebra` | Zebra | `zebra-2` | dozes standing, sleeps deeply lying down; each has different stripes | horse, giraffe, lion |
| `monkey` | Monkey | `malpka` | in trees, some cuddled up together | parrot, sloth, squirrel |
| `sloth` | Sloth | `leniwiec` | about 10 hours, hanging from a branch | monkey, koala, bear |
| `flamingo` | Flamingo | `flamingo` | stands on one leg, in flocks | duck, frog, parrot |
| `parrot` | Parrot | `parrot` | on a branch; imitates sounds | monkey, flamingo, owl |
| `panda` | Panda | `panda` | eats bamboo for many hours, then rests; the cub is tiny | koala, bear, monkey |
| `koala` | Koala | `koala` | up to 18 hours, eucalyptus gives little energy | sloth, kangaroo, bear |
| `kangaroo` | Kangaroo | `kangur` | the joey in the pouch, bean-sized, about 8 months | koala, rabbit, frog |
| `dinosaur` | Dinosaur ("once upon a time") | `maly-dinozaur-spiacy` | Mei long slept like a bird (fossil from China) | hen, parrot, turtle |

The ids of friends from outside my land (`whale`, `horse`, `owl`, `cat`, `squirrel`, `bear`, `duck`, `frog`, `rabbit`, `hen`, `turtle`) assume that other lands will use the same ids. The coordinator should reconcile this.

## Variants (mechanics and what they teach)

| Animal | Variant | Mechanics | Age | Teaches |
|---|---|---|---|---|
| elephant | `mama` | match, say | 3+ | mother↔baby |
| elephant | `traba` | sound, tuck, say | 2+ | animal sounds |
| elephant | `trawa` | count (3), stroke | 2+ | counting, tenderness |
| giraffe | `drzemka` | sequence (small→big) | 2+ | order, height |
| giraffe | `kocyk` (was `szalik`) | choose (3), tuck | 3+ | names of things, caring |
| giraffe | `kto` | hide, lights (2) | 2+ | observation, counting |
| lion | `kupka` | count (3), stroke | 2+ | counting, tenderness |
| lion | `kto-mruczy` | sound, sort (big/small) | 3+ | sounds, classification |
| lion | `kolor` | choose (yellow/white), tuck | 2+ | colors |
| zebra | `paski` | find | 2+ | patterns, logic |
| zebra | `cien` | match (shape↔shadow) | 3+ | shapes |
| zebra | `zrebie` | sequence, tuck | 2+ | growth, caring |
| monkey | `banany` | count (3) | 2+ | counting, food |
| monkey | `kto-krzyczy` | sound (3 options) | 3+ | sounds |
| monkey | `kto-zjada` | find (3), tuck | 3+ | knowledge about food |
| monkey | `przytulanki` | stroke, say+fact, lights (3 stars) | 2+ | tenderness, night |
| sloth | `wolno` | find | 2+ | fast/slow |
| sloth | `liscie` | count (3), stroke | 2+ | counting |
| sloth | `dzien-noc` | sort (day/night), lights (3) | 3+ | day and night, counting |
| flamingo | `noga` | count (1) | 2+ | counting |
| flamingo | `rozowy` | choose (colors), tuck | 2+ | colors |
| flamingo | `kto-wyglada` | hide (3), count (3) | 3+ | observation |
| parrot | `kolory` | choose (3 colors) | 2+ | colors |
| parrot | `echo` | sound (3) | 3+ | sounds |
| parrot | `pamiec` | memory (3 pairs) | 4+ | memory |
| panda | `bambus` | count (3) | 2+ | counting |
| panda | `maluch` | sequence (cub→panda→elephant) | 3+ | growth |
| panda | `co-je` | find (3), stroke | 3+ | food |
| koala | `liscie` | count (3) | 2+ | counting, food |
| koala | `mama` | match (3 pairs), tuck | 3+ | mother↔baby |
| koala | `drzewo` | find (2), stroke | 2+ | where it lives |
| kangaroo | `torba` | hide, say | 2+ | observation |
| kangaroo | `skoki` | count (4) | 2+ | counting |
| kangaroo | `kocyk` | tuck, stroke, find (3) | 3+ | caring, knowledge |
| dinosaur | `jajko` | sequence (egg→shell→baby dinosaur) | 3+ | order, life cycle |
| dinosaur | `szyja` | find (3) | 3+ | dinosaur features |
| dinosaur | `jak-ptak` | tuck, stroke | 2+ | tenderness, the Mei fact |

Every animal has at least one "thinking" variant (find, hide, sound, match, sort or sequence). Mechanics vary within each animal. All drawings used as options come from the library.

## Missing drawings and recordings

Drawings: `bambus` (bamboo) and `eukaliptus` (eucalyptus) (used in `params`, so they block the variants `panda.bambus`, `panda.co-je`, `koala.liscie`). Beyond those: land backdrops (savanna at dusk, jungle with vines, mountains with bamboo, eucalyptus forest, a "prehistoric" scene with ferns), a branch/vine to sit on, silhouettes (shadows) of a zebra, giraffe and elephant, a lying young elephant, a zebra foal (`zrebaczek` is a horse), a set of sleeping poses (standing elephant, standing zebra, giraffe with its head on its back, sloth curled up, flamingo on one leg with its head in its feathers, parrot with its head under its wing, panda on its back, koala in a fork of the tree, kangaroo in the shade, lion cubs in a pile), yellow and white blankets (with color variants), `peek` parts for `hide` (giraffe's neck from behind a tree, a pink flamingo feather, a joey's ears from the pouch). The full list is in `assets.missing` of each file.

Animal sound recordings (quiet, short, gentle; `sound` mechanic): `elephant-trumpet-soft`, `lion-purr`, `monkey-hoo-soft`, `parrot-chirp-soft`. Entered as `needs: ["sound:..."]`. They are not a new mechanic, just missing assets.

## Proposed new mechanics (`proposed_mechanics`)

- `ride`: the child drags the little cloud with the Owl across the land ("dream journey"), and the animal emerges from the mist. It completes the journey frame and the discovery of lands. No scenario needs it yet.
- `breathe`: the child breathes together with the animal (a circle grows and shrinks, 3 breaths), e.g. sloth, koala. Calms the child before sleep. No scenario needs it yet.
- `echo`: a voice repeats a short sound and the child taps the same sequence (2 to 3 signals), e.g. parrot. Currently the `parrot.echo` variant uses `sound`.

## Facts "to verify"

| id | Why |
|---|---|
| `elephant.fact.calf` | the source talks about adults; we need a source about young ones sleeping next to their mother |
| `giraffe.fact.neck` | the zoo page URL was not fetched in this session |
| `giraffe.fact.curl` | besides "head on its back", confirm in a scientific publication or a zoo |
| `lion.fact.pride` | the zoo page URL was not fetched |
| `zebra.fact.stripes` | the source is an organization; better to add a museum or a zoo |
| `monkey.fact.friends` | concerns macaques (not all monkeys); check the underlying study |
| `sloth.fact.hang` | the foundation page URL was not fetched |
| `flamingo.fact.flock` | the zoo page URL was not fetched |
| `parrot.fact.mimic` | Britannica returned 403; confirm the sentence in the source |
| `parrot.fact.perch` | weak source (an owners' guide), an ornithological one is needed |
| `dinosaur.fact.egg` | generic AMNH address, not fetched |
| `dinosaur.fact.plants` | confirm in a museum (e.g. NHM) |
| `dinosaur.fact.birds` | confirm in AMNH or a museum (the fact is not yet used in any step) |

Certain and verified in this session: `elephant.fact.sleep` (PLOS ONE 2017), `giraffe.fact.nap` (San Diego Zoo), `lion.fact.rest`, `zebra.fact.stand`, `monkey.fact.trees`, `sloth.fact.sleep` (Rattenborg 2008), `flamingo.fact.leg` (we only state that they do it, without a reason, because the reason is disputed), `panda.*` (National Zoo), `koala.*`, `kangaroo.*` (Australian Museum), `dinosaur.fact.mei` (Nature 2004).

## Notes on the WORLD.md format

- The `params` description is missing for many mechanics. I assumed: `match.pairs` as a list of `[A, B]` pairs; `sort.groups` as `[{id, art}]` and `items` as `[{art, group}]`; `choose.options` with a `line` field (naming the choice) and `color` instead of `art`; `hide.peek` as a text description of the part; `sound.sound` as a recording id; `lights.items` as a slug; the `hint` as a line object with its own id (also a recording).
- I treated "shape↔shadow" as a pair `[art, {"shadow": slug}]` in `match`.
- The option lines in `choose` and `hint` are full lines (id, who, pl, en), so their recordings must be counted in the voice pipeline.

## Questions for Bob

1. **Journey frame:** how should the trip to a faraway land be shown?
   - A) The Owl and the little cloud carry the child (new `ride` mechanic, one drag at the start)
   - B) Only the Owl's sentence at the start (no new mechanic, as now)
   - C) Changing backdrop and music without extra interaction
2. **Dinosaur:** how many times do we tell "once upon a time"?
   - A) One animal (`dinosaur`) with three variants, as now
   - B) Add a second dinosaur (e.g. triceratops) with its own variants
   - C) Leave dinosaurs in a single variant, without a separate animal
3. **Animal sounds (4 recordings):** where do we get them?
   - A) Recordings from free-licence collections (e.g. Wikimedia Commons, CC0)
   - B) The studio synthesizes or records its own gentle versions
   - C) Drop `sound` in this land and stay with `find`/`hide`
4. **Hippo, tiger, capybara and little crocodile** (they are in the library): add them as the 13th to 16th animals of the land?
   - A) Yes, two animals in the next batch
   - B) Only the tiger (it is in the land description in WORLD.md)
   - C) No, we stay at 12
