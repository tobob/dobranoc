# Dobranoc, zwierzątka (Goodnight, little animals) — concept

> **Status: DRAFT for Bob's review (2026-12-08).** Nothing here is approved. All pl/en texts are proposals. Bob
> accepted the app plan on 2026-12-08 (ritual, flow of the evening, animals, no monetization, own animation engine
> ported from the videos). This document breaks it down into screens, lines, drawings and sound.
> A prototype of one scene (“Edyta under the blanket”) is in `src/scenes/edyta-blanket/`.

Contents: [1. The idea](#1-the-idea) · [1a. Mood](#1a-mood--feel) · [2. The evening, screen by screen](#2-the-evening-screen-by-screen) ·
[3. Lines for the child pl/en](#3-lines-for-the-child-pl--en) · [4. Voices for the pipeline](#4-recording-list-for-the-voice-pipeline) ·
[5. Drawings and animations](#5-drawings-and-animations) · [6. Music](#6-lullaby-and-sound) · [7. Parent settings](#7-parent-settings) ·
[8. Privacy and stores](#8-privacy-and-stores--checklist) · [9. MVP and later](#9-mvp-and-later) ·
[10. Engine](#10-animation-engine) · [11. Questions for Bob](#11-questions-for-bob)

---

## 1. The idea

A calm bedtime ritual for children aged 2–6, lasting 5–10 minutes. Mr Owl (Pan Sowa) wakes up at sunset and asks the
child to help put the animals to bed. Each animal has one simple activity and one true fact about how it sleeps. After
each one, the world gets a little darker. At the end there is sheep counting with Edyta, a lullaby played by the stars,
and the app itself “falls asleep”.

- **This is not a quiz.** No points, rewards, streaks, “come back tomorrow”, or timers. Nothing can be done wrong.
- **Learning, quietly:** counting (bees, sheep), colors (Edyta’s blanket), animals and what they do at night.
- **Always a calm ending** (manifesto: no tricks). The evening has an end, with no “again?”.
- **Free, with no monetization at all** (Bob’s decision). It is allowed to say so in public texts (“free”, “no ads and
  no in-app purchases”; Bob 2026-12-09, replaces the earlier ban from BRAND §3).
- **Offline, no permissions,** no ads, analytics, tracking or crash reporting. The child’s data stays on the device
  (we only store settings and the date of the last evening, locally).
- **17 languages,** voices pre-recorded in the studio’s voice pipeline (no on-device TTS).
- **Movement and characters as on the channel:** our own engine ported from the videos (Skia + Reanimated), the same
  drawings from the Pastelki library.

Audience: a child in bed, with a parent next to them, with the screen dimmed. Everything can be done without reading,
with one finger, by tapping or dragging (both work). Touch targets at least 2 × 2 cm.

## 1a. Mood / Feel

Direction from Bob (2026-12-08): **like touching a cloud, like being inside a cloud** — very calm and pleasant to
the eye. Rules for every scene (in code: `src/feel/`):

- **Translucency:** milky, matte layers (clouds, mist over the horizon, “frosted” blanket tiles, the speech bubble),
  soft blur (Skia `BlurMask` on individual shapes). No hard edges or outlines wherever possible: hills, clouds, light
  and props have no ink outline (the blanket has only a faint 30% outline).
- **Gradients everywhere:** the sky is three pastel stops that slowly drift (the gradient direction shifts over a
  23 s cycle, the center breathes toward `rose.tint`); radial glows for the sun, moon and touch; a soft vignette
  in `ink.deep`. Only brand tokens (and mixes of them), low contrast, no pure black or white.
  Dusk: `plum.soft` → `rose.soft` → `peach.soft`; night: `ink.soft` → `plum.soft` → `sky.soft`.
- **Breathing surroundings:** clouds swell and shrink, glows and mist pulse slightly, the sky tint drifts — on
  long sine waves of 4–8 s, **in time with the characters’ breathing** from the engine: `worldBreath` has a period of
  2× Edyta’s breath (≈ 5–7 s), so every second inhale of Edyta lands on the peak of the world’s “inhale”. Nothing
  fast or bouncy; springs are heavily damped (blanket: damping ≈ 0.87, under 1% overshoot).
- **Sun rays at the start of the evening:** a few soft shafts of light (a wedge with a gradient, blurred, `screen`
  blending), golden turning into the pastel dusk; the sun slowly hides behind the hill and the rays fade. Then
  **moonlight** in the same soft way (cool `plum.tint`). Tiny dust motes float slowly in the rays (`motes`
  particles). **Prototype state:** the sun, glow, clouds, mist, stars, moon and motes work; the ray shafts are in the
  code but are hardly visible in screenshots (a light wedge on a light sky) — to be tuned (maybe a shader instead of
  wedges).
- **Soft response to touch:** a warm glow spreads out where the finger is and a small cloud opens (1.4 s), with very
  light haptics (iOS `selection` / `impact Soft`, Android `performAndroidHapticsAsync`). No confetti bursts — the
  sparkles when tucking in remain only as a few quiet twinkles (to be decided, question 12).
- **Characters unchanged:** Edyta and the other animals look and move exactly as on the channel (ink outline 4,
  flat fills — BRAND §9). The softness applies to the surroundings, light, props and interface. This is a deliberate
  departure from BRAND §9 (“no gradients or blur”) for this app’s backgrounds — to be confirmed by Bob (question 12).
- **Performance (60 fps on a mid-range phone):** zero full-screen `BackdropFilter`; one `BlurMask` per shape
  (4 clouds, 8 rays, the sun, the hills); paths computed once per window size; only gradients, opacities and
  transforms change per frame. If a weak Android drops frames: clouds and rays as a single shader (`RuntimeEffect`)
  instead of several blurred shapes.
- **Sources of techniques:** Skia tutorials (blurred cards, glow, gradients) —
  https://shopify.github.io/react-native-skia/docs/tutorials, `enzomanuelmangano/demos`, “Make it Animated”.
  The prototype **did not copy any code** from these sources (everything written from scratch on the Skia API); if we
  ever port something, only under MIT/Apache and with the author credited in the file and in the README.

## 2. The evening, screen by screen

The screen adapts to the window (iOS 27 has resizable windows, iPad, rotation). Nothing plays by itself before the
first touch. Every transition is a slow fade (about 1.2 s), nothing flashes.

| # | Screen | What you see | What the child does | What happens |
|---|---|---|---|---|
| 0 | **Sunset** | The meadow from the channel in warm sunset light, the sun low, Mr Owl asleep in the tree hollow. A soft glow around the Owl (a hint, breathes slowly). | Taps the Owl. | The Owl opens his eyes and stretches his wings. The first sound only now (1.2 s fade-in). |
| 1 | **Mr Owl asks for help** | The Owl on a branch, the sun setting behind the hill. | Listens; a tap on the Owl moves things on (by itself after 6 s). | Owl: greeting, “the sun is going to sleep”, “will you help me?”. The sky turns to dusk. |
| 2 | **My evening** (optional, enabled by the parent) | Four large picture cards: bath, pyjamas, brushing teeth, potty/toilet (the parent chooses which). | Taps a card when it is already done. | The card gently flips and gets a ✓ mark (not a reward). The Owl names the activity. Moves on when all are ticked or on a tap on the Owl (“we’ll do it later”). No rushing. |
| 3 | **Putting the animals to sleep** (4 short / 6 long) | An animal on the meadow or at its home; after each one the sky darkens a step (the ink veil grows) and another star appears. | One simple activity (table below). | A fact about the animal’s sleep, a yawn, “goodnight”, the animal falls asleep (eyes ‿) and stays on the meadow until the end of the evening. |
| 4 | **Counting sheep with Edyta** (5 short / 10 long) | Edyta lies under her blanket, a fence on the hill, sheep waiting. | Taps a sheep (or drags it over the fence). | The sheep jumps the fence, a voice counts. Each next one slower and quieter (animation tempo ×0.9, volume −1.5 dB per step). |
| 5 | **The stars play a lullaby** | Dark sky, 7–8 stars. | Taps the stars in any order. | Each star plays **the next note of the melody** (not its own fixed one), so the same lullaby always comes out. After the last star the screen darkens and the lullaby plays for 1–3 min (a setting). |
| 6 | **The app falls asleep** | The sleeping moon from the channel, all the animals asleep, fireflies. | Nothing required. | “Goodnight. Sweet dreams.” The music fades, the screen goes almost black. With the lock until morning: the next opening shows the sleeping moon and a quiet “shh…”, until the morning hour or until the parental gate. |

Order of the animals: different every evening (seed = date, so the same evening looks the same after reopening).
Mr Owl is always last among the animals, because he stays on watch.

### 2a. The animals (MVP)

| Animal | Drawing | Child’s activity | Fact (verified, in simple words) | Learning |
|---|---|---|---|---|
| **Edyta the sheep** — “Edyta under the blanket” (**prototype**) | `sheep` v2 | Picks one of 3 blankets (pink, blue, yellow), Edyta names the color; drags the blanket onto Edyta (or taps the blanket). Springy snap-in and a light vibration. | Sheep sleep close together, in a flock. That way they are warmer and safer. | colors |
| **Hedgehog** | `hedgehog` v4 → sleeping ball `HOG_BALL` from the episode “Winter sleep” (“Sen zimowy”) | Strokes its back with a finger (a few strokes); the hedgehog curls into a ball in a nest of leaves. | Hedgehogs sleep all winter, until spring. | seasons |
| **Bob’s bees** (from the Bob the pheasant episodes) | `bee` v4, `beehive` v1 | Leads the bees one by one to the hive (tap or drag), a voice counts 1…3 (short) / 1…5 (long). The little wings buzz (engine: `buzz`). | At night bees rest in the hive, snuggled up together. | counting |
| **Squirrel** | `squirrel` v4, `orzech-laskowy` (hazelnut) / `acorn` v3, `tree` | Drags a nut to a hiding place under the moss; the squirrel hops into the nest in the tree and falls asleep, wrapped in its tail. | Squirrels hide nuts for winter. They sleep in a nest of twigs, covered by a fluffy tail. | animals |
| **Mr Owl** | `owl` v4 | Taps the Owl: the Owl blinks, turns his head, spreads his wings. He does not fall asleep. | Owls do not sleep at night. They sleep in the day and stay awake at night. | day/night |

After every animal: a yawn (the mouth opens round, the head tilts slightly back), drooping eyelids (the `sleepy`
expression), closed eyes ‿, a “goodnight” from the animal and from the Owl, a step darker in the sky, one new star.

A note on the facts: “Owls watch over the forest” is a fairy-tale frame. The truth we state: owls are active at
night. We do not mention hunting (mice), to keep it gentle. The facts are to be checked by Bob before the voices are
recorded (manifesto: “Wise and true”).

## 3. Lines for the child (pl / en)

Rules: very short (Edyta 3–8 words as in `personas.json`), warm, no commands (“click!”), no questions with
pressure, no forms that depend on the child’s gender (instead of “you did it” in the masculine/feminine — “it’s
done”). The vocative in Polish where natural (“Dobranoc, Edyto”). The name Edyta stays Edyta in all languages
(transliteration in uk/ja/zh per `personas.json`). **All of this is a DRAFT.**

ID = recording file name (`assets/voice/<lang>/<id>.m4a`) and the i18n key.

### Mr Owl (voice `sowa-michael`, the Owl’s default voice since 2026-11-30)

| ID | pl | en |
|---|---|---|
| `sowa.hello` | Uuu-hu! Dobry wieczór! | Hoo-hoo! Good evening! |
| `sowa.sunset` | Słońce idzie spać. Zwierzątka też są śpiące. | The sun is going to bed. The animals are sleepy too. |
| `sowa.help` | Pomożesz mi utulić je do snu? | Will you help me tuck them in? |
| `sowa.myEvening` | Najpierw twój wieczór. Co już jest gotowe? | First, your evening. What's done already? |
| `sowa.bath` | Kąpiel — gotowe. | Bath time — done. |
| `sowa.pyjamas` | Piżamka — gotowe. | Pyjamas — done. |
| `sowa.teeth` | Ząbki umyte. | Teeth brushed. |
| `sowa.toilet` | Siusiu — gotowe. | Potty — done. |
| `sowa.later` | Dokończymy później. Chodźmy do zwierzątek. | We'll finish later. Let's go to the animals. |
| `sowa.next` | Kto jeszcze jest śpiący? | Who else is sleepy? |
| `sowa.night.edyta` | Dobranoc, Edyto. | Goodnight, Edyta. |
| `sowa.night.hedgehog` | Dobranoc, jeżyku. | Goodnight, little hedgehog. |
| `sowa.night.bees` | Dobranoc, pszczółki. | Goodnight, little bees. |
| `sowa.night.squirrel` | Dobranoc, wiewiórko. | Goodnight, squirrel. |
| `sowa.awake` | A ja nie śpię. Sowy w nocy czuwają. | I stay awake. Owls are up at night. |
| `sowa.watch` | Popilnuję lasu. Możesz spać spokojnie. | I'll watch over the forest. You can sleep tight. |
| `sowa.stars` | Dotknij gwiazdek. Zagrają kołysankę. | Touch the stars. They'll play a lullaby. |
| `sowa.end` | Dobranoc. Kolorowych snów. | Goodnight. Sweet dreams. |
| `sowa.shh` | Ćśś… Wszyscy już śpią. Do rana! | Shh… Everyone's asleep. See you in the morning! |

### Edyta the sheep

| ID | pl | en |
|---|---|---|
| `edyta.sleepy` | Beee… Jestem śpiąca. | Baaa… I'm sleepy. |
| `edyta.which` | Jaki kocyk dziś wybierzemy? | Which blanket shall we pick tonight? |
| `edyta.color.pink` | Ooo! Różowy! | Ooh! Pink! |
| `edyta.color.blue` | Ooo! Niebieski! | Ooh! Blue! |
| `edyta.color.yellow` | Ooo! Żółty! | Ooh! Yellow! |
| `edyta.cover` | Przykryjesz mnie? | Will you tuck me in? |
| `edyta.fact` | Owce śpią blisko siebie. Tak jest cieplej. | Sheep sleep close together. It's warmer that way. |
| `edyta.yawn` | (ziewnięcie, bez słów) | (a yawn, no words) |
| `edyta.goodnight` | Dobranoc… | Goodnight… |
| `edyta.count` | Policzymy owieczki? | Shall we count the sheep? |
| `count.f.1` … `count.f.10` | jedna, dwie, trzy, cztery, pięć, sześć, siedem, osiem, dziewięć, dziesięć | one, two, three, four, five, six, seven, eight, nine, ten |

`count.f.*` in pl uses the feminine form (owieczki, pszczółki). Record calmly, with an exhale; the app adds pauses
and lowers the volume of successive numbers.

The prototype shows a placeholder in the speech bubble (“Różowy!” (Pink!), “Dobranoc…” (Goodnight…)) instead of a
voice — in the release there is no bubble (the child does not read), only the voice remains.

### Hedgehog, bees, squirrel

| ID | pl | en |
|---|---|---|
| `hedgehog.stroke` | Pogłaszczesz mnie? | Will you stroke my back? |
| `hedgehog.nice` | Mmm… jak miło. | Mmm… that's nice. |
| `hedgehog.fact` | Jeże śpią całą zimę, aż do wiosny. | Hedgehogs sleep all winter, until spring. |
| `hedgehog.goodnight` | Dobranoc… do wiosny! | Goodnight… see you in spring! |
| `bees.home` | Bzz… Pszczółki wracają do ula. | Bzz… The bees are going home. |
| `bees.fact` | W nocy pszczoły odpoczywają w ulu. | At night bees rest in their hive. |
| `bees.goodnight` | Bzz… dobranoc. | Bzz… goodnight. |
| `squirrel.nut` | Schowam orzeszek na później. | I'll hide my nut for later. |
| `squirrel.fact` | Wiewiórki chowają orzechy na zimę. | Squirrels hide nuts for winter. |
| `squirrel.nest` | Mam ciepłe gniazdko. I puszysty ogon. | I have a warm nest. And a fluffy tail. |
| `squirrel.goodnight` | Dobranoc! | Goodnight! |

The hedgehog’s and squirrel’s voices: to be settled with the pipeline (question 3). The hedgehog already has a
character in `personas.json`.

## 4. Recording list for the voice pipeline

- **Lines:** all IDs from §3 — Owl 19, Edyta 9 + 10 numerals, hedgehog 4, bees 3, squirrel 4 = **49 recordings
  per language**, plus yawns and “mmm” as wordless sounds (1 set per character, shared across languages).
- **Languages (17):** pl en de es fr it pt nl sv tr ja zh uk cs sk ro hu.
- **Process (as for the channel, Bob’s decisions 2026-11-25 / 2026-12-01):**
  1. Bob approves the pl + en texts from this document (only then).
  2. Translating the texts into 15 languages → automatic translation gate (`by: "auto-gate"`); Bob reviews pl and en himself.
  3. Voices: pl + en first, the other 15 in the overnight queue. A character always has the same voice in all languages.
  4. Each recording → `.m4a` (AAC, mono, 44.1 kHz), voice at −18 LUFS, plus a lip track (`lipsync.py`, one
     base36 digit per frame) that the engine can already read (`engine/face.ts` `lipsAt`).
- **Job file:** `docs/voice-lines.json` (to be generated from this table after approval; format as in
  `kolorowanki/tools/voice`).
- **Numerals:** in de/fr/es/it/pt/ro/cs/sk/uk the numeral “one” depends on grammatical gender — the translator gets
  the context “little sheep / little bees”.
- **Second language (a setting):** the animal says “goodnight” once more in a second language → only the lines
  `*.goodnight` and `sowa.end` are needed in all 17 languages (they are already on the list).

## 5. Drawings and animations

Drawings come from the Pastelki library (`/api/library`, MIT) and are converted by the `tools/art/rig.mjs` script
into a rig for the engine (the same `pk-*` parts, the same drawing order). New drawings are commissioned in Pastelki
(studio rule: we do not draw separately in the app), and drawings made for a scene’s needs go to the library queue for
Bob’s review.

### From the library (already available)

| What | Slug (version) | Parts to animate | Notes |
|---|---|---|---|
| Edyta | `sheep` v2 | head, eyes l/r + highlights, mouth (smile), front/back legs | **used in the prototype**, identical to the channel’s `_mascots/sheep.svg` |
| Hedgehog | `hedgehog` v4 | to be checked | |
| Bee | `bee` v4 | wings as `pk-arm-*` (the `buzz` buzzing is in the engine) | |
| Beehive | `beehive` v1 | — | |
| Squirrel | `squirrel` v4 | tail `pk-tail`? to be checked | |
| Mr Owl | `owl` v4 | wings `pk-arm-*`, head, eyes | bird: no smile (STYLE.md) |
| Nut | `orzech-laskowy` (hazelnut), `acorn` v3 | — | |
| Tree, nest | `tree`, `nest`, `domek-na-drzewie` (treehouse) | — | the Owl’s hollow / the squirrel’s nest |
| Moon, star | `moon` v3, `star` v1 | — | the scene also uses the moon and stars from the channel (below) |
| My evening | `pizama` (pyjamas), `toothbrush`, `nocnik` (potty) | — | no bathtub — **to be commissioned** |
| Bed, pillow, teddy | `bed`, `pillow`, `teddy` | — | final screen (optional) |
| Sheep for counting | `lamb` (or a smaller `sheep`) | legs | to be decided: are the sheep Edyta’s flock or lambs (question 5) |

### From the channel (drawings in scene code, ported to the app)

| What | Source | Where |
|---|---|---|
| Meadow from the banner (sky, two hills) | BRAND §11, `MEADOW` in `src/constants/ui.ts` | background of every scene (`src/feel/DuskMeadow.tsx`), hills without outline, with a gradient |
| Sleeping moon (crescent with a smile) | `bobSenZimowy.ts` `MOON` | **in the prototype** |
| Still stars | `bobSenZimowy.ts` `STARS` | in the prototype replaced by soft points of light (Mood) |
| Hedgehog curled in a ball, asleep | `bobSenZimowy.ts` `HOG_BALL` | hedgehog scene |
| Tufts of grass in the wind | the `gustAt` gust rhythm from the windy episodes | **in the prototype** |
| Sky, clouds, rays, mist, vignette, touch glow | new, `src/feel/` (Mood §1a) | **in the prototype** |

### New drawings (to be commissioned in Pastelki / for the library queue)

- **Blanket** in 3 colors (rose, sky, sun), folded and unfolded — in the prototype drawn in code in the library’s
  style (`src/scenes/edyta-blanket/blanket.tsx`), to be moved into the library.
- A bathtub (My evening), a fence (counting sheep), a leaf nest for the hedgehog, a hiding place under the moss for the
  nut, a firefly (as a drawing; currently it is a particle).
- Sunset: the sun low over the hill (is there a `sun` in the library?), a tree hollow for the Owl.

### Animations (engine from the videos)

| Animation | State |
|---|---|
| Life at rest: breathing, blinks (sometimes double), glances to the side, weight shifts, head and tail sway | **ported** (`lifeIdle`, `blinkAt`, `glanceAt`) |
| Expressions: joy ^^, surprise, thoughtfulness, sleepiness, sadness, dizziness | **ported** (`applyMood`, joy arcs); in the prototype: joy, sleepiness |
| Closed eyes in sleep ‿ | **new** in the app (`sleepArc`), modeled on the channel’s drawings of sleeping animals |
| Open mouth (speech, yawn) + tongue | **ported** (`openMouth`); yawn in the prototype |
| Speech synchronized with the voice | the `lipsAt` function exists, waiting for the recordings |
| Gaze follows an object | **ported** (`gazeTo`) — Edyta looks at the blankets and at the blanket being dragged |
| Wings: buzzing, fluttering, waving | **ported** (`wingBeat`, `WINGS`) — unused in the prototype |
| Wind: gusts for the grass | **ported** (`gustAt`, `flutterAt`) |
| Particles: sparkles, notes | **ported**; **new**: fireflies |
| Motion curves (`ease`, spring) | **ported** |

## 6. Lullaby and sound

- **Our own music only** (Pastelki Music / `frontend/src/video/music`) or clearly licensed (CC0 / a custom license
  with a contract). **No known melodies** — including folk lullabies such as “Twinkle Twinkle” / “Ah vous
  dirai-je”, “Brahms”, “Aaa, kotki dwa” (“Lullaby, two kittens”) (some are in the public domain, but every
  arrangement may be protected, and a recognizable melody does not suit “our” lullaby).
- MVP: **2 lullabies** of about 3 min (a seamless 60–90 s loop), 62–72 BPM, music box/celesta + a soft pad, no
  percussion. The melody starts with the 8 notes played by the stars (screen 5) — the child “builds” the beginning of
  the lullaby.
- Stars: 8 single notes in the same timbre as the melody (files `star-1…8.m4a`), in a pentatonic scale.
- Evening ambience: a quiet soundscape (crickets, wind in the grass) — our own recording or synthesis, no audible
  loops.
- Effects: yawn, “mmm”, buzzing, rustling leaves, a soft “pop” when the blanket fits.
- Levels (BRAND §13): music about −21 dBFS RMS, ≤ 0.12 under the voice, voice −18 LUFS; everything through a limiter;
  successive numbers and the last minutes of the lullaby get quieter and quieter, a 20 s fade-out at the end.
- `expo-audio` with `microphonePermission: false`; sound respects the mute switch. The lullaby with a locked
  screen — question 6.

## 7. Parent settings

Behind the parental gate (the same as in Kolorowanki and Pasujki: hold for 3 s, then a multiplication written out in
words). Entry: a small button in the corner (in the prototype: three dots in the top left corner).

| Setting | Values | Default |
|---|---|---|
| Length of the evening | short (~5 min: 4 animals, 5 sheep, 1 min lullaby) / long (~10 min: 6 animals, 10 sheep, 3 min) | short |
| My evening | off / on + choice of cards (bath, pyjamas, teeth, toilet) | off |
| Lullaby | 1 of 2 (MVP), “alternating” | alternating |
| App language | as on the device / one of 17, with a tip for parents: pick another language so the child slowly gets used to new words (Bob, r43, 2026-12-16) | as on the device; a device language the app lacks → English |
| Second language | off / one of 17 — the animals’ and the Owl’s “goodnight” once more in the second language | off |
| Lock until morning | off / on + morning hour (6:00, 6:30, 7:00, 7:30) | off |
| Vibrations | on / off | on |
| About, privacy, licenses, source code | text pages (external links only here) | — |

Motion: the app respects the system “Reduce Motion” (weaker character life, no particles). Settings are stored
locally (`expo-sqlite/kv-store`, as in Kolorowanki).

## 8. Privacy and stores — checklist

- [ ] Zero network requests (check with a proxy on the release build), all assets in the bundle.
- [ ] No SDKs for: ads, analytics (including expo-observe, PostHog, `PerformanceObserver` for analytics), crash
      reporting (Sentry, Bugsnag, Firebase), attribution, RevenueCat, IAP.
- [ ] No permissions: microphone (`expo-audio` `microphonePermission: false`), location, camera, photos,
      notifications. Android: `blockedPermissions` in `app.json` (already there, including `VIBRATE` — haptics on
      Android go through `performAndroidHapticsAsync`, which does not need it) and `AD_ID`.
- [ ] iOS Privacy Manifest: `NSPrivacyTracking: false`, no collected data, only the API reasons required by the
      libraries (UserDefaults CA92.1 — check the report after the build).
- [ ] App Store: category **Kids, age band 5 and under** (question 7), App Privacy “Data Not Collected”, privacy
      policy at a URL (the app’s site), a parental gate before every link and the settings.
- [ ] Google Play: the **Families** program, age groups “up to 5” (+ possibly 6–8), Data safety “no collection and
      sharing”, IARC, compliance with the Families policy (no unapproved SDKs).
- [ ] A new Google Play account requires verification and 12 testers × 14 days (see `docs/GOOGLE_PLAY_TESTERS.md`) —
      to be planned early.
- [ ] Store descriptions per BRAND §3: calm, concrete (“free” / “no purchases” are allowed, Bob 2026-12-09), the last
      line = a link to the code (public MIT repo). Contact details for App Review only in App Store Connect, never
      in `store.config.json`.
- [ ] Synthesized voices — say so in the description (BRAND §3), AI helps, a human approves.
- [ ] Accessibility: VoiceOver labels on buttons (present in the prototype), targets ≥ 2 cm, nothing conveyed by color
      alone or sound alone.
- [ ] The lists from `studio/docs/RELEASE_CHECKLIST.md` and `STORE_REVIEW_LESSONS.md` before the first build.

## 9. MVP and later

**MVP (version 1.0):** screens 0–6, animals: Edyta, hedgehog, bees, squirrel, Mr Owl (5; “long” = the same ones
with longer activities, or we wait for a 6th animal — question 4), My evening, 2 lullabies, the settings from §7,
17 languages (voices), lock until morning.

**Later:**
- seasonal animals: in winter a snowman / bullfinches from the winter episodes, in autumn a hedgehog gathering leaves,
  in spring birds in a nest, in summer fireflies and a little frog; Bob the pheasant as a guest;
- more lullabies and soundscapes (rain, sea), chosen by the child from 2 pictures;
- more blanket colors (green, purple) and patterns (dots, stars);
- a “journey” through the seasons (the scenery changes with the device’s calendar, offline);
- a “Goodnight” widget / shortcut for the parent; a “lullaby only” mode;
- iPad: larger scenes with several animals at once; an Android version after the account is verified.

## 10. Animation engine

A port of the engine from the videos (`pastelki/frontend/src/video`) into `src/engine/` — details in the README and in
the file comments:

- `seeded.ts`, `ease.ts` — 1:1;
- `face.ts` — 1:1 (+ `sleepArc`);
- `life.ts` — `Parts`, `Pose`, `blinkAt`, `lifeIdle`, `gustAt`, `flutterAt`, `WINGS` (no timeline: the scene supplies
  the “rest”);
- `particles.ts` + `ParticleLayer.tsx` — the channel’s emitter and particle model (`sparkles`, `notes`) + `fireflies`,
  `motes`; drawn as soft discs (the channel’s sparkle/note shapes not yet);
- `rig.ts` + `Character.tsx` — drawing a library image with `pk-*` parts in Skia (instead of the channel’s DOM SVG):
  `partTransform`, `wingBeat`, `eyeShift`, eye arcs, opening mouths;
- `tools/art/rig.mjs` — library SVG → rig (TypeScript);
- `acting.ts` (2026-12-08) — character acting per the channel’s `LAYER_ANIMS`: a `walk` transition (legs), `hop` (no
  legs) or flight (wings) on entry and exit, a joyful bounce, a curious head tilt, “hmm” (thinking), a yawn with the
  head tilted back, slow eyelids, a drooping head and slow breathing in sleep. Principles: anticipation, follow-through
  and gentle squash/stretch (at most 7%), heavily damped springs. An image without parts moves as a whole.
  `life.ts` gained body weight shifts, the head following the gaze, a lazy tail, a wing flutter and breathing in
  sleep. The drawing does not change: only transforms and the `pk-*` parts move.
- `lids.ts` (2026-12-08, Bob: “a blink must not squash the eye”) — real eyelids: a flat shape in the face/fur color
  (the last filled shape under the center of the eye), clipped to the eye shape (Skia clip), with a rounded
  lower edge and an ink line on it; a closed eye is a soft arc ‿. The blink is slow (0.13 s down, 0.2 s up),
  sleepy lids droop and tremble, a yawn squeezes the eyes shut with the lids.
- New parts (added by the library agent, the converter and engine already support them): `pk-ear-l`/`pk-ear-r` (ears
  twitch, perk up with attention, droop when sleepy and bounce with a delay), `pk-beak-top`/`pk-beak-bottom` or
  `pk-beak` (the beak opens on a hinge at the base when speaking and yawning), `pk-arm-l-tip`/`pk-arm-r-tip` (wing
  tips inside the wing group, following the beat with a delay). Mr Owl flies in bursts of three wing beats
  and glides; the body sways opposite to the wings.

Not ported (not needed in the app, or for later): the timeline, camera and transitions, text overlays, editing,
video export; the “dizzy” spirals are in `face.ts` but not drawn.

## 11. Questions for Bob

1. **The pl/en texts from §3** — tone, length, should the Owl say “Uuu-hu!” (en “Hoo-hoo!”)? Is “Siusiu — gotowe”
   (“Potty — done”) OK, or do you prefer “Toaleta — gotowe” (“Toilet — done”)?
2. **The facts from §2a** to be confirmed, especially the “owls watch over the forest” frame (fairy-tale) and bees
   “snuggled up together”.
3. **The hedgehog’s and squirrel’s voices** — which voice from the pipeline? Edyta and the Owl as on the channel?
4. **A sixth animal** for the “long” version — proposals: Bob the pheasant (a guest, “I’m not going to sleep at all!
   …yawn”), a little frog, a field mouse. Is 5 enough to start?
5. **Sheep for counting** — Edyta’s flock (`sheep`, smaller) or lambs (`lamb`)?
6. **The lullaby with a locked screen** — keep playing in the background (background audio mode, which has to be
   justified in review) or keep the screen on and heavily dimmed until the end of the lullaby?
7. **The Kids category** — the band “5 and under” (2–6 falls on the border), or “6–8”?
8. **Lock until morning** — unlock only through the parental gate, or also automatically at the morning hour?
9. **Icon and store name** — “Dobranoc, zwierzątka” in pl; the name in en (“Goodnight, Animals”?) and in other
   languages translated or shared? Icon: Edyta under the blanket with the moon?
10. **The app’s site and privacy policy** — as with Kolorowanki (a separate repo `tobob/dobranoc-site` on GitHub
    Pages)?
11. **The blanket in the library** — should the blanket drawing from the prototype go to the library queue (with
    color versions)?
12. **Mood vs BRAND** — soft gradients, blur and no outlines in the background break BRAND §9 (illustrations without
    gradients and blur). Is this an exception only for this app (surroundings and UI), with the characters staying as
    on the channel? And should we keep a few quiet sparkles when tucking in with the blanket, or only the glow?
