# Dobranoc, zwierzątka — wydanie 1.0

> Decyzje Boba z przeglądu krytycznego (2026-12-09): **mniej przygód, każda naprawdę dopracowana**, wizualnie
> i w działaniu. Kolejne scenariusze dopiero, jeśli aplikacja się przyjmie. Lista wydania jest w
> [`content/release-1.0.json`](../content/release-1.0.json): buildy release grają tylko te zwierzątka i tylko wybrane
> warianty, buildy DEV pokazują wszystko (`-dobranocRelease 1` w symulatorze udaje release). `npm run check` pilnuje,
> żeby każde zwierzątko z listy istniało, każdy wariant był grywalny, bez rysunku zastępczego (`stand_in`) i bez
> brakujących obrazków (miękkich chmurek-zaślepek).

## 1. Zestaw 1.0: 18 zwierzątek, 35 wariantów

Zasady wyboru: postacie z kanału (Edyta, Pan Sowa, bażant Bob, pszczółki), tylko prawdziwe rysunki z biblioteki,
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
| Las | **Pan Sowa** | `watch` (zapalamy gwiazdki), `head` (głaskanie) | przewodnik wieczoru; zostaje czuwać |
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

Fakty `do sprawdzenia` w zestawie: **2** (pszczółki `home`: „W nocy pszczoły odpoczywają w ulu” i Bob `tail`:
„Bażant ma długi ogon. Ma go samiec”). Oba są prawdziwe, ale w pliku brakuje źródła. Trzeba je dopisać przed
nagraniem albo wymienić te warianty (pszczółki `dance`, Bob `jar`).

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

**Wymienione warianty (wyglądały źle, nie da się ich poprawić bez rysunków albo nowej funkcji silnika):**
- [x] Bałwanek `hat` → `warm-cold`: otulanie zawsze kładzie rzecz na brzuszek, więc czapka lądowała na brzuchu
      i zastępowała szalik.
- [x] Wiewiórka `nut` → `count`: orzech lądował na brzuszku wiewiórki, a „domek” obok był odpowiedzią na zagadkę
      `home` (teraz drzewo).
- [x] Ośmiornica bez `hat`: najpierw „Gdzie jest mój kapelusz?”, potem szukamy innej ośmiornicy w kapeluszu
      i przykrywamy chmurką. Historyjka się nie klei.

**Zostaje do decyzji albo do narysowania (wydanie działa i bez tego):**
- [ ] Morskie zwierzątka (wieloryb, konik morski, ośmiornica) stoją na piasku plaży. Potrzebna scena „w wodzie”:
      tło podwodne albo linia wody przed zwierzątkiem (zadanie dla agenta nieba i scenerii) albo pozy w wodzie.
- [ ] Otulanie umie tylko „na brzuszek”: kocyk, szalik i chmurka wyglądają dobrze, a czapka, poduszka i orzech
      nie. Miejsce na głowie albo pod głową to funkcja silnika na później (wtedy wrócą `snowman.hat`,
      `squirrel.nut`, `koala.mama`, `kangaroo.kocyk`).
- [ ] Ośmiornica `colors`: wybrany kolor nie zmienia ośmiornicy. Po dodaniu przyciemnienia (tint) w silniku byłoby
      pięknie, bo fakt mówi właśnie o zmianie kolorów we śnie.
- [ ] Kangur `skoki`: „Policzmy skoki” liczy przeciągane obrazki kangurów, a nie skoki. Lepiej byłoby liczyć
      podskoki kangura po stuknięciu (funkcja silnika).
- [ ] Wieloryb `mama`: brak faktu na końcu. Można dopisać prawdziwy fakt o maluchu wieloryba (ze źródłem).
- [ ] Pan Sowa bywa na kartach wyboru („Kto jest śpiący?”), stojąc nad nimi. To urocze albo dziwne, decyzja Boba:
      zostawić czy pokazywać Sowę tylko jako przewodnika.
- [ ] Głosy: dopóki nie ma nagrań, kwestie są w dymkach. Wydanie potrzebuje nagrań pl i en (§7).

Sprawdzone i w porządku: Edyta (kocyk w wybranym kolorze, wełna), kotek (uszka, kocyk), konik (źrebaczek,
drzemka), Pan Sowa (gwiazdki, piórka; zostaje czuwać), jeżyk, pszczółki, Bob (ogon, kocyk w kolorze piórka),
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

| Wieczór | Zwierzątka (wariant) | Zakończenie | Czas |
|---|---|---|---|
| Krótko (2) | bałwanek `warm-cold` → Edyta `wool` | gwiazdki | **3 min 17 s** |
| Długo (4) | wiewiórka `home` → pszczółki `colors` → Bob `tail` → Edyta `wool` | owieczki | **5 min 17 s** |
| Próba: 6 | jak wyżej → jeżyk `stroke` → Pan Sowa `head` | gwiazdki | **5 min 57 s** |
| Szybki autoplay, 2 (Android) | Bob `jar` → ślimak `stroke` | owieczki | 2 min 58 s |

Pojedyncze historyjki trwają 21–38 s przy szybkim autoplayu, czyli ok. 35–60 s w tempie dziecka. Każde zwierzątko
razem z wyborem dodaje do wieczoru ok. 45–50 s. Stałe części: zachód słońca i pierwszy wybór ok. 20 s, zakończenie
35 s (gwiazdki) albo 75 s (owieczki), niebo dobranocne ok. 37 s.

Wyciszanie działa w pomiarach: pierwsze zwierzątka dostają zagadki (`home`, `colors`, `tail`), ostatnie zawsze
najspokojniejszy wariant (`wool`, `stroke`, `head`), a przerwy wokół zasypiania rosną z każdym krokiem.

**Wniosek, decyzja dla Boba:** przy dzisiejszych historyjkach 2 i 4 zwierzątka nie dają 6–8 i 9–10 minut, tylko
ok. 3½ i 5½ minuty. Nagrane głosy i młodsze dzieci (2–3 lata) mogą to wydłużyć o jakieś 30–50 %, ale nadal za mało.
Pustymi przerwami tego nie nadrabiam, bo dziecko by się nudziło. Możliwości:
1. Zostawić 2/4 i krótszy wieczór (3½ / 5½ min, z głosami pewnie ok. 5 / 8 min).
2. Krótko = 4, długo = 6 (ok. 5½ / 6 min teraz, z głosami pewnie ok. 7–8 / 9 min). Wystarczy zmienić
   `EVENING_LENGTH` w `src/story/evening.ts`, zestaw 18 zwierzątek to udźwignie.
3. Dłuższe historyjki (3–4 kroki zamiast 2–3) w zestawie 1.0. To praca nad treścią, więcej nagrań.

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

Dla samego zestawu 1.0 trzeba nagrać **188 kwestii w każdym języku** (pl i en): 134 kwestie wariantów i reakcji,
30 faktów (mówi Sowa), 14 kwestii silnika (`sowa.*`, `hint.*`, `edyta.*`) i 10 liczebników (`count.f.1–5`,
`count.m.1–5`). Razem ok. 4,8 tys. znaków po polsku i 5,2 tys. po angielsku, czyli mniej więcej 8 minut nagrań na
język. Zestaw ma kwestie dla 17 głosów, ale 91 z nich mówi Pan Sowa.

| Kto mówi | Kwestii |
|---|---|
| Pan Sowa (kwestie, fakty, liczebniki, silnik) | 91 |
| Edyta (warianty i zakończenie) | 12 |
| Bażant Bob | 9 |
| Konik morski | 7 |
| Pszczółki, wiewiórka, ślimak, wieloryb | po 6 |
| Kotek, konik, jeżyk, gil, koala | po 5 |
| Świetlik, bałwanek, lis polarny, ośmiornica, kangur | po 4 |

## 8. Test na urządzeniach

- **Oszczędny tryb** (`src/engine/power.ts`): automatycznie na Androidzie, w strefie dorosłych do wyboru
  Automatycznie / Włączony / Wyłączony. Teraz mniej drobinek i świetlików (o połowę). Mniej warstw nieba (np. 4
  zamiast 8) i brak żywych aktualizacji shaderów robi agent nieba: czyta `useLowPower()` albo
  `settings.lowPower` w pamięci (lustro tej flagi).
- **Brak GPU** (`Skia.gpu.isAvailable` false, np. Android bez Vulkan 1.1): zamiast pustego ekranu spokojna noc
  ze zwykłych widoków RN (gradient, księżyc, gwiazdki, „Dobranoc. Kolorowych snów.”, kołysanka) i róg dla dorosłych
  (`src/story/GpuFallback.tsx`). Uwaga: biblioteka Skia deklaruje w manifeście Vulkan 1.1 jako wymagany, więc Google
  Play i tak nie pokaże aplikacji takim telefonom, chyba że usuniemy tę deklarację wtyczką konfiguracji.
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
