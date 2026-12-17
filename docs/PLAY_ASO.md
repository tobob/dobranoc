# Dobranoc, zwierzątka on Google Play: audit, proposals, production checklist

Audit date: 2026-12-17. Package `com.tobob.dobranoc`. Live state was read with the Play Developer API (read-only
edit, deleted without commit). The App Store ASO pass of 2026-12-16 is in `docs/ASO.md` (it also set the Play short
descriptions and the Play fr-CA / es-419 / pt-PT listings); this file covers Google Play only.

## 1. Live state (2026-12-17)

| Item | Live | Verdict |
|---|---|---|
| Track | `alpha` (closed testing): release "1.0.3", versionCode 4, completed, no release notes | OK for a test; iOS is at 1.0.4 |
| Testers | Google Group `testers-community@googlegroups.com` on `alpha` | OK. Feedback email field: check in Play Console (not in the API) |
| Countries | 177 + rest of world | OK |
| Locales | 12: pl-PL (default), en-US, en-GB, de-DE, fr-FR, fr-CA, es-ES, es-419, it-IT, pt-BR, pt-PT, nl-NL | OK: the same 12 as the App Store |
| Texts | identical to `store/play/listing/*.json` (2026-12-16) | OK. Titles 20-29, short 69-77, full 2322-2775 of 4000 |
| Icon 512 / feature graphic | one feature graphic for all locales: sleeping owl on the moon, no text | Works; the characters people know (Edyta) are missing (see 3.3) |
| Phone screenshots | 6, Polish UI for pl-PL, English UI for the other 11 locales, no captions | Good count; German/French/... listings show English UI (the app has those languages since 1.0.3) |
| 7" / 10" tablet screenshots | none | **Fixed 2026-12-17** (see 2) |
| Contact | `https://pastelki.club/pl/apps/dobranoc/support`, public email set | OK |
| Privacy policy | `https://pastelki.club/pl/apps/dobranoc/privacy` answers 200 | OK |

**Inconsistency to settle before production:** every description says "for children aged 2 to 6" ("od 2 do 6 lat"),
while the declared target audience is "5 and under" only (`store/play/console-answers.md`, line "Age groups").
Google compares the declaration with the listing. Options: (a) add the "6-8" age group in Target audience (same
Families rules, nothing changes in the app), or (b) change the descriptions to "2 to 5". Recommended: (a), because 2-6
is the Pastelki brand range and the App Store text; (b) touches approved texts in 12 locales.

Other declarations (not readable through the API; filed 2026-12-12 per STUDIO.md): category Education, tags,
Families, Teacher Approved, PEGI 3, Data safety "No data collected", Ads "No", Advertising ID "No". Recheck before
applying for production.

## 2. Pushed to Google Play on 2026-12-17 (additive, no text)

- 7" tablet screenshots (1080x1920) and 10" tablet screenshots (1440x2560), portrait only, real Android tablet layout
  (Android emulator with a tablet-sized window; release build 1.0.0, the evening scenes are the same in the alpha
  1.0.3). No captions.
  - pl-PL: 10" = animal choice (Polish labels), bullfinch on the winter hill, the scarf, the bullfinch asleep, the
    firefly asleep under the moon, the goodnight sky (6); 7" = animal choice, fireflies, firefly asleep, lighting the
    stars, the goodnight sky (5).
  - every other locale: the same frames without the Polish choice screen (10": 5, 7": 4), so no Polish text shows in
    the other languages.
  Files: `store/play/screenshots/tablet7/<pl|en>/`, `store/play/screenshots/tablet10/<pl|en>/`.

## 3. Proposals for Bob (not pushed)

### 3.1 Full description: sharper "who it's for" sentence (pl, en-US, en-GB)

The live listing already has a "who it's for" sentence. It misses the plural search forms and the routine angle:
pl "bajki na dobranoc", "zasypianie", "rytuał"; en "bedtime stories", "kids", "bedtime routine", "interactive
stories". Files: `store/play/proposed/listing/{pl-PL,en-US,en-GB}.json` (one sentence replaced, the rest unchanged).

pl-PL, before:
> Sprawdzi się jako bajka na dobranoc dla 2-latka, 3-latka i przedszkolaka, a także jako spokojna gra na wieczór,
> kiedy trzeba się wyciszyć przed snem.

after:
> Sprawdzi się jako bajki na dobranoc dla 2-latka, 3-latka i przedszkolaka, jako spokojna gra na wieczór i jako stały
> punkt wieczornego rytuału przed zasypianiem. Bajki dla dzieci, które same chcą coś zrobić, zamiast tylko słuchać.

en-US, before:
> It works as a bedtime story for a 2, 3 or 4 year old and for preschoolers, and as a quiet game for winding down
> before sleep.

after:
> It works as bedtime stories for kids aged 2, 3 or 4 and for preschoolers, as a quiet game for winding down, and as a
> fixed step in a calm bedtime routine. Interactive stories for little ones who like to help, not only listen.

No sleep or health promise is made (no "helps your child fall asleep").

### 3.2 Short description: keep, test one variant

| Locale | Live (A) | Variant (B) |
|---|---|---|
| pl-PL | Spokojna bajka na dobranoc: dziecko usypia śpiące zwierzątka. Dla 2-6 lat. (74) | Bajki na dobranoc dla dzieci 2-6 lat: spokojny wieczór z owcą Edytą i Panem Sową (80) |
| en-US | A calm bedtime story for toddlers: your child puts sleepy animals to bed. (73) | Calm bedtime stories for kids 2-6: your child helps sleepy animals go to bed (76) |

### 3.3 Graphics

- **Feature graphic per locale with Edyta, Bob and Mr Owl** (dusk sky, approved title text):
  `node studio/tools/store-shots/compose.mjs dobranoc --store play --device feature` ->
  `store/marketing/play/graphics/feature-graphic-<locale>.png` (regenerated 2026-12-17). Preview copies:
  `store/play/proposed/graphics/`. Gap: `studio/tools/store-shots/specs/dobranoc.mjs` lists only 9 Play locales; add
  es-419, fr-CA and pt-PT, otherwise those listings fall back to the pl-PL graphic.
- **Phone screenshots:** the captioned set from 2026-12-16 (`store/marketing/play/screenshots/<locale>/phone`) uses
  iPhone frames (iOS status bar); re-render with Android frames before uploading. Localized UI frames for de/fr/es/it/
  pt/nl would also help (the app speaks them since 1.0.3).

## 4. Production launch checklist (in order)

1. Closed testing > Alpha > Testers: Google Group set (verified); check the feedback email field holds Bob's feedback
   address; copy the "Join on the web" link.
2. At least 12 testers opted in without a break for 14 days (counted from the 12th opt-in); aim for 15-20.
3. During the test: pre-launch report, Android vitals (crash under 1.09%, ANR under 0.47%), tester notes, one
   closed-test update with a real fix (1.0.4's scarf/blanket fixes qualify once built for Android).
4. Settle the 2-6 vs "5 and under" question (section 1).
5. Listing: decide 3.1-3.3; keep the tablet sets.
6. App content recheck against `store/play/console-answers.md`.
7. Dashboard > **Apply for production** (draft answers: `apps/pasujki/docs/PLAY_ASO.md` §4.6, fill in the real
   Dobranoc fixes).
8. After approval: promote to Production, 100%, Managed publishing off, all countries, release notes from
   `store/whats-new.json`.
9. After launch: URL custom store listing for Pastelki YouTube viewers ("Edyta from Pastelki, now at bedtime"), the 3.2
   experiment, then graphics; after 4 weeks read Store performance > search terms.
