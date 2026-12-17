# Dobranoc, zwierzątka (Goodnight, little animals) — App Store Connect: release 1.0.0 checklist

Status: 2026-12-10. The app in ASC: **https://appstoreconnect.apple.com/apps/6845745393** (ascAppId `6845745393`).
Bundle ID `com.tobob.dobranoc` (registered 2026-12-10), team `2WC7QCX72J`, EAS account `tobobu`. Store texts:
`store.config.json` (pl, en-US, en-GB). Decisions: `docs/REVIEW-1.0.md` (1.0.0, speech bubbles instead of voices, Kids "5 and under" ("5 i mniej"),
the screen does not turn off during the evening, "Dobranoc" under the icon). The App Review contact **never** goes into the repo.

## 1. What is ready

| What | Where | Status |
|---|---|---|
| The app's privacy policy (pl/en) | https://pastelki.club/pl/apps/dobranoc/privacy · https://pastelki.club/en/apps/dobranoc/privacy | ✅ published 2026-12-10 (in the "To check" ("Do sprawdzenia") inbox, r56) |
| Support page (support URL) | https://pastelki.club/pl/apps/dobranoc/support · /en/ | ✅ tells the truth about 1.0 (speech bubbles, no links, 6–10 min) |
| Store texts, note for App Review (with the KIDS CATEGORY 1.3 section, no contact) | `store.config.json` | ✅ within limits (titles ≤ 30, keywords ≤ 100, note 3475/4000) |
| Screenshots: iPhone 6.9" (1320×2868) and iPad 13" (2064×2752), 6 per language | `store/screenshots/<pl|en-US>/<iphone-6.9|ipad-13>/` | ✅ real frames from the app (DEV autoplay, `-dobranocRelease 1`) on a night background with a 3–5 word caption; uploaded to ASC for pl, en-US and en-GB (en-GB = the en-US set, because the primary language is Polish). All 36 files are COMPLETE in ASC. Tool: `tools/store/screenshots.mjs` |
| App Preview script and recordings for App Review | `store/app-preview-script.md` | ✅ |
| App ID in the Developer portal | https://developer.apple.com/account/resources/identifiers/list | ✅ `com.tobob.dobranoc` ("Dobranoc zwierzatka", no capabilities) |
| App record in ASC | https://appstoreconnect.apple.com/apps/6845745393 | ✅ iOS, "Dobranoc, zwierzątka", Polish, SKU `dobranoc-ios`, Full Access |
| App Information: names, subtitles, policy (pl, en-US, en-GB), categories Education + Entertainment | https://appstoreconnect.apple.com/apps/6845745393/distribution/info | ✅ (iris) |
| Age Rating: everything None/No, Made for Kids 5 and under | App Information → Age Rating | ✅ (iris, like Kolorowanki); Bob only checks |
| Price Free, availability 174 countries excluding mainland China, new countries automatically | https://appstoreconnect.apple.com/apps/6845745393/distribution/pricing | ✅ (iris; Bob's decision 2026-12-10) |
| Version 1.0.0: description, keywords, promotional text, support and marketing URL (pl, en-US, en-GB), copyright "2026 tobob", automatic release after approval | https://appstoreconnect.apple.com/apps/6845745393/distribution/ios/version/inflight | ✅ (iris); no What's New (first version) |
| Note for App Review (3475/4000, KIDS CATEGORY section), Sign-in required: no | version 1.0.0 → App Review Information | ✅ (iris), **no contact**: Bob enters it |
| DSA | App Compliance | ✅ ASC shows "non-trader for this app" (inherited from the account); Bob only checks |
| `ascAppId` | `eas.json` → `submit.production.ios.ascAppId`, `studio/apps.json` → `stores.ios_asc_app_id` | ✅ `6845745393` |
| EAS project (`extra.eas.projectId`) | `app.json`, `studio/apps.json` | ⏳ `studio link dobranoc` writes to `app.json`, where another agent has uncommitted changes; after that agent's commit (required before the build) |

## 2. Values in App Store Connect (entered by Claude via the iris API; here for reference or for manual entry)

**New app (My Apps → + → New App):** Platforms iOS · Name **Dobranoc, zwierzątka** · Primary Language
**Polish** · Bundle ID **com.tobob.dobranoc** · SKU **dobranoc-ios** · User Access: Full Access.

**App Information**
- Name / Subtitle: pl "Dobranoc, zwierzątka" / "Spokojny rytuał przed snem" (A calm bedtime ritual); en-US and en-GB "Dobranoc – Goodnight Animals" /
  "A calm bedtime ritual for kids".
- Privacy Policy URL: pl `https://pastelki.club/pl/apps/dobranoc/privacy`, en-US and en-GB `https://pastelki.club/en/apps/dobranoc/privacy`.
- Category: Primary **Education**, Secondary **Entertainment** (the Kids category follows from "Made for Kids" in Age Rating).
- Age Rating: all questions "None" / "No" (including the new ones: Shared Location, Dating & Relationships, Social Media,
  Messaging, User-Generated Content, Advertising, Gambling, Loot Boxes, Unrestricted Web Access, Age Assurance, Health
  & Wellness, Parental Controls), **Made for Kids: Yes, 5 and under** (`kidsAgeBand: FIVE_AND_UNDER`). Result: 4+.

**Pricing and Availability:** Price **Free (0.00)**; Availability: all countries and regions **except mainland
China** (an ICP number is needed there; Bob's decision 2026-12-10). "Make available in new countries and regions
automatically": yes.

**Version 1.0.0 (iOS App → 1.0 Prepare for Submission)**
- Version: **1.0.0** (must match the build's `expo.version`).
- Description, Keywords, Promotional Text, Support URL, Marketing URL: from `store.config.json` for pl, en-US, en-GB
  (marketing: `https://pastelki.club/pl/apps/dobranoc?…` for pl, `/en/apps/dobranoc?…` for en).
- What's New: none (first version).
- Copyright: **2026 tobob**.
- Version Release: **Automatically release this version** (`AFTER_APPROVAL`, Bob's standing rule).
- App Review Information → Notes: `store.config.json` → `apple.review.notes` (no contact). Sign-in required: **no**.
- Screenshots: `store/screenshots/pl/…` and `store/screenshots/en-US/…` (iPhone 6.9" and iPad 13"); en-GB gets the en-US
  set (uploaded separately, because otherwise en-GB would show the Polish screenshots of the primary language).

## 3. What Bob has to do, in order

1. ~~Log in to App Store Connect~~ ✅ (2026-12-10). The app record, the pages from point 2 and the screenshots are in ASC.
2. **Agreements:** Business → Agreements, Tax, and Banking: no red banners to accept (for free apps the
   Free Apps Agreement from the program agreement is enough).
3. **App Privacy** (App Store → App Privacy → Get Started): "Do you or your third-party partners collect data from
   this app?" → **No, we do not collect data from this app** → Save → **Publish**. Result on the page: "Data Not Collected".
4. **Content Rights** (App Information → Content Rights Information): **No, it does not contain, show, or access
   third-party content.** (pictures from our own Pastelki library, our own music and sounds, the system font).
5. **DSA** (App Compliance → Digital Services Act): ASC already shows "This developer has identified itself as a
   non-trader for this app"; just check. Skip the "Security Assessment" and "AI Generated or Synthetic Content" rows
   (China mainland, "Missing Info"): China is not in the availability. "Regulated Medical Devices": not applicable.
6. **Age Rating** (App Information → Age Rating): check that everything is "None/No" and **Made for Kids → 5 and under**
   (set by Claude as in Kolorowanki; Apple shows the result 4+).
7. **Export compliance:** nothing to enter: `ITSAppUsesNonExemptEncryption = false` in Info.plist, so ASC does not ask
   at build time. If it does ask ("Missing Compliance"): **None of the algorithms mentioned above**.
8. **App Review Information → Contact Information:** first name, last name, phone, e-mail (only in ASC). The notes are already
   entered by Claude; do not remove the KIDS CATEGORY section.
9. **Build** (when work on the app is committed and `studio check dobranoc` is green; Claude builds on your "zbuduj" ("build")):
   `! cd ~/.openclaw/workspace/studio && bin/studio release dobranoc ios --version 1.0.0`
   (without `--version` studio would bump to 1.0.1). The first iOS build of this app on EAS may ask for an
   Apple login (distribution certificate and profile for the new bundle ID): then run it yourself in a terminal with `!`, or before
   the build `! cd ~/.openclaw/workspace/studio/apps/dobranoc && npx eas-cli@latest credentials -p ios`
   (Production → Build Credentials → set everything up / use the team's existing certificate).
10. **TestFlight on your iPhone** (the build shows up about 10–30 min after upload): first launch after a fresh
    install, sound and the mute switch, the screen stays on for the whole evening (auto-lock 30 s), an
    incoming call in the middle, the gate (wrong and right answer), Dolina Snów (Valley of Dreams), the name "Dobranoc" under the icon.
11. **A recording for App Review** from this build: `store/app-preview-script.md` → part B. Upload the reduced one (≤ 10 MB)
    in App Review Information → Attachment (or give Claude the file, who will upload it through Chrome).
12. **Claude:** attaches the build to version 1.0.0 (iris), checks the screenshots, texts and "Automatically release".
13. **Add for Review → Submit to App Review** (Bob). After approval the release is automatic.

Optional: App Preview (part A of the script) in pl and en-US before point 13. The "App Accessibility" page
(accessibility labels, new in ASC) is not required for submission; it can be filled in later.
The product page header ("Header", 5244 × 2950) on the version page is also optional.

## 4. After submission

- Replies to Apple's questions (2.1 Information Needed, 1.3 Kids): the store-release skill, `studio/docs/STORE_REVIEW_LESSONS.md`.
- After approval: `apps.json` → `store.ios`, `STUDIO.md` → Stores and History (Claude).
- Android separately (`docs/REVIEW-1.0.md` → L4).
