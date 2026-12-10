# Dobranoc, zwierzątka — App Store Connect: lista do wydania 1.0.0

Stan: 2026-12-10. Bundle ID `com.tobob.dobranoc`, zespół `2WC7QCX72J`, konto EAS `tobobu`. Teksty sklepu:
`store.config.json` (pl, en-US, en-GB). Decyzje: `docs/REVIEW-1.0.md` (1.0.0, dymki zamiast głosów, Kids „5 i mniej”,
ekran nie gaśnie w trakcie wieczoru, pod ikoną „Dobranoc”). Kontakt do App Review **nigdy** nie trafia do repo.

## 1. Co jest gotowe

| Co | Gdzie | Stan |
|---|---|---|
| Polityka prywatności aplikacji (pl/en) | https://tobob.github.io/dobranoc-site/privacy/ · https://tobob.github.io/dobranoc-site/en/privacy/ | ✅ opublikowana 2026-12-10 (w skrzynce „Do sprawdzenia” r56) |
| Strona wsparcia (support URL) | https://tobob.github.io/dobranoc-site/ · /en/ | ✅ mówi prawdę o 1.0 (dymki, brak linków, 6–10 min) |
| Teksty sklepu, notatka dla App Review (z sekcją KIDS CATEGORY 1.3, bez kontaktu) | `store.config.json` | ✅ w limitach (tytuły ≤ 30, słowa kluczowe ≤ 100, notatka 3475/4000) |
| Zrzuty iPhone 6,9" i iPad 13", pl i en-US | `store/screenshots/<locale>/<device>/` | ⏳ nie zrobione: czekają na commit drugiego agenta (keep-awake, poprawki treści); narzędzie gotowe: `node tools/store/screenshots.mjs capture|compose --device iphone|ipad --lang pl|en` |
| Scenariusz App Preview i nagrania dla App Review | `store/app-preview-script.md` | ✅ |
| Rekord aplikacji w ASC, strony ASC | — | ⏳ nie zrobione: sesja Apple w Chrome wygasła (strona logowania 2026-12-10); nic nie założone |
| Projekt EAS (`extra.eas.projectId`) i `ascAppId` w `eas.json` | `app.json`, `eas.json`, `studio/apps.json` | ⏳ nie zrobione: `studio link dobranoc` zapisuje do `app.json`, w którym drugi agent ma niezacommitowane zmiany; po jego commicie |

## 2. Wartości w App Store Connect (wpisuje Claude przez iris API; tu do wglądu albo do ręcznego wpisania)

**Nowa aplikacja (My Apps → + → New App):** Platforms iOS · Name **Dobranoc, zwierzątka** · Primary Language
**Polish** · Bundle ID **com.tobob.dobranoc** · SKU **dobranoc-ios** · User Access: Full Access.

**App Information**
- Name / Subtitle: pl „Dobranoc, zwierzątka” / „Spokojny rytuał przed snem”; en-US i en-GB „Dobranoc – Goodnight Animals” /
  „A calm bedtime ritual for kids”.
- Privacy Policy URL: pl `https://tobob.github.io/dobranoc-site/privacy/`, en-US i en-GB `https://tobob.github.io/dobranoc-site/en/privacy/`.
- Category: Primary **Education**, Secondary **Entertainment** (kategoria Kids wynika z „Made for Kids” w Age Rating).
- Age Rating: wszystkie pytania „None” / „No” (w tym nowe: Shared Location, Dating & Relationships, Social Media,
  Messaging, User-Generated Content, Advertising, Gambling, Loot Boxes, Unrestricted Web Access, Age Assurance, Health
  & Wellness, Parental Controls), **Made for Kids: Yes, 5 and under** (`kidsAgeBand: FIVE_AND_UNDER`). Wynik: 4+.

**Pricing and Availability:** Price **Free (0,00)**; Availability: wszystkie kraje i regiony **oprócz Chin
kontynentalnych** (tam potrzebny numer ICP; ta sama zasada co dla pozostałych aplikacji studia). „Make available in new
countries and regions automatically”: tak.

**Wersja 1.0.0 (iOS App → 1.0 Prepare for Submission)**
- Version: **1.0.0** (musi się zgadzać z `expo.version` buildu).
- Description, Keywords, Promotional Text, Support URL, Marketing URL: z `store.config.json` dla pl, en-US, en-GB
  (marketing: `https://pastelki.club/pl/apps/dobranoc?…` dla pl, `/en/apps/dobranoc?…` dla en).
- What's New: brak (pierwsza wersja).
- Copyright: **2026 tobob**.
- Version Release: **Automatically release this version** (`AFTER_APPROVAL`, stała zasada Boba).
- App Review Information → Notes: `store.config.json` → `apple.review.notes` (bez kontaktu). Sign-in required: **nie**.
- Screenshots: `store/screenshots/pl/…` i `store/screenshots/en-US/…` (iPhone 6,9" i iPad 13"); en-GB bierze en-US.

## 3. Co musi zrobić Bob, po kolei

1. **Zaloguj się do App Store Connect w Chrome** (sesja wygasła; Claude nie wpisuje haseł ani kodów 2FA) i daj znać.
   Claude wtedy zakłada rekord aplikacji (punkt 2), wypełnia strony i wgrywa zrzuty.
   - Jeśli w oknie „New App” nie ma bundle ID `com.tobob.dobranoc` na liście, trzeba go zarejestrować:
     https://developer.apple.com/account/resources/identifiers/add/bundleId → **App IDs** → **App** → Description
     `Dobranoc zwierzatka`, Bundle ID **Explicit** `com.tobob.dobranoc`, bez dodatkowych Capabilities → Continue →
     Register. (Albo zrobi to EAS przy pierwszym buildzie, po zalogowaniu do Apple w punkcie 9.)
2. **Umowy:** Business → Agreements, Tax, and Banking: brak czerwonych banerów do zaakceptowania (darmowym aplikacjom
   wystarcza Free Apps Agreement z umowy programu).
3. **App Privacy** (App Store → App Privacy → Get Started): „Do you or your third-party partners collect data from
   this app?” → **No, we do not collect data from this app** → Save → **Publish**. Wynik na stronie: „Data Not Collected”.
4. **Content Rights** (App Information → Content Rights Information): **No, it does not contain, show, or access
   third-party content.** (obrazki z własnej biblioteki Pastelek, muzyka i dźwięki własne, font systemowy).
5. **DSA** (App Information → App Store Regulations & Permits → Digital Services Act): **not a trader** (konto ma to
   od 2026-11-16, ale status jest też per aplikacja; bez niego brak dystrybucji w UE).
6. **Age Rating:** sprawdź, że wszystko jest „None/No” i **Made for Kids → 5 and under** (Claude ustawi; Apple pokaże
   wynik 4+). Pytania o Chiny (Security Assessment, AIGC) pomiń, bo Chin nie ma w dostępności.
7. **Export compliance:** nic do wpisywania: `ITSAppUsesNonExemptEncryption = false` w Info.plist, więc ASC nie pyta
   przy buildzie. Gdyby zapytał („Missing Compliance”): **None of the algorithms mentioned above**.
8. **App Review Information → Contact Information:** imię, nazwisko, telefon, e-mail (tylko w ASC). Notatki są już
   wpisane przez Claude'a; nie usuwaj sekcji KIDS CATEGORY.
9. **Build** (gdy drugi agent skończy i wszystko jest zacommitowane; Claude buduje na Twoje „zbuduj”):
   `! cd ~/.openclaw/workspace/studio && bin/studio release dobranoc ios --version 1.0.0`
   (bez `--version` studio podbiłoby na 1.0.1). Pierwszy build iOS tej aplikacji na EAS może poprosić o logowanie do
   Apple (certyfikat dystrybucyjny i profil dla nowego bundle ID): wtedy uruchom go sam w terminalu z `!` albo przed
   buildem `! cd ~/.openclaw/workspace/studio/apps/dobranoc && npx eas-cli@latest credentials -p ios`
   (Production → Build Credentials → wszystko ustawić/użyć istniejącego certyfikatu zespołu).
10. **TestFlight na Twoim iPhonie** (build pojawi się ok. 10–30 min po wysłaniu): pierwsze uruchomienie po świeżej
    instalacji, dźwięk i przełącznik wyciszenia, ekran nie gaśnie przez cały wieczór (blokada ekranu 30 s), telefon
    przychodzący w trakcie, bramka (zła i dobra odpowiedź), Dolina Snów, nazwa „Dobranoc” pod ikoną.
11. **Nagranie dla App Review** z tego buildu: `store/app-preview-script.md` → część B. Zmniejszone (≤ 10 MB) wgraj
    w App Review Information → Attachment (albo daj Claude'owi plik, wgra przez Chrome).
12. **Claude:** dołącza build do wersji 1.0.0 (iris), sprawdza zrzuty, teksty i „Automatically release”.
13. **Add for Review → Submit to App Review** (Bob). Po akceptacji wydanie jest automatyczne.

Opcjonalnie: App Preview (część A scenariusza) w pl i en-US przed punktem 13.

## 4. Po wysłaniu

- Odpowiedzi na pytania Apple (2.1 Information Needed, 1.3 Kids): skill store-release, `studio/docs/STORE_REVIEW_LESSONS.md`.
- Po akceptacji: `apps.json` → `store.ios`, `STUDIO.md` → Sklepy i Historia (Claude).
- Android osobno (`docs/REVIEW-1.0.md` → L4).
