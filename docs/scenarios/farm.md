# Farm (`farm`): scenarios

Note: quoted app lines, where they appear, are the app's Polish content.

11 animals, 45 variants, 11 files in `content/scenarios/farm/`. Lines are pl+en, IDs are unique (checked by script), every slug is from LIBRARY.md (exception: `blanket-chosen`, see below).

## Animals

| id | Animal | Drawing | Facts | Variants |
|---|---|---|---|---|
| `edyta` | Edyta (sheep, from the channel) | `sheep` | the flock stays close together; remembers faces | 5 |
| `cow` | Cow | `krowa` | deep sleep lying down; rumination (chewing cud) | 4 |
| `pig` | Piglet | `pig` | they cuddle; they cool off in the mud; mother's nest | 4 |
| `horse` | Pony | `horse` | dozes standing up; deep sleep lying down | 4 |
| `hen` | Hen | `hen` | 3 weeks to hatch; perch (roost) | 4 |
| `duck` | Duck | `duck` | one eye open at the edge of the flock | 4 |
| `goat` | Goat | `kozlatko` | horizontal pupils; rumination (chewing cud) | 4 |
| `dog` | Puppy | `dog` | about 10 h of sleep; twitching paws | 4 |
| `cat` | Kitten | `cat` | 12–16 h of sleep; dawn and dusk | 4 |
| `rabbit` | Rabbit | `rabbit` | underground burrows; dusk | 4 |
| `donkey` | Donkey | `osiolek` | long ears, hears far; a friend nearby | 4 |

## Variants table

| Animal | Variant | Mechanics | Teaches |
|---|---|---|---|
| Edyta | `blanket` (kept from the prototype) | choose, tuck | colors |
| Edyta | `umbrella` | find | observation, Edyta's warm humor |
| Edyta | `fence` | count (5) | counting |
| Edyta | `wool` | stroke | tenderness |
| Edyta | `who-says` | sound | sounds |
| Cow | `hay` | tuck | caring, how a cow sleeps |
| Cow | `moo` | sound | sounds |
| Cow | `mamas` | match (mother↔baby ×3) | animal families |
| Cow | `milk` | find | what the calf drinks |
| Pig | `piglets` | count (3) | counting |
| Pig | `cool` | find | how an animal cools down |
| Pig | `tail` | hide | observation |
| Pig | `cuddle` | stroke | tenderness |
| Pony | `doze` | stroke | how horses sleep |
| Pony | `apples` | count (3) | counting |
| Pony | `foal` | match | mother↔baby |
| Pony | `neigh` | sound | sounds |
| Hen | `hatch` | sequence (egg→chick in the shell→chick) | order, development |
| Hen | `chicks` | count (5) | counting |
| Hen | `crow` | sound | sounds |
| Hen | `comb` | hide | observation |
| Duck | `ducklings` | count (4) | counting |
| Duck | `homes` | match animal↔home | where who lives |
| Duck | `quack` | sound | sounds |
| Duck | `grow` | sequence (3 steps) | growth |
| Goat | `bells` | count (3) | counting |
| Goat | `meh` | sound | sounds |
| Goat | `food` | sort (goat/dog) | classification |
| Goat | `horns` | hide (4 options, 4+) | observation |
| Puppy | `pat` | stroke | tenderness |
| Puppy | `woof` | sound | sounds |
| Puppy | `bone` | find | what a dog likes |
| Puppy | `pups` | count (3) | counting |
| Kitten | `yarn` | count (3) | counting |
| Kitten | `ears` | hide | observation |
| Kitten | `nap` | tuck | caring |
| Kitten | `meow` | sound | sounds |
| Rabbit | `carrots` | count (3) | counting |
| Rabbit | `ears` | hide | observation |
| Rabbit | `food` | match animal↔food | who eats what |
| Rabbit | `soft` | stroke | tenderness |
| Donkey | `ears` | hide | observation |
| Donkey | `hay` | count (3) | counting |
| Donkey | `heehaw` | sound | sounds |
| Donkey | `blanket` | tuck | caring |

Every animal has at least one thinking variant. Age: 2+ (2 options), 3+ (3 options), 4+ (4 options) according to WORLD.md.

## Missing drawings

- adult goat (we only have `kozlatko`, a kid)
- small fence (for counting sheep)
- mud (pig, variant `cool`)
- perch (hen)
- blankets in three colors (the prototype draws them in code)
- sleeping poses: sheep under a blanket, lying cow, pig with piglets in straw, standing horse with half-closed eyes, horse lying on its side, hen with chicks under her wing, duck with its head under its wing, goat lying on hay, curled-up dog, cat on a pillow (there is `kot-drzemie`, to be evaluated), rabbit in its burrow, sleeping donkey
- sounds: sheep, cow, horse, rooster, duck, goat, dog, cat, donkey (a set of recordings or synthesized sounds is needed; these are not drawings, but they block the `sound` variants)

## Proposed new mechanics

- `peek` as a drawing part in `hide`: I use the values `tail`, `comb`, `ears`, `horns`. The engine must be able to crop the drawing to these parts or get separate images for them.
- No new mechanics. The mechanics in the library are enough.

## Facts "to verify"

- `hen.fact.roost`: hens sleep on a perch (source Wikipedia Roosting, but the fetched text did not confirm it; look for a farming source)
- `dog.fact.dream`: twitching paws in sleep (no confirmation in the fetched text)
- `rabbit.fact.dusk`: rabbits active at dusk (no confirmation in the fetched text)
- `donkey.fact.friends`: donkeys like a friend nearby (the text only mentions "companionable partners")
- `goat.fact.cud`: the wording "a second time"
- `pig.fact.nest`: straw versus twigs and leaves (correct to "twigs and leaves" if Bob prefers to be more precise)
- `edyta.fact.flock`: "it's warmer that way" is an explanation from the prototype; the source only confirms staying with the flock

The rest (cow.lie, horse.stand, horse.lie, duck.eye, pig.huddle, pig.mud, hen.egg, cat.sleep, cat.dusk, dog.sleep, goat.pupil, rabbit.burrow, donkey.ears, edyta.faces) is verified in Wikipedia, in one case (duck.eye) with a reference to Nature 1999. Consider swapping in "harder" sources (a university, a national park), because the contract asks for an encyclopedia or a university.

## Notes on the contract

- `blanket-chosen` in `tuck.params.item`: Edyta's `blanket` variant must pass on the color chosen in the `choose` step. WORLD.md does not describe this; I propose this convention.
- `sound.options` and `sound` use drawing slugs (e.g. `krowa`) or an animal id (e.g. `hen`, `kogut`), depending on what the drawing is. To be unified in the engine.
- I give `match`/`sort` in `params` as lists of `[a,b]` pairs. The WORLD.md does not specify the pair format.

## New content 2026-12-19 (Bob approved 2026-12-19)

Approved by Bob 2026-12-19 (form): the alpaca's name, the texts of `welna` and `stado` and its 3 facts; `welna` and `stado` are in the release set (`content/release-1.0.json`), translated into de fr it es pt nl (machine translation, like the rest of the set). **Still a DRAFT for Bob:** `nucenie` (DEV builds only; Bob did not decide on it). Facts were checked against the opened source on 2026-12-19 (quote in each fact's `check`).

**New animal: `alpaca` (Alpaka / Alpaca)**, drawing `alpaka` v3 (published, has ears), home `hay`, friends edyta, horse, marmot (winter).

| Variant | Age | Mechanics | What it teaches |
|---|---|---|---|
| `welna` Miękka wełna (Soft wool), release | 2+ | stroke (4), say+fact, count (3 balls of yarn), lights (2 windows off) | tenderness, counting |
| `nucenie` Cicha piosenka (A quiet song), DRAFT | 2+ | say+fact, touch (ear), count (3 hay), lights (3 stars on) | body parts, counting |
| `stado` Kto się schował? (Who is hiding?), release | 3+ | hide (ears: alpaca / pig / hen), say+fact, stroke | observation, family |

Facts (Wikipedia, Alpaca): `alpaca.fact.wool`, `alpaca.fact.hum`, `alpaca.fact.herd`. Ordered: `alpaka-maluch` (asset 872, `tools/art/orders/2026-12-19-new-animals.json`).

## Questions for Bob

1. How many variants in the first version? (a) all 45, (b) 3 per animal (33), (c) only those that have drawings and sounds.
2. Animal sounds: where from? (a) recordings from free CC0-licensed archives, (b) a synthesizer in the studio pipeline, (c) no `sound` variants at first.
3. Male or female kitten, male or female puppy ("kotek" or "kotka", "piesek" or "pies")? This slightly changes the grammatical forms in Polish (e.g. "Bawiłam się" ("I played", feminine) for the kitten). (a) kotek and piesek (masculine), (b) kotka and suczka (feminine), (c) Bob chooses each time.
4. Edyta has forgetful variants (e.g. the umbrella). Should all of Edyta's variants have her character, or can they also be completely calm (like `wool`)? (a) forgetful only, (b) mixed, (c) mostly calm.
5. The fact "A hen sleeps on a perch" and "goat pupils" need drawings. Should we draw separate drawings (perch, goat), or skip those facts for now? (a) draw, (b) skip.
