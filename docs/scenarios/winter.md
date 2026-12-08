# Kraina `winter`: Zimowe wzgórze

11 zwierzątek i postaci, 41 wariantów (3–4 na postać), pliki w `content/scenarios/winter/<id>.json`.
Wszystkie pliki przechodzą `python3 -m json.tool`, ID kwestii są unikalne, a każdy slug jest w LIBRARY.md.
Pole `art.stand_in` (nie ma go w WORLD.md) oznacza rysunek zastępczy, dopóki studio nie dorysuje bohatera.

## Zwierzątka

| id | Kto | Rysunek | Warianty |
|---|---|---|---|
| `bullfinch` | Gil (z kanału) | `gil`, `gil-samica` | 4 |
| `snowman` | Bałwanek (gość, nie zwierzę) | `snowman` | 4 |
| `snow-hare` | Zając bielak | `zajac` (brązowy) | 4 |
| `greattit` | Sikorka bogatka | `sikora-bogatka` | 4 |
| `seal` | Foka | `foka` | 4 |
| `polarbear` | Niedźwiedzica polarna z maluszkiem | zastępczo `bear` | 3 |
| `reindeer` | Renifer | `renifer` | 3 |
| `arcticfox` | Lis polarny (z kanału) | `lis-polarny-zima/latem` | 4 |
| `marmot` | Świstak (śpi całą zimę) | zastępczo `squirrel` | 3 |
| `ermine` | Gronostaj | zastępczo `mouse` | 4 |
| `snowyowl` | Sowa śnieżna (kuzynka Pana Sowy) | zastępczo `owl` | 4 |

## Warianty

| Zwierzątko | Wariant | Mechanika | Wiek | Czego uczy |
|---|---|---|---|---|
| bullfinch | red | find (gil / gil-samica) | 2+ | kolory, samiec i samica |
| bullfinch | berries | count 3 gałązki jarzębiny | 2+ | liczenie, zimowe jedzenie |
| bullfinch | scarf | tuck + stroke | 2+ | czułość, zima |
| bullfinch | peek | hide (czarna czapeczka) | 3+ | spostrzegawczość |
| snowman | hat | tuck szalik + czapka | 2+ | dbanie, ciepło |
| snowman | warm-cold | sort ciepłe/zimne (4) | 3+ | klasyfikacja, temperatura |
| snowman | cycle | sequence płatek, bałwanek, kropla | 4+ | obieg wody |
| snowman | stars | lights 5 gwiazdek | 2+ | liczenie, najkrótszy dzień |
| snow-hare | tracks | find ślady zająca | 2+ | tropy, wiedza |
| snow-hare | dip | tuck siano + stroke | 2+ | jak naprawdę śpią zające |
| snow-hare | frost | count 4 szronione kępki | 2+ | liczenie, szron |
| snow-hare | ears | hide (długie uszy) | 3+ | spostrzegawczość |
| greattit | seeds | count 5 nasionek | 2+ | liczenie, karmnik |
| greattit | song | sound (sikorka / kos / wróbel) | 3+ | głosy ptaków |
| greattit | menu | sort dla ptaków / dla ludzi | 3+ | czym karmić ptaki |
| greattit | hole | find (drzewo / łóżko) | 2+ | gdzie śpią ptaki |
| seal | fluff | stroke 4 | 2+ | czułość |
| seal | homes | match zwierzę i miejsce (3 pary) | 3+ | skojarzenia, domy |
| seal | whiskers | hide (wąsy) | 3+ | spostrzegawczość |
| seal | stars | lights 3 | 2+ | liczenie, noc |
| polarbear | hat | tuck czapeczka + stroke | 2+ | dbanie |
| polarbear | warm | find co ogrzeje | 3+ | logika, ubranie |
| polarbear | stars | lights 3 | 2+ | liczenie |
| reindeer | antlers | find kto ma rogi | 2+ | wiedza |
| reindeer | bells | count 4 dzwoneczki | 2+ | liczenie |
| reindeer | hay | tuck siano + stroke | 3+ | czułość |
| arcticfox | seasons | match zima/lato (2 pary) | 3+ | pory roku, zmiana futra |
| arcticfox | tail | stroke 4 | 2+ | czułość, jak śpi lis |
| arcticfox | sort | sort zima/lato (lis i pardwa) | 4+ | pory roku |
| arcticfox | tailpeek | hide (puszysty ogon) | 3+ | spostrzegawczość |
| marmot | hay | count 3 kępki trawy | 2+ | liczenie |
| marmot | seasons | sequence jesień, zima, wiosna | 4+ | pory roku |
| marmot | cuddle | tuck poduszka + stroke | 2+ | sen zimowy razem |
| ermine | coat | choose biały / brązowy | 2+ | kolory, zmiana futra |
| ermine | flakes | count 5 płatków | 2+ | liczenie |
| ermine | white | sort białe / kolorowe | 4+ | kolory |
| ermine | tail | stroke | 2+ | czułość |
| snowyowl | feet | find (skarpetka / bucik) | 2+ | skojarzenia, ciepło |
| snowyowl | eyes | hide (oczy) | 3+ | spostrzegawczość |
| snowyowl | sky | sequence słońce, księżyc, gwiazda | 4+ | dzień i noc |
| snowyowl | fluff | stroke 4 | 2+ | czułość |

## Brakujące rysunki (dla studia)

1. Niedźwiedź polarny (mama) i niedźwiadek polarny (maluch), oraz nora ze śniegu. Na razie zastępczo `bear`, który jest brązowy. To najpilniejsze, bo scenariusz opiera się na białym niedźwiedziu.
2. Zając bielak w białym futrze. `zajac` jest brązowy, a fakt mówi o białym.
3. Świstak (i nora w przekroju).
4. Gronostaj w białym zimowym i brązowym letnim futrze.
5. Sowa śnieżna (biała, żółte oczy).
6. Foczka szara, białe puszyste szczenię (fakt o białym futerku).
7. Pose snu: gil z główką pod skrzydełkiem. Źródło na kanale: odcinek `bob-pszczoly-gile`.
8. Do `sound`: nagrania sikorki bogatki, kosa i wróbla (id `sikora-bogatka`, `kos`, `wrobel`). Nie wiem, jak wygląda katalog dźwięków, więc id są propozycją.

## Propozycje nowych mechanik

Żadna nie jest potrzebna do tych scenariuszy (pole `needs` jest wszędzie puste). Na przyszłość:

- `warm-up`: dziecko ogrzewa zwierzątko dłonią i ciepłe światło rośnie, bez końca. Pasuje do zimy.
- `tracks`: dziecko idzie śladami po śniegu do zwierzątka (rozszerzenie `find`).

## Fakty `do sprawdzenia`

- `seal.fact.water`: czy foki drzemią w wodzie. Trzeba znaleźć dobre źródło (NOAA, uczelnia).
- `snow-hare.fact.young`: źródło mówi o zającach ogólnie, a bohater to bielak.
- `reindeer.fact.hooves`: sekcja o kopytach w Wikipedii nie została przeczytana, potrzebne drugie źródło.
- `greattit.fact.nofood`: potrzebna dokładna strona RSPB o tym, czym nie karmić ptaków.
- Uproszczenia świadome, ale warte oka Boba: `marmot.fact.sleep` (Wikipedia mówi „do 9 miesięcy”, my mówimy „prawie całą zimę”), `ermine.fact.white` (tylko w chłodnych krajach, na południu gronostaj zostaje brązowy), `snowman.fact.shortest` (21 grudnia 2026).
- `snow-hare.fact.form`: źródłem jest Mammal Society (zając szarak), a nie bielak. Zwyczaj jest ten sam, ale dobrze to potwierdzić.
- `friends` wskazują id z innych krain (`squirrel`, `hedgehog`, `owl`, `sheep`, `fox`, `bear`, `mouse`, `dzieciol`, `penguin`, `dolphin`, `whale`). Trzeba je zgrać z tym, co nazwą autorzy tamtych krain.

## Uwagi do WORLD.md

- `params` dla `sound`, `match`, `sort`, `lights` i `choose` nie mają dokładnego schematu, więc przyjąłem: `pairs: [{a, b}]`, `groups: [{id, slug, pl, en}]` i `items: [{slug, group}]`, `lights: {items, n, mode}`, `choose.options: [{color|slug, line}]`. Silnik może to poprawić.
- Mechanika `say` z `fact` ma `lines: []`, jak w przykładzie WORLD.md.

## Pytania do Bob

1. Bałwanek i obieg wody (wariant `cycle`): czy „wiosną będę kropelką” jest dla 4+ na dobranoc w porządku, czy za smutne?
   - a) zostaje, ciepło i z powrotem śnieg
   - b) kończymy na „bałwanek stoi pod gwiazdami”, bez topnienia
   - c) przenieść do dziennej wersji (nie wieczornej)
2. Rysunki zastępcze: czy do czasu dorysowania scenariusze z zastępstwem (niedźwiedź polarny, gronostaj, świstak, sowa śnieżna) wchodzą do aplikacji?
   - a) wstrzymać te cztery postaci do rysunków
   - b) wejść z zastępczym rysunkiem
   - c) niedźwiedź polarny najpierw, resztę później
3. Sowa śnieżna jako kuzynka Pana Sowy: ma własny głos?
   - a) ten sam głos co Sowa (`sowa-michael`)
   - b) wyższa, cichsza wersja
   - c) bez własnego głosu, tylko napisy i gesty
4. Wariant `menu` (czym karmić ptaki): czy mówimy wprost, że ptaszkom nie dajemy ciastek i pizzy?
   - a) tak, to ważna wiedza
   - b) pokazujemy tylko dobre jedzenie, bez „nie”
