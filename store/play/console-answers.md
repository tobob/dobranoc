# Dobranoc, zwierzątka (Goodnight, little animals) - Google Play Console answers (step by step)

Package: `com.tobob.dobranoc` · version in app.json: 1.0.0 · a calm bedtime ritual for children aged 2-6 · the app is in Polish and English (pl-PL, en-US, en-GB in `listing/`).
The order follows the Console (Create app → Dashboard "Set up your app" → Store presence). Where the wording of a question may differ, answer according to its meaning. `<...>` = enter your own details (the files contain no personal data). Model: `kolorowanki/store/play/console-answers.md`.

## 0. Create the app

| Field | Answer |
|---|---|
| App name | `Dobranoc, zwierzątka` (pl-PL, 20/30 characters; en-US and en-GB: `Dobranoc – Goodnight Animals`, 28/30, as in the App Store) |
| Default language | **Polish – pl-PL** (Apple: Polish as the primary language; the name is Polish) |
| App or game | **App** (a bedtime ritual with simple actions, no levels, points, scores or losing; Apple: Education + Entertainment) |
| Free or paid | **Free** (switching to paid later is not possible) |
| Declarations | developer program policies + US export laws: tick |

## 1. App access

**"All functionality is available without special access"** (no account/login). For the reviewer, paste (in English) into the instructions/notes:

```
No login or account exists. All features are available right away. The app is in Polish or English
(follows the device language; it can be changed in the grown-ups' area).
How to play: Mr Owl dozes at sunset - tap him. He offers 2-3 animal cards - tap one. The animal's short
story plays in speech bubbles (no recorded voices in this version; a parent reads them aloud). Do what it
asks (tuck it in, stroke it, count, find who is hiding, light the stars) by tap or drag; there is no wrong
answer. After 2 animals (default "Short" evening) comes counting sheep or lighting stars, then a calm
goodnight sky that slowly dims. The evening ends on purpose; to play again, close the app from recent apps
and open it again.
Restricted area: the grown-ups' area (settings, "What we learned tonight", about and privacy) is behind a
parental gate. How to pass it: tap the three dots in the top-left corner, press and HOLD the "Hold" button
for 3 seconds, lift the finger, then answer a multiplication written in words (e.g. "How much is seven
times four?") by tapping one of four numbers. The question is random each time; a wrong answer or Cancel
returns to the evening. The app has no links out of it, no purchases and no sharing.
```

## 2. Ads

**No, my app does not contain ads.** There are also no outgoing links in the app (the addresses of the policy and the code are in the grown-ups' area as plain text, not a link).

## 3. Content rating (IARC)

Certificate e-mail: `<your contact e-mail>`.

| Question | Answer |
|---|---|
| Category | **"Reference, news, or educational"** (if there is only "all other app types" - choose that; same result) |
| Violence (cartoon too), blood | **No** |
| Fear / horror / disturbing content | **No** (the night is gentle: sleeping animals, the moon, stars; nothing scary) |
| Sexuality, nudity | **No** |
| Profanity, crude humour | **No** |
| Controlled substances (alcohol, tobacco, drugs) | **No** |
| Gambling, simulated gambling, loot boxes | **No** |
| Users communicate / exchange content | **No** (no chat, accounts, sharing) |
| User-generated content visible to others | **No** |
| Sharing location / personal data | **No** |
| Digital purchases | **No** |
| Unrestricted internet access / browser | **No** (the app does not connect to the internet at all and has no links) |
| Ads / contests / age-restricted products | **No** |

Expected result: PEGI 3 / ESRB Everyone / USK 0 (rated by IARC). Apple: 4+, all questions "None" (`store.config.json` → `advisory`).

## 4. Target audience and content

| Step | Answer |
|---|---|
| Age groups | **ONLY "5 and under"** (Bob's decision 2026-12-10 for Apple: Kids "5 and under", `kidsAgeBand: FIVE_AND_UNDER`) |
| Does the app appeal to children | **Yes** |
| Ads | none → Families certified SDKs do not apply |
| Families policy | accept / confirm compliance (§4a) |
| Teacher Approved | optionally enable; in the description do not mention the badge before it is awarded |

Note: the descriptions say "from 2 to 6 years" (as in the App Store), while the age group in Play is 5 and under. Google compares the declaration with the content and the listing; a 6-year-old fits in toddler content, and choosing "6-8" would pull the app into the requirements for older children. If Play review challenges the discrepancy: add the "6-8" group (the same Families rules, nothing changes in the app) or change the descriptions to "from 2 to 5 years".

### 4a. Families compliance
- No ads, no analytics/advertising/crash SDKs, no account, no purchases.
- No network: the app sends no requests (test `tests/unit/offline-privacy.test.ts`), all pictures, music and texts are bundled.
- No permissions: `android.blockedPermissions` removes, among others, AD_ID, RECORD_AUDIO, CAMERA, location, READ/WRITE_EXTERNAL_STORAGE, READ_MEDIA_*, VIBRATE, SYSTEM_ALERT_WINDOW, FOREGROUND_SERVICE. Verify in the merged manifest (App bundle explorer) after the first build.
- "Tilt motion" ("Ruch przy przechylaniu") reads the motion sensor (gravity, Reanimated `useAnimatedSensor`) only live while the app is open, stores nothing; it needs no permissions; it is switched off in the grown-ups' area.
- The grown-ups' area is behind a parental gate (hold for 3 s + a multiplication in words). No outgoing links.
- The privacy policy in the Console and a summary in the app (grown-ups' area → "About and privacy" ("O aplikacji i prywatność")).

## 5. Data safety

| Question | Answer |
|---|---|
| Does the app collect or share the required data types? | **No** |
| Encryption / data deletion | not applicable |
| Play Families compliance badge | tick, if offered |
| Privacy policy | `https://pastelki.club/en/apps/dobranoc/privacy` (English version; Polish: `https://pastelki.club/pl/apps/dobranoc/privacy`). Both published (last updated 10 December 2026) and identical to the ones in the app (`grownups.aboutPolicy`) and in `store.config.json` → `privacyPolicyUrl` |

Checked in the code:
- No `fetch`/XHR/WebView and no `Linking.openURL` in `src/`: nothing leaves the device.
- Stored locally (expo-sqlite kv-store): settings, animals met, the last land and ending, tonight's facts (`src/story/memory.ts`, `src/audio/settings.ts`, `src/engine/power.ts`). "Start over" ("Zacznij od nowa") deletes the animals met and the facts; uninstalling deletes everything.
- Motion sensor data is neither stored nor sent (it is not "collected" in Play's sense).
- The manifest keeps the permissions from the React Native/Expo template: INTERNET, ACCESS_NETWORK_STATE, WAKE_LOCK (the screen stays on during the evening, `expo-keep-awake`), MODIFY_AUDIO_SETTINGS (expo-audio). Checked on the 2026-12-12 build (`dumpsys package`). The app does not use the network; Play does not require declaring these permissions, and the data form concerns what the app actually collects.
- Android Auto Backup to the user's Google Drive is a system feature, not collection by the developer.

## 6. Advertising ID

**No** - `com.google.android.gms.permission.AD_ID` in `android.blockedPermissions`. Verify in the merged manifest after the first build.

## 7. Other declarations

| Declaration | Answer |
|---|---|
| Government apps | **No** |
| Financial features | **None** |
| Health | **None** (this is not a health or sleep app in the medical sense: it does not measure sleep, gives no advice; it is play before bed) |
| News apps | **No** |
| COVID-19 | **No** (if the section exists) |
| Foreground service | none (FOREGROUND_SERVICE blocked; music does not play in the background) |
| Photo and video permissions | **does not use** (READ_MEDIA_IMAGES/VIDEO blocked) |
| Full-screen intents / alarms / accessibility | does not use |
| Privacy policy | `https://pastelki.club/en/apps/dobranoc/privacy` |
| DSA (EU) | as per the account (an individual) |

## 8. Category and tags

| Field | Answer |
|---|---|
| App/game | App |
| Category | **Education** (recommendation, like Kolorowanki; true facts about animal sleep, the audience is toddlers, alongside Families/Teacher Approved). Alternative: **Parenting** (an evening ritual for a parent with a child) - less visible to families looking for apps for children. The category can be changed later. |
| Tags | up to 5 from the Console list: for children/toddlers, bedtime/lullabies (if available), animals, education (preschool), offline |
| Contact details | E-mail `<public contact e-mail>` (required), website `https://pastelki.club/pl/apps/dobranoc/support` (en: `.../en/`), phone optional |

## 9. Main store listing

For each language (`listing/*.json`): title, short description, full description; "What's new" from `release_notes`.
Order: pl-PL (default), then en-US, en-GB.
Graphics: `graphics/icon-512.png`, `graphics/feature-graphic.png` (no text; both from `node tools/store/play-graphics.mjs`, from the "Owl on the moon" ("Sowa na księżycu") icon), phone screenshots in `screenshots/phone/pl/` (pl-PL) and `screenshots/phone/en/` (en-US and en-GB), 6 each, 1080×2150 (2:1 ratio, Play's limit; taken 2026-12-12 on a Pixel 9 emulator with a local Release build, cropped without the status and navigation bars). On Android "Power-saving mode" ("Oszczędny tryb") is on by default (fewer sky layers and fireflies), so the screenshots show what the user will see.
The texts come from the App Store descriptions (`store.config.json`), with one change: "Za darmo, bez reklam i bez zakupów" (Free, no ads and no purchases) → "Bez reklam i bez zakupów" (No ads and no purchases) (Play itself shows "Free", and the word "free" in Play metadata is sometimes treated as a promise). The description keeps the sentence about the "free library" ("darmowa biblioteka") of Pastelki (a description of the library, not of the app), as in Kolorowanki.
The descriptions say that for now the characters speak in speech bubbles (no recorded voices) - change this when the voices arrive (`docs/REVIEW-1.0.md` B1).
