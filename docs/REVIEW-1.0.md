# Dobranoc, zwierzątka — przegląd przed wydaniem 1.0 (2026-12-10)

Pełny przegląd aplikacji przed pierwszym zgłoszeniem do App Store (Android na końcu). Kod, dokumenty, konfiguracja,
`npm run check` (zielone), `npm test` (240/240), `npx expo-doctor` (2 uwagi, niżej), obrazki zestawu 1.0 porównane
z biblioteką na serwerze. Proste rzeczy są już poprawione (sekcja **Zrobione w tym przeglądzie**). Reszta to lista
poniżej: **BLOCKER** (bez tego nie zgłaszamy), **SHOULD** (przed 1.0, jeśli się da), **LATER** (po 1.0).
Każdy punkt: co, dlaczego, gdzie, wysiłek (S < 1 h, M ≈ pół dnia, L ≥ dzień), kto.

## Decyzje Boba (2026-12-10)

1. **B1 → droga (b): 1.0 wychodzi z dymkami**, bez nagranych głosów. Zostaje przygotowane brzmienie: opisy w sklepie,
   notatka dla App Review i karta „Jak to działa” mówią rodzicom, żeby czytali dymki na głos. Nic nie obiecuje głosów
   (sprawdzone: `store.config.json`, `store/whats-new.json`, strefa dorosłych; zdanie „Głosy zostają zawsze” przy
   dźwięku pokazuje się teraz tylko wtedy, gdy język ma nagrania). ✅
2. **B9: kategoria Kids „5 i mniej”** (`kidsAgeBand: FIVE_AND_UNDER` w `store.config.json`, było w szkicu). ✅
3. **S1: ekran nie gaśnie w trakcie wieczoru**: od obudzenia Pana Sowy do chwili, gdy niebo dobranocne przygaśnie;
   potem zwolniony, a także w strefie dorosłych (i w Dolinie: inny ekran na wierzchu), w tle i w ekranie bez GPU.
   `expo-keep-awake` (`activateKeepAwakeAsync` / `deactivateKeepAwake` z tagiem `dobranoc-evening`) w
   `src/story/EveningScreen.tsx`; sonda E2E `keep`, suite `evening-short` (E2E-LIFE-07). Moduł natywny był już w
   buildzie (zależność `expo`), teraz jest też jawną zależnością. ✅
4. **B8: pierwsza wersja w sklepie to 1.0.0** → build poleceniem `studio release dobranoc ios --version 1.0.0`
   (flaga istnieje: `studio build|release … --version x.y.z`; bez niej studio podbiłoby na 1.0.1).
   **S4: pod ikoną „Dobranoc”**, w sklepie pełna nazwa („Dobranoc, zwierzątka” / „Dobranoc – Goodnight Animals”):
   plugin `plugins/with-icon-name.js` ustawia `CFBundleDisplayName` (iOS) i `app_name` (Android); `expo.name` i bundle
   ID bez zmian. iOS dostanie nazwę przy najbliższym prebuildzie (build sklepowy). ✅

## W skrócie

Aplikacja jest technicznie gotowa do pierwszego buildu: cały wieczór działa z danych, zestaw 1.0 (17 zwierzątek,
33 warianty) przechodzi walidator i testy, nie ma sieci, uprawnień ani analityki, kod DEV jest odcięty od Release, są
zabezpieczenia (brak GPU, oszczędny tryb, ograniczenie ruchu, a teraz też ekran błędu). Wszystkie obrazki zestawu 1.0
są zatwierdzone w bibliotece. Do zgłoszenia brakuje głównie rzeczy wokół aplikacji: **decyzji o głosach**,
**opublikowanej polityki prywatności**, **projektu EAS i aplikacji w App Store Connect**, **zrzutów do sklepu**,
**akceptacji tekstów** i **testu buildu Release na prawdziwym iPhonie** (TestFlight).

---

## BLOCKER — przed zgłoszeniem

### B1. Głosy pl i en albo świadoma decyzja „1.0 z dymkami” — ✅ ROZSTRZYGNIĘTE: z dymkami (decyzja 1)
- **Co:** `VOICES` jest puste (`npm run scenarios`: „0 voice files”). Wszystkie kwestie Pana Sowy i zwierzątek są
  w dymkach z tekstem. Dziecko 2–6 lat ich nie przeczyta, więc dziś aplikacja działa tylko z rodzicem, który czyta na głos.
- **Dlaczego:** `docs/RELEASE-1.0.md` §2 i §7 mówią wprost, że wydanie potrzebuje nagrań pl i en. BRAND §3 (UI dla
  dziecka: „wszystko da się zrobić bez czytania”). `src/story/voice.ts` (komentarz: „the release has voices and no
  bubble”). Bez głosów długość wieczoru jest liczona z tempa czytania (`readMs`), a nie z prawdziwych nagrań.
- **Gdzie:** `assets/voice/<lang>/<lineId>.m4a` (254 kwestie na język, ok. 11 min nagrań, lista w RELEASE-1.0 §7),
  potok głosów Pastelek (`pastelki/tts`, głos Sowy `sowa-michael`), `npm run scenarios` podpina pliki sam.
- **Dwie drogi:** (a) nagrać pl i en przed 1.0 (zalecane); (b) wydać 1.0 z dymkami i powiedzieć to rodzicom. Wariant (b)
  jest już przygotowany: opis w sklepie, notatka dla App Review i karta „Jak to działa” mówią „przeczytaj dziecku na
  głos” (ta linijka w aplikacji sama znika, gdy język dostanie nagrania). Po nagraniu: zmienić akapit w opisach
  (`store.config.json`) na „Głosy są syntezowane: pomaga AI, zatwierdza człowiek” (BRAND §3), wyrównać
  `SLEEP_BEAT.base`, jeśli wieczór się wydłuży (RELEASE-1.0 §4), i powtórzyć zrzuty.
- **Wysiłek:** (a) L (generowanie 2 × 254 kwestii, odsłuch, poprawki) · (b) S.
- **Kto:** Bob (decyzja a/b, odsłuch pl i en) + Claude (potok głosów, podpięcie, pomiar czasu).

### B2. Akceptacja tekstów i faktów zestawu 1.0 (pl i en)
- **Co:** `docs/CONCEPT.md` ma status „SZKIC do przeglądu przez Boba”, a `src/i18n/locales/*.ts` i `src/story/text.ts`
  są opisane jako szkice. Teksty 33 wariantów, 32 fakty i kwestie silnika nie mają jeszcze formalnego „OK” Boba.
- **Dlaczego:** zasada dwóch kroków (najpierw scenariusz pl+en, potem nagrania); nagrania (B1) mają sens dopiero po
  akceptacji. Przy okazji kilka miejsc do decyzji (nie literówki, więc nie zmieniałem):
  - `bob.tail.7` „Kocyk dla Boba? Uważam… już nie.” / „I'm watching… not any more.”: żart niejasny, szczególnie po angielsku;
  - `kangaroo.torba.1` „W Australii mama ma torbę.”: brzmi jak o każdej mamie („mama kangurzyca”?);
  - en miesza „Mama” i „Mum” (wieloryb `mama`), „in the meadow” i „on the meadow” (Bob `feathers`);
  - `koala.drzewo.4` „Pogłaszcz mnie.” (tryb rozkazujący), wszędzie indziej „Pogłaszczesz mnie?”.
- **Gdzie:** `content/scenarios/*/*.json` (zestaw z `content/release-1.0.json`), wygodny wyciąg: `src/story/generated/scenarios/`.
- **Wysiłek:** M (czytanie ok. 300 linijek pl+en). **Kto:** Bob; Claude nanosi poprawki.

### B3. Polityka prywatności aplikacji pod publicznym adresem
- **Co:** `tobob.github.io/dobranoc-site/privacy/` opisuje dziś tylko stronę zapowiedzi i mówi: „Polityka prywatności
  aplikacji pojawi się tutaj przed jej wydaniem”. App Store (Kids, 5.1.4) i Google Play (Families) wymagają polityki
  aplikacji pod adresem z formularza.
- **Gdzie:** szkic pl i en gotowy w `store/privacy-policy.md` (wzór: Kolorowanki); trzeba go wstawić do
  `studio/sites/dobranoc-site/tools/build.mjs` (`/privacy/` i `/en/privacy/`), zbudować i wypchnąć. Te adresy są już
  w `store.config.json` → `privacyPolicyUrl` i w aplikacji (strefa dorosłych → „O aplikacji i prywatność”).
- **Wysiłek:** S. **Kto:** Bob (OK treści) + Claude (publikacja na stronie).

### B4. Projekt EAS i aplikacja w App Store Connect
- **Co:** w `app.json` brak `extra.eas.projectId` (w `apps.json`: `eas_project_id: null`), w `eas.json` brak
  `submit.production.ios.ascAppId`. Bez tego `studio release dobranoc ios` się nie uda (build bez projektu, submit bez id).
- **Gdzie:** `studio link dobranoc` (eas init, zapisze projectId), potem Bob zakłada aplikację w ASC: bundle ID
  `com.tobob.dobranoc`, główny język polski, nazwa „Dobranoc, zwierzątka” (sprawdzić, czy wolna), SKU. Numer z adresu
  `appstoreconnect.apple.com/apps/<id>` → `eas.json` i `apps.json` (skill store-release).
- **Wysiłek:** S. **Kto:** Claude (`studio link`, wpisanie id) + Bob (logowanie Apple, założenie aplikacji).

### B5. Deklaracje w App Store Connect
- **Co:** App Privacy „Data Not Collected”; ankieta wieku z nowymi pytaniami (Shared Location, Dating, Social Media
  under 13 → nie); kategoria Kids i przedział wieku (B9); DSA „non-trader” dla tej aplikacji (App Store Regulations
  & Permits); prawa do treści (obrazki z własnej biblioteki Pastelek, MIT); kontakt do App Review (tylko w ASC, nigdy
  w repo); „Automatically release this version”. Języki pl, en-US, en-GB trzeba dodać w ASC przed
  `studio metadata` (EAS Metadata ich nie zakłada).
- **Gdzie:** App Store Connect; teksty i odpowiedzi gotowe w `store.config.json` (`advisory`, `review.notes` z sekcją
  „KIDS CATEGORY (GUIDELINE 1.3)”).
- **Wysiłek:** S. **Kto:** Bob.

### B6. Zrzuty ekranu do sklepu
- **Co:** w repo są tylko zrzuty z buildu DEV w rozmiarach z symulatora do README (`docs/screenshots`, np. 552×1200).
  Sklep wymaga iPhone 6,9" (1320×2868 albo 1290×2796) i, bo `supportsTablet: true`, iPad 13" (2064×2752), dla pl i en-US.
- **Gdzie:** `store/screenshots/<locale>/` (jak w Kolorowankach); źródło: symulator 6,9" i iPad 13" z
  `-dobranocRelease 1 -dobranocLang pl|en` i autoplayem (`tools/e2e/shots.mjs` umie robić klatki). Propozycja 5 kadrów:
  budzenie Sowy, wybór zwierzątka, kocyk Edyty, owieczki przez płotek, niebo dobranocne (+ Dolina Snów). Dymki
  na zrzutach są prawdziwe, jeśli 1.0 wychodzi z dymkami (B1 b). Wgranie: skill store-release (Chrome, ASC).
- **Wysiłek:** M. **Kto:** Claude (zrobić i wgrać) + Bob (wybór kadrów).

### B7. Build Release na prawdziwym iPhonie (TestFlight) i nagranie dla App Review
- **Co:** do tej pory: symulatory (DEV) i jeden emulator Androida. Nikt nie przeszedł wieczoru w buildzie Release na
  telefonie. Do sprawdzenia: dźwięk i przełącznik wyciszenia, telefon przychodzący w trakcie (E2E-LIFE-05), blokada
  ekranu (S1), płynność na starszym iPhonie, pierwsze uruchomienie po świeżej instalacji, bramka.
  Apple przy pierwszym zgłoszeniu prosiło o nagranie ekranu z fizycznego urządzenia (STORE_REVIEW_LESSONS: Sunset,
  Kolorowanki); notatka dla App Review zapowiada je jako załącznik.
- **Gdzie:** `studio build dobranoc ios` (po B4) → TestFlight; nagranie z Centrum sterowania od uruchomienia
  (mp4 ≤ 10 MB do ASC). Lista E2E z ⬜ i „D” w `docs/E2E.md` (LIFE-01…05, A11Y-02 VoiceOver).
- **Wysiłek:** M. **Kto:** Claude (build) + Bob (test na telefonie, nagranie).

### B8. Pierwsze wydanie = jaka wersja? — ✅ ROZSTRZYGNIĘTE: 1.0.0, `--version 1.0.0` (decyzja 4)
- **Co:** `studio release` zawsze podbija wersję: z `1.0.0` w `app.json` zrobi **1.0.1**. Dokumenty mówią o „1.0”.
  Jeśli ma być 1.0.0: `studio release dobranoc ios --version 1.0.0`. Pierwsza wersja nie ma What's New (Apple), studio
  to wie (`store/whats-new.json` → `unreleased` zostanie zapisane, ale nie trafi do ASC).
- **Wysiłek:** S. **Kto:** Bob (decyzja), Claude (komenda przy buildzie).

### B9. Kategoria Kids: przedział wieku — ✅ ROZSTRZYGNIĘTE: 5 i mniej (decyzja 2)
- **Co:** aplikacja jest dla 2–6 lat, Apple ma przedziały „5 i mniej” i „6–8”. W szkicu `store.config.json` jest
  `kidsAgeBand: FIVE_AND_UNDER` (jak Kolorowanki). Pytanie 7 z CONCEPT §11 jest formalnie otwarte.
- **Wysiłek:** S. **Kto:** Bob.

---

## SHOULD — przed 1.0, jeśli się da

### S1. Ekran gaśnie w trakcie wieczoru — ✅ ZROBIONE (decyzja 3)
- **Co:** aplikacja nie trzyma ekranu włączonego. Chwila zasypiania po każdym zwierzątku trwa 25–35 s bez dotyku,
  niebo dobranocne ok. 86 s. Przy blokadzie ekranu 30 s (domyślnie w trybie oszczędzania baterii) telefon może się
  zablokować w środku wieczoru, a kołysanka wtedy milknie (brak dźwięku w tle, świadomie).
- **Gdzie:** `expo-keep-awake` jest już w `node_modules` (zależność `expo`); np. `useKeepAwake` w
  `src/story/EveningScreen.tsx` do chwili, gdy niebo dobranocne przygaśnie (`Goodnight` → `onDim`), potem zwolnić.
  To pytanie 6 z CONCEPT §11 („grać w tle czy trzymać ekran włączony i przyciemniony?”).
- **Wysiłek:** S (+ nowy build DEV). **Kto:** Bob (decyzja) + Claude.

### S2. „Zacznij od nowa” bez potwierdzenia — ✅ ZROBIONE: łagodne drugie stuknięcie „Na pewno? Dotknij jeszcze raz” (6 s), bez systemowego okna; flowy `settings/08`, `09` stukają dwa razy
- **Co:** jedno stuknięcie od razu kasuje spotkane zwierzątka i dzisiejsze fakty. Kolorowanki pytają „Na pewno?”.
  Jest za bramką, więc dziecko tego nie zrobi, ale rodzic może przez pomyłkę.
- **Gdzie:** `src/app/grown-ups.tsx` (`setting-reset`). Nie zmieniałem, bo flowy Maestro innych agentów stukają raz
  i sprawdzają „Gotowe. Dolina jest znów świeża.” (`.maestro/flows/settings/08-…`, `09-…`): zmiana razem z nimi.
- **Wysiłek:** S. **Kto:** Claude (z właścicielami E2E), Bob (czy w ogóle chce).

### S3. Zależności: wersje zgodne z SDK 58
- **Co:** `expo-doctor`: expo 58.1.1 → ~58.1.2, react-native 0.88.1 → 0.88.2, expo-router 58.0.34 → ~58.0.35,
  expo-status-bar → ~58.0.6, react-native-screens 4.30.1 → ~4.31.0. (Druga uwaga doctora, brak `expo-asset`, jest już
  poprawiona.)
- **Gdzie:** `npx expo install --fix`, przebudowa klientów DEV na symulatorach, ponowny przebieg `npm run e2e`. Lepiej
  przed buildem sklepowym, ale po zakończeniu pracy agentów E2E (zmiana RN wymaga nowych buildów natywnych).
- **Wysiłek:** S–M. **Kto:** Claude.

### S4. Nazwa pod ikoną i nazwa angielska — ✅ ROZSTRZYGNIĘTE: pod ikoną „Dobranoc” (decyzja 4)
- **Co:** `name` „Dobranoc, zwierzątka” (20 znaków) jest też nazwą pod ikoną; iOS pokaże „Dobranoc, zwie…”. Można
  zostawić pełną nazwę w sklepie, a pod ikoną dać „Dobranoc” (`ios.infoPlist.CFBundleDisplayName`, Android osobno).
  Nazwa w sklepie en: w szkicu „Dobranoc – Goodnight Animals” (pytanie 9 z CONCEPT §11, wzór Kolorowanek).
- **Gdzie:** `app.json`, `store.config.json` → `apple.info.en-*.title`.
- **Wysiłek:** S. **Kto:** Bob (decyzja), Claude.

### S5. Teksty sklepu, notatka dla App Review i What's New: przeczytać
- **Co:** szkice gotowe: `store.config.json` (pl, en-US, en-GB: tytuł, podtytuł, opis, słowa kluczowe, tekst promocyjny,
  adresy, kategorie Education + Entertainment, ankieta wieku, notatka dla App Review po angielsku z sekcją Kids 1.3,
  bez kontaktu), `store/whats-new.json` (tekst pierwszej wersji, np. do Google Play). Limity sprawdzone (tytuły ≤ 30,
  słowa kluczowe ≤ 100, opis ≤ 4000, notatka 3475/4000).
- **Wysiłek:** S. **Kto:** Bob.

### S6. Długość krótkiego wieczoru — przeliczone 2026-12-10: `LAMBS` z pomiarów (krótki ≈ 7 min z owieczkami), zob. RELEASE-1.0 §4
- **Co:** zmierzone (RELEASE-1.0 §4): krótko 5 min 47 s (z gwiazdkami), długo 10 min 2 s. Cel Boba z 2026-12-09:
  „cały wieczór 8–10 min; krótko ok. 6–8”. Krótki wieczór z gwiazdkami jest tuż pod 6 min (owieczki liczą się
  pod cel 7 min, gwiazdki nie). Bez głosów to i tak przybliżenie (B1). Nic nie zmieniałem (czasy to decyzja Boba).
- **Wysiłek:** S. **Kto:** Bob (czy tak zostaje), Claude (pomiar po nagraniach).

### S7. Test układu na iPadzie i w oknach
- **Co:** `supportsTablet: true`, wszystkie orientacje, `UIRequiresFullScreen: false`, więc iPad ma Split View
  i Stage Manager, a iPhone obrót. Ostatni commit poprawił liczenie w szerokim układzie, czyli takie błędy się zdarzają.
  Do przejścia zestaw 1.0 na iPadzie 13" (pion i poziom) i w wąskim oknie (E2E-LAYOUT).
- **Gdzie:** symulator „Dobranoc Shots iPad”, `tools/e2e/shots.mjs --landscape`. Alternatywa: `supportsTablet: false`
  na 1.0 (wtedy bez zrzutów iPada, ale iPad pokaże powiększoną wersję iPhone'a).
- **Wysiłek:** M. **Kto:** Claude (agenci E2E), Bob (decyzja, jeśli iPad ma poczekać).

### S8. Dokumenty E2E i karta studia — E2E.md poprawione („Pana Sowy”); karta studia: zostaje dla studia
- **Co:** `docs/E2E.md` (E2E-START-02) cytuje stary tekst „Dotknij Pana Sowę…” (poprawiony w aplikacji na „Pana
  Sowy”). `STUDIO.md` i `apps.json` (`notes`, `summary`) mówią jeszcze o Skii 2.14 i „prototypie”.
- **Wysiłek:** S. **Kto:** Claude (E2E.md: agenci E2E; `apps.json` przy wydaniu robi studio).

---

## LATER — po 1.0

- **L1. Pozostałe 15 języków** (`src/i18n/index.ts` `LOCALES`/`STORY_LANGS`, scenariusze, potok tłumaczeń jak na
  kanale). Po dodaniu przywrócić je w `app.json` (`CFBundleLocalizations`, `expo-localization` → `supportedLocales`;
  na 1.0 są tylko pl i en, żeby App Store i ustawienia iOS nie obiecywały 17 języków). M–L, Claude + Bob (pl/en first).
- **L2. Ustawienia z CONCEPT §7, których nie ma:** „Mój wieczór” (kąpiel, piżama, zęby), blokada do rana, drugi język,
  wybór kołysanki. M każde, Bob (czy w ogóle).
- **L3. Funkcje silnika z RELEASE-1.0 §2:** otulanie na głowie i pod głową (wrócą `snowman.hat`, `squirrel.nut`,
  `koala.mama`, `kangaroo.kocyk`), kolor ośmiornicy po wyborze. M, Claude.
- **L4. Google Play** (osobna ścieżka): nowe konto wymaga weryfikacji i testu zamkniętego 12 testerów × 14 dni
  (`studio/docs/GOOGLE_PLAY_TESTERS.md`), program Families, Data safety „brak zbierania”, IARC, odpowiedzi do konsoli
  (`store/play/console-answers.md` jak w Kolorowankach), zrzuty z telefonu, test dźwięku na prawdziwym Androidzie
  (emulator: „Cannot create AudioTrack”), Vulkan 1.1 w manifeście (decyzja Boba). L, Claude + Bob.
- **L5. Informacje o licencjach bibliotek** (React Native, Skia BSD-3, Reanimated…) w aplikacji albo w
  `THIRD_PARTY_NOTICES.md`, jak w Pastelkach. Rodzeństwo (Kolorowanki, Pasujki) też tego nie ma. S, Claude.
- **L6. Nowsze obrazki spoza wydania:** `giraffe` v6, `tygrys` v2 są w bibliotece (`npm run sync-art -- --dry`).
  Zestawu 1.0 nie dotyczy. S, Claude (`studio sync-art dobranoc`).
- **L7. Porządki w konfiguracji:** nieużywany szablonowy `assets/expo.icon` (logo Expo; gdyby ktoś wskazał go w
  `ios.icon`, pod ikoną byłoby logo Expo) do usunięcia; `UIUserInterfaceStyle` wychodzi `Automatic` mimo
  `userInterfaceStyle: dark` (wymusza to `dark` w konfiguracji splasha, oba warianty splasha mają ten sam kolor tła,
  więc bez wpływu na wygląd). S, Claude.
- **L8. Rozmiar paczki:** release ma w JS wszystkie 69 scenariuszy i 222 rigi (ok. 1,5 MB), choć gra 17 zwierzątek;
  muzyka 6,7 MB. Nie przeszkadza, ale można odfiltrować w `tools/scenarios/build-index.mjs` dla buildu release. S–M.
- **L9. Pytania z CONCEPT §11** (1–12) są formalnie otwarte, choć większość rozstrzygnęła się w pracy (np. owieczki,
  ikona, nastrój i BRAND §9). Oznaczyć odpowiedzi w dokumencie. S, Claude.

---

## Przejrzane i w porządku

- **Tożsamość:** `com.tobob.dobranoc` (iOS i Android), `owner: tobobu`, `scheme: dobranoc`, `ITSAppUsesNonExemptEncryption:
  false`, build number z EAS (`appVersionSource: remote`, `autoIncrement`), `appleTeamId` ustawiony.
- **Ikona i splash:** sowa na księżycu (kierunek C, Bob 2026-12-10), 1024×1024 bez przezroczystości, warianty dark
  i tinted dla iOS, adaptive icon z monochromem dla Androida, splash z całą chmurką. Zostaje tylko pytanie, czy to już
  ostateczna ikona („idź w tym kierunku”).
- **Dzieci i prywatność:** zero zapytań sieciowych, brak SDK reklam i analityki, brak uprawnień (iOS bez
  `*UsageDescription`, Android `blockedPermissions` z `AD_ID`), `expo-audio` bez mikrofonu i bez tła, brak linków
  wychodzących (pilnuje tego `tests/unit/offline-privacy.test.ts`), ustawienia za bramką (przytrzymanie 3 s +
  mnożenie słowami, za każdym razem inne, Anuluj). Privacy manifest: brak śledzenia i zbieranych danych.
- **Obrazki zestawu 1.0:** wszystkie 80 (zwierzątka, domki, rekwizyty, obrazki silnika) są zatwierdzone i opublikowane
  w bibliotece w wersjach z `tools/art/src/versions.json` (porównane plik po pliku z `janusz:/srv/pastelki/data/public`).
  Dawne „czeka na Boba” z `docs/scenarios/PARTS-PENDING.md` (owl v6, cat v6, snowman v5, lis polarny v3 zima i lato,
  zaspa-z-norka v1) są już zatwierdzone. Zwierzątka z rysunkiem zastępczym nie wchodzą do release (`release.ts`).
- **Przebieg wieczoru:** brak ślepych zaułków dla dziecka: każda mechanika ma podpowiedź po dwóch próbach i rączkę,
  części `touch` bez rigu wracają do głowy (walidator odrzuca je w wydaniu), Dolina Snów tylko na początku, cofnięcie
  z Doliny i ze strefy dorosłych działa, bramka po złej odpowiedzi wraca do wieczoru. Po zakończeniu aplikacja świadomie
  zasypia (bez „jeszcze raz?”); nowy wieczór po ponownym uruchomieniu albo następnego dnia (teraz także bez zabijania
  aplikacji, zob. niżej).
- **Technika:** zabezpieczenie bez GPU (`GpuFallback`), oszczędny tryb, „Ogranicz ruch” (niebo, przechylanie, kołysanie,
  zwierzątko), pamięć odporna na zepsute dane (`saneMemory`, E2E-MEM-07), błędy w workletach pozy nie wywracają
  sceny, sesja audio „ambient” (przełącznik wyciszenia, miksowanie, pauza w tle; w DEV na symulatorach cisza), wszystkie
  argumenty DEV i sonda E2E za `__DEV__` (test REL-02), brak `console.*` w Release poza DEV.
- **Licencje:** kod MIT (`LICENSE`), muzyka i dźwięki własne (`assets/audio/LICENSES.md`), obrazki z biblioteki Pastelek
  (MIT), font systemowy (bez dołączonych fontów).

---

## Zrobione w tym przeglądzie

- **Konfiguracja (`app.json`):** języki iOS i Androida (`CFBundleLocalizations`, `supportedLocales`) ograniczone do pl i en,
  czyli tego, co 1.0 naprawdę mówi; privacy manifest uzupełniony o powody API React Native i expo-file-system (czasy
  plików, czas od startu systemu, miejsce na dysku); `expo-asset` jako bezpośrednia zależność (expo-doctor; `npx expo
  install` dopisał też jego plugin do `plugins`, bez opcji nic nie robi).
- **Ekran błędu:** `src/story/CalmError.tsx` jako `ErrorBoundary` w `src/app/_layout.tsx` i `src/app/index.tsx`:
  spokojna noc z kołysanką i cichym „Spróbuj jeszcze raz” zamiast pustego ekranu; chowa też splash, gdyby błąd był
  przed pierwszym układem. DEV: `-dobranocCrash 1`.
- **Nowy dzień po powrocie z tła:** aplikacja zostawiona na noc na przygaszonym niebie dobranocnym zaczyna następnego
  wieczoru od zachodu słońca (wcześniej po powrocie było wczorajsze ciemne niebo bez niczego do zrobienia, jeśli
  iOS nie zamknął aplikacji). W obrębie tego samego wieczoru nic się nie zmienia (E2E-LIFE-03).
- **Strefa dorosłych:** karty „Jak to działa” (wieczór dla rodzica, gdzie co jest, „czytaj dymki na głos”, dopóki język
  nie ma nagrań) i „O aplikacji i prywatność” (wersja, co zostaje na urządzeniu, adres polityki i kod jako zwykły
  tekst, bez linków). Na końcu listy, żeby ustawienia i flowy E2E zostały na swoich miejscach. Szkic pl/en dla Boba.
  DEV: `-dobranocScroll end`.
- **Dostępność:** VoiceOver czyta mechaniki słowami (pl/en) zamiast „♥”, „🐑”, „2 / 5” i angielskich nazw części.
- **Pasek statusu** jasny na wszystkich ekranach (w strefie dorosłych i w Dolinie był ciemny na ciemnym tle).
- **Tekst:** „Dotknij Pana Sowy, żeby go obudzić” (było „Pana Sowę”).
- **Sklep:** `store.config.json`, `store/whats-new.json`, `store/privacy-policy.md` (szkice), CHANGELOG [Unreleased].
- **Dokumenty:** stan obrazków w `docs/scenarios/PARTS-PENDING.md`, kangur `skoki` odhaczony w `docs/RELEASE-1.0.md`,
  stare „3 albo 5 zwierzątek” w komentarzach.

## Ile zostało do zgłoszenia

- **Ścieżka „1.0 z dymkami” (B1 b):** ok. 1–2 dni pracy, głównie czekanie na Boba: akceptacja tekstów i szkiców (B2,
  S5), polityka na stronie (B3), EAS + ASC (B4, B5), zrzuty (B6), build i test w TestFlight z nagraniem (B7).
- **Ścieżka z głosami (B1 a, zalecana):** dodatkowo 2–4 dni: generowanie 2 × 254 kwestii, odsłuch pl i en, podpięcie,
  nowy pomiar wieczoru i nowe zrzuty.
- Android osobno (L4): konto i 14 dni testu zamkniętego wyznaczają termin niezależnie od pracy.
