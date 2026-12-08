# Daleka podróż (`faraway`): sawanna, dżungla, góry i „dawno, dawno temu”

Autor: agent scenariuszy, 2026-12-08. Pliki: `content/scenarios/faraway/<animalId>.json` (12 plików, 36 wariantów, 160 kwestii pl+en). Kwestie mają unikalne id (`<zwierzę>.<wariant>.<n>`, `gn` dla dobranoc). Wszystkie slugi sprawdzone względem `LIBRARY.md`, poza dwoma brakującymi rysunkami (niżej).

**Rama podróży:** Pan Sowa (`owl`) otwiera każdy wariant jednym zdaniem („Daleko stąd, na sawannie…”, „Dawno, dawno temu…”). Dziecko podróżuje na chmurce (rysunek `cloud` istnieje). Nic nie jest straszne: bez polowań i śmierci. Wszystkie fakty to proste „śpi tak, je to, ma tyle”.

## Zwierzątka

| id | Zwierzę | Rysunek (`art.library`) | Jak śpi (fakt) | Przyjaciele |
|---|---|---|---|---|
| `elephant` | Słoń | `slon` | ok. 2 godz. na dobę, stojąc; maluch przy mamie | giraffe, zebra, whale |
| `giraffe` | Żyrafa | `giraffe` | króciutkie drzemki, po kilka minut | elephant, horse, owl |
| `lion` | Lew | `lew` | odpoczywa większość dnia (do 20 godz.), rodzina razem | zebra, cat, elephant |
| `zebra` | Zebra | `zebra-2` | drzemie stojąc, głęboko śpi leżąc; każda ma inne paski | horse, giraffe, lion |
| `monkey` | Małpka | `malpka` | na drzewach, niektóre przytulone | parrot, sloth, squirrel |
| `sloth` | Leniwiec | `leniwiec` | ok. 10 godz., wisząc na gałęzi | monkey, koala, bear |
| `flamingo` | Flaming | `flamingo` | stoi na jednej nodze, stada | duck, frog, parrot |
| `parrot` | Papuga | `parrot` | na gałęzi; naśladuje dźwięki | monkey, flamingo, owl |
| `panda` | Panda | `panda` | je bambus wiele godzin, potem odpoczywa; maluch malutki | koala, bear, monkey |
| `koala` | Koala | `koala` | do 18 godz., eukaliptus ma mało energii | sloth, kangaroo, bear |
| `kangaroo` | Kangur | `kangur` | mały w torbie, wielkości fasolki, ok. 8 miesięcy | koala, rabbit, frog |
| `dinosaur` | Dinozaur („dawno temu”) | `maly-dinozaur-spiacy` | Mei long spał jak ptak (skamielina z Chin) | hen, parrot, turtle |

Id przyjaciół spoza mojej krainy (`whale`, `horse`, `owl`, `cat`, `squirrel`, `bear`, `duck`, `frog`, `rabbit`, `hen`, `turtle`) zakładają, że inne krainy użyją tych samych id. Koordynator powinien to zestawić.

## Warianty (mechanika i czego uczy)

| Zwierzę | Wariant | Mechaniki | Wiek | Uczy |
|---|---|---|---|---|
| słoń | `mama` | match, say | 3+ | mama↔maluch |
| słoń | `traba` | sound, tuck, say | 2+ | dźwięki zwierząt |
| słoń | `trawa` | count (3), stroke | 2+ | liczenie, czułość |
| żyrafa | `drzemka` | sequence (mały→duży) | 2+ | kolejność, wzrost |
| żyrafa | `szalik` | choose (3), tuck | 3+ | nazwy rzeczy, dbanie |
| żyrafa | `kto` | hide, lights (2) | 2+ | spostrzegawczość, liczenie |
| lew | `kupka` | count (3), stroke | 2+ | liczenie, czułość |
| lew | `kto-mruczy` | sound, sort (duże/małe) | 3+ | dźwięki, klasyfikacja |
| lew | `kolor` | choose (żółty/biały), tuck | 2+ | kolory |
| zebra | `paski` | find | 2+ | wzory, logika |
| zebra | `cien` | match (kształt↔cień) | 3+ | kształty |
| zebra | `zrebie` | sequence, tuck | 2+ | wzrost, dbanie |
| małpka | `banany` | count (3) | 2+ | liczenie, jedzenie |
| małpka | `kto-krzyczy` | sound (3 opcje) | 3+ | dźwięki |
| małpka | `kto-zjada` | find (3), tuck | 3+ | wiedza o jedzeniu |
| leniwiec | `wolno` | find | 2+ | szybko/wolno |
| leniwiec | `liscie` | count (3), stroke | 2+ | liczenie |
| leniwiec | `dzien-noc` | sort (dzień/noc), lights (3) | 3+ | dzień i noc, liczenie |
| flaming | `noga` | count (1) | 2+ | liczenie |
| flaming | `rozowy` | choose (kolory), tuck | 2+ | kolory |
| flaming | `kto-wyglada` | hide (3), count (3) | 3+ | spostrzegawczość |
| papuga | `kolory` | choose (3 kolory) | 2+ | kolory |
| papuga | `echo` | sound (3) | 3+ | dźwięki |
| papuga | `pamiec` | memory (3 pary) | 4+ | pamięć |
| panda | `bambus` | count (3) | 2+ | liczenie |
| panda | `maluch` | sequence (maluch→panda→słoń) | 3+ | wzrost |
| panda | `co-je` | find (3), stroke | 3+ | jedzenie |
| koala | `liscie` | count (3) | 2+ | liczenie, jedzenie |
| koala | `mama` | match (3 pary), tuck | 3+ | mama↔maluch |
| koala | `drzewo` | find (2), stroke | 2+ | gdzie mieszka |
| kangur | `torba` | hide, say | 2+ | spostrzegawczość |
| kangur | `skoki` | count (4) | 2+ | liczenie |
| kangur | `kocyk` | tuck, stroke, find (3) | 3+ | dbanie, wiedza |
| dinozaur | `jajko` | sequence (jajko→skorupka→dinozaurek) | 3+ | kolejność, cykl |
| dinozaur | `szyja` | find (3) | 3+ | cechy dinozaurów |
| dinozaur | `jak-ptak` | tuck, stroke | 2+ | czułość, fakt o Mei |

Każde zwierzę ma co najmniej jeden wariant „główkowania” (find, hide, sound, match, sort albo sequence). Mechaniki są zróżnicowane w obrębie zwierzęcia. Wszystkie rysunki używane jako opcje są z biblioteki.

## Brakujące rysunki i nagrania

Rysunki: `bambus` i `eukaliptus` (używane w `params`, więc to blokery dla wariantów `panda.bambus`, `panda.co-je`, `koala.liscie`). Dalej: tła krainy (sawanna o zmierzchu, dżungla z lianami, góry z bambusem, las eukaliptusowy, „dawna” sceneria z paprociami), gałąź/liana do siedzenia, sylwetki (cienie) zebry, żyrafy i słonia, młody słoń leżący, źrebię zebry (`zrebaczek` to koń), zestaw póz snu (słoń stojący, zebra stojąca, żyrafa z główką na grzbiecie, leniwiec w kłębek, flaming na jednej nodze z głową w piórach, papuga z głową pod skrzydłem, panda na plecach, koala w rozwidleniu, kangur w cieniu, lwiątka w kupce), kocyki żółty i biały (z wersjami kolorów), części `peek` dla `hide` (szyja żyrafy zza drzewa, różowe pióro flaminga, uszy kangurka z torby). Pełna lista w `assets.missing` każdego pliku.

Nagrania dźwięków zwierząt (cicho, krótko, łagodnie; mechanika `sound`): `elephant-trumpet-soft`, `lion-purr`, `monkey-hoo-soft`, `parrot-chirp-soft`. Wpisane jako `needs: ["sound:..."]`. Nie są nową mechaniką, tylko brakującymi zasobami.

## Proponowane nowe mechaniki (`proposed_mechanics`)

- `ride`: dziecko przeciąga chmurkę z Sową nad krainą („podróż snu”), a zwierzątko wyłania się z mgły. Domyka ramę podróży i odkrywanie krain. Żaden scenariusz jeszcze tego nie wymaga.
- `breathe`: dziecko oddycha razem ze zwierzątkiem (kółko rośnie i maleje, 3 oddechy), np. leniwiec, koala. Uspokaja przed snem. Żaden scenariusz jeszcze tego nie wymaga.
- `echo`: głos powtarza krótki dźwięk, a dziecko stuka tę samą sekwencję (2 do 3 sygnałów), np. papuga. Obecnie wariant `parrot.echo` używa `sound`.

## Fakty „do sprawdzenia”

| id | Dlaczego |
|---|---|
| `elephant.fact.calf` | źródło mówi o dorosłych; trzeba źródła o młodych śpiących przy mamie |
| `giraffe.fact.neck` | adres strony zoo niepobrany w tej sesji |
| `giraffe.fact.curl` | poza „głowa na grzbiecie” potwierdzić w publikacji naukowej lub zoo |
| `lion.fact.pride` | adres strony zoo niepobrany |
| `zebra.fact.stripes` | źródło to organizacja, lepiej dodać muzeum lub zoo |
| `monkey.fact.friends` | dotyczy makaków (nie wszystkich małp); sprawdzić badanie źródłowe |
| `sloth.fact.hang` | adres fundacji niepobrany |
| `flamingo.fact.flock` | adres strony zoo niepobrany |
| `parrot.fact.mimic` | Britannica dała 403; potwierdzić zdanie w źródle |
| `parrot.fact.perch` | słabe źródło (poradnik dla właścicieli), trzeba ornitologicznego |
| `dinosaur.fact.egg` | adres ogólny AMNH, niepobrany |
| `dinosaur.fact.plants` | potwierdzić w muzeum (np. NHM) |
| `dinosaur.fact.birds` | potwierdzić w AMNH lub muzeum (fakt nie jest jeszcze użyty w żadnym kroku) |

Pewne i sprawdzone w tej sesji: `elephant.fact.sleep` (PLOS ONE 2017), `giraffe.fact.nap` (San Diego Zoo), `lion.fact.rest`, `zebra.fact.stand`, `monkey.fact.trees`, `sloth.fact.sleep` (Rattenborg 2008), `flamingo.fact.leg` (podajemy tylko, że tak robią, bez przyczyny, bo sporna), `panda.*` (National Zoo), `koala.*`, `kangaroo.*` (Australian Museum), `dinosaur.fact.mei` (Nature 2004).

## Uwagi do formatu WORLD.md

- Brakuje opisu `params` dla wielu mechanik. Przyjąłem: `match.pairs` jako lista par `[A, B]`; `sort.groups` jako `[{id, art}]` i `items` jako `[{art, group}]`; `choose.options` z polem `line` (nazwanie wyboru) i `color` zamiast `art`; `hide.peek` jako tekstowy opis części; `sound.sound` jako id nagrania; `lights.items` jako slug; podpowiedź `hint` jako obiekt kwestii z własnym id (to też nagranie).
- „Kształt↔cień” przyjąłem jako parę `[art, {"shadow": slug}]` w `match`.
- Kwestie opcji w `choose` i `hint` są pełnoprawnymi kwestiami (id, who, pl, en), więc ich nagrania trzeba policzyć w potoku głosów.

## Pytania do Boba

1. **Rama podróży:** jak pokazać wyprawę do dalekiej krainy?
   - A) Sowa i chmurka niosą dziecko (nowa mechanika `ride`, jedno przeciągnięcie na początek)
   - B) Tylko zdanie Sowy na początku (bez nowej mechaniki, tak jak teraz)
   - C) Zmieniające się tło i muzyka bez dodatkowej interakcji
2. **Dinozaur:** ile razy opowiadamy „dawno, dawno temu”?
   - A) Jedno zwierzątko (`dinosaur`) z trzema wariantami, tak jak teraz
   - B) Dodać drugiego dinozaura (np. triceratops) z własnymi wariantami
   - C) Zostawić dinozaury w jednym wariancie, bez osobnego zwierzątka
3. **Dźwięki zwierząt (4 nagrania):** skąd je wziąć?
   - A) Nagrania ze zbiorów na wolnych licencjach (np. Wikimedia Commons, CC0)
   - B) Studio syntezuje lub nagrywa własne, łagodne wersje
   - C) Zrezygnować z `sound` w tej krainie i zostać przy `find`/`hide`
4. **Hipopotam, tygrys, kapibara i krokodylek** (są w bibliotece): dołożyć jako 13.–16. zwierzę krainy?
   - A) Tak, po dwa zwierzątka w następnej partii
   - B) Tylko tygrys (jest w opisie krainy w WORLD.md)
   - C) Nie, zostajemy przy 12
