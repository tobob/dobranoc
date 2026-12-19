# Dobranoc, zwierzątka (Goodnight, little animals) — app card

Studio file: read it before you start work on the app, and after every significant change add a line to **History**.

| | |
|---|---|
| Slug / folder | `dobranoc` · `studio/apps/dobranoc` |
| iOS bundle ID | `com.tobob.dobranoc` |
| Android package | `com.tobob.dobranoc` |
| EAS | account `tobobu`, projectId in `app.json` → `extra.eas.projectId` (`studio link dobranoc`) |
| Repo | `github.com/tobob/dobranoc` (public, MIT) |
| Created | 2026-12-08 |

## What it does

A calm bedtime ritual (5–10 min) for children aged 2–6: Pan Sowa (Mr Owl) asks for help putting the animals to bed, counting sheep with Edyta, a lullaby made of stars, the app "falls asleep". Fully offline, no permissions, no monetisation (Bob's decision, 2026-12-08). Concept and all lines: `docs/CONCEPT.md` (DRAFT awaiting Bob's approval).

## Architecture and pitfalls

- `src/engine/` — a port of the animation engine from the Pastelki videos (Skia 3, previously 2.14, + Reanimated 4 worklets): breathing, blinks, faces, mouths, particles, wind, wings. Rule: keep the numbers in line with `pastelki/frontend/src/video` (the comment at the top of each file says where they come from).
- Characters: library pictures → `tools/art/rig.mjs` → `src/art/rigs/*.ts` (generated, do not edit). Source: `tools/art/src/<slug>.svg` + the version in `SOURCES`.
- Prototype scene: `src/scenes/edyta-blanket/`; the "inside a little cloud" mood (Bob 2026-12-08): `src/feel/` (DuskMeadow, TouchGlow). Layout is computed from the window size (iOS 27).
- Skia 2.14 pitfalls: `createPicture` in a (UI) worklet crashed on canvas methods → particles are a pool of `<Circle>`s; `SkPath` is immutable (build with `Skia.PathBuilder`); `useFrameCallback().timeSinceFirstFrame` resets on re-registration — count the clock from `f.timestamp`.
- Metro with `CI=1` does not reload files — run it without CI when working.
- No permissions; Android `blockedPermissions` (VIBRATE too — haptics go through `performAndroidHapticsAsync`).
- The files `Particles.tsx` and `particles.ts` collided on macOS (case-insensitive file system) → the component is called `ParticleLayer.tsx`.
- DEV: `xcrun simctl launch <udid> com.tobob.dobranoc -dobranocAuto full -AppleLanguages "(pl)"` plays the scene by itself (screenshots). simctl's `openurl` shows the system "Open in…?" prompt, which stays until the simulator is restarted.

## Stores

- **iOS:** not released; App Store Connect: https://appstoreconnect.apple.com/apps/6845745393 (ascAppId 6845745393, EAS `@tobobu/dobranoc`). **First release: `studio release dobranoc ios --version 1.0.0`** (Bob 2026-12-10: the first version is 1.0.0; without the flag studio would bump it to 1.0.1). 1.0 with speech bubbles (no voices), Kids "5 and under" ("5 i mniej"), "Dobranoc" under the icon (`plugins/with-icon-name.js`), the full name in the store.
- **Android:** not released

## History

- 2026-12-08: created (`studio new`), concept `docs/CONCEPT.md` (draft), prototype scene "Edyta pod kocykiem" (Edyta under her blanket) with the animation engine ported from the videos.
- 2026-12-10: pre-1.0 review → `docs/REVIEW-1.0.md` (BLOCKER / SHOULD / LATER). Store drafts: `store.config.json` (pl, en-US, en-GB, a note for App Review with the Kids 1.3 section, no contact), `store/whats-new.json`, `store/privacy-policy.md` (to be put on `dobranoc-site`). Missing: the EAS project (`studio link`), `ascAppId`, the policy on the site, screenshots, the decision on voices.
- 2026-12-10: Bob's decisions for 1.0 (`docs/REVIEW-1.0.md`): speech bubbles, Kids 5 and under, the screen does not turn off during the evening (`expo-keep-awake`), first version 1.0.0 (`--version 1.0.0`), "Dobranoc" under the icon. Memory leak in a long session fixed (`src/engine/jsCall.ts`), sheep recalculated from measurements, content fixes from the frame review.
- 2026-12-10: App Store Connect prepared for 1.0.0 (Claude): App ID `com.tobob.dobranoc`, record 6845745393, names and subtitles pl/en-US/en-GB, Education + Entertainment, Kids 5 and under, Free in 174 countries excluding China, texts for version 1.0.0, a note for App Review (no contact), automatic release, 36 screenshots (`store/screenshots`, `tools/store/screenshots.mjs`); EAS project linked; privacy policy on dobranoc-site. Bob: declarations (list in `store/ASC-CHECKLIST.md`), build, TestFlight, recording (`store/app-preview-script.md`), submission.
- 2026-12-12 09:35 — version 1.0.0 → 1.0.0 (every store upload = a new version): An app left open overnight on the dimmed goodnight sky starts tonight's evening at sunset when it comes back the next day (after 6:00), instead of staying on yesterday's dark screen. Within the same evening it still carries on where it was.
- 2026-12-12 - Google Play: store materials in `store/play/` (texts pl-PL/en-US/en-GB, 512 icon and 1024×500 graphic from `tools/store/play-graphics.mjs`, 6 emulator screenshots each for pl/en, `console-answers.md` step by step). Emulator test (Release build): the whole evening in pl and en, the gate, the grown-ups' area, language, the Valley; fix: an empty grey circle in the Dolina Snów (Valley of Dreams) header.
- 2026-12-12 — Google Play: app created, declarations (PEGI 3, 5 and under, Families, Teacher Approved, no data), listing/graphics/screenshots via bin/play, build on the closed test (alpha, group testers-community@googlegroups.com, 178 countries) sent to Google for review.
- 2026-12-12 20:36 — version 1.0.0 → 1.0.1 (every store upload = a new version): Refreshed pictures and small improvements.
- 2026-12-16: the release set in 8 languages (+ de, es, fr, it, pt, nl; machine translations, no native review) speech bubbles only. Edyta was voiced by mistake (build 1.0.2) and removed the same day: Bob, 2026-12-16: no lines read by Edyta in Dobranoc. Store texts in `store.config.json` updated; Google Play listing texts (`store/play/`) and screenshots for the new languages not yet.
- 2026-12-16 10:08 — wersja 1.0.1 → 1.0.2 (każdy upload do sklepu = nowa wersja): Edyta the sheep now speaks aloud, and the stories are also in German, Spanish, French, Italian, Portuguese and Dutch. A prettier star lullaby. The goodnight sky now works with Reduce Motion on.
- 2026-12-16 10:09 — build ios (production) wysłany na EAS
- 2026-12-16 10:39 — wersja 1.0.2 → 1.0.3 (każdy upload do sklepu = nowa wersja): The stories are now also in German, Spanish, French, Italian, Portuguese and Dutch. A prettier star lullaby. The goodnight sky now works with Reduce Motion on.
- 2026-12-16 10:40 — build ios (production) wysłany na EAS
- 2026-12-16 - ASO pass on the store texts (Claude): new subtitles, keywords, winter promo texts and description hooks in all 12 App Store locales; Play short descriptions without "no ads"; Play listings for fr-CA, es-419, pt-PT; pt-PT localised for Portugal. Rationale, tags, custom pages and test plan: `docs/ASO.md`.
- 2026-12-17 10:55 — wersja 1.0.3 → 1.0.4 (każdy upload do sklepu = nowa wersja): In the grown-ups' area: a tip on gently getting your child used to another language.
- 2026-12-17 10:57 — build ios (production) wysłany na EAS
- 2026-12-17 11:08 — metadata:push 1.0.4 (bez apple.review)
- 2026-12-17 — 1.0.4 (5) wysłane do App Review przez Chrome/iris (zrzuty APP_IPHONE_DUO 12 języków; What's New z metadata:push); automatyczne wydanie po akceptacji.
- 2026-12-17 13:45 — 2026-12-17 - Google Play: tablet screenshots 7" and 10" (portrait, Android emulator, pl + en) pushed to all listings via the API (additive); audit, text/graphic proposals and production checklist in docs/PLAY_ASO.md (proposals not live, waiting for Bob).
- 2026-12-17 17:52 — sync-art: library mirror: /Users/bob/.cache/pastelki-library (updated 8.5 h ago) (następny build sklepowy dostarczy zmiany)
- 2026-12-17 17:59 — 2026-12-17 - Bob approved the 3rd variants: monkey/przytulanki, frog/oczka, grasshopper/cisza (pl/en texts as drafted in d90bf77).
- 2026-12-17 20:44 — 2026-12-17 - Review fixes (Claude): scenes match their words (variant scene field: home/branch perch from a step; hiding behind the stone), woodpecker closes its eye (rig), Valley hides stand-ins, giraffe szalik -> kocyk (memory migrated), marmot swistak v1 integrated, egg v5 synced; release-set text drafts for Bob listed in the report.
- 2026-12-17 21:43 — 2026-12-17 - Bob approved the 12 review text changes (pl/en as drafted in 002c2f6/ad5b3a0: whale.mama.1/.gn, squirrel.home.gn, bullfinch.red.1, kangaroo.torba.5, kangaroo.skoki.1/.5, hedgehog.leaves.9, snail.stroke.gn, firefly.daynight.gn, greattit.hole.gn, jellyfish.colors.6). v2 screenshot review (Claude): Bob on the meadow (no branch), marmot alone in its burrow with a hay heap, one dinosaur (v3 open eyes, approved), one koala, hedgehog's leaf flat under it, stars as hide-and-seek; all 5 remaining stand-ins replaced by their own drawings. New pl/en drafts for Bob: marmot.cuddle.*, bob.tail.5/.6.
- 2026-12-17 21:58 — 2026-12-17 - Bob pre-approved 2026-12-17, review after return: the v3 lines marmot.cuddle title (Ciepła norka / A warm burrow), marmot.cuddle.1, marmot.cuddle.3, marmot.cuddle.gn, bob.tail.5, bob.tail.6 (pl/en; de fr it es pt nl machine-translated for bob.tail). No new star-hint lines (the stars use the existing engine lines).
- 2026-12-17 22:19 — wersja 1.0.4 → 1.0.5 (każdy upload do sklepu = nowa wersja): Refreshed pictures and small improvements.
- 2026-12-17 22:23 — build all (production) wysłany na EAS
- 2026-12-17 22:46 — metadata:push 1.0.5 (bez apple.review)
- 2026-12-17 22:47 — 2026-12-17 - 1.0.5 (build 6) submitted to App Review: WAITING_FOR_REVIEW. 1.0.4 was already approved and live, nothing withdrawn. Review notes updated for the grown-ups links.
- 2026-12-19 - Grown-ups "Na naszej stronie" card: new row "Sprawdź aktualizacje" / "Check for updates" with the installed version ("Wersja 1.0.5"); tap = the same notice (store wording), then this app's store page (iOS apps.apple.com/app/id6845745393, Android play.google.com/store/apps/details?id=com.tobob.dobranoc). No network check, no popup, no update SDK. Bob pre-approved the feature 2026-12-18; texts to review: site.update, site.version, site.storeTitle, site.storeIos, site.storeAndroid (pl/en drafted, de es fr it pt nl machine-translated). Review notes (store.config.json) got one sentence about it.
- 2026-12-19 - Friday content drafts (Claude, all pl/en texts waiting for Bob, none in the release set): new animals swan (meadow), alpaca (farm), beaver (forest, asleep at dawn), 3 variants each, 10 new facts checked against Wikipedia; new variants whale/fale, woodpecker/dziupla, octopus/schowek. Ordered in Pastelki for review: labedziatko (871), alpaka-maluch (872), zeremie (873). Summary in docs/scenarios/{farm,forest,meadow,sea}.md.
- 2026-12-19 - Bob approved (form): the texts and facts of the 2026-12-19 content (all 10 facts; texts of whale/fale, octopus/schowek, alpaca/welna+stado, beaver/ogon+domek with the dawn framing) and put them in the release set, now 19 animals / 39 variants (de fr it es pt nl machine-translated). Still drafts: beaver/rodzina, woodpecker/dziupla (Bob: stay drafts), alpaca/nucenie and the swan's variants (no decision yet). Swan wing pivot fixed in anchors.ts; the swan stays out of the release until Bob sees the before/after renders.
- 2026-12-19 - Bob approved (second form): alpaca/nucenie and the swan's 3 variants (szyja, skrzydlo, maluchy, with the wing pivot fix) go into the release set, now 20 animals / 43 variants (de fr it es pt nl machine-translated). Still drafts: beaver/rodzina, woodpecker/dziupla.
- 2026-12-19 - Performance profile (agent, no code change). Bob's Galaxy Tab S6 Lite, local Release build arm64, owl/sunset scene idle: ≈ 21-24 fps (212-238 frames in 10 s), every frame "slow UI thread", frame time p50 129 ms (`dumpsys gfxinfo`); cold start to first frame (`am start -W`) median 1785 ms. Perfetto (argent): the main thread runs ≈ 35-40 ms of CPU per frame (Reanimated mappers plus the Skia scene recording on the UI thread), plus "RNSkia Present" and the Mali driver; colour-string parsing (`CSSColorParser::parse`, derived `interpolateColor` strings) ≈ 3 % of all samples. Experiment: passing the existing low-power `lite` flag to the meadow in the story and owl scenes (`StoryPlayer.tsx`, `SowaScene.tsx` pass none, so Android's automatic low-power mode does not thin the meadow there) gave 239-251 frames in 10 s (p50 101-125 ms), within noise and a visible change, so it was not committed. The real fix is architectural and needs a decision: draw the static layers (sky, hills, far clouds) once into an `SkPicture`/image per window size and night step, keep only a few per-frame transforms, and use Skia colours (`Float32Array`, `interpolateColors`) instead of CSS strings in per-frame props. Reanimated's `ANDROID_SYNCHRONOUSLY_UPDATE_UI_PROPS` was not enabled here: `Card.tsx` has an RN `Pressable` inside a dragged, transformed `Animated.View`, the case the Reanimated docs warn about.
