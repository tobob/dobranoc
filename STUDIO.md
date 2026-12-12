# Dobranoc, zwierzątka — karta aplikacji

Plik studia: czytaj go zanim zaczniesz pracę nad aplikacją, a po każdej istotnej zmianie dopisz linijkę do **Historii**.

| | |
|---|---|
| Slug / folder | `dobranoc` · `studio/apps/dobranoc` |
| iOS bundle ID | `com.tobob.dobranoc` |
| Android package | `com.tobob.dobranoc` |
| EAS | konto `tobobu`, projectId w `app.json` → `extra.eas.projectId` (`studio link dobranoc`) |
| Repo | `github.com/tobob/dobranoc` (publiczne, MIT) |
| Utworzona | 2026-12-08 |

## Co robi

Spokojny rytuał przed snem (5–10 min) dla dzieci 2–6 lat: Pan Sowa prosi o pomoc w usypianiu zwierzątek, liczenie owieczek z Edytą, kołysanka z gwiazd, aplikacja „zasypia”. Całkowicie offline, bez uprawnień, bez monetyzacji (decyzja Boba 2026-12-08). Koncepcja i wszystkie kwestie: `docs/CONCEPT.md` (SZKIC do akceptacji Boba).

## Architektura i pułapki

- `src/engine/` — port silnika animacji z filmów Pastelek (Skia 3, wcześniej 2.14, + Reanimated 4 worklety): oddech, mrugnięcia, miny, usta, cząsteczki, wiatr, skrzydła. Zasada: liczby trzymamy zgodne z `pastelki/frontend/src/video` (komentarz na górze każdego pliku mówi, skąd).
- Postaci: rysunki z biblioteki → `tools/art/rig.mjs` → `src/art/rigs/*.ts` (wygenerowane, nie edytować). Źródło: `tools/art/src/<slug>.svg` + wersja w `SOURCES`.
- Scena prototypu: `src/scenes/edyta-blanket/`; nastrój „w chmurce” (Bob 2026-12-08): `src/feel/` (DuskMeadow, TouchGlow). Układ liczony z rozmiaru okna (iOS 27).
- Pułapki Skii 2.14: `createPicture` w worklecie (UI) wywalał się na metodach canvasu → cząsteczki to pula `<Circle>`; `SkPath` jest niemutowalny (budowanie przez `Skia.PathBuilder`); `useFrameCallback().timeSinceFirstFrame` zeruje się przy ponownej rejestracji — zegar liczyć od `f.timestamp`.
- Metro z `CI=1` nie przeładowuje plików — do pracy uruchamiać bez CI.
- Brak uprawnień; Android `blockedPermissions` (także VIBRATE — haptyka przez `performAndroidHapticsAsync`).
- Pliki `Particles.tsx` vs `particles.ts` kolidowały na macOS (system plików bez wielkości liter) → komponent nazywa się `ParticleLayer.tsx`.
- DEV: `xcrun simctl launch <udid> com.tobob.dobranoc -dobranocAuto full -AppleLanguages "(pl)"` odgrywa scenę sama (zrzuty). `openurl` z simctl pokazuje systemowe „Open in…?”, które zostaje do restartu symulatora.

## Sklepy

- **iOS:** nie wydana; App Store Connect: https://appstoreconnect.apple.com/apps/6845745393 (ascAppId 6845745393, EAS `@tobobu/dobranoc`). **Pierwsze wydanie: `studio release dobranoc ios --version 1.0.0`** (Bob 2026-12-10: pierwsza wersja 1.0.0; bez flagi studio podbiłoby na 1.0.1). 1.0 z dymkami (bez głosów), Kids „5 i mniej”, pod ikoną „Dobranoc” (`plugins/with-icon-name.js`), w sklepie pełna nazwa.
- **Android:** nie wydana

## Historia

- 2026-12-08: utworzona (`studio new`), koncepcja `docs/CONCEPT.md` (szkic), prototyp sceny „Edyta pod kocykiem” z portem silnika animacji z filmów.
- 2026-12-10: przegląd przed 1.0 → `docs/REVIEW-1.0.md` (BLOCKER / SHOULD / LATER). Szkice sklepu: `store.config.json` (pl, en-US, en-GB, notatka dla App Review z sekcją Kids 1.3, bez kontaktu), `store/whats-new.json`, `store/privacy-policy.md` (do wstawienia na `dobranoc-site`). Brakuje: projektu EAS (`studio link`), `ascAppId`, polityki na stronie, zrzutów, decyzji o głosach.
- 2026-12-10: decyzje Boba do 1.0 (`docs/REVIEW-1.0.md`): z dymkami, Kids 5 i mniej, ekran nie gaśnie w trakcie wieczoru (`expo-keep-awake`), pierwsza wersja 1.0.0 (`--version 1.0.0`), pod ikoną „Dobranoc”. Wyciek pamięci w długiej sesji naprawiony (`src/engine/jsCall.ts`), owieczki przeliczone z pomiarów, poprawki treści z przeglądu klatek.
- 2026-12-10: App Store Connect przygotowany do 1.0.0 (Claude): App ID `com.tobob.dobranoc`, rekord 6845745393, nazwy i podtytuły pl/en-US/en-GB, Education + Entertainment, Kids 5 i mniej, Free w 174 krajach bez Chin, teksty wersji 1.0.0, notatka dla App Review (bez kontaktu), wydanie automatyczne, 36 zrzutów (`store/screenshots`, `tools/store/screenshots.mjs`); projekt EAS podłączony; polityka prywatności na dobranoc-site. Bob: deklaracje (lista w `store/ASC-CHECKLIST.md`), build, TestFlight, nagranie (`store/app-preview-script.md`), zgłoszenie.
- 2026-12-12 09:35 — wersja 1.0.0 → 1.0.0 (każdy upload do sklepu = nowa wersja): An app left open overnight on the dimmed goodnight sky starts tonight's evening at sunset when it comes back the next day (after 6:00), instead of staying on yesterday's dark screen. Within the same evening it still carries on where it was.
- 2026-12-12 - Google Play: materiały sklepu w `store/play/` (teksty pl-PL/en-US/en-GB, ikona 512 i grafika 1024×500 z `tools/store/play-graphics.mjs`, po 6 zrzutów pl/en z emulatora, `console-answers.md` krok po kroku). Test na emulatorze (build Release): cały wieczór pl i en, bramka, strefa dorosłych, język, Dolina; poprawka: pusty szary krąg w nagłówku Doliny Snów.
- 2026-12-12 — Google Play: aplikacja założona, deklaracje (PEGI 3, 5 i mniej, Families, Teacher Approved, brak danych), listing/grafiki/zrzuty przez bin/play, build na teście zamkniętym (alpha, grupa testers-community@googlegroups.com, 178 krajów) wysłany do review Google.
- 2026-12-12 20:36 — wersja 1.0.0 → 1.0.1 (każdy upload do sklepu = nowa wersja): Refreshed pictures and small improvements.
