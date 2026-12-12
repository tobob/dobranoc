# Dobranoc, zwierzątka - odpowiedzi do Google Play Console (krok po kroku)

Pakiet: `com.tobob.dobranoc` · wersja w app.json: 1.0.0 · spokojny rytuał przed snem dla dzieci 2-6 lat · aplikacja po polsku i angielsku (pl-PL, en-US, en-GB w `listing/`).
Kolejność jak w Konsoli (Utwórz aplikację → Dashboard „Skonfiguruj aplikację” → Obecność w sklepie). Gdzie brzmienie pytań może się różnić, odpowiadaj według sensu. `<...>` = wpisz własne dane (w plikach nie ma danych osobowych). Wzór: `kolorowanki/store/play/console-answers.md`.

## 0. Utwórz aplikację

| Pole | Odpowiedź |
|---|---|
| Nazwa aplikacji | `Dobranoc, zwierzątka` (pl-PL, 20/30 znaków; en-US i en-GB: `Dobranoc – Goodnight Animals`, 28/30, jak w App Store) |
| Domyślny język | **polski – pl-PL** (Apple: polski jako główny; nazwa jest polska) |
| Aplikacja czy gra | **Aplikacja** (rytuał przed snem z prostymi czynnościami, bez poziomów, punktów, wyników i przegranej; Apple: Education + Entertainment) |
| Bezpłatna czy płatna | **Bezpłatna** (zmiana na płatną później niemożliwa) |
| Deklaracje | zasady programu dla deweloperów + przepisy eksportowe USA: zaznacz |

## 1. Dostęp do aplikacji

**„Wszystkie funkcje są dostępne bez specjalnego dostępu”** (brak konta/logowania). Dla recenzenta wklej (po angielsku) w instrukcjach/notatkach:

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

## 2. Reklamy

**Nie, moja aplikacja nie zawiera reklam.** W aplikacji nie ma też żadnych linków wychodzących (adres polityki i kodu są w strefie dorosłych jako zwykły tekst, nie link).

## 3. Ocena treści (IARC)

E-mail do certyfikatu: `<twój e-mail kontaktowy>`.

| Pytanie | Odpowiedź |
|---|---|
| Kategoria | **„Referencyjna, informacyjna lub edukacyjna”** (jeśli jest tylko „wszystkie inne typy aplikacji” - wybierz to; wynik ten sam) |
| Przemoc (też kreskówkowa), krew | **Nie** |
| Strach / horror / treści niepokojące | **Nie** (noc jest łagodna: śpiące zwierzątka, księżyc, gwiazdy; nic nie straszy) |
| Seksualność, nagość | **Nie** |
| Wulgaryzmy, grubiański humor | **Nie** |
| Substancje kontrolowane (alkohol, tytoń, narkotyki) | **Nie** |
| Hazard, symulowany hazard, loot boxy | **Nie** |
| Użytkownicy komunikują się / wymieniają treści | **Nie** (brak czatu, kont, udostępniania) |
| Treści generowane przez użytkowników widoczne dla innych | **Nie** |
| Udostępnianie lokalizacji / danych osobowych | **Nie** |
| Zakupy cyfrowe | **Nie** |
| Nieograniczony dostęp do internetu / przeglądarka | **Nie** (aplikacja w ogóle nie łączy się z internetem i nie ma linków) |
| Reklamy / konkursy / produkty z ograniczeniem wieku | **Nie** |

Spodziewany wynik: PEGI 3 / ESRB Everyone / USK 0 (ocenia IARC). Apple: 4+, wszystkie pytania „None” (`store.config.json` → `advisory`).

## 4. Grupa docelowa i treść

| Krok | Odpowiedź |
|---|---|
| Grupy wiekowe | **TYLKO „5 lat i mniej”** (decyzja Boba 2026-12-10 dla Apple: Kids „5 i mniej”, `kidsAgeBand: FIVE_AND_UNDER`) |
| Czy aplikacja przyciąga dzieci | **Tak** |
| Reklamy | brak → nie dotyczy certyfikowanych SDK Families |
| Polityka Families | zaakceptuj / potwierdź zgodność (§4a) |
| Teacher Approved | opcjonalnie włącz; w opisie nie wspominaj o odznace przed przyznaniem |

Uwaga: opisy mówią „od 2 do 6 lat” (tak jak w App Store), a grupa w Play to 5 i mniej. Google porównuje deklarację z treścią i listingiem; 6-latek mieści się w treści dla maluchów, a wybór „6-8” wciągnąłby aplikację w wymagania dla starszych dzieci. Jeśli recenzja Play zakwestionuje rozbieżność: dodać grupę „6-8” (te same zasady Families, nic w aplikacji się nie zmienia) albo zmienić w opisach na „od 2 do 5 lat”.

### 4a. Zgodność z Families
- Brak reklam, brak SDK analitycznych/reklamowych/crash, brak konta, brak zakupów.
- Brak sieci: aplikacja nie wysyła żadnych zapytań (test `tests/unit/offline-privacy.test.ts`), wszystkie obrazki, muzyka i teksty są wbudowane.
- Brak uprawnień: `android.blockedPermissions` usuwa m.in. AD_ID, RECORD_AUDIO, CAMERA, lokalizację, READ/WRITE_EXTERNAL_STORAGE, READ_MEDIA_*, VIBRATE, SYSTEM_ALERT_WINDOW, FOREGROUND_SERVICE. Zweryfikuj w scalonym manifeście (App bundle explorer) po pierwszym buildzie.
- „Ruch przy przechylaniu” czyta czujnik ruchu (grawitacja, Reanimated `useAnimatedSensor`) tylko na bieżąco, gdy aplikacja jest otwarta, nic nie zapisuje; nie wymaga uprawnień; wyłączany w strefie dorosłych.
- Strefa dorosłych za bramką rodzica (przytrzymaj 3 s + mnożenie słowami). Brak linków wychodzących.
- Polityka prywatności w Konsoli i skrót w aplikacji (strefa dorosłych → „O aplikacji i prywatność”).

## 5. Bezpieczeństwo danych

| Pytanie | Odpowiedź |
|---|---|
| Czy aplikacja zbiera lub udostępnia wymagane typy danych? | **Nie** |
| Szyfrowanie / usuwanie danych | nie dotyczy |
| Znacznik zgodności z Play Families | zaznacz, jeśli oferowany |
| Polityka prywatności | `https://tobob.github.io/dobranoc-site/en/privacy/` (wersja angielska; polska: `https://tobob.github.io/dobranoc-site/privacy/`). Obie opublikowane (ostatnia aktualizacja 10 grudnia 2026) i takie same jak w aplikacji (`grownups.aboutPolicy`) i w `store.config.json` → `privacyPolicyUrl` |

Sprawdzone w kodzie:
- Brak `fetch`/XHR/WebView i brak `Linking.openURL` w `src/`: nic nie wychodzi z urządzenia.
- Lokalnie (expo-sqlite kv-store): ustawienia, spotkane zwierzątka, ostatnia kraina i zakończenie, dzisiejsze fakty (`src/story/memory.ts`, `src/audio/settings.ts`, `src/engine/power.ts`). „Zacznij od nowa” kasuje spotkane zwierzątka i fakty; odinstalowanie kasuje wszystko.
- Dane z czujnika ruchu nie są zapisywane ani wysyłane (nie są „zbierane” w rozumieniu Play).
- W manifeście zostają uprawnienia z szablonu React Native/Expo: INTERNET, ACCESS_NETWORK_STATE, WAKE_LOCK (ekran nie gaśnie w trakcie wieczoru, `expo-keep-awake`), MODIFY_AUDIO_SETTINGS (expo-audio). Sprawdzone na buildzie z 2026-12-12 (`dumpsys package`). Aplikacja nie używa sieci; Play nie każe deklarować tych uprawnień, a formularz danych dotyczy tego, co aplikacja faktycznie zbiera.
- Auto Backup Androida do Dysku Google użytkownika to funkcja systemu, nie zbieranie przez dewelopera.

## 6. Identyfikator reklamy

**Nie** - `com.google.android.gms.permission.AD_ID` w `android.blockedPermissions`. Zweryfikuj w scalonym manifeście po pierwszym buildzie.

## 7. Pozostałe deklaracje

| Deklaracja | Odpowiedź |
|---|---|
| Aplikacje rządowe | **Nie** |
| Funkcje finansowe | **Brak** |
| Zdrowie | **Brak** (to nie aplikacja zdrowotna ani do snu w sensie medycznym: nie mierzy snu, nie daje porad; to zabawa przed snem) |
| Aplikacje informacyjne | **Nie** |
| COVID-19 | **Nie** (jeśli sekcja jest) |
| Foreground service | brak (zablokowane FOREGROUND_SERVICE; muzyka nie gra w tle) |
| Uprawnienia do zdjęć i filmów | **nie używa** (READ_MEDIA_IMAGES/VIDEO zablokowane) |
| Pełnoekranowe intencje / alarmy / dostępność | nie używa |
| Polityka prywatności | `https://tobob.github.io/dobranoc-site/en/privacy/` |
| DSA (UE) | zgodnie z kontem (osoba fizyczna) |

## 8. Kategoria i tagi

| Pole | Odpowiedź |
|---|---|
| Aplikacja/gra | Aplikacja |
| Kategoria | **Edukacja** (rekomendacja, jak Kolorowanki; prawdziwe fakty o śnie zwierząt, odbiorca to maluchy, obok Families/Teacher Approved). Alternatywa: **Rodzicielstwo** (rytuał wieczorny dla rodzica z dzieckiem) - słabiej widoczna dla rodzin szukających aplikacji dla dzieci. Kategorię można zmienić później. |
| Tagi | do 5 z listy Konsoli: dziecięce/dla maluchów, przed snem/kołysanki (jeśli jest), zwierzęta, edukacja (przedszkole), offline |
| Dane kontaktowe | E-mail `<publiczny e-mail kontaktowy>` (wymagany), strona `https://tobob.github.io/dobranoc-site/` (en: `.../en/`), telefon opcjonalnie |

## 9. Główna wersja sklepowa

Dla każdego języka (`listing/*.json`): tytuł, krótki opis, pełny opis; „Co nowego” z `release_notes`.
Kolejność: pl-PL (domyślny), potem en-US, en-GB.
Grafika: `graphics/icon-512.png`, `graphics/feature-graphic.png` (bez tekstu; obie z `node tools/store/play-graphics.mjs`, z ikony „Sowa na księżycu”), zrzuty telefonu w `screenshots/phone/pl/` (pl-PL) i `screenshots/phone/en/` (en-US i en-GB), po 6 sztuk, 1080×2150 (proporcje 2:1, limit Play; zrobione 2026-12-12 na emulatorze Pixel 9 z lokalnym buildem Release, przycięte bez paska stanu i nawigacji). Na Androidzie „Oszczędny tryb” jest domyślnie włączony (mniej warstw nieba i świetlików), więc zrzuty pokazują to, co zobaczy użytkownik.
Teksty pochodzą z opisów App Store (`store.config.json`), z jedną zmianą: „Za darmo, bez reklam i bez zakupów” → „Bez reklam i bez zakupów” (Play sam pokazuje „Bezpłatna”, a słowo „darmowy” w metadanych Play bywa traktowane jako obietnica). Opis zostawia zdanie o „darmowej bibliotece” Pastelek (opis biblioteki, nie aplikacji), jak w Kolorowankach.
Opisy mówią, że na razie postaci mówią w dymkach (bez nagranych głosów) - zmienić, gdy przyjdą głosy (`docs/REVIEW-1.0.md` B1).
