# Dobranoc, zwierzątka (Goodnight, little animals) — pre-release review of 1.0 (2026-12-10)

A full review of the app before the first App Store submission (Android last). Code, documents, configuration,
`npm run check` (green), `npm test` (240/240), `npx expo-doctor` (2 notes, below), the 1.0 set’s images compared
with the library on the server. Simple things are already fixed (the section **Done in this review**). The rest is the list
below: **BLOCKER** (we do not submit without it), **SHOULD** (before 1.0 if possible), **LATER** (after 1.0).
Each item: what, why, where, effort (S < 1 h, M ≈ half a day, L ≥ a day), who.

## Bob's decisions (2026-12-10)

1. **B1 → route (b): 1.0 ships with speech bubbles**, without recorded voices. The wording is prepared: the store descriptions,
   the note for App Review and the “How it works” card tell parents to read the bubbles aloud. Nothing promises voices
   (checked: `store.config.json`, `store/whats-new.json`, the grown-ups area; the sentence “Głosy zostają zawsze” (“The voices always stay”) next to
   the sound setting is now shown only when the language has recordings). ✅
2. **B9: the Kids category “5 and under”** (`kidsAgeBand: FIVE_AND_UNDER` in `store.config.json`, it was in the draft). ✅
3. **S1: the screen does not dim during the evening**: from the moment Mr Owl wakes until the goodnight sky dims;
   then released, and also in the grown-ups area (and in the Valley: another screen on top), in the background and on the no-GPU screen.
   `expo-keep-awake` (`activateKeepAwakeAsync` / `deactivateKeepAwake` with the tag `dobranoc-evening`) in
   `src/story/EveningScreen.tsx`; E2E probe `keep`, suite `evening-short` (E2E-LIFE-07). The native module was already in the
   build (a dependency of `expo`), now it is also an explicit dependency. ✅
4. **B8: the first store version is 1.0.0** → build with the command `studio release dobranoc ios --version 1.0.0`
   (the flag exists: `studio build|release … --version x.y.z`; without it studio would bump to 1.0.1).
   **S4: “Dobranoc” under the icon**, the full name in the store (“Dobranoc, zwierzątka” / “Dobranoc – Goodnight Animals”):
   the plugin `plugins/with-icon-name.js` sets `CFBundleDisplayName` (iOS) and `app_name` (Android); `expo.name` and the bundle
   ID unchanged. iOS gets the name at the next prebuild (the store build). ✅

## In short

The app is technically ready for a first build: the whole evening runs from data, the 1.0 set (17 animals,
33 variants) passes the validator and tests, there is no network, permissions or analytics, DEV code is cut off from Release, and there are
safeguards (no GPU, low-power mode, reduced motion, and now also an error screen). All images of the 1.0 set
are approved in the library. What is missing for submission is mostly things around the app: **a decision on voices**,
**a published privacy policy**, **an EAS project and the app in App Store Connect**, **store screenshots**,
**approval of the texts** and **a test of the Release build on a real iPhone** (TestFlight).

---

## BLOCKER — before submission

### B1. pl and en voices or a conscious “1.0 with bubbles” decision — ✅ DECIDED: with bubbles (decision 1)
- **What:** `VOICES` is empty (`npm run scenarios`: “0 voice files”). All of Mr Owl’s and the animals’ lines are
  in text bubbles. A child of 2–6 will not read them, so today the app works only with a parent who reads aloud.
- **Why:** `docs/RELEASE-1.0.md` §2 and §7 say outright that the release needs pl and en recordings. BRAND §3 (UI for
  the child: “everything can be done without reading”). `src/story/voice.ts` (comment: “the release has voices and no
  bubble”). Without voices the length of the evening is computed from reading pace (`readMs`), not from real recordings.
- **Where:** `assets/voice/<lang>/<lineId>.m4a` (254 lines per language, about 11 min of recordings, the list in RELEASE-1.0 §7),
  the Pastelki voice pipeline (`pastelki/tts`, the Owl’s voice `sowa-michael`), `npm run scenarios` hooks up the files by itself.
- **Two routes:** (a) record pl and en before 1.0 (recommended); (b) ship 1.0 with bubbles and tell the parents. Variant (b)
  is already prepared: the store description, the note for App Review and the “How it works” card say “read it to the child
  aloud” (that line in the app disappears by itself once a language gets recordings). After recording: change the paragraph in the
  descriptions (`store.config.json`) to “The voices are synthesized: AI helps, a human approves” (BRAND §3), adjust
  `SLEEP_BEAT.base` if the evening gets longer (RELEASE-1.0 §4), and redo the screenshots.
- **Effort:** (a) L (generating 2 × 254 lines, listening, fixes) · (b) S.
- **Who:** Bob (decision a/b, listening to pl and en) + Claude (voice pipeline, hooking up, timing measurement).

### B2. Approval of the 1.0 set’s texts and facts (pl and en)
- **What:** `docs/CONCEPT.md` has the status “DRAFT for Bob’s review”, and `src/i18n/locales/*.ts` and `src/story/text.ts`
  are described as drafts. The texts of 33 variants, 32 facts and the engine lines do not yet have a formal “OK” from Bob.
- **Why:** the two-step rule (first the pl+en scenario, then recordings); recordings (B1) make sense only after
  approval. Along the way, a few places for a decision (not typos, so I did not change them):
  - `bob.tail.7` “Kocyk dla Boba? Uważam… już nie.” / “I'm watching… not any more.”: the joke is unclear, especially in English;
  - `kangaroo.torba.1` “W Australii mama ma torbę.” (“In Australia, mum has a pouch.”): sounds like it is about every mother (“mama kangurzyca” — “mother kangaroo”?);
  - en mixes “Mama” and “Mum” (whale `mama`), “in the meadow” and “on the meadow” (Bob `feathers`);
  - `koala.drzewo.4` “Pogłaszcz mnie.” (“Stroke me.”, imperative), everywhere else “Pogłaszczesz mnie?” (“Will you stroke me?”).
- **Where:** `content/scenarios/*/*.json` (the set from `content/release-1.0.json`), a convenient extract: `src/story/generated/scenarios/`.
- **Effort:** M (reading about 300 lines pl+en). **Who:** Bob; Claude applies the fixes.

### B3. The app’s privacy policy at a public address
- **What:** `tobob.github.io/dobranoc-site/privacy/` today describes only the announcement page and says: “Polityka prywatności
  aplikacji pojawi się tutaj przed jej wydaniem” (“The app’s privacy policy will appear here before its release”). The App Store (Kids, 5.1.4) and Google Play (Families) require an app
  policy at the address in the form.
- **Where:** a pl and en draft is ready in `store/privacy-policy.md` (model: Kolorowanki); it has to be inserted into
  `studio/sites/dobranoc-site/tools/build.mjs` (`/privacy/` and `/en/privacy/`), built and pushed. These addresses are already
  in `store.config.json` → `privacyPolicyUrl` and in the app (grown-ups area → “O aplikacji i prywatność” (“About the app and privacy”)).
- **Effort:** S. **Who:** Bob (OK on the content) + Claude (publishing on the site).

### B4. The EAS project and the app in App Store Connect
- **What:** `app.json` has no `extra.eas.projectId` (in `apps.json`: `eas_project_id: null`), and `eas.json` has no
  `submit.production.ios.ascAppId`. Without this `studio release dobranoc ios` will not work (a build without a project, a submit without an id).
- **Where:** `studio link dobranoc` (eas init, will write the projectId), then Bob creates the app in ASC: bundle ID
  `com.tobob.dobranoc`, primary language Polish, name “Dobranoc, zwierzątka” (check whether it is available), SKU. The number from the address
  `appstoreconnect.apple.com/apps/<id>` → `eas.json` and `apps.json` (the store-release skill).
- **Effort:** S. **Who:** Claude (`studio link`, entering the id) + Bob (Apple login, creating the app).

### B5. Declarations in App Store Connect
- **What:** App Privacy “Data Not Collected”; the age rating questionnaire with the new questions (Shared Location, Dating, Social Media
  under 13 → no); the Kids category and age band (B9); DSA “non-trader” for this app (App Store Regulations
  & Permits); content rights (images from our own Pastelki library, MIT); the App Review contact (only in ASC, never
  in the repo); “Automatically release this version”. The languages pl, en-US, en-GB have to be added in ASC before
  `studio metadata` (EAS Metadata does not create them).
- **Where:** App Store Connect; texts and answers ready in `store.config.json` (`advisory`, `review.notes` with the section
  “KIDS CATEGORY (GUIDELINE 1.3)”).
- **Effort:** S. **Who:** Bob.

### B6. Store screenshots
- **What:** the repo has only screenshots from the DEV build at simulator sizes for the README (`docs/screenshots`, e.g. 552×1200).
  The store requires iPhone 6.9" (1320×2868 or 1290×2796) and, because `supportsTablet: true`, iPad 13" (2064×2752), for pl and en-US.
- **Where:** `store/screenshots/<locale>/` (as in Kolorowanki); source: the 6.9" and iPad 13" simulator with
  `-dobranocRelease 1 -dobranocLang pl|en` and autoplay (`tools/e2e/shots.mjs` can capture frames). A proposal of 5 shots:
  waking the Owl, choosing an animal, Edyta’s blanket, sheep over the fence, the goodnight sky (+ the Valley of Dreams). The bubbles
  in the screenshots are real if 1.0 ships with bubbles (B1 b). Uploading: the store-release skill (Chrome, ASC).
- **Effort:** M. **Who:** Claude (make and upload) + Bob (choice of shots).

### B7. A Release build on a real iPhone (TestFlight) and a recording for App Review
- **What:** so far: simulators (DEV) and one Android emulator. Nobody has gone through the evening in a Release build on a
  phone. To check: sound and the mute switch, an incoming call in the middle (E2E-LIFE-05), screen
  lock (S1), smoothness on an older iPhone, the first launch after a fresh install, the gate.
  On the first submission Apple asked for a screen recording from a physical device (STORE_REVIEW_LESSONS: Sunset,
  Kolorowanki); the note for App Review announces it as an attachment.
- **Where:** `studio build dobranoc ios` (after B4) → TestFlight; a recording from Control Center from launch
  (mp4 ≤ 10 MB for ASC). The E2E list with ⬜ and “D” in `docs/E2E.md` (LIFE-01…05, A11Y-02 VoiceOver).
- **Effort:** M. **Who:** Claude (build) + Bob (test on the phone, the recording).

### B8. The first release = which version? — ✅ DECIDED: 1.0.0, `--version 1.0.0` (decision 4)
- **What:** `studio release` always bumps the version: from `1.0.0` in `app.json` it will make **1.0.1**. The documents say “1.0”.
  If it is to be 1.0.0: `studio release dobranoc ios --version 1.0.0`. The first version has no What's New (Apple), studio
  knows this (`store/whats-new.json` → `unreleased` will be saved but will not go to ASC).
- **Effort:** S. **Who:** Bob (decision), Claude (the command at build time).

### B9. The Kids category: age band — ✅ DECIDED: 5 and under (decision 2)
- **What:** the app is for ages 2–6, Apple has the bands “5 and under” and “6–8”. The draft `store.config.json` has
  `kidsAgeBand: FIVE_AND_UNDER` (like Kolorowanki). Question 7 from CONCEPT §11 is formally open.
- **Effort:** S. **Who:** Bob.

---

## SHOULD — before 1.0 if possible

### S1. The screen dims during the evening — ✅ DONE (decision 3)
- **What:** the app does not keep the screen on. The falling-asleep moment after each animal lasts 25–35 s without a touch,
  the goodnight sky about 86 s. With a 30 s screen lock (the default in low-battery mode) the phone may
  lock in the middle of the evening, and the lullaby then goes silent (no background audio, deliberately).
- **Where:** `expo-keep-awake` is already in `node_modules` (a dependency of `expo`); e.g. `useKeepAwake` in
  `src/story/EveningScreen.tsx` until the goodnight sky dims (`Goodnight` → `onDim`), then release it.
  This is question 6 from CONCEPT §11 (“play in the background or keep the screen on and dimmed?”).
- **Effort:** S (+ a new DEV build). **Who:** Bob (decision) + Claude.

### S2. “Start over” without confirmation — ✅ DONE: a gentle second tap “Na pewno? Dotknij jeszcze raz” (“Are you sure? Tap once more”) (6 s), no system dialog; flows `settings/08`, `09` tap twice
- **What:** one tap immediately deletes the animals met and today’s facts. Kolorowanki ask “Na pewno?” (“Are you sure?”).
  It is behind the gate, so the child will not do it, but a parent might by mistake.
- **Where:** `src/app/grown-ups.tsx` (`setting-reset`). I did not change it, because other agents’ Maestro flows tap once
  and check for “Gotowe. Dolina jest znów świeża.” (“Done. The valley is fresh again.”) (`.maestro/flows/settings/08-…`, `09-…`): the change goes together with them.
- **Effort:** S. **Who:** Claude (with the E2E owners), Bob (whether he wants it at all).

### S3. Dependencies: versions compatible with SDK 58
- **What:** `expo-doctor`: expo 58.1.1 → ~58.1.2, react-native 0.88.1 → 0.88.2, expo-router 58.0.34 → ~58.0.35,
  expo-status-bar → ~58.0.6, react-native-screens 4.30.1 → ~4.31.0. (The doctor’s second note, the missing `expo-asset`, is already
  fixed.)
- **Where:** `npx expo install --fix`, rebuild the DEV clients on the simulators, run `npm run e2e` again. Better
  before the store build, but after the E2E agents finish (an RN change requires new native builds).
- **Effort:** S–M. **Who:** Claude.

### S4. The name under the icon and the English name — ✅ DECIDED: “Dobranoc” under the icon (decision 4)
- **What:** the `name` “Dobranoc, zwierzątka” (20 characters) is also the name under the icon; iOS will show “Dobranoc, zwie…”. We can
  keep the full name in the store and give “Dobranoc” under the icon (`ios.infoPlist.CFBundleDisplayName`, Android separately).
  The en store name: in the draft “Dobranoc – Goodnight Animals” (question 9 from CONCEPT §11, model: Kolorowanki).
- **Where:** `app.json`, `store.config.json` → `apple.info.en-*.title`.
- **Effort:** S. **Who:** Bob (decision), Claude.

### S5. Store texts, the note for App Review and What's New: read them
- **What:** drafts ready: `store.config.json` (pl, en-US, en-GB: title, subtitle, description, keywords, promotional text,
  addresses, categories Education + Entertainment, the age questionnaire, the note for App Review in English with the Kids 1.3 section,
  no contact), `store/whats-new.json` (the first version’s text, e.g. for Google Play). Limits checked (titles ≤ 30,
  keywords ≤ 100, description ≤ 4000, note 3475/4000).
- **Effort:** S. **Who:** Bob.

### S6. Length of the short evening — recalculated 2026-12-10: `LAMBS` from measurements (short ≈ 7 min with sheep), see RELEASE-1.0 §4
- **What:** measured (RELEASE-1.0 §4): short 5 min 47 s (with little stars), long 10 min 2 s. Bob’s target from 2026-12-09:
  “the whole evening 8–10 min; short about 6–8”. A short evening with little stars is just under 6 min (sheep are tuned
  to the 7 min target, little stars are not). Without voices it is an approximation anyway (B1). I changed nothing (times are Bob’s decision).
- **Effort:** S. **Who:** Bob (whether it stays), Claude (measuring after recordings).

### S7. Layout test on iPad and in windows
- **What:** `supportsTablet: true`, all orientations, `UIRequiresFullScreen: false`, so the iPad has Split View
  and Stage Manager, and the iPhone rotation. The last commit fixed counting in a wide layout, i.e. such bugs happen.
  To go through: the 1.0 set on a 13" iPad (portrait and landscape) and in a narrow window (E2E-LAYOUT).
- **Where:** the simulator “Dobranoc Shots iPad”, `tools/e2e/shots.mjs --landscape`. Alternative: `supportsTablet: false`
  for 1.0 (then no iPad screenshots, but the iPad will show an enlarged iPhone version).
- **Effort:** M. **Who:** Claude (E2E agents), Bob (decision, if the iPad is to wait).

### S8. E2E documents and the studio card — E2E.md fixed (“Pana Sowy”); the studio card: stays for the studio
- **What:** `docs/E2E.md` (E2E-START-02) quotes the old text “Dotknij Pana Sowę…” (“Touch Mr Owl…”, with the wrong Polish case; fixed in the app to “Pana
  Sowy”). `STUDIO.md` and `apps.json` (`notes`, `summary`) still talk about Skia 2.14 and a “prototype”.
- **Effort:** S. **Who:** Claude (E2E.md: the E2E agents; `apps.json` is done by studio at release).

---

## LATER — after 1.0

- **L1. The remaining 15 languages** (`src/i18n/index.ts` `LOCALES`/`STORY_LANGS`, scenarios, a translation pipeline like
  the channel’s). After adding them, restore them in `app.json` (`CFBundleLocalizations`, `expo-localization` → `supportedLocales`;
  on 1.0 there are only pl and en, so the App Store and iOS settings do not promise 17 languages). M–L, Claude + Bob (pl/en first).
- **L2. Settings from CONCEPT §7 that do not exist:** “My evening” (bath, pyjamas, teeth), lock until morning, second language,
  lullaby choice. M each, Bob (whether at all).
- **L3. Engine features from RELEASE-1.0 §2:** tucking in on the head and under the head (`snowman.hat`, `squirrel.nut`,
  `koala.mama`, `kangaroo.kocyk` will return), the octopus’s color after the choice. M, Claude.
- **L4. Google Play** (a separate track): a new account requires verification and a closed test with 12 testers × 14 days
  (`studio/docs/GOOGLE_PLAY_TESTERS.md`), the Families program, Data safety “no collection”, IARC, answers for the console
  (`store/play/console-answers.md` as in Kolorowanki), screenshots from a phone, a sound test on a real Android
  (emulator: “Cannot create AudioTrack”), Vulkan 1.1 in the manifest (Bob’s decision). L, Claude + Bob.
- **L5. Library license information** (React Native, Skia BSD-3, Reanimated…) in the app or in
  `THIRD_PARTY_NOTICES.md`, as in Pastelki. The siblings (Kolorowanki, Pasujki) do not have this either. S, Claude.
- **L6. Newer images outside the release:** `giraffe` v6, `tygrys` v2 (tiger) are in the library (`npm run sync-art -- --dry`).
  Does not affect the 1.0 set. S, Claude (`studio sync-art dobranoc`).
- **L7. Configuration cleanup:** the unused template `assets/expo.icon` (the Expo logo; if someone pointed `ios.icon` at it, the
  Expo logo would be under the icon) to be removed; `UIUserInterfaceStyle` comes out as `Automatic` despite
  `userInterfaceStyle: dark` (this is forced by `dark` in the splash configuration, both splash variants have the same background
  color, so no effect on appearance). S, Claude.
- **L8. Bundle size:** the release has all 69 scenarios and 222 rigs in JS (about 1.5 MB), although it plays 17 animals;
  music 6.7 MB. Not a problem, but it could be filtered out in `tools/scenarios/build-index.mjs` for the release build. S–M.
- **L9. Questions from CONCEPT §11** (1–12) are formally open, although most were settled during the work (e.g. the sheep,
  icon, mood and BRAND §9). Mark the answers in the document. S, Claude.

---

## Reviewed and fine

- **Identity:** `com.tobob.dobranoc` (iOS and Android), `owner: tobobu`, `scheme: dobranoc`, `ITSAppUsesNonExemptEncryption:
  false`, build number from EAS (`appVersionSource: remote`, `autoIncrement`), `appleTeamId` set.
- **Icon and splash:** an owl on the moon (direction C, Bob 2026-12-10), 1024×1024 without transparency, dark
  and tinted variants for iOS, an adaptive icon with a monochrome layer for Android, a splash with the whole little cloud. Only the question remains whether this is already the
  final icon (“go in this direction”).
- **Children and privacy:** zero network requests, no ad or analytics SDKs, no permissions (iOS without
  `*UsageDescription`, Android `blockedPermissions` with `AD_ID`), `expo-audio` without a microphone and without background, no outbound
  links (guarded by `tests/unit/offline-privacy.test.ts`), settings behind the gate (hold for 3 s +
  a multiplication in words, different every time, Cancel). Privacy manifest: no tracking and no collected data.
- **The 1.0 set’s images:** all 80 (animals, homes, props, engine images) are approved and published
  in the library in the versions from `tools/art/src/versions.json` (compared file by file with `janusz:/srv/pastelki/data/public`).
  The earlier “waiting for Bob” from `docs/scenarios/PARTS-PENDING.md` (owl v6, cat v6, snowman v5, arctic fox v3 winter and summer,
  snowdrift-with-burrow v1 (`zaspa-z-norka`)) are already approved. Animals with a stand-in drawing do not go into the release (`release.ts`).
- **Flow of the evening:** no dead ends for the child: every mechanic has a hint after two attempts and a little hand,
  `touch` parts without a rig fall back to the head (the validator rejects them in the release), the Valley of Dreams only at the start, going back
  from the Valley and from the grown-ups area works, after a wrong answer the gate returns to the evening. After the ending the app consciously
  falls asleep (no “again?”); a new evening after a relaunch or the next day (now also without killing the
  app, see below).
- **Technical:** the no-GPU safeguard (`GpuFallback`), low-power mode, “Reduce Motion” (sky, tilting, swaying,
  the animal), memory resistant to corrupted data (`saneMemory`, E2E-MEM-07), errors in pose worklets do not bring down the
  scene, an “ambient” audio session (mute switch, mixing, pause in the background; in DEV silence on simulators), all DEV
  arguments and the E2E probe behind `__DEV__` (test REL-02), no `console.*` in Release outside DEV.
- **Licenses:** code MIT (`LICENSE`), music and sounds our own (`assets/audio/LICENSES.md`), images from the Pastelki library
  (MIT), the system font (no bundled fonts).

---

## Done in this review

- **Configuration (`app.json`):** the iOS and Android languages (`CFBundleLocalizations`, `supportedLocales`) limited to pl and en,
  i.e. what 1.0 really speaks; the privacy manifest completed with the API reasons of React Native and expo-file-system (file
  timestamps, system boot time, disk space); `expo-asset` as a direct dependency (expo-doctor; `npx expo
  install` also added its plugin to `plugins`, which does nothing without options).
- **Error screen:** `src/story/CalmError.tsx` as an `ErrorBoundary` in `src/app/_layout.tsx` and `src/app/index.tsx`:
  a calm night with a lullaby and a quiet “Spróbuj jeszcze raz” (“Try again”) instead of an empty screen; it also hides the splash, in case the error came
  before the first layout. DEV: `-dobranocCrash 1`.
- **A new day after returning from the background:** an app left overnight on the dimmed goodnight sky starts the next
  evening from the sunset (previously on return there was yesterday’s dark sky with nothing to do, if
  iOS had not closed the app). Within the same evening nothing changes (E2E-LIFE-03).
- **Grown-ups area:** the cards “How it works” (the evening for the parent, where things are, “read the bubbles aloud” until the language
  has recordings) and “About the app and privacy” (version, what stays on the device, the policy address and the code as plain
  text, no links). At the end of the list, so that the settings and E2E flows stay in their places. A pl/en draft for Bob.
  DEV: `-dobranocScroll end`.
- **Accessibility:** VoiceOver reads the mechanics in words (pl/en) instead of “♥”, “🐑”, “2 / 5” and English part names.
- **The status bar** is light on all screens (in the grown-ups area and in the Valley it was dark on a dark background).
- **Text:** “Dotknij Pana Sowy, żeby go obudzić” (“Touch Mr Owl to wake him up”) (was the wrong case, “Pana Sowę”).
- **Store:** `store.config.json`, `store/whats-new.json`, `store/privacy-policy.md` (drafts), CHANGELOG [Unreleased].
- **Documents:** the state of the images in `docs/scenarios/PARTS-PENDING.md`, kangaroo `skoki` ticked off in `docs/RELEASE-1.0.md`,
  the old “3 or 5 animals” in comments.

## How much is left until submission

- **The “1.0 with bubbles” route (B1 b):** about 1–2 days of work, mostly waiting for Bob: approval of the texts and drafts (B2,
  S5), the policy on the site (B3), EAS + ASC (B4, B5), screenshots (B6), a build and a TestFlight test with a recording (B7).
- **The route with voices (B1 a, recommended):** an additional 2–4 days: generating 2 × 254 lines, listening to pl and en, hooking up,
  a new evening timing measurement and new screenshots.
- Android separately (L4): the account and the 14 days of closed testing set the deadline independently of the work.
