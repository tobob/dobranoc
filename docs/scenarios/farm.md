# Zagroda (`farm`): scenariusze

11 zwierzątek, 45 wariantów, 11 plików w `content/scenarios/farm/`. Kwestie pl+en, ID unikalne (sprawdzone skryptem), każdy slug z LIBRARY.md (wyjątek: `blanket-chosen`, patrz niżej).

## Zwierzątka

| id | Zwierzątko | Rysunek | Fakty | Warianty |
|---|---|---|---|---|
| `edyta` | Edyta (owca, z kanału) | `sheep` | stado blisko siebie; pamięta twarze | 5 |
| `cow` | Krowa | `krowa` | głęboki sen leżąc; przeżuwanie | 4 |
| `pig` | Świnka | `pig` | tulą się; chłodzą się w błocie; gniazdko mamy | 4 |
| `horse` | Konik | `horse` | drzemie na stojąco; głęboki sen leżąc | 4 |
| `hen` | Kura | `hen` | 3 tygodnie do wyklucia; grzęda | 4 |
| `duck` | Kaczka | `duck` | jedno oko otwarte na brzegu stada | 4 |
| `goat` | Koza | `kozlatko` | poziome źrenice; przeżuwanie | 4 |
| `dog` | Piesek | `dog` | ok. 10 h snu; drgające łapki | 4 |
| `cat` | Kotek | `cat` | 12–16 h snu; świt i zmierzch | 4 |
| `rabbit` | Królik | `rabbit` | nory pod ziemią; zmierzch | 4 |
| `donkey` | Osiołek | `osiolek` | długie uszy, słyszy daleko; przyjaciel obok | 4 |

## Tabela wariantów

| Zwierzątko | Wariant | Mechaniki | Uczy |
|---|---|---|---|
| Edyta | `blanket` (zachowany z prototypu) | choose, tuck | kolory |
| Edyta | `umbrella` | find | spostrzegawczość, ciepły humor Edyty |
| Edyta | `fence` | count (5) | liczenie |
| Edyta | `wool` | stroke | czułość |
| Edyta | `who-says` | sound | dźwięki |
| Krowa | `hay` | tuck | opieka, jak śpi krowa |
| Krowa | `moo` | sound | dźwięki |
| Krowa | `mamas` | match (mama↔maluch ×3) | rodziny zwierząt |
| Krowa | `milk` | find | co pije cielątko |
| Świnka | `piglets` | count (3) | liczenie |
| Świnka | `cool` | find | jak zwierzę się ochładza |
| Świnka | `tail` | hide | spostrzegawczość |
| Świnka | `cuddle` | stroke | czułość |
| Konik | `doze` | stroke | jak śpią konie |
| Konik | `apples` | count (3) | liczenie |
| Konik | `foal` | match | mama↔maluch |
| Konik | `neigh` | sound | dźwięki |
| Kura | `hatch` | sequence (jajko→kurczątko w skorupce→kurczątko) | kolejność, rozwój |
| Kura | `chicks` | count (5) | liczenie |
| Kura | `crow` | sound | dźwięki |
| Kura | `comb` | hide | spostrzegawczość |
| Kaczka | `ducklings` | count (4) | liczenie |
| Kaczka | `homes` | match zwierzę↔domek | gdzie kto mieszka |
| Kaczka | `quack` | sound | dźwięki |
| Kaczka | `grow` | sequence (3 kroki) | wzrost |
| Koza | `bells` | count (3) | liczenie |
| Koza | `meh` | sound | dźwięki |
| Koza | `food` | sort (koza/pies) | klasyfikacja |
| Koza | `horns` | hide (4 opcje, 4+) | spostrzegawczość |
| Piesek | `pat` | stroke | czułość |
| Piesek | `woof` | sound | dźwięki |
| Piesek | `bone` | find | co lubi pies |
| Piesek | `pups` | count (3) | liczenie |
| Kotek | `yarn` | count (3) | liczenie |
| Kotek | `ears` | hide | spostrzegawczość |
| Kotek | `nap` | tuck | opieka |
| Kotek | `meow` | sound | dźwięki |
| Królik | `carrots` | count (3) | liczenie |
| Królik | `ears` | hide | spostrzegawczość |
| Królik | `food` | match zwierzę↔jedzenie | kto co je |
| Królik | `soft` | stroke | czułość |
| Osiołek | `ears` | hide | spostrzegawczość |
| Osiołek | `hay` | count (3) | liczenie |
| Osiołek | `heehaw` | sound | dźwięki |
| Osiołek | `blanket` | tuck | opieka |

Każde zwierzątko ma co najmniej jeden wariant myślący. Wiek: 2+ (2 opcje), 3+ (3 opcje), 4+ (4 opcje) według WORLD.md.

## Brakujące rysunki

- koza dorosła (mamy tylko `kozlatko`)
- płotek (do liczenia owieczek)
- błoto (świnka, wariant `cool`)
- grzęda (kura)
- kocyki w trzech kolorach (prototyp rysuje je w kodzie)
- pozy snu: owca pod kocykiem, krowa leżąca, świnka z prosiaczkami w słomie, koń stojący z przymkniętymi oczami, koń leżący na boku, kura z kurczątkami pod skrzydłem, kaczka z głową pod skrzydłem, koza leżąca na sianie, pies zwinięty, kot na poduszce (jest `kot-drzemie`, do oceny), królik w norce, osiołek śpiący
- dźwięki: owca, krowa, koń, kogut, kaczka, koza, pies, kot, osiołek (potrzebny zestaw nagrań albo syntez; to nie rysunki, ale blokują warianty `sound`)

## Propozycje nowych mechanik

- `peek` jako część rysunku w `hide`: używam wartości `tail`, `comb`, `ears`, `horns`. Silnik musi umieć przyciąć rysunek do tych części albo dostać dla nich osobne obrazki.
- Brak nowych mechanik. Mechanik z biblioteki wystarczy.

## Fakty „do sprawdzenia”

- `hen.fact.roost`: kury śpią na grzędzie (źródło Wikipedia Roosting, ale pobrany tekst tego nie potwierdził; szukać źródła rolniczego)
- `dog.fact.dream`: drgające łapki we śnie (brak potwierdzenia w pobranym tekście)
- `rabbit.fact.dusk`: króliki aktywne o zmierzchu (brak potwierdzenia w pobranym tekście)
- `donkey.fact.friends`: osiołki lubią przyjaciela obok (tekst mówi tylko o „companionable partners”)
- `goat.fact.cud`: sformułowanie „drugi raz”
- `pig.fact.nest`: słoma kontra gałązki i liście (poprawić na „gałązki i liście”, jeśli Bob woli ściślej)
- `edyta.fact.flock`: „tak jest cieplej” to wyjaśnienie z prototypu; źródło potwierdza tylko trzymanie się stada

Reszta (cow.lie, horse.stand, horse.lie, duck.eye, pig.huddle, pig.mud, hen.egg, cat.sleep, cat.dusk, dog.sleep, goat.pupil, rabbit.burrow, donkey.ears, edyta.faces) jest sprawdzona w Wikipedii, w jednym przypadku (duck.eye) z odwołaniem do Nature 1999. Do rozważenia podmiana na źródła „twardsze” (uniwersytet, park narodowy), bo kontrakt prosi o encyklopedię lub uczelnię.

## Uwagi do kontraktu

- `blanket-chosen` w `tuck.params.item`: wariant `blanket` Edyty musi przekazać wybrany kolor z kroku `choose`. WORLD.md tego nie opisuje; proponuję tę konwencję.
- `sound.options` i `sound` używają slugów rysunków (np. `krowa`) albo id zwierzęcia (np. `hen`, `kogut`), zależnie od tego, jaki jest rysunek. Do ujednolicenia w silniku.
- `match`/`sort` w `params` podaję jako listy par `[a,b]`. Format par WORLD.md nie precyzuje.

## Pytania do Boba

1. Ile wariantów ma być w pierwszej wersji? (a) wszystkie 45, (b) po 3 na zwierzątko (33), (c) tylko te, do których są rysunki i dźwięki.
2. Dźwięki zwierząt: skąd? (a) nagrania z bezpłatnych archiwów na licencji CC0, (b) syntezator w potoku studia, (c) na początku bez wariantów `sound`.
3. Kotek czy kotka, piesek czy pies? Lekko zmienia to formy (np. „Bawiłam się” u kotka). (a) kotek i piesek (rodzaj męski), (b) kotka i suczka, (c) Bob wybiera za każdym razem.
4. Edyta ma zapominalskie warianty (np. parasol). Czy wszystkie warianty Edyty mają mieć jej charakter, czy mogą być też zupełnie spokojne (jak `wool`)? (a) tylko zapominalska, (b) mieszane, (c) przeważnie spokojne.
5. Fakt „Kura śpi na grzędzie” oraz „kozie źrenice” wymagają rysunków. Czy rysować osobne rysunki (grzęda, koza), czy pominąć te fakty na razie? (a) rysować, (b) pominąć.
