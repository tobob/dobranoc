# Kraina `sea` (Morze): scenariusze

Stan: szkic do oceny Boba (2026-12-08). Pliki: `content/scenarios/sea/<animalId>.json` (12 zwierzątek, 36 wariantów, wszystkie kwestie pl + en).
Kategoria rysunków: `morze`. Walidacja: `python3 -m json.tool` dla każdego pliku, ID kwestii unikalne, każdy slug z `LIBRARY.md` (wyjątek: `wodorost`, patrz „Brakujące rysunki”).

## 1. Zwierzątka

| id | Zwierzątko | Rysunek | Jak naprawdę śpi (fakt) | Przyjaciele (`friends`) |
|---|---|---|---|---|
| `whale` | Wieloryb | `whale` | kaszaloty śpią pionowo tuż pod powierzchnią | dolphin, sea-turtle, polarbear (zima) |
| `dolphin` | Delfin | `delfin` | śpi jedną połową mózgu | whale, sea-otter, duck (zagroda: kaczki też czuwają jednym okiem) |
| `sea-otter` | Wydra morska | `wydra-morska` | owija się wodorostem, żeby nie odpłynąć | harbor-seal, dolphin, beaver (las/łąka: też mieszka przy wodzie) |
| `octopus` | Ośmiornica | `octopus` | we śnie zmienia kolory | seahorse, jellyfish, parrot (dalekie kraje: kolorowa) |
| `seahorse` | Konik morski | `konik-morski` | trzyma się ogonkiem trawy morskiej | octopus, sea-otter, koala (też trzyma się w śnie gałęzi) |
| `crab` | Krab | `krab`, `rak-pustelnik` | chowa się pod kamieniem; chodzi bokiem | starfish, octopus, snail (łąka: też ma domek) |
| `starfish` | Rozgwiazda | `rozgwiazda` | nie ma mózgu, ma oczka na ramionach | crab, jellyfish, hedgehog (las: kolczasty sąsiad) |
| `sea-turtle` | Żółw morski | `zolw-morski` | śpi pod wodą, wynurza się po powietrze | whale, seahorse, turtle (łąka: żółw błotny) |
| `penguin` | Pingwin | `pingwinek-na-lodzie` + 2 | niektóre drzemią po kilka sekund; ogrzewają się razem | walrus, whale, arcticfox (zima) |
| `harbor-seal` | Foka | `foka`, `foka-maluch` | śpi na brzegu albo w wodzie | walrus, sea-otter, polarbear (zima) |
| `walrus` | Mors | `mors`, `mors-2`, `mors-maluch` | odpoczywa w gromadzie, blisko siebie | harbor-seal, penguin, reindeer (zima) |
| `jellyfish` | Meduza | `meduza` | nie ma mózgu, a jednak śpi | starfish, seahorse, firefly (łąka: też świeci) |

Uwaga o ID: foka i mors występują też w tabeli krainy `winter` (WORLD.md §1). Nadałem im ID `harbor-seal` i `walrus`, żeby uniknąć kolizji plików. Koordynator niech zdecyduje, kto je zatrzymuje (pytanie 1).

## 2. Warianty (mechanika i czego uczy)

Wszystkie warianty mają 2–3 kroki, więc mieszczą się w 1–2 min. Pierwszy krok to zawsze `say` (wprowadzenie), ostatni kończy faktem albo drugą czynnością.

| Zwierzątko | Wariant (`id`) | Wiek | Mechaniki | Czego uczy |
|---|---|---|---|---|
| Wieloryb | `song` Piosenka wieloryba | 3+ | say, **sound** (whale-song), say+fakt | dźwięki zwierząt |
| | `mama` Mama i maluch | 3+ | **match** (wieloryb↔maluch, foka↔foczka), stroke | rodzina, czułość |
| | `bubbles` Bąbelki na dobranoc | 2+ | **count** (3, f), say+fakt | liczenie |
| Delfin | `half` Jedna połowa śpi | 2+ | **find** (2 opcje), say+fakt | rozpoznawanie, wiedza |
| | `jump` Skok i fala | 3+ | **sequence** (fala→skok→delfin), count | kolejność, liczenie |
| | `whistle` Gwizd delfina | 3+ | **hide** (płetwa), tuck (fala) | spostrzegawczość |
| Wydra | `kelp` Wodorost na kołderkę | 2+ | tuck (wodorost), say+fakt | dbanie, wiedza |
| | `paws` Trzymamy się za łapki | 3+ | **hold** (nowa), say+fakt | przyjaźń, czułość |
| | `shell` Muszelka na brzuszku | 3+ | choose (3), **sort** (woda/brzeg) | nazwy, klasyfikacja |
| Ośmiornica | `colors` Kolorowe sny | 2+ | choose (różowy/niebieski), say+fakt | kolory |
| | `arms` Osiem ramion | 4+ | count (8, n), say+fakt | liczenie do 8 |
| | `hat` Kto ma kapelusz? | 3+ | **find** (3 opcje), tuck | spostrzegawczość |
| Konik morski | `tail` Ogonek na kotwicy | 3+ | **find** (3 opcje), say+fakt | wiedza, logika |
| | `dad` Tata konik | 3+ | count (4, m), say+fakt | liczenie, rodzina |
| | `hide` Kto wyjrzał? | 2+ | **hide** (2 opcje), stroke | spostrzegawczość |
| Krab | `side` Krok w bok | 2+ | count (3), say+fakt | liczenie, ruch |
| | `home` Gdzie czyj domek? | 3+ | **match** (rak↔muszelka, krab↔kamień), say+fakt | skojarzenia |
| | `claws` Dwa szczypce | 2+ | **hide**, tuck | spostrzegawczość |
| Rozgwiazda | `arms` Pięć ramion | 3+ | count (5, n), say+fakt | liczenie, kształty |
| | `stars` Gwiazdy w morzu i na niebie | 3+ | **match**, **sort** (niebo/morze) | kształty, klasyfikacja |
| | `peek` Ramię wyjrzało | 2+ | **hide**, stroke | spostrzegawczość |
| Żółw morski | `breath` Oddech i bąbelki | 2+ | count (3, f), say+fakt | liczenie |
| | `mama` Mama i maluszek | 3+ | **match**, stroke | rodzina |
| | `size` Duże i małe | 3+ | **sort** (duże/małe), **hide** | wielkość, klasyfikacja |
| Pingwin | `naps` Drzemki po cztery sekundy | 3+ | count (3, f), say+fakt | liczenie |
| | `huddle` Razem jest cieplej | 3+ | **huddle** (nowa), say+fakt | ciepło/zimno, wspólnota |
| | `cold` Ciepło i zimno | 3+ | **sort** (ciepło/zimno), **find** | pojęcia, wiedza |
| Foka | `float` Kołysanie na fali | 2+ | tuck (fala), say+fakt | dbanie |
| | `pup` Foczka i mama | 3+ | **match** (foka, mors), stroke | rodzina |
| | `bark` Kto tak szczeka? | 3+ | **sound** (seal-bark), count (kamienie) | dźwięki, liczenie |
| Mors | `together` Razem na lodzie | 2+ | count (4, m), say+fakt | liczenie, wspólnota |
| | `tusks` Kły i lód | 3+ | **hide** (kły), say+fakt | spostrzegawczość |
| | `pup` Maluch i kocyk | 3+ | **match**, tuck | rodzina |
| Meduza | `glow` Zgaś światełka | 2+ | **lights** (3 gwiazdki), say+fakt | liczenie, noc |
| | `colors` Kolorowa meduza | 2+ | choose (3 kolory), say+fakt | kolory |
| | `peek` Kto się kołysze? | 3+ | **hide** (czułki), tuck | spostrzegawczość |

Pogrubione to wariant „główkowania” (każde zwierzątko ma co najmniej jeden). 2+ ma najwyżej 2 opcje, 3+ najwyżej 3.

## 3. Brakujące rysunki

| Rysunek | Dla | Uwaga |
|---|---|---|
| **wodorost / kelp** (rekwizyt) | wydra (tuck) | konieczny; w bibliotece nie ma glonów |
| druga wydra (dwie trzymające się łapkami) | wydra `paws` | konieczny dla tego wariantu |
| trawa morska (zielone listki pod wodą) | konik | dziś zastępuje `kepka-trawy` (trawa lądowa) |
| błazenek w ukwiale | (nie napisany) | patrz pytanie 3 |
| wieloryb pionowo (pod powierzchnią) | wieloryb (poza snu) | może wystarczy obrót `whale` |
| żółw morski pod wodą | żółw (poza snu) | |
| pingwiny w gromadce, kilka pozycji | pingwin `huddle` | |
| mors w wodzie z kłami na lodzie | mors | |
| rozgwiazda w piasku | rozgwiazda | |
| ośmiornica / meduza w kilku kolorach | ośmiornica, meduza | silnik może tintować istniejący rysunek |
| pisklę pingwina, młode wydry | opcjonalnie | dodatkowe warianty rodzinne |

Nagrania dźwięków (silnik `sound`, id nie istnieją jeszcze w żadnej bazie): `whale-song` (pieśń humbaka), `seal-bark` (foka). Trzeba znaleźć nagrania na wolnej licencji (np. NOAA, public domain) albo zlecić.

## 4. Propozycje nowych mechanik (`proposed_mechanics`)

- **`hold`**: dziecko przytrzymuje palcem dwa miejsca na ekranie przez ok. 3 s (dwie wydry, dwie łapki), a rysunki się łączą. Parametry: `items[2]`, `seconds`. Uczy czułości, cierpliwości. Użyta w `sea-otter.paws` (`"needs": ["hold"]`). Można też użyć w koniku (ogonek na trawie).
- **`huddle`**: dziecko przeciąga 3 pingwiny w kupkę, w środku robi się ciepło (rozjaśnienie). Parametry: `items[]`, `n`. Uczy ciepło/zimno i wspólnoty. Użyta w `penguin.huddle` (`"needs": ["huddle"]`).

Wszystkie pozostałe warianty używają tylko mechanik z biblioteki.

## 5. Fakty „do sprawdzenia”

| Fakt | Powód |
|---|---|
| `sea-otter.fact.paws` (wydry trzymają się za łapki) | znane głównie z akwariów i artykułów popularnych, rzadkie na wolności, brak pracy naukowej. Bezpieczniej: zostawić tylko wodorost |
| `dolphin.fact.whistle` (własny gwizd) | wiedza ogólna (signature whistles), URL NOAA niezweryfikowany. Fakt nie jest jeszcze użyty w żadnym kroku |
| `crab.fact.rest` (odpoczynek pod kamieniami) | ogólny, bez konkretnej strony źródłowej. Można go usunąć |
| `starfish.fact.eyes` (oczka na ramionach) | badanie dotyczy gatunku Linckia laevigata; mówimy „rozgwiazda” |
| `starfish.fact.five` (pięć ramion) | nie wszystkie mają 5; URL niezweryfikowany (nie udało się otworzyć) |
| `penguin.fact.naps` (mikro-drzemki) | badanie na pingwinach maskowych (Science 2023), mówimy „niektóre pingwiny”; bez wzmianki o zagrożeniach |
| `walrus.fact.tusks` (kły na lodzie) | jedna obserwacja (USGS przez Live Science), brak źródła naukowego |
| `sea-turtle.fact.hours` | źródła różnie podają, od 2 do 7 godzin; w kwestii nie podajemy liczby |
| `seahorse.fact.dad` | URL Britannica zwrócił 403 przy pobraniu (treść potwierdzona innymi źródłami) |

Fakty `pewne`: wieloryb (St Andrews, NOAA), delfin (Smithsonian), wydra i wodorost (NOAA Monterey Bay), ośmiornica (Smithsonian), konik `tail` (IFAW), krab `side` (UT Marine Science), pingwin `huddle` (Australian Antarctic Division), foka (NOAA), mors `together` (Smithsonian Ocean), meduza (Nature news, NOAA).

## 6. Uwagi do formatu (WORLD.md)

Format wystarcza. Kilka rzeczy, które musiałem uzupełnić i które silnik powinien potwierdzić:
- `find`/`sound`/`hide`: `question` to **id kwestii** z tego kroku (nie osobny tekst, bo każdy tekst ma mieć nagranie). Kwestie wyboru w `choose` to `options[].line` (id kwestii z tego kroku).
- `hide.peek` to nazwa fragmentu rysunku (np. `płetwa`, `kły`, `czułki`); silnik albo przycina rysunek, albo potrzebny jest osobny asset.
- `sort.groups`/`items`, `lights.items` (slug) i `lights.n` użyte zgodnie z tabelą mechanik.
- `choose` z kolorem: `{ "color": "różowy", "line": … }` (kolor bez slugu).
- Pan Sowa (`owl`) występuje w kwestiach jako przewodnik. Żadne z morskich zwierząt nie ma persony w `personas.json` (głosy do ustalenia).
- `art.home` dla pingwina i morsa to `iceberg`; dla reszty `sea`.

## 7. Pytania do Boba

1. **Foka i mors: do której krainy?** Jedno ID wystarczy.
   - a) zostają w `sea` (tu mają `harbor-seal` i `walrus`), a `winter` pokazuje je w gościnie jako przyjaciół;
   - b) przechodzą do `winter` (z `sea` zostają tylko linki w `friends`);
   - c) mają dwie wersje: morską (sen na fali) i zimową (sen na lodzie), obie z innym ID.
2. **Wydry trzymają się za łapki: używamy tego mimo „do sprawdzenia”?**
   - a) tak, to najbardziej znany fakt o wydrach, dopowiadamy „czasem”;
   - b) nie, zostaje tylko wodorost (wariant `paws` zastępuje inny pomysł);
   - c) tak, ale po potwierdzeniu u biologa morskiego (np. Monterey Bay Aquarium).
3. **Błazenek w ukwiale** (z listy zadań): brak rysunku, fakty o śnie niepewne. Co zrobić?
   - a) zlecić rysunek ukwiału i błazenka, dopisać zwierzątko (kolejka biblioteki);
   - b) pominąć, dodać za to rekina wielorybiego (jest rysunek `rekin-wielorybi`, łagodny olbrzym);
   - c) dodać za to płaszczkę (`plaszczka`), łagodnie śpi zakopana w piasku (fakt do sprawdzenia).
4. **Dźwięki dla `sound`** (pieśń humbaka, szczekanie foki): skąd je brać?
   - a) wolne nagrania z NOAA (public domain), wybór i przycięcie robi studio;
   - b) synteza własna studia;
   - c) bez `sound` w morzu, zamiast tego `find` (wariant `song` i `bark` zmieniają mechanikę).
5. **Nowe mechaniki `hold` i `huddle`:** budujemy w silniku?
   - a) tak, obie (są czułe i pasują do wieczoru);
   - b) tylko `hold` (użyteczna też w innych krainach);
   - c) żadna, warianty `paws` i `huddle` zamieniamy na `tuck` i `count`.
6. **Lekcje po liczbach:** ośmiornica `arms` liczy do 8 (4+), a rozgwiazda do 5 (3+). Czy limit „1–5, długo do 10” jest dla 4+ właściwy?
   - a) tak, zostaje 8 tylko w trybie długim;
   - b) ograniczamy do 5 wszędzie (zmieniam na „pięć ramion” albo „trzy serca”);
   - c) zostaje, ale tylko dla dzieci 5+.
