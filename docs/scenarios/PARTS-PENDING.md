# Parts for animation waiting on Bob (2026-12-08)

> **Status 2026-12-10 (review before 1.0):** all 80 drawings used by the 1.0 release set (17 animals, 33 variants,
> their homes, props and engine drawings) are **approved and published** in the library at the same version as in
> `tools/art/src/versions.json` (checked against `janusz:/srv/pastelki/data/public`, i.e. only versions with an "ok"
> verdict; the files are identical apart from a trailing newline). This also covers the owl v6 (wings), cat v6,
> snowman v5, lis-polarny-zima v3, lis-polarny-latem v3 and zaspa-z-norka v1 described below. The tables below are history.
> The library has newer versions of two drawings outside the release: `giraffe` v6 and `tygrys` v2 (`npm run sync-art -- --dry`).

Ears (`pk-ear-l`, `pk-ear-r`, inside `pk-head`), beaks (`pk-beak-top` + `pk-beak-bottom`; small/hooked ones: a single
`pk-beak`), and the missing rooster wing (`pk-arm-r`). The look is unchanged (512 px raster, resvg). Each drawing is in
the "To review" queue (pastelki.club/admin/ocena; Pastelki is the drawing library/channel) as a NEW VERSION `[revise]`, awaiting Bob; the old version stays live.

The app's files are already in `tools/art/src/<slug>.svg`, and `versions.json` points at the new numbers (I did not generate the rigs).
Until Bob approves, these version numbers exist on pastelki.club/files/ as pending, and the old version is the one publicly served.

## Drawings from the Dobranoc app (70)

| slug | version | new parts | pixel difference at 512 px (>24/255) |
|---|---|---|---|
| bazant | v3 → v4 | pk-beak-bottom, pk-beak-top | 0.0050% (max 63/255) |
| bear | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| bird | v5 → v6 | pk-beak-bottom, pk-beak-top | 0.0080% (max 50/255) |
| cat | v4 → v5 | pk-ear-l, pk-ear-r | 0.0088% (max 52/255) |
| chick | v4 → v5 | pk-beak-bottom, pk-beak-top | 0.0019% (max 37/255) |
| cielatko | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| dog | v7 → v8 | pk-ear-r | 0.0000% (max 0/255) |
| duck | v4 → v5 | pk-beak-bottom, pk-beak-top | 0.0038% (max 63/255) |
| duckling | v4 → v5 | pk-beak-bottom, pk-beak-top | 0.0050% (max 48/255) |
| dzieciol-duzy | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0000% (max 15/255) |
| dzik | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| flamingo | v4 → v5 | pk-beak | 0.0000% (max 0/255) |
| fox | v6 → v7 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| gil-samica | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0015% (max 63/255) |
| gil | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0015% (max 63/255) |
| giraffe | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| hen | v4 → v5 | pk-beak-bottom, pk-beak-top | 0.0061% (max 66/255) |
| horse | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| jezyk | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kangur | v5 → v6 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kangurek-w-woreczku | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kangurek-z-mama | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| koala-maluch | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| koala | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kogut | v5 → v6 | pk-arm-r, pk-beak-bottom, pk-beak-top | 0.0015% (max 37/255) |
| kos | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0046% (max 80/255) |
| kot-drzemie | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kozlatko | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kroliczek | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| krowa | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kurczatko-w-skorupce | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0069% (max 49/255) |
| lamb | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| lew | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| lis-polarny-latem | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| lis-polarny-zima | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| malpka | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| maluch-pandy | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| maly-lew | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| mewa | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0053% (max 63/255) |
| mlode-lisiatko | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| mlody-slon | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| mouse | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| osiolek | v6 → v7 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| owl | v4 → v5 | pk-beak-bottom, pk-beak-top | 0.0015% (max 35/255) |
| panda | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| papuga-ara | v1 → v2 | pk-beak | 0.0000% (max 0/255) |
| pardwa-latem | v1 → v2 | pk-beak | 0.0000% (max 0/255) |
| pardwa-zima | v1 → v2 | pk-beak | 0.0000% (max 0/255) |
| parrot | v4 → v5 | pk-beak | 0.0000% (max 0/255) |
| pig | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| pingwin | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0080% (max 58/255) |
| pingwinek-na-lodzie | v7 → v8 | pk-beak-bottom, pk-beak-top | 0.0023% (max 41/255) |
| pingwinek-z-kokardka | v7 → v8 | pk-beak-bottom, pk-beak-top | 0.0084% (max 39/255) |
| prosiaczek | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| puppy | v7 → v8 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| rabbit | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| renifer | v1 → v2 | pk-ear-l | 0.0000% (max 0/255) |
| sarna | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| sheep | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| sikora-bogatka | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0034% (max 80/255) |
| slon | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| squirrel | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| wrobel | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0046% (max 87/255) |
| wydra-morska | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zajac | v3 → v4 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zebra-2 | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zebra | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zrebaczek | v5 → v6 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zyrafa-maluch-z-kokardka | v5 → v6 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zyrafka-w-szaliku | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |

## Other animals and birds from the library (61, not used in Dobranoc, only in the queue)

| slug | version | new parts | pixel difference at 512 px (>24/255) |
|---|---|---|---|
| alpaka | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| bazancica-w-gniezdzie | v1 → v2 | pk-beak | 0.0000% (max 0/255) |
| bobr | v3 → v4 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| bocian | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0065% (max 64/255) |
| bocian-bialy | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0084% (max 71/255) |
| buzka-jeza | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-kaczki | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0050% (max 31/255) |
| buzka-konia | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-kota | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-kozki | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-krolika | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-misia | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-pandy | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-psa | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-slonia | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-swinki | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-tygrysiatka | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-wilka | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| calf | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| chomik | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| cow | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| crow | v2 → v3 | pk-beak-bottom, pk-beak-top | 0.0069% (max 70/255) |
| dzieciol | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0053% (max 80/255) |
| elephant | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| golab | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0053% (max 70/255) |
| golabek-w-gniezdzie | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0034% (max 37/255) |
| hipopotam | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| jaskolka-dymowka | v1 → v2 | pk-beak | 0.0000% (max 0/255) |
| jednorozec | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| jemioluszka | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0046% (max 87/255) |
| kaczka-krzyzowka | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0015% (max 54/255) |
| kaczka-na-stawie | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0015% (max 48/255) |
| kaczuszka-z-mama | v4 → v5 | pk-beak-bottom, pk-beak-top | 0.0023% (max 41/255) |
| kapibara | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kapibara-2 | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kitten | v4 → v5 | pk-ear-l, pk-ear-r | 0.0103% (max 52/255) |
| kot-idzie | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kotek-ze-skarpetka | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| labedz | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0015% (max 70/255) |
| lion | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| lisek-na-spacerze | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| maly-pies-szczeniak-z-pilka | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| maly-pterodaktyl | v3 → v4 | pk-beak-bottom, pk-beak-top | 0.0072% (max 80/255) |
| mazurek | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0046% (max 87/255) |
| monkey | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| nosorozec | v2 → v3 | pk-ear-r | 0.0000% (max 0/255) |
| owieczka-po-strzyzeniu | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| pelikan | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0034% (max 64/255) |
| penguin | v2 → v3 | pk-beak-bottom, pk-beak-top | 0.0011% (max 34/255) |
| piskle-w-jajku | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0069% (max 52/255) |
| pluszowy-zajac | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| reniferek-buzka | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| rodzinka-kaczek | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0076% (max 63/255) |
| sojka | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0000% (max 10/255) |
| sowa-buzka | v1 → v2 | pk-beak-bottom, pk-beak-top, pk-ear-l, pk-ear-r | 0.0008% (max 48/255) |
| tiger | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| tygrys | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| wilk | v3 → v4 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zajac-buzka | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zolna | v1 → v2 | pk-beak | 0.0000% (max 0/255) |
| zuraw | v3 → v4 | pk-beak-bottom, pk-beak-top | 0.0076% (max 80/255) |

## ⚠️ Proposal with a CHANGE OF LOOK (needs Bob's OK): owl `owl`, filled wings

- Files: `docs/scenarios/proposals/owl-wings.svg`, before/after preview: `docs/scenarios/proposals/owl-wings-before-after.png`.
- Wings as filled shapes (#875E41, brown shade ×0.88), outline 4 #4B4453, at the shoulder; the flight feathers in
  nested `pk-arm-l-tip` / `pk-arm-r-tip`. Built on the version with parts (owl v5).
- 2026-12-09: Bob approved the v5 parts; the proposal was SENT as **owl v6** to the "To review" queue (awaiting his OK).
  It is already in `tools/art/src/owl.svg` (versions.json: 6) and in the rigs. `npm run sync-art -- --dry` shows it as
  "ahead of the library" until Bob approves it.
- Note: `pk-arm-l-tip` is nested inside `pk-arm-l` and both match `^pk-arm-l` (rig.mjs, the channel's scene.ts), so
  the flight feathers get the wing motion twice (a compound rotation). Check in the preview whether that should look
  like a "bend" of the feathers.
- Bob marked giraffe v5 (parts) "fix it" ("popraw"; remarks about the drawing itself); the app has v5, the library does not have it approved.

## ⚠️ Cat `cat` v6: fixed ears (2026-12-09, awaiting Bob's OK)

- Bob: "the cat's ears need fixing". In v5 the ears were cut out of the head silhouette (the ear outline ended at the
  head edge, with a straight outlined head edge underneath), so when the ears moved there were edges, gaps and a line
  at the base; the light inside was a crooked triangle running onto the forehead.
- v6: ears BEHIND the head (STYLE.md: ears at the back), full outline 4, a rounded base hidden inside the head, the
  light inner part #F9C69C matched to the ear shape; the head has a round top (like the fox, bear, kot-drzemie); the
  highlight moved to the center. The ear's pivot axis (Character/partPivot) now falls inside the head, so an ear
  from −9° to +16° does not come loose.
- Sent with `engine/revise.py drawing cat` → "To review" queue as v6 (pending). The app already has v6
  (`sync-art --dry` shows "ahead").

## ⚠️ Snowman `snowman` v5: drawing ready for animation (2026-12-10, awaiting Bob's OK)

- Bob (2026-12-10, `docs/FEEDBACK.md` 1–2): the snowman is "terribly unfinished", and the scarf on him looked poor.
- v5: separate stick arms (`pk-arm-l`, `pk-arm-r`, they wave), the head together with the hat in one group (`pk-head`,
  the hat nods with the head), eyes (`pk-eye-l`, `pk-eye-r`, with eyelids) and a mouth (`pk-mouth`); its own scarf
  drawn under the head, so the scarf put on in the story lies exactly on it (the app hides the old one under the new one).
- In the "To review" queue (pastelki.club/admin/ocena) as the new version v5, awaiting Bob; v4 is the one publicly
  served. The app already has v5 (`tools/art/src/snowman.svg`, `versions.json`: 5), `sync-art --dry` shows "ahead".

## ⚠️ Arctic fox `lis-polarny-zima` v3 and the new `zaspa-z-norka` v1 (2026-12-10, awaiting Bob's OK)

- Bob: the fox had a long thin pointed muzzle, legs like flat posts, an angular body. v3 redrawn from scratch:
  a round 3/4 head (two eyes, eyelids), a short rounded muzzle with a dark nose, small rounded ears (pink inside), a
  round sitting body, short front paws with round feet (the nearer one waves), a big fluffy tail beside it (rotates at
  the base). Anchors in src/art/anchors.ts (nose, tail base, paw shoulders, neck, blanket, knees).
- Sent with `engine/revise.py drawing lis-polarny-zima` → "To review" (pending). The app already has v3.
- A new home for the fox instead of `osniezony-szczyt` (the mountain looked tiny next to the fox): `zaspa-z-norka`, a
  snowdrift with a dark burrow entrance, category "Homes and places" ("Domki i miejsca"); sent via `POST /api/engine/import`
  (status review, pending). Drawn larger than a usual home (`HOME_SCALE` 1.45 in src/art/anchors.ts), it grows to the
  left, behind the fox. The `arcticfox` scenario has to be switched to `"home": "zaspa-z-norka"` (the owner of the scenario files).

## ⚠️ Arctic fox in summer `lis-polarny-latem` v3 (2026-12-10, awaiting Bob's OK)

- Bob: "like the winter one, fix the brown one". The same drawing as `lis-polarny-zima` v3 (shapes, pose, pk-* parts,
  shared ARCTIC_FOX anchors in src/art/anchors.ts), only with summer fur: a grey-brown #9A8676 back and head, a cream
  #EADFD2 muzzle, chest and front paws, a darker tail #8A7666.
- Sent with `engine/revise.py drawing lis-polarny-latem` → "To review" (pending). The app already has v3.

## ⚠️ Proper drawings for the 6 stand-in animals (ordered 2026-12-17, Bob approved the order)

Ermine, marmot, polar bear (mum with cub), snowy owl, bat and badger are drawn with stand-in art (`art.stand_in`), so
release builds never play them. Briefs and order status: `tools/art/orders/2026-12-17-stand-ins.json`.

- Ordered through the Pastelki engine queue (`POST /api/engine/generate`, the curator's route): the worker draws each one
  and it lands in Bob's "To review" queue (pastelki.club/admin/ocena). Nobody approves for him.
- 2026-12-17: only `gronostaj` (asset 848) got in; the other 5 were refused by the server's daily cap (10 new per day)
  and are `pending` in the JSON. Submit them on another day (command in the JSON) or paste the briefs into Generuj.
- Every brief asks for: the whole animal, eyes open (the app closes them and yawns by itself), `pk-head` with
  `pk-eye-l/r` and `pk-mouth` (`pk-beak` for the owl), `pk-ear-l/r` where there are ears, legs, wings as `pk-arm-l/r`,
  `pk-tail` where there is one, and a wide calm body for the blanket and stroking. No background.

- 2026-12-17: `swistak` (marmot) v1 approved and integrated (anchors, names, `marmot.json`); it is no longer a stand-in.
- 2026-12-17: `gronostaj`, `niedzwiedzica-polarna-z-maluszkiem`, `sowa-sniezna`, `nietoperz` and `borsuk` v1 approved and
  integrated the same way; no animal uses a stand-in any more. Open: the polar bear cub's eyes are not `pk-eye-*` parts
  (the brief asked for `pk-eye-l2/r2`), so the cub keeps its eyes open while the mum sleeps; the homes (snow den,
  badger sett, cave) are still missing.

After Bob approves a drawing, in this app:
1. `npm run sync-art -- --refresh` (or `studio sync-art dobranoc`); the first time the slug is new, so point the
   scenario at it and `npm run scenarios` copies it from the mirror into `tools/art/src` (as with `domek-dla-ptakow`).
2. In the scenario file: `art.library` = the new slug, `art.version` = the approved version, remove `art.stand_in`;
   replace the stand-in slug where a step uses it (`marmot/cuddle` tuck `target: "squirrel"`, `snowyowl/eyes` hide
   answer `owl`), move the entry from `assets.missing` to `assets.have`.
3. Anchors in `src/art/anchors.ts` (nose, body box for the blanket, lap, pivots of tail/arms, wave), measured with
   `node tools/art/pose.mjs <slug>`.
4. Screen-reader names in `content/picture-names.json`, then `npm run scenarios`, `npm run check`, jest.
5. Choose 1-2 polished variants and add the animal to the next release set (`content/release-*.json`, Bob decides).

## Companions and homes for the new draft animals (ordered 2026-12-19, waiting for Bob)

The draft animals swan, alpaca and beaver (2026-12-19) already play with their own published library drawings
(`labedz` v1, `alpaka` v3, `bobr` v4). Ordered through the engine queue for later variants, each now in Bob's
"To review" queue: `labedziatko` grey cygnet (asset 871), `alpaka-maluch` baby alpaca (asset 872), `zeremie` beaver
lodge (asset 873). Briefs: `tools/art/orders/2026-12-19-new-animals.json`. That order used the last 3 of the day's
10 queue slots. After approval, follow steps 1-5 above (a companion goes into a `match` pair or a `scene.home`).
