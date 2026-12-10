# Dobranoc, zwierzątka — wydanie 1.0

> Decyzje Boba z przeglądu krytycznego (2026-12-09): **mniej przygód, każda naprawdę dopracowana**, wizualnie
> i w działaniu. Kolejne scenariusze dopiero, jeśli aplikacja się przyjmie. Lista wydania jest w
> [`content/release-1.0.json`](../content/release-1.0.json): buildy release grają tylko te zwierzątka i tylko wybrane
> warianty, buildy DEV pokazują wszystko (`-dobranocRelease 1` w symulatorze udaje release). `npm run check` pilnuje,
> żeby każde zwierzątko z listy istniało, każdy wariant był grywalny, bez rysunku zastępczego (`stand_in`) i bez
> brakujących obrazków (miękkich chmurek-zaślepek).

## 1. Zestaw 1.0: 17 zwierzątek, 33 warianty

Zasady wyboru: postacie z kanału (Edyta, bażant Bob, pszczółki; Pan Sowa prowadzi wieczór, ale nie jest kartą do wyboru), tylko prawdziwe rysunki z biblioteki,
fakty `pewne` (wyjątki opisane), różne mechaniki. Na zwierzątko 1–2 warianty: zwykle jeden z główkowaniem albo
liczeniem i jeden spokojny (głaskanie, otulanie, światełka), żeby wyciszanie wieczoru (§3) miało z czego wybierać.
**Pominięte celowo:** warianty `sound` („Kto tak mówi?”), bo bez plików dźwięków pytanie nie ma sensu, `memory`
(gra jako zastępcze „znajdź taki sam”), warianty z brakującymi rysunkami (panda: bambus, ważka, żaba, wydra),
nieznane mechaniki (pingwin `huddle`, wydra `hold`) i wszystkie zwierzątka z rysunkiem zastępczym (§5).

| Kraina | Zwierzątko | Warianty (mechanika) | Dlaczego |
|---|---|---|---|
| Zagroda | **Edyta** (owca) | `blanket` (wybór koloru + otulanie), `wool` (głaskanie) | postać z kanału, prototyp aplikacji; kocyk w wybranym kolorze to najlepsza scena |
| Zagroda | Kotek | `ears` (kto się schował: uszka), `nap` (otulanie kocykiem) | znane każdemu dziecku; fakt o 12–16 godzinach snu |
| Zagroda | Konik | `foal` (mama i maluch), `doze` (głaskanie) | najlepszy fakt o śnie: drzemie na stojąco |
| Las | Jeżyk | `leaves` (liczenie listków), `stroke` (głaskanie) | sen zimowy, gniazdo z liści, bardzo czuły |
| Las | Wiewiórka | `home` (gdzie śpię: gajno), `count` (orzeszki do spiżarni) | nowe słowo „gajno”, liczenie do pięciu |
| Łąka | **Pszczółki Boba** | `colors` (który kwiatek widzą), `home` (liczenie do ula) | postacie z kanału; fakt o kolorach z odcinka |
| Łąka | **Bażant Bob** | `tail` (kto się schował: ogon), `feathers` (kolor piórka + kocyk) | postać z kanału, humor |
| Łąka | Ślimak | `peek` (czyje czułki), `stroke` (głaskanie muszelki) | najwolniejszy i najspokojniejszy |
| Łąka | Świetlik | `daynight` (dzień i noc), `light` (zapalamy światełka) | naturalny bohater nocy |
| Zimowe wzgórze | Gil | `red` (który ma czerwoną pierś), `scarf` (szalik + głaskanie) | prosty, prawdziwy fakt; najpiękniejsze kolory zimy |
| Zimowe wzgórze | Bałwanek | `warm-cold` (ciepłe i zimne), `stars` (zapalamy gwiazdki) | ulubieniec; fakt o najkrótszym dniu roku |
| Zimowe wzgórze | Lis polarny | `seasons` (zima i lato), `tail` (głaskanie ogona) | futro zmienia kolor; śpi przykryty ogonem |
| Morze | Wieloryb | `mama` (mamy i maluchy + głaskanie), `bubbles` (liczenie bąbelków) | duży i łagodny; mama i maluch |
| Morze | Ośmiornica | `colors` (kolor na noc) | fakt o zmienianiu kolorów we śnie; jeden wariant, bo historyjka `hat` się nie klei (§2) |
| Morze | Konik morski | `tail` (czego się złapie), `hide` (kto wyjrzał + głaskanie) | trzyma się trawy, żeby prąd go nie porwał |
| Daleko | Koala | `drzewo` (gdzie śpi + głaskanie), `liscie` (listki eukaliptusa) | rekordzista snu, 18 godzin |
| Daleko | Kangur | `torba` (kto w torbie), `skoki` (liczenie skoków) | maluch wielkości fasolki w torbie mamy |

Fakty `do sprawdzenia` w zestawie: **0**. Pszczółki `home` mówią teraz fakt o królowej (Britannica, `pewne`)
zamiast „W nocy pszczoły odpoczywają w ulu” (bez źródła, zostaje poza wydaniem). Fakt Boba `tail` ma źródło
(Wikipedia, Common pheasant: ogon samca ok. 50 cm, samicy ok. 20 cm) i brzmi teraz: „Bażant-tata ma bardzo długi
ogon. Bażantka ma krótszy.”

**Pan Sowa nie jest kartą wyboru** (Bob, 2026-12-09): `GUIDE` w `src/story/evening.ts`, nigdy w propozycjach Sowy
ani przyjaciół. Prowadzi wieczór i czuwa w zakończeniu z gwiazdkami. Jego historyjki (`watch`, `head`) są poza
wydaniem.

**Dłuższe historyjki** (Bob, 2026-12-09): każdy z 33 wariantów dostał 1–2 nowe kroki (generator:
`content/scenarios/*`, kwestie z nowymi id `<zwierzątko>.<wariant>.<n>`), zawsze coś do zrobienia albo prawdziwy
fakt, bez pustych przerw:
- druga mała czynność pasująca do historyjki (kropelki rosy dla ślimaka, siano dla konika, jarzębina dla gila,
  muszelki dla ośmiornicy, trawa dla kangura, „Gdzie bażant śpi w nocy?”, „Który kwiatek pszczółki widzą
  najlepiej?”);
- rytuał na dobranoc dopasowany do zwierzątka (głaskanie, kocyk albo listek jak kołderka, szalik, gaszenie światła
  w zagrodzie albo w stajni, zapalanie gwiazdek nad krainą);
- tam, gdzie brakowało faktu: wiewiórka `count` (chowa orzechy na zimę), wieloryb `mama` („Mama śpiewa mi
  piosenkę”, fakt o śpiewie humbaków), konik morski `hide` (tata opiekuje się maluszkami), świetlik `light`
  (jego światło prawie nie grzeje).
Spokojne warianty dostały spokojne kroki (głaskanie, otulanie, światełka), żeby wyciszanie (§3) dalej działało.
Do tego **wspólny rytuał silnika**: po każdej historyjce Sowa i dziecko zapalają jedną gwiazdkę („Zapalmy gwiazdkę
na dobranoc.”, `sowa.star`), chyba że historyjka już kończy się światełkami.

**Domki w morzu:** od kiedy morskie zwierzątka pływają pod wodą (agent nieba), obrazek „morze” obok nich wyglądał
jak ikonka fali. Teraz: wieloryb, foka, krab, wydra i żółw morski mają kamień, ośmiornica, delfin, meduza
i rozgwiazda muszelkę, konik morski też kamień (kępka trawy obok była odpowiedzią na „Czego złapie się konik ogonkiem?”). Rysunku `wodorost` w bibliotece nie ma.

## 2. Dopracowanie wariantów (checklista)

Każdy wariant przegrany w symulatorze (autoplay, klatka co 2–3 s, `-dobranocRelease 1`) i obejrzany.

**Poprawione w silniku (dotyczy wszystkich):**
- [x] „Kto się schował?”: zwierzątko najpierw się chowa, dopiero potem pada pytanie (wcześniej pytanie padało, gdy
      odpowiedź jeszcze stała na scenie).
- [x] Dolina Snów tylko na początku wieczoru (§6).

**Poprawione w treści:**
- [x] Kotek: „domek” obok kotka był drugim, śpiącym kotkiem (`kot-drzemie`). Teraz kłębek wełny. W `nap` kotek
      dostaje kocyk zamiast poduszki: poduszka rysowała się jak śliniak na brzuszku.
- [x] Ślimak: „domek” był drugim ślimakiem. Teraz listek.
- [x] Bałwanek: „domek” był drugim bałwankiem. Teraz choinka.
- [x] Kangur: „domek” był kangurzycą z maluchem, czyli podpowiedzią do zagadki „Kto w torbie?”. Teraz kamień.
- [x] Bob `feathers`: wybrany kolor piórka niczego nie zmieniał, a kocyk był w kratkę. Teraz kocyk ma kolor wybranego
      piórka („Kocyk w kolorze piórka. Przykryjesz mnie?”).
- [x] Świetlik `daynight`: koszyki „dzień” i „noc” były pustymi mglistymi plamami z drobnym podpisem (dziecko nie
      czyta). Teraz koszyki to słońce i księżyc, a do rozłożenia są pszczółka, motyl, świetlik i gwiazdka (wcześniej
      słońce i księżyc, czyli rzeczy identyczne z koszykami).
- [x] Wieloryb `bubbles`: wieloryb mówił „Teraz śpię pionowo”, a fakt jest o kaszalotach. Kwestia usunięta, fakt
      mówi Sowa.

**Zagadki bez infantylnych par i nowe interakcje (Bob, 2026-12-10, `docs/FEEDBACK.md` 3–4):**
- [x] Bałwanek `warm-cold`: koszyki śnieżka i kaloryfer, a do rozłożenia też śnieżka i kaloryfer. Teraz koszyki to płatek
      śniegu i słoneczko, a rozkładamy sople, lody, kakao i kaloryfer („Zimne do płatka śniegu, ciepłe do słoneczka.”).
- [x] Gil `red`: odpowiedzią był gil stojący na scenie. Teraz „Gdzie jest gil-mama? Ona nie ma czerwonej piersi.”
- [x] Bażant Bob `tail`: „Gdzie bażant śpi?” = drzewo, a drzewo stało obok jako domek. Domek to teraz kępka trawy.
- [x] Konik morski `tail`: odpowiedź (kępka trawy) była domkiem obok; domek to kamień, zamiast chmurki pod wodą muszelka.
- [x] Kangur `skoki`: liczyliśmy obrazki kangurów jako „skoki”. Teraz dziecko dotyka kangura, on podskakuje, głos liczy.
- [x] Nowa mechanika `touch` (dotknij samego zwierzątka): nosek kotka (`nap`) i jeżyka (`leaves`), ucho koali (`liscie`),
      dziobek gila (`scarf`), ogon Boba (`feathers`) i lisa polarnego (`tail`, zamiast drugiego głaskania), skrzydło
      Pana Sowy w zakończeniu z gwiazdkami.
- [x] Gwiazdki i świetliki (`lights`), płatki śniegu, pszczółki i bąbelki (`count`) są na niebie obok zwierzątka.
- [x] Walidator (`tools/scenarios/build-index.mjs`, `quizIssues`): ten sam obrazek w koszyku i do rozłożenia, para
      z tym samym obrazkiem, „znajdź taki sam”, odpowiedź stojąca na scenie, część `touch`, której rig nie ma. Błąd dla
      wydania. Poza wydaniem wypisuje 49 ostrzeżeń (głównie warianty `sound`, gdzie odpowiedzią jest zwierzątko ze sceny).
- [x] Poprawione też zagadki spoza wydania (Bob, 2026-12-10), a walidator zgłasza teraz błąd dla każdego wariantu:
      w `sound` („Kto tak mówi?”) i w zagadce o sobie samym („Kto ma dom na plecach?”) zwierzątko najpierw odchodzi,
      jak w „Kto się schował?”, i wraca, gdy dziecko je znajdzie (razem z domkiem); `memory` papugi, pszczółek
      i świetlika to teraz „Kto co je?”; zebra `cien` i lew: mamy i maluchy; zebra `paski`: „Kto jeszcze ma paski?”
      (tygrys); sortowanie bez rzeczy z koszyka (leniwiec, miś, gronostaj z koszykiem-tęczą, sikora); domki, które były
      odpowiedzią, wymienione (małpka: drzewo, borsuk: kamień, dzięcioł: liść, ważka: listek, zając bielak: oszroniona
      trawa, lew: kamień). Kangur `torba`: zamiast owieczki króliczek (też długie uszy).
- [x] `touch`: dotknięta część odpowiada (`wiggle`: ogon macha, ucho strzyże, nosek drga i kicha), nosek z
      `src/art/anchors.ts` (zmierzony ręcznie), zgadywanie tylko bez wpisu.

**Wymienione warianty (wyglądały źle, nie da się ich poprawić bez rysunków albo nowej funkcji silnika):**
- [x] Bałwanek `hat` → `warm-cold`: otulanie zawsze kładzie rzecz na brzuszek, więc czapka lądowała na brzuchu
      i zastępowała szalik.
- [x] Wiewiórka `nut` → `count`: orzech lądował na brzuszku wiewiórki, a „domek” obok był odpowiedzią na zagadkę
      `home` (teraz drzewo).
- [x] Ośmiornica bez `hat`: najpierw „Gdzie jest mój kapelusz?”, potem szukamy innej ośmiornicy w kapeluszu
      i przykrywamy chmurką. Historyjka się nie klei.

**Zostaje do decyzji albo do narysowania (wydanie działa i bez tego):**
- [x] Morskie zwierzątka pływają w scenie podwodnej (agent nieba, commit 2f37540). Ich domki są dopasowane.
- [ ] Otulanie umie tylko „na brzuszek”: kocyk, szalik i chmurka wyglądają dobrze, a czapka, poduszka i orzech
      nie. Miejsce na głowie albo pod głową to funkcja silnika na później (wtedy wrócą `snowman.hat`,
      `squirrel.nut`, `koala.mama`, `kangaroo.kocyk`).
- [ ] Ośmiornica `colors`: wybrany kolor nie zmienia ośmiornicy. Po dodaniu przyciemnienia (tint) w silniku byłoby
      pięknie, bo fakt mówi właśnie o zmianie kolorów we śnie.
- [x] Kangur `skoki`: liczymy teraz podskoki kangura po stuknięciu (mechanika `touch` z `n`), nie przeciągane
      obrazki (zob. wyżej „Zagadki bez infantylnych par”).
- [x] Wieloryb `mama`: ma teraz fakt (śpiew humbaków).
- [x] Pan Sowa nie pojawia się już na kartach wyboru.
- [ ] Głosy: dopóki nie ma nagrań, kwestie są w dymkach. Wydanie potrzebuje nagrań pl i en (§7).

Sprawdzone i w porządku: Edyta (kocyk w wybranym kolorze, wełna), kotek (uszka, kocyk), konik (źrebaczek,
drzemka), jeżyk, pszczółki, Bob (ogon, kocyk w kolorze piórka),
ślimak, świetlik, gil, lis polarny, koala, kangur `torba`, konik morski.

## 3. Wyciszanie wieczoru

- **Wybór wariantu według pozycji w wieczorze** (`src/story/evening.ts`): każdy wariant ma „wysiłek” liczony z jego
  mechanik (`say` 0, `stroke` 0,4, `lights`/`tuck` 0,5, `choose` 0,8, `count` 1,4, `hide`/`find` 2, `match` 2,6,
  `sort` 2,8, `sequence` 3; najtrudniejszy krok + 35 % pozostałych). Waga wariantu to e^(−1,6 · pozycja · wysiłek),
  pozycja 0 dla pierwszego zwierzątka, 1 dla ostatniego. Ostatnie dostaje zawsze najspokojniejszy wariant. Sowa
  i przyjaciele później częściej proponują zwierzątka, które mają spokojną historyjkę. Treści się nie zmienia,
  wystarczą mechaniki w plikach.
- **Globalny poziom „nocy”** (`src/story/calm.ts`, 0 o zachodzie → 1 w zakończeniu): ciepła, przygaszona warstwa
  koloru na całym wieczorze (bursztyn z tokenów marki, `multiply`, do 55 %; na niebie dobranocnym lżej),
  mniej drobinek i świetlików (do −50 %), wolniejszy świat w tle (niebo, chmury, trawa, oddech: do 60 % tempa;
  postacie grają w czasie rzeczywistym, bo ich ruchy są zgrane z kwestiami). Muzyka cichnie do 65 % głośności,
  a późniejsze historyjki dostają wolniejszy utwór `night` (`music.calm`, `music.scene`).
- **Jasność ekranu:** bez `expo-brightness`. Na Androidzie moduł deklaruje `WRITE_SETTINGS`, a na iOS ustawiona
  jasność zostaje po wyjściu z aplikacji aż do zablokowania telefonu. Zostaje sama warstwa w aplikacji.
- **Wielkie magiczne niebo tylko w zakończeniu:** należy do agenta nieba (`src/feel/`, osobne zadanie). Ten etap
  przekazuje mu poziom `CALM` i flagę oszczędnego trybu.

## 4. Długość wieczoru

„Krótko” = 2 zwierzątka, „Długo” = 4 (`EVENING_LENGTH` w `src/story/evening.ts`). Zakończenie jest krótsze:
owieczki 4 (krótko) albo 5 (długo) zamiast 5/10, gwiazdki 5 zamiast 7.

**Raport czasu (DEV):** `xcrun simctl launch <udid> com.tobob.dobranoc -dobranocAuto evening -dobranocRelease 1
-dobranocPace 2.5 -dobranocNoHMR 1` gra cały wieczór sam i wypisuje w logu Metro `[dobranoc timing] …` czas każdej
fazy i całość (do chwili, gdy ekran przygaśnie na niebie dobranocnym). Kwestie trwają tyle, ile spokojny głos
(`readMs`: 0,7 s + 75 ms na znak, ok. 13 znaków na sekundę, jak głosy Pastelków), a `-dobranocPace 2.5` daje
dziecku 2,5 raza więcej czasu na każdy ruch niż szybki autoplay do zrzutów ekranu.

Pomiary (2026-12-09, symulator iPhone 17 Pro, zestaw 1.0, tempo dziecka 2,5, głos ok. 13 znaków/s; czas do
przygaśnięcia ekranu na niebie dobranocnym):

| Wieczór | Zwierzątka (wariant) | Zakończenie | Przed | Dłuższe historyjki | + chwila zasypiania |
|---|---|---|---|---|---|
| Krótko (2) | Bob `feathers` → ślimak `stroke` | gwiazdki | 3 min 17 s | 4 min 18 s | **5 min 47 s** |
| Długo (4) | bałwanek `warm-cold` → Edyta `wool` → jeżyk `stroke` → wiewiórka `count` | owieczki | 5 min 17 s | 7 min 32 s | **10 min 2 s** |

Historyjki trwają teraz ok. 60–85 s w tempie dziecka (wcześniej 35–60 s), np. bałwanek `warm-cold` 84 s,
Bob `feathers` 82 s, ślimak `stroke` 75 s, jeżyk `stroke` i wiewiórka `count` po 72 s, Edyta `wool` 59 s. Każde zwierzątko razem
z wyborem dodaje do wieczoru ok. 1½ minuty. Stałe części: zachód słońca i pierwszy wybór ok. 20 s, zakończenie
35 s (gwiazdki) albo 65–75 s (owieczki), niebo dobranocne ok. 37 s.

Wyciszanie działa w pomiarach: pierwsze zwierzątka dostają zagadki, ostatnie zawsze najspokojniejszy wariant,
a przerwy wokół zasypiania rosną z każdym krokiem.

**Chwila zasypiania** (Bob, 2026-12-09, bez nowych kwestii): po kwestii na dobranoc każde zwierzątko zasypia
dłużej, przy frazie kołysanki (`sfx('goodnight')`, muzyka cichnie pod nią). Oddycha z zamkniętymi oczami,
przelatują świetliki, a co ok. 7 s gdzieś wysoko mrugnie gwiazdka (iskierka i cichy dźwięk). Trwa 25 s przy pierwszym
zwierzątku i rośnie z wyciszaniem do ok. 35 s przy ostatnim (`SLEEP_BEAT` w `src/story/stage/StoryPlayer.tsx`).
Delikatne stuknięcie przechodzi dalej. Niebo dobranocne unosi się z kołysanką dłużej, zanim ekran przygaśnie
(`GOODNIGHT.dimAt` 24 → 56 s, `dimDur` 26 → 30 s). W autoplayu nikt nie stuka, więc pomiar liczy pełną chwilę.

**Cel osiągnięty bez głosów, w tempie dziecka:** krótko ok. 6 min (5 min 47 s), długo ok. 10 min (10 min 2 s).
Nagrane głosy z naturalnymi pauzami mogą to jeszcze trochę wydłużyć. Wtedy wystarczy skrócić `SLEEP_BEAT.base`.

**Owieczki dopasowane do czasu (kalibracja 2026-12-10).** Wieczór z owieczkami sam dobiera stadko (3–9, `lambsFor`
w `src/story/evening.ts`), żeby krótki trwał ok. 7 min, a długi ok. 9½ min. Stary model (9 s na owieczkę, 62 s
końcówki) był za krótki: krótki wieczór trafiał w górną granicę 9 owieczek i trwał 7 min 44 s. Pomiar z suite'ów
`timing-short` / `timing-long` (tempo dziecka 2,5, prawdziwe czekanie): od początku zakończenia do przygaśnięcia
ekranu 179 s przy 6 owieczkach i 228 s przy 9. Stałe części to ok. 114 s (zaproszenie Edyty ok. 5 s, jej dobranoc
ok. 24 s, niebo dobranocne do przygaśnięcia 86 s), owieczki w tempie dziecka: pierwsza ok. 6 s, potem 9,5 s i każda
następna o 12 % wolniejsza. Prosta `tail + n · perLamb` = **94 s + n · 14,6 s** pasuje do każdego stadka 3–9 z
dokładnością ±3 s. Wynik: krótki wieczór (historyjki ok. 3 min 56 s) dostaje 6 owieczek → ok. 6 min 55 s. Długi
(4 historyjki ok. 7 min 38 s) jest już sam za długi na 9½ min: dostaje dolną granicę, 3 owieczki → ok. 10 min.
Dziecko szybsze od tempa 2,5 dostanie więcej owieczek i też wyląduje blisko 9½ min. Długi wieczór z gwiazdkami
(bez owieczek) jest krótszy. Do decyzji Boba, jeśli długi ma być krótszy: cel 10 min albo krótsza chwila
zasypiania w długim wieczorze (`SLEEP_BEAT`).

## 5. Do narysowania

Te zwierzątka mają w plikach rysunek zastępczy (`art.stand_in`) i nie trafiają do wydania, dopóki nie powstanie
prawdziwy rysunek i Bob go nie zatwierdzi. Styl biblioteki: grube atramentowe kontury, płaskie wypełnienia z palety,
części `pk-*` (oczy z powiekami, `pk-ear-l`/`pk-ear-r`, `pk-beak-top`/`pk-beak-bottom` u ptaków, ogon, łapki), poza
stojąca do rigowania i spokojna mina.

| Zwierzątko | Teraz zastępczo | Brief |
|---|---|---|
| Borsuk (`badger`) | miś | krępy borsuk z boku, szara sierść, biała główka z dwoma czarnymi pasami przez oczy, krótkie łapki; `pk-ear-l/r`, `pk-eye-*`, `pk-tail` |
| Nietoperz (`bat`) | ptaszek | mały brązowy nietoperz z rozłożonymi skrzydłami (błona, palce) i duże uszy, łagodna buzia; druga poza: wisi głową w dół, owinięty skrzydłami; `pk-ear-*`, `pk-wing-l/r` |
| Gronostaj (`ermine`) | myszka | smukły gronostaj w białym zimowym futrze z czarnym czubkiem ogona, stoi słupka; wersja letnia: brązowy grzbiet, kremowy brzuszek; `pk-ear-*`, `pk-tail` |
| Świstak (`marmot`) | wiewiórka | pulchny świstak górski, brązowo-szary, siedzi słupka z łapkami przy piersi, małe okrągłe uszy; `pk-ear-*`, `pk-arm-*` |
| Niedźwiedzica polarna z maluszkiem (`polarbear`) | brązowy miś | biała (kremowa) niedźwiedzica z czarnym noskiem i małymi uszami, obok niedźwiadek; osobno niedźwiadek; `pk-ear-*`, `pk-eye-*` |
| Sowa śnieżna (`snowyowl`) | Pan Sowa | biała sowa z drobnymi szarymi kropkami, żółte oczy, okrągła głowa bez pęczków piór; `pk-wing-l/r`, `pk-beak-top/bottom`, `pk-eye-*` |

Brakujące obrazki poza wydaniem (zaślepki w DEV): `bambus` (panda), `wazka-skrzydlo` (ważka), `ikra`, `kijanka`
(żaba), `wodorost` (wydra morska).

## 6. Dolina nie kusi

Dolina Snów jest dostępna tylko na początku wieczoru (przycisk z księżycem przy zachodzie i przy pierwszym wyborze),
nigdy po pierwszym zwierzątku ani po zakończeniu. Bez etykiet „nowe!” i bez zachęt do kolejnego wieczoru. Po
zakończeniu aplikacja tylko zasypia.

## 7. Nagrania (pl i en)

Dla samego zestawu 1.0 trzeba nagrać **254 kwestie w każdym języku** (pl i en): 194 kwestie wariantów i reakcji,
32 fakty (mówi Sowa), 15 kwestii silnika (`sowa.*` z nowym `sowa.star`, `hint.*`, `edyta.*`) i 13 liczebników
(`count.f.1–5`, `count.m.1–5`, `count.n.1–3`). Razem ok. 6,6 tys. znaków po polsku i 7,3 tys. po angielsku, czyli
mniej więcej 11 minut nagrań na język. 123 kwestie mówi Pan Sowa.

| Kto mówi | Kwestii |
|---|---|
| Pan Sowa (kwestie, fakty, liczebniki, silnik) | 123 |
| Edyta (warianty i zakończenie) | 15 |
| Bażant Bob | 12 |
| Jeżyk, pszczółki | po 9 |
| Wiewiórka, ślimak, wieloryb, konik morski | po 8 |
| Kotek, świetlik | po 7 |
| Konik, gil, bałwanek, koala, kangur | po 6 |
| Lis polarny, ośmiornica | po 5 |

## 8. Test na urządzeniach

- **Oszczędny tryb** (`src/engine/power.ts`): automatycznie na Androidzie, w strefie dorosłych do wyboru
  Automatycznie / Włączony / Wyłączony. Teraz mniej drobinek i świetlików (o połowę). Mniej warstw nieba (np. 4
  zamiast 8) i brak żywych aktualizacji shaderów robi agent nieba: czyta `useLowPower()` albo
  `settings.lowPower` w pamięci (lustro tej flagi).
- **Brak GPU** (`Skia.gpu.isAvailable` false, np. Android bez Vulkan 1.1): zamiast pustego ekranu spokojna noc
  ze zwykłych widoków RN (gradient, księżyc, gwiazdki, „Dobranoc. Kolorowych snów.”, kołysanka) i róg dla dorosłych
  (`src/story/GpuFallback.tsx`). Wymaganie Vulkan 1.1 w manifeście zostaje (decyzja Boba,
  2026-12-09), więc Google Play nie pokaże aplikacji takim telefonom. Fallback zostaje na wszelki wypadek (utrata GPU,
  instalacja spoza sklepu).
- **Android (emulator Pixel 9, API 36, 16 KB):** `npx expo run:android --port 8098` buduje się (ok. 10 min za
  pierwszym razem) i gra cały wieczór: zachód, wybór, dwie historyjki, owieczki, niebo dobranocne. Skia rysuje przez
  Vulkan (Dawn). Uwagi: pierwsze 1–3 s po starcie ekran jest ciemny (ładowanie i kompilacja shaderów), emulator
  zgłasza błędy `Cannot create AudioTrack` (dźwięk trzeba sprawdzić na prawdziwym telefonie z Androidem).
- **iPhone Boba (kabel):** komendy w raporcie z 2026-12-09 i niżej.

```bash
cd ~/.openclaw/workspace/studio/apps/dobranoc
# raz: Xcode → Settings → Accounts zalogowany na konto Apple Developer Boba, iPhone odblokowany, „Zaufaj” i Ustawienia → Prywatność → Tryb dewelopera włączony
npx expo run:ios --device --configuration Release   # wybierz iPhone z listy; build release = tylko zestaw 1.0
# do pomiarów i DEV-argumentów zamiast tego build debug z Metro:
npx expo run:ios --device --port 8099
```
