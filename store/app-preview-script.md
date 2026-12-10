# Dobranoc, zwierzątka: scenariusze nagrań (App Store)

Dwa nagrania do pierwszego wydania (1.0.0, 2026-12):

- **A. App Preview** (film na stronie aplikacji w App Store, 15–30 s, pion, iPhone 6,9"). Nieobowiązkowe, ale pomaga
  rodzicom zobaczyć spokojne tempo. Dwie wersje językowe: **pl** (aplikacja po polsku) i **en-US** (po angielsku).
- **B. Nagranie dla App Review** (załącznik w App Review Information). Apple prosi o nie przy pierwszym zgłoszeniu
  (Sunset 2026-11-03, Kolorowanki 2026-11-20; `studio/docs/STORE_REVIEW_LESSONS.md`). Kategoria Kids: musi pokazać
  bramkę rodzicielską i strefę dorosłych. Nagrywa Bob na swoim iPhonie, z buildu z TestFlight.

Zasady dla obu (BRAND §3, §17; Guideline 2.3.4): tylko prawdziwy obraz z aplikacji, bez ramki telefonu, bez rąk, bez
lektora. Nic nie obiecujemy: wersja 1.0 ma **dymki z tekstem, nie głosy** (decyzja Boba 2026-12-10), więc w filmie
i podpisach nie ma „posłuchaj” ani „Pan Sowa opowiada”. Bez wykrzykników, liczników, „pobierz teraz”.

---

## A. App Preview (15–30 s, pion)

### Wymagania Apple (sprawdzone 2026-12-10, developer.apple.com → App preview specifications)

| | |
|---|---|
| Rozmiar dla iPhone 6,9" (i 6,5") | **886 × 1920** (pion). 1080 × 1920 to rozmiar dla iPhone'a 5,5" z przyciskiem Home: **nie** do slotu 6,9". |
| iPad 13" (opcjonalnie) | 1200 × 1600 (pion) |
| Długość | 15–30 s (celujemy w **28 s**) |
| Klatki | maks. 30 fps (stałe **30 fps**) |
| Wideo | H.264, progresywnie, High Profile do poziomu 4.0, ok. 10–12 Mb/s (albo ProRes 422 HQ w .mov) |
| Dźwięk | stereo, AAC 256 kb/s, 44,1 albo 48 kHz, wszystkie ścieżki włączone |
| Plik | .mp4, .mov albo .m4v, maks. 500 MB |
| Klatka okładki (poster frame) | wybierana w ASC; proponuję 0:10 (Edyta pod kocykiem) |

### Plan ujęć, sekunda po sekundzie (28 s)

Muzyka przez cały film: własna muzyka aplikacji (`assets/audio/music/`), łagodnie wchodzi i gaśnie. Podpisy
(opcjonalnie, 3–5 słów, Nunito 800, kremowy tekst `#FFFCF6` z delikatnym cieniem, w górnej ⅓ kadru, pojawiają się
i znikają przez 0,4 s, tylko na ujęciach 1, 3, 5, 6). Bez podpisów film też działa.

| Czas | Ujęcie | Co widać (prawdziwy ekran aplikacji) | Podpis pl | Caption en |
|---|---|---|---|---|
| 0:00–0:04 | **1. Budzimy Pana Sowę** | Zachód słońca, Pan Sowa drzemie na gałęzi, pod nim „Dotknij Pana Sowy, żeby go obudzić” i rączka. Stuknięcie: sowa otwiera oczy, przeciąga skrzydła, dymek „Uuu-hu! Dobry wieczór!”. | Spokojny wieczór z Panem Sową | A calm evening with Mr Owl |
| 0:04–0:08 | **2. Wybieramy zwierzątko** | Dymek „Komu dziś pomożemy zasnąć?”, 2–3 karty śpiących zwierzątek; karta owcy Edyty zostaje wybrana i odlatuje na scenę. | (bez podpisu) | (no caption) |
| 0:08–0:13 | **3. Otulamy kocykiem** | Edyta wybiera kolor kocyka, kocyk jedzie na nią palcem (przeciąganie), Edyta ziewa i zamyka oczy. | Kocyk dla owcy Edyty | A blanket for Edyta |
| 0:13–0:17 | **4. Skrzydło Pana Sowy** | Zakończenie „gwiazdki”: dymek „Dotknij mojego skrzydła. Pomacham ci na dobranoc.”, dotknięcie skrzydła, sowa macha: „Uu-hu! Pa, pa.” | (bez podpisu) | (no caption) |
| 0:17–0:22 | **5. Owieczki przez płotek** | Zakończenie „owieczki”: owieczki po kolei przeskakują drewniany płotek obok Edyty i zasypiają po drugiej stronie. | Liczymy owieczki | Counting sheep |
| 0:22–0:28 | **6. Niebo na dobranoc** | Nocne niebo wschodzi nad łąką (mgławica, gwiazdy, śpiący księżyc), dymek „Dobranoc. Kolorowych snów.”, ekran powoli przygasa do ciemności. | Wieczór, który ma koniec | An evening that ends |

Ujęcia 4 i 5 to dwa różne zakończenia (aplikacja na zmianę daje jedno albo drugie), więc pochodzą z dwóch nagrań.
To w porządku: film jest montażem prawdziwych nagrań ekranu. Przejścia: krótkie przenikanie 0,3 s, bez efektów.
Nie przyspieszamy obrazu (żadnego `-dobranocFast` ani `setpts`): długie chwile skracamy cięciem.

### Nagranie w symulatorze (build DEV, bez stukania)

W symulatorze na tym Macu stuknięcia nie działają, więc każdą scenę odgrywa autoplay buildu DEV z argumentami
startowymi (`src/app/index.tsx`, `src/story/e2e.ts`). Jeden symulator, iPhone 17 Pro Max (ekran 1320 × 2868, ta sama
proporcja co 886 × 1920). Build DEV na symulatorze gra po cichu (`-dobranocSound 1` włącza dźwięk do odsłuchu, ale
`simctl recordVideo` i tak nie nagrywa dźwięku), dlatego muzykę dokładamy przy montażu z plików aplikacji.

**Nie** dodawać `-dobranocE2E 1` (pokazuje w lewym dolnym rogu drobne teksty sondy testowej). Bez niego DEV może
pokazać żółty pasek LogBox z ostrzeżeniem: takie ujęcie nagrać jeszcze raz.

```bash
cd ~/.openclaw/workspace/studio/apps/dobranoc
UDID=$(xcrun simctl create "Dobranoc Preview" com.apple.CoreSimulator.SimDeviceType.iPhone-17-Pro-Max)   # raz
xcrun simctl boot $UDID && xcrun simctl bootstatus $UDID -b
xcrun simctl install $UDID ~/Library/Developer/Xcode/DerivedData/Dobranoczwierzatka-*/Build/Products/Debug-iphonesimulator/Dobranoczwierzatka.app
xcrun simctl ui $UDID appearance dark
xcrun simctl status_bar $UDID override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3
npx expo start --port 8099 &          # Metro (bez CI=1)

LANG_APP=pl                            # potem en dla wersji en-US
COMMON="-RCT_jsLocation localhost:8099 -dobranocRelease 1 -dobranocNoHMR 1 -dobranocReset 1 -dobranocDate 2026-12-10 -dobranocLang $LANG_APP -dobranocPace 2"

rec() {  # rec <nazwa> <sekundy> <argumenty…>: nagrywa od startu aplikacji
  local name=$1 secs=$2; shift 2
  xcrun simctl terminate $UDID com.tobob.dobranoc 2>/dev/null
  xcrun simctl io $UDID recordVideo --codec=h264 --force "store/preview/raw-$LANG_APP-$name.mp4" & local pid=$!
  sleep 1
  xcrun simctl launch $UDID com.tobob.dobranoc $COMMON "$@"
  sleep "$secs"; kill -INT $pid; wait $pid
}
mkdir -p store/preview
rec 1-wake    40 -dobranocAuto choose                                  # budzenie i karty (ujęcia 1–2)
rec 3-tuck    90 -dobranocAnimal edyta -dobranocVariant blanket        # kocyk Edyty (ujęcie 3)
rec 4-wing    80 -dobranocEnding stars                                 # gwiazdki i skrzydło (ujęcie 4)
rec 5-sheep   60 -dobranocEnding sheep -dobranocLambs 4                # owieczki (ujęcie 5)
rec 6-sky    100 -dobranocAuto goodnight                               # niebo do przygaszenia (ujęcie 6)
```

`-dobranocPace 2` to tempo autoplayu (sekundy między „stuknięciami”): 1,5–2,5 wygląda jak spokojne dziecko. Gdy Mac
jest zajęty i nagranie się rwie, zamknąć inne symulatory i nagrać jeszcze raz (patrz `--lag` w `tools/e2e/shots.mjs`).
Surowe nagrania są duże (do 0,5 GB): `store/preview/` nie trafia do repo (jest w `.gitignore`),
po montażu zostaje tylko gotowy plik.

### Montaż i kodowanie (ffmpeg)

1. W surowych nagraniach znaleźć początek i koniec każdego ujęcia (QuickTime albo `ffplay`) i wpisać czasy do
   `store/preview/cuts-$LANG_APP.txt` w formacie `plik start długość` (np. `raw-pl-3-tuck.mp4 21.5 5.3`). Długości
   ujęć: **4,3 / 4,3 / 5,3 / 4,3 / 5,3 / 6,0 s** (każde o 0,3 s dłuższe na przenikanie; razem 28,0 s).
2. Każde ujęcie: skala do 886 px szerokości, przycięcie do 1920 px wysokości (1320 × 2868 → 886 × 1926 → 886 × 1920),
   stałe 30 fps:

```bash
i=0; while read f ss t; do i=$((i+1))
  ffmpeg -y -ss $ss -t $t -i store/preview/$f \
    -vf "scale=886:-2:flags=lanczos,crop=886:1920,fps=30,format=yuv420p" -an \
    -c:v libx264 -profile:v high -level:v 4.0 -b:v 11M -maxrate 12M -bufsize 24M \
    store/preview/clip-$LANG_APP-$i.mp4
done < store/preview/cuts-$LANG_APP.txt
```

3. Sklejenie z przenikaniem 0,3 s (filtr `xfade`) i muzyka z aplikacji (np. `dusk-1.m4a` na ujęcia 1–3, `lullaby-1.m4a`
   od 0:17), wejście 1 s i wyciszenie 2,5 s:

```bash
ffmpeg -y -i store/preview/clip-$LANG_APP-1.mp4 -i store/preview/clip-$LANG_APP-2.mp4 -i store/preview/clip-$LANG_APP-3.mp4 \
  -i store/preview/clip-$LANG_APP-4.mp4 -i store/preview/clip-$LANG_APP-5.mp4 -i store/preview/clip-$LANG_APP-6.mp4 \
  -i assets/audio/music/dusk-1.m4a -i assets/audio/music/lullaby-1.m4a -filter_complex "
  [0][1]xfade=transition=fade:duration=0.3:offset=4.0[a];
  [a][2]xfade=transition=fade:duration=0.3:offset=8.0[b];
  [b][3]xfade=transition=fade:duration=0.3:offset=13.0[c];
  [c][4]xfade=transition=fade:duration=0.3:offset=17.0[d];
  [d][5]xfade=transition=fade:duration=0.3:offset=22.0,format=yuv420p[v];
  [6]atrim=0:17.3,afade=t=in:d=1,afade=t=out:st=15.8:d=1.5[m1];
  [7]atrim=0:11.2,afade=t=in:d=1.2,afade=t=out:st=8.7:d=2.5,adelay=16800|16800[m2];
  [m1][m2]amix=inputs=2:normalize=0,volume=0.9,aresample=48000[au]" \
  -map "[v]" -map "[au]" -t 28 -r 30 \
  -c:v libx264 -profile:v high -level:v 4.0 -b:v 11M -maxrate 12M -bufsize 24M -pix_fmt yuv420p \
  -c:a aac -b:a 256k -ac 2 -ar 48000 -movflags +faststart \
  store/preview/dobranoc-preview-$LANG_APP-886x1920.mp4
```

   (offset `xfade` = długość filmu sklejonego do tej pory minus 0,3 s: 4,3 → 4,0; 8,3 → 8,0; 13,3 → 13,0; 17,3 → 17,0;
   22,3 → 22,0; koniec 28,0 s. Przy innych długościach ujęć przeliczyć.)
4. Podpisy (opcjonalnie): `drawtext` z fontem Nunito (`sites/dobranoc-site/assets/fonts/`, przekonwertowany do .ttf)
   albo w iMovie / Final Cut. Tekst ≥ 1/12 krótszego boku (≥ 74 px przy 886 px), ≤ 5 słów, nic w dolnych 15 %.
5. Sprawdzenie: `ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,profile,sample_rate,channels:format=duration,size store/preview/dobranoc-preview-pl-886x1920.mp4`
   → h264 High, 886 × 1920, 30/1, aac 48000 stereo, 15 ≤ czas ≤ 30 s, rozmiar ≤ 500 MB. Obejrzeć całość z dźwiękiem.

### Wgranie

ASC → aplikacja → wersja 1.0.0 → język (Polski, potem English (U.S.)) → sekcja „App Previews and Screenshots” →
iPhone 6,9" → przeciągnąć plik na pierwsze miejsce (przed zrzutami) → ustawić poster frame. Apple przetwarza film
do kilku godzin. Na iPada (1200 × 1600) ten sam plan z symulatora iPad Pro 13" albo bez filmu (zrzuty wystarczą).

---

## B. Nagranie dla App Review (Bob, prawdziwy iPhone)

Cel: Apple widzi aplikację na fizycznym urządzeniu z aktualnym iOS, od uruchomienia, cały główny przebieg,
**bramkę rodzicielską i strefę dorosłych** (Kids, Guideline 1.3 i 5.1.4). Uprawnień aplikacja nie ma, więc nie ma
żadnych systemowych okien do pokazania (warto to powiedzieć w notatce, już jest).

### Przygotowanie

1. Zainstaluj build z TestFlight (ten sam, który pójdzie do review).
2. Ustawienia → Centrum sterowania: dodaj „Nagrywanie ekranu”, jeśli go nie ma.
3. Włącz tryb „Nie przeszkadzać” (żadnych powiadomień na nagraniu). Jasność średnia. Dźwięk włączony (przełącznik
   wyciszenia wyłączony), żeby było słychać muzykę.
4. Zamknij aplikację w przełączniku aplikacji (nagranie ma zacząć się od uruchomienia).
5. Długość nagrania: „Krótko” (domyślnie), wtedy cały wieczór trwa ok. 6 min. Nagranie może być długie; do ASC i tak
   trzeba je zmniejszyć (niżej). Chwile zasypiania można przyspieszyć stuknięciem.

### Kolejność (ok. 6–8 min)

1. Centrum sterowania → Nagrywanie ekranu (3, 2, 1) → wróć na ekran główny → **uruchom aplikację** ikoną „Dobranoc”.
2. **Zachód słońca:** pokaż, że nic nie gra głośno (tylko cicha noc). Stuknij Pana Sowę. Dymki: przeczytaj je
   (nie trzeba na głos).
3. **Wybór:** stuknij jedną kartę (np. owca Edyta). Przejdź całą historyjkę: zabawa (np. kocyk), fakt, ziewanie,
   zasypianie (stuknięcie przyspiesza).
4. **Drugie zwierzątko:** wybierz kartę, przejdź historyjkę. Jedną odpowiedź celowo daj złą dwa razy: widać łagodną
   podpowiedź (świecenie i rączka), bez kary.
5. **Zakończenie** (owieczki albo gwiazdki i skrzydło Pana Sowy) i **niebo na dobranoc**. Poczekaj, aż ekran zacznie
   przygasać (ok. 20–30 s wystarczy; nie trzeba do końca).
6. Zamknij aplikację w przełączniku, otwórz ją znowu (nowy wieczór od zachodu słońca, dzisiejsze zwierzątka śpią).
7. Stuknij **księżyc w prawym górnym rogu**: Dolina Snów (mapa zwierzątek). Wróć.
8. **Bramka rodzicielska:** stuknij **trzy kropki w lewym górnym rogu** → „Dla dorosłych” → **przytrzymaj** przycisk
   „Przytrzymaj” przez 3 sekundy → pytanie słowami („Ile to jest siedem razy cztery?”) → **najpierw zła odpowiedź**:
   aplikacja wraca do wieczoru (to pokazuje, że dziecko nie przejdzie). Jeszcze raz: trzy kropki → przytrzymaj →
   **dobra odpowiedź**.
9. **Strefa dorosłych:** przewiń powoli całą listę: „Czego dziś się dowiedzieliśmy”, „Język / Language”, „Długość
   wieczoru”, „Dźwięk”, „Ruch przy przechylaniu”, „Oszczędny tryb”, „Zacznij od nowa” (stuknij raz: pojawia się
   „Na pewno? Dotknij jeszcze raz”, nie potwierdzaj), „Jak to działa”, „O aplikacji i prywatność” (adres polityki
   i kodu jako zwykły tekst, bez linków). Pokaż, że nic nie otwiera przeglądarki.
10. „Wróć” → wieczór. Zatrzymaj nagrywanie (czerwony pasek u góry → Zatrzymaj). Film jest w Zdjęciach.

### Zmniejszenie do załącznika (≤ 10 MB przez Chrome, skill store-release)

AirDrop na Maca, potem dwuprzebiegowo (szerokość 600 px, ok. 360 kb/s; przy 8 min wyjdzie ok. 22 MB, więc albo
mocniej, albo przyciąć powtarzające się chwile zasypiania):

```bash
IN=~/Downloads/ScreenRecording.mov; OUT=~/Downloads/dobranoc-review.mp4
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
BR=$(python3 -c "print(int(9.0*8*1024/$DUR - 48))")k   # bitrate wideo, żeby całość < 9,5 MB
ffmpeg -y -i "$IN" -vf scale=600:-2 -c:v libx264 -b:v $BR -pass 1 -an -f mp4 /dev/null && \
ffmpeg -y -i "$IN" -vf scale=600:-2 -c:v libx264 -b:v $BR -pass 2 -c:a aac -b:a 48k -ac 1 -movflags +faststart "$OUT"
ls -lh "$OUT"
```

Załącznik: ASC → wersja 1.0.0 → App Review Information → Attachment. Notatka dla App Review (`store.config.json`)
już zapowiada to nagranie w pierwszej linijce.
