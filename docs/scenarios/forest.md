# Kraina `forest` (Las): scenariusze

Autor: agent scenariuszy (2026-12-08). Wszystko to SZKIC do przeglądu Boba. Pliki: `content/scenarios/forest/<animalId>.json` (format z `WORLD.md` §4).
Zasady: bez polowania, jedzenia innych zwierząt i śmierci; każde zwierzątko ma wariant z główkowaniem; kwestie 3–8 słów.

## 1. Zwierzątka (12)

| id | Zwierzątko | Warianty | Rysunek (`art.library`) | Przyjaciele (`friends`) |
|---|---|---|---|---|
| `badger` | Borsuk / Badger | 4 | **brak** | owl, hedgehog, frog |
| `bat` | Nietoperz / Bat | 4 | **brak** | owl, firefly, hedgehog |
| `bear` | Niedźwiedź / Bear | 4 | bear | squirrel, hedgehog, polarbear |
| `boar` | Mały dzik / Wild boar piglet | 4 | dzik | pig, hedgehog, capybara |
| `fox` | Lis / Fox | 4 | fox | hare, owl, arcticfox |
| `hare` | Zając / Hare | 3 | zajac | fox, roedeer, snow-hare |
| `hedgehog` | Jeżyk / Little hedgehog | 4 | hedgehog | squirrel, mouse, owl, ladybug |
| `mouse` | Myszka / Little mouse | 4 | mouse | owl, hedgehog, ladybug |
| `owl` | Pan Sowa / Mr Owl | 5 | owl | bat, hedgehog, frog |
| `roedeer` | Sarna / Roe deer | 3 | sarna | hare, fox, reindeer |
| `squirrel` | Wiewiórka / Squirrel | 4 | squirrel | hedgehog, bear, bee |
| `woodpecker` | Dzięcioł / Woodpecker | 3 | dzieciol-duzy | owl, squirrel, bee |

Pan Sowa ma 5 wariantów (przewodnik). Jeżyk i wiewiórka mają po jednym wariancie z kwestiami z CONCEPT §3 (`hedgehog.stroke.*`: „Pogłaszczesz mnie?”, „Mmm… jak miło.”, fakt o zimie, „Dobranoc… do wiosny!”; `squirrel.nut.1`, fakt o orzechach, „Mam ciepłe gniazdko. I puszysty ogon.”, „Dobranoc!”). Ich ID mają nową postać `<zwierzę>.<wariant>.<n>`, więc w CONCEPT §3 trzeba je zamienić na nowe ID przy zamawianiu nagrań.
Razem: 46 wariantów, 136 kwestii (z `gn`) i 37 faktów.

## 2. Tabela wariantów

| Zwierzątko | Wariant (id) | Tytuł | Wiek | Mechaniki | Czego uczy |
|---|---|---|---|---|---|
| Pan Sowa | `owl.watch` | Czuwanie | 2+ | lights | noc, liczenie do 3 |
| Pan Sowa | `owl.hoo` | Kto tak mówi? | 3+ | sound | dźwięki zwierząt, słuch |
| Pan Sowa | `owl.daynight` | Dzień i noc | 4+ | sort | dzień i noc, klasyfikacja |
| Pan Sowa | `owl.head` | Kręcę głową | 2+ | stroke | czułość, ciało sowy |
| Pan Sowa | `owl.sky` | Co po kolei na niebie? | 3+ | sequence | kolejność, pory dnia |
| Lis | `fox.tail` | Puszysty ogon | 2+ | stroke | czułość, ciało lisa |
| Lis | `fox.tracks` | Czyje to ślady? | 3+ | find | wiedza o tropach, logika |
| Lis | `fox.cub` | Mama i lisiątko | 2+ | match | mama i maluch, dopasowanie |
| Lis | `fox.peek` | Kto się schował? | 3+ | hide | spostrzegawczość, uszy |
| Jeżyk | `hedgehog.stroke` | Pogłaszczesz mnie? | 2+ | stroke | czułość, pory roku |
| Jeżyk | `hedgehog.leaves` | Kołderka z liści | 2+ | count | liczenie do 3, gniazdo |
| Jeżyk | `hedgehog.food` | Co jem na kolację? | 3+ | find | jedzenie, wiedza o jeżu |
| Jeżyk | `hedgehog.seasons` | Od jesieni do wiosny | 3+ | sequence | pory roku, kolejność |
| Wiewiórka | `squirrel.nut` | Schowam orzeszek | 2+ | tuck | rutyna, wiedza o wiewiórce |
| Wiewiórka | `squirrel.count` | Orzeszki do spiżarni | 2+ | count | liczenie do 5 |
| Wiewiórka | `squirrel.home` | Gdzie śpię? | 3+ | find | dom zwierzęcia, logika |
| Wiewiórka | `squirrel.oak` | Z żołędzia dąb | 3+ | sequence | kolejność, wzrost drzewa |
| Niedźwiedź | `bear.berries` | Jagody przed snem | 2+ | count | liczenie do 5 |
| Niedźwiedź | `bear.pillow` | Poduszka dla misia | 2+ | tuck | dbanie, rutyna |
| Niedźwiedź | `bear.honey` | Kto co lubi? | 3+ | match | zwierzę i jedzenie, dopasowanie |
| Niedźwiedź | `bear.big` | Duże i małe | 4+ | sort | duży i mały, klasyfikacja |
| Sarna | `roedeer.tracks` | Dwie połówki | 3+ | find | wiedza o tropach |
| Sarna | `roedeer.fawn` | Cichutko w trawie | 2+ | stroke | czułość, spokój |
| Sarna | `roedeer.meadow` | Co dziś zjemy? | 2+ | choose | nazwy, wiedza o jedzeniu |
| Myszka | `mouse.seeds` | Nasionka na zapas | 2+ | count | liczenie do 4 |
| Myszka | `mouse.size` | Mały, większy, największy | 3+ | sequence | rozmiary, kolejność |
| Myszka | `mouse.squeak` | Kto piszczy? | 3+ | sound | dźwięki zwierząt |
| Myszka | `mouse.leaf` | Listek jak kołderka | 2+ | tuck | dbanie |
| Borsuk | `badger.bed` | Legowisko z trawy | 2+ | count | liczenie do 3, gniazdo |
| Borsuk | `badger.gather` | Co do legowiska? | 3+ | find | logika, wiedza |
| Borsuk | `badger.dark` | Robi się ciemno | 2+ | lights | noc, liczenie do 3 |
| Borsuk | `badger.stroke` | Pasiasta główka | 2+ | stroke | czułość |
| Dzięcioł | `woodpecker.knock` | Puk, puk | 3+ | sound | dźwięki zwierząt |
| Dzięcioł | `woodpecker.count` | Policz puknięcia | 2+ | count | liczenie do 3 |
| Dzięcioł | `woodpecker.home` | Gdzie mój domek? | 3+ | find | dom zwierzęcia, logika |
| Zając | `hare.tracks` | Czyje to ślady? | 3+ | find | wiedza o tropach |
| Zając | `hare.ears` | Kto ma długie uszy? | 3+ | hide | spostrzegawczość |
| Zając | `hare.form` | Dołek w trawie | 2+ | tuck | dbanie, dom zająca |
| Nietoperz | `bat.dusk` | Zmierzch | 2+ | lights | noc, liczenie do 3 |
| Nietoperz | `bat.count` | Gwiazdki dla nietoperza | 2+ | count | liczenie do 4 |
| Nietoperz | `bat.light` | Co świeci w nocy? | 3+ | find | noc, logika |
| Nietoperz | `bat.hush` | Cichutko w zimie | 2+ | stroke | czułość, szacunek do zwierząt |
| Mały dzik | `boar.nest` | Gniazdo z trawy | 2+ | count | liczenie do 3 |
| Mały dzik | `boar.acorn` | Co wącha dzik? | 3+ | find | jedzenie, logika |
| Mały dzik | `boar.grunt` | Kto chrumka? | 3+ | sound | dźwięki zwierząt |
| Mały dzik | `boar.stroke` | Pasiaste futerko | 2+ | stroke | czułość |

Mechaniki w użyciu: say, stroke, count, lights, tuck, find, hide, sound, match, sort, sequence, choose. Nie użyto `memory` (tylko 4+ długo, kraina ma dość innych głowolamek).

## 3. Brakujące rysunki i nagrania

| Zwierzątko | Czego brakuje | Po co | Skąd / uwagi |
|---|---|---|---|
| Borsuk | borsuk (zwierzę, pasiasta główka) | brak w bibliotece | zlecenie w Pastelkach |
| Borsuk | nora borsucza (wejście, korytarze) | dom i scena snu | nowy rysunek |
| Nietoperz | nietoperz (wiszący głową w dół, i lecący) | brak w bibliotece | zlecenie w Pastelkach; w odcinku sen-zimowy są nietoperze w jaskini (kod sceny) |
| Nietoperz | jaskinia | dom, scena snu | nowy rysunek |
| Niedźwiedź | gawra niedźwiedzia (wejście pod korzeniami) | dom i scena zasypiania | nowy rysunek |
| Mały dzik | warchlak (mały dzik w paski) | dzik v1 prawdopodobnie dorosły; sprawdzić | zlecenie w Pastelkach |
| Mały dzik | nagranie boar-grunt | wariant grunt | potok dźwięku |
| Lis | nora lisa (wejście w pagórku) | dom lisa, scena zasypiania | nowy rysunek |
| Lis | lisica zwinięta w kłębek (poza snu) | poza snu | nowy rysunek |
| Lis | wycięcie 'uszy' (peek) lisa | mechanika hide | silnik, z rysunku fox |
| Zając | zając w dołku w trawie (poza snu) | poza snu | nowy rysunek |
| Zając | wycięcie 'uszy' (peek) zająca | mechanika hide | silnik, z rysunku zajac |
| Jeżyk | jeż zwinięty w kulkę (pk-* do snu) | poza snu | kanał: HOG_BALL w bobSenZimowy.ts |
| Jeżyk | gniazdo z liści dla jeża | scena zasypiania | nowy rysunek |
| Myszka | gniazdko myszki z liści i trawy | scena zasypiania | nowy rysunek |
| Pan Sowa | dziupla w drzewie dla Sowy | dom Sowy, scena zasypiania | nowy rysunek |
| Pan Sowa | dźwięk owl-hoot (nagranie, nie rysunek) | wariant hoo | potok dźwięku |
| Sarna | sarenka (młoda, w cętki) | wariant fawn | nowy rysunek |
| Sarna | polana / kępa wysokiej trawy z sarenką | scena zasypiania | nowy rysunek |
| Wiewiórka | kryjówka pod mchem (kępka mchu) | cel dla orzeszka w wariancie nut | nowy rysunek; na razie kepka-trawy |
| Dzięcioł | dziupla w pniu z dzięciołem (widok z boku) | scena snu | nowy rysunek |
| Dzięcioł | nagranie woodpecker-drum | wariant knock | potok dźwięku |

Ponadto: **borsuk** i **nietoperz** w ogóle nie mają rysunku w bibliotece (warianty z `needs: ["art:borsuk"]` / `["art:nietoperz"]`). Nie użyto w parametrach slugów, których nie ma w LIBRARY.md. Słownik `sound`: `owl-hoot`, `mouse-squeak`, `woodpecker-drum`, `boar-grunt` (do nagrania lub wzięcia z wolnych bibliotek dźwięków). Słowa `peek: "ears"` wymagają, żeby silnik umiał pokazać samą część rysunku (uszy) zza krawędzi.

## 4. Propozycje nowych mechanik (`proposed_mechanics`)

- **`follow-tracks`**: dziecko prowadzi palcem po śladach zwierzątka (po `slady-*`) aż do jego legowiska. Uczy tropów i kierunku, a po drodze ślady lisa idą w jednej linii, a zająca w czwórkach. Zastępuje „Czyje to ślady?” dla 4+.
- **`hush`**: cichutkie stuknięcie (bardzo lekki dotyk, bez przytrzymania); jeśli dziecko stuka mocno, zwierzątko tylko mruga „ćśś…”, bez kary. Pasuje do sarenki, nietoperza w zimie i jeża. Uczy kontroli ruchu i ciszy.
- **Dodatek do `lights`**: parametr `mode` (`on`/`off`). Warianty używają `"mode": "on"`.
- Żaden wariant nie ma `needs` z tych dwóch propozycji, więc nic nie blokują.

## 5. Fakty „do sprawdzenia”

- `badger.fact.night`: Borsuk wychodzi z nory wieczorem, gdy robi się ciemno. (do sprawdzenia: potwierdzić zdanie na stronie) https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/animals/mammals/badger/
- `bat.fact.winter`: Zimą nietoperze śpią w jaskiniach i piwnicach. Nie budzimy ich. (pewne (treść jak w odcinku sen-zimowy, decyzja Boba 2026-11-28; doczytać stronę))
- `bear.fact.berries`: Jesienią niedźwiedź je dużo jagód i orzechów. (do sprawdzenia: jagody i orzechy są w kanale (odcinek sen-zimowy), ale strona NPS Katmai mówi o rybach; dodać źródło dla niedźwiedzia brunatnego z Europy) https://www.nps.gov/katm/blogs/bear-hibernation.htm
- `boar.fact.acorn`: Dziki lubią żołędzie. (do sprawdzenia: potwierdzić zdanie o żołędziach na stronie) https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/animals/mammals/wild-boar/
- `fox.fact.family`: Lisiątka mieszkają z mamą w norze. (do sprawdzenia: źródło mówi o norach i lisicy z młodymi, doczytać dokładne zdanie) https://www.wildlifeonline.me.uk/animals/article/red-fox-dens-earths-resting-sites
- `hare.fact.ears`: Zając kładzie uszy na grzbiet i prawie go nie widać. (do sprawdzenia: sformułowanie z wyników wyszukiwania, potwierdzić na stronie) https://mammal.org.uk/british-mammals/brown-hare
- `roedeer.fact.fawn`: Mała sarenka leży cichutko w trawie. Mama jest niedaleko. (do sprawdzenia: źródło potwierdza ukrycie w wysokiej trawie; 'mama niedaleko' pochodzi ze źródeł o jeleniowatych ogólnie) https://sussexwildlifetrust.org.uk/news/roe-deer-fawns
- `roedeer.fact.food`: Sarny jedzą trawę, liście i młode pędy. (do sprawdzenia: potwierdzić dokładne sformułowanie na stronie) https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/animals/mammals/roe-deer/
- `woodpecker.fact.hole`: Dzięcioł wykuwa dziuplę w drzewie. (do sprawdzenia: znaleźć źródło o noclegu w dziupli (park narodowy / RSPB)) https://en.wikipedia.org/wiki/Great_spotted_woodpecker

Wszystkie pozostałe fakty mają wiarygodne źródło i `check: pewne`. Źródła ze strony kanału (Woodland Trust, BHPS, mammal.org.uk, NPS Katmai, Audubon) pochodzą z odcinków `bob-pszczoly-*` albo ze świeżego wyszukiwania 2026-12-08. Kilka stron zwróciło mi 403 dla `curl` (Britannica Kids, PTES, ABC Birds). Są w wyszukiwarce i otwierają się w przeglądarce, ale nie potwierdziłem ich automatem.

Uproszczenia świadome: „Sowa popilnuje lasu” to rama bajki, a prawdziwy fakt jest o nocnej aktywności. „Nietoperz: pogłaszcz powietrze obok” to sposób, żeby nie dotykać śpiącego zwierzęcia (zgodnie z odcinkiem, że śpiących nietoperzy się nie budzi). Jeż nie dostaje jabłka ani mleka (to mity), je dżdżownice i chrząszcze.

## 6. Uwagi do formatu `WORLD.md`

- W `find`/`hide`/`sound` przyjąłem, że `params.question` i `params.hint` to **ID kwestii** (pytanie i podpowiedź są nagrywane jak każda inna kwestia, więc muszą mieć ID). Pytanie to pierwsza kwestia kroku, a podpowiedź druga. WORLD.md nie mówi, czy to tekst czy ID; proszę o potwierdzenie.
- W `choose` każda opcja ma `line` (ID kwestii, którą zwierzątko nazywa wybór).
- W `sort` grupy mają `slug` (ikona grupy) i `id`; elementy `group`.
- Poza formatem dodałem tylko `params.mode` w `lights`. Pole `friends` zawiera ID z innych krain, które muszą się zgadzać z plikami pozostałych autorów: `frog`, `ladybug`, `bee`, `firefly`, `arcticfox`, `snow-hare`, `reindeer`, `polarbear`, `pig`, `capybara`. Jeśli ktoś nazwał je inaczej, trzeba to poprawić przy scalaniu.

## 7. Pytania do Boba

1. **Pan Sowa a dzienna rama.** Sowa ma 5 wariantów, w tym „Dzień i noc”. Czy Sowa ma też własny krótki wariant „Dobranoc, Sowo”, czyli ostatni w wieczorze (bez zasypiania, ze strażą)?
   - a) Tak, jeden specjalny wariant na koniec grupy zwierzątek
   - b) Nie, wystarczy `sowa.watch` jako zwykły wariant
   - c) Sowa wstawia się na końcu każdego wieczoru automatycznie, bez wariantu
2. **Borsuk i nietoperz bez rysunku.** Zlecić nowe rysunki w Pastelkach (wejdą do kolejki biblioteki)?
   - a) Tak, oba: borsuk i nietoperz
   - b) Tylko nietoperz (jest w odcinku sen-zimowy, kod sceny do wykorzystania)
   - c) Na razie wyciszyć oba warianty, wrócić po następnej partii rysunków
3. **Niedźwiedź i jagody (fakt do sprawdzenia).** Chcę zostawić zdanie „Jesienią niedźwiedź je dużo jagód i orzechów”, ale źródło NPS Katmai mówi o rybach.
   - a) Dobrze, doszukam źródła o niedźwiedziu brunatnym w Europie (Bieszczady)
   - b) Zamienić na „Niedźwiedzie przesypiają zimę w gawrze” (pewne) i wyciąć fakt o jagodach
   - c) Zostawić jak w odcinku kanału (Bob wcześniej zatwierdził)
4. **Zwierzęta „nocne” i dzień.** Wariant „Dzień i noc” (Sowa) dzieli zwierzęta na dzienne i nocne. Jeżyk jest nocny, a wiewiórka dzienna. Czy to nie pomyli dziecka, które widzi jeżyka w ogrodzie wieczorem?
   - a) Zostawić, to prawda i uczy
   - b) Zamienić jeżyka na sowę i nietoperza (bardziej oczywiste)
   - c) Zostawić tylko dwa elementy (wiewiórka, sowa) dla 3+
5. **Zasypianie Pana Sowy.** WORLD.md mówi, że Sowa „nigdy nie śpi”, a kończy wieczór czuwaniem. Czy `sleep.pose` Sowy ma być „czuwa z otwartymi oczami” (jak teraz) czy „zmrużone jedno oko”?
   - a) Czuwa z otwartymi oczami (jak teraz)
   - b) Jedno oko mruga, drugie otwarte
