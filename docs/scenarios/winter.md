# The `winter` land: Winter Hill

Note: quoted story lines, where they appear, are the app's Polish content; English glosses are in parentheses.

11 animals and characters, 41 variants (3–4 per character), files in `content/scenarios/winter/<id>.json`.
All files pass `python3 -m json.tool`, line IDs are unique, and every slug is in LIBRARY.md.
The field `art.stand_in` (not in WORLD.md) means a placeholder drawing until the studio draws the hero.

## Animals

| id | Who | Drawing | Variants |
|---|---|---|---|
| `bullfinch` | Bullfinch (from the channel) | `gil`, `gil-samica` | 4 |
| `snowman` | Snowman (a guest, not an animal) | `snowman` | 4 |
| `snow-hare` | Mountain hare (white in winter) | `zajac` (brown) | 4 |
| `greattit` | Great tit | `sikora-bogatka` | 4 |
| `seal` | Seal | `foka` | 4 |
| `polarbear` | Polar bear mother with a cub | placeholder `bear` | 3 |
| `reindeer` | Reindeer | `renifer` | 3 |
| `arcticfox` | Arctic fox (from the channel) | `lis-polarny-zima/latem` | 4 |
| `marmot` | Marmot (sleeps the whole winter) | placeholder `squirrel` | 3 |
| `ermine` | Stoat (ermine) | placeholder `mouse` | 4 |
| `snowyowl` | Snowy owl (cousin of Pan Sowa (Mr Owl)) | placeholder `owl` | 4 |

## Variants

| Animal | Variant | Mechanics | Age | What it teaches |
|---|---|---|---|---|
| bullfinch | red | find (gil / gil-samica) | 2+ | colors, male and female |
| bullfinch | berries | count 3 rowan sprigs | 2+ | counting, winter food |
| bullfinch | scarf | tuck + stroke | 2+ | tenderness, winter |
| bullfinch | peek | hide (black little cap) | 3+ | observation |
| snowman | hat | tuck scarf + hat | 2+ | caring, warmth |
| snowman | warm-cold | sort warm/cold (4) | 3+ | classification, temperature |
| snowman | cycle | sequence flake, snowman, droplet | 4+ | water cycle |
| snowman | stars | lights 5 stars | 2+ | counting, the shortest day |
| snow-hare | tracks | find hare tracks | 2+ | tracks, knowledge |
| snow-hare | dip | tuck hay + stroke | 2+ | how hares really sleep |
| snow-hare | frost | count 4 frosty tufts | 2+ | counting, frost |
| snow-hare | ears | hide (long ears) | 3+ | observation |
| greattit | seeds | count 5 seeds | 2+ | counting, bird feeder |
| greattit | song | sound (great tit / blackbird / sparrow) | 3+ | bird voices |
| greattit | menu | sort for birds / for people | 3+ | what to feed birds |
| greattit | hole | find (birdhouse `domek-dla-ptakow` / bed) | 2+ | where birds sleep |
| seal | fluff | stroke 4 | 2+ | tenderness |
| seal | homes | match animal and place (3 pairs) | 3+ | associations, homes |
| seal | whiskers | hide (whiskers) | 3+ | observation |
| seal | stars | lights 3 | 2+ | counting, night |
| polarbear | hat | tuck little hat + stroke | 2+ | caring |
| polarbear | warm | find what will warm | 3+ | logic, clothing |
| polarbear | stars | lights 3 | 2+ | counting |
| reindeer | antlers | find who has antlers | 2+ | knowledge |
| reindeer | bells | count 4 little bells | 2+ | counting |
| reindeer | hay | tuck hay + stroke | 3+ | tenderness |
| arcticfox | seasons | match winter/summer (2 pairs) | 3+ | seasons, coat change |
| arcticfox | tail | stroke 4 | 2+ | tenderness, how a fox sleeps |
| arcticfox | sort | sort winter/summer (fox and ptarmigan) | 4+ | seasons |
| arcticfox | tailpeek | hide (fluffy tail) | 3+ | observation |
| marmot | hay | count 3 tufts of grass | 2+ | counting |
| marmot | seasons | sequence autumn, winter, spring | 4+ | seasons |
| marmot | cuddle | tuck pillow + stroke | 2+ | hibernating together |
| ermine | coat | choose white / brown | 2+ | colors, coat change |
| ermine | flakes | count 5 flakes | 2+ | counting |
| ermine | white | sort white / colorful | 4+ | colors |
| ermine | tail | stroke | 2+ | tenderness |
| snowyowl | feet | find (sock / bootie) | 2+ | associations, warmth |
| snowyowl | eyes | hide (eyes) | 3+ | observation |
| snowyowl | sky | sequence sun, moon, star | 4+ | day and night |
| snowyowl | fluff | stroke 4 | 2+ | tenderness |

## Missing drawings (for the studio)

1. Polar bear (mother) and polar bear cub (baby), plus a snow den. For now `bear` stands in, which is brown. This is the most urgent, because the scenario is built around the white bear.
2. Mountain hare in white fur. `zajac` is brown, and the fact talks about a white one.
3. Marmot (and a burrow in cross-section).
4. Stoat in white winter fur and brown summer fur.
5. Snowy owl (white, yellow eyes).
6. A gray seal pup, a white fluffy pup (fact about the white fur).
7. Sleep pose: bullfinch with its head under its little wing. Source on the channel: episode `bob-pszczoly-gile`.
8. For `sound`: recordings of the great tit, blackbird and sparrow (ids `sikora-bogatka`, `kos`, `wrobel`). I don't know what the sound catalog looks like, so the ids are a proposal.

## Proposed new mechanics

None is needed for these scenarios (the `needs` field is empty everywhere). For the future:

- `warm-up`: the child warms the animal with a hand and a warm light grows, endlessly. Fits winter.
- `tracks`: the child follows tracks in the snow to the animal (an extension of `find`).

## Facts "to verify"

- `seal.fact.water`: whether seals doze in the water. A good source must be found (NOAA, a university).
- `snow-hare.fact.young`: the source talks about hares in general, and the hero is a mountain hare.
- `reindeer.fact.hooves`: the hooves section in Wikipedia was not read, a second source is needed.
- `greattit.fact.nofood`: the exact RSPB page on what not to feed birds is needed.
- Deliberate simplifications, but worth Bob's eye: `marmot.fact.sleep` (Wikipedia says "up to 9 months", we say "almost the whole winter"), `ermine.fact.white` (only in cold countries, in the south the stoat stays brown), `snowman.fact.shortest` (21 December 2026).
- `snow-hare.fact.form`: the source is the Mammal Society (brown hare), not the mountain hare. The habit is the same, but it is good to confirm.
- `friends` point to ids from other lands (`squirrel`, `hedgehog`, `owl`, `sheep`, `fox`, `bear`, `mouse`, `dzieciol`, `penguin`, `dolphin`, `whale`). They must be matched with what the authors of those lands name them.

## Notes on WORLD.md

- `params` for `sound`, `match`, `sort`, `lights` and `choose` have no exact schema, so I assumed: `pairs: [{a, b}]`, `groups: [{id, slug, pl, en}]` and `items: [{slug, group}]`, `lights: {items, n, mode}`, `choose.options: [{color|slug, line}]`. The engine can correct this.
- The `say` mechanic with `fact` has `lines: []`, as in the WORLD.md example.

## Questions for Bob

1. The snowman and the water cycle (variant `cycle`): is "wiosną będę kropelką" (in spring I'll be a droplet) fine for 4+ at bedtime, or too sad?
   - a) stays, warm and snow again in the end
   - b) we end on "the snowman stands under the stars", with no melting
   - c) move to the daytime version (not the evening one)
2. Placeholder drawings: until they are drawn, do the scenarios with a stand-in (polar bear, stoat, marmot, snowy owl) go into the app?
   - a) hold these four characters until the drawings exist
   - b) ship with the placeholder drawing
   - c) polar bear first, the rest later
3. The snowy owl as a cousin of Pan Sowa (Mr Owl): does she have her own voice?
   - a) the same voice as the Owl (`sowa-michael`)
   - b) a higher, quieter version
   - c) no voice of her own, only captions and gestures
4. The `menu` variant (what to feed birds): do we say outright that we don't give little birds cookies and pizza?
   - a) yes, it is important knowledge
   - b) we show only good food, with no "no"
