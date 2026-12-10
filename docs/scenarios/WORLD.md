# Dobranoc — świat, wybory i format scenariuszy

> Kierunek od Boba (2026-12-08): aplikacja ma być **dużo bogatsza**. Dużo zwierzątek, wybory i rozgałęzienia,
> proste gry, które przemycają wiedzę i trochę główkowania. Dziecko ma chcieć wracać i odkrywać kolejne historie,
> a rodzic ma widzieć, że dziecko się uczy. Uspokajająca warstwa (spokojny koniec wieczoru) zostaje.
> Ten plik jest wspólnym kontraktem dla autorów scenariuszy i dla silnika (`src/story/`).

## 1. Świat: Dolina Snów

Sześć krain. Każda ma swoje zwierzątka (8–12), swoje tło i swoje światło wieczoru:

| id | Kraina | Kto tam mieszka (przykłady, z biblioteki) |
|---|---|---|
| `farm` | Zagroda | Edyta (owca), krowa, świnka, koń, kura i kurczątka, kaczka, koza, pies, kot, królik |
| `forest` | Las | Pan Sowa, lis, jeżyk, wiewiórka, niedźwiedź, sarna, myszka, borsuk, dzięcioł |
| `meadow` | Łąka i staw | pszczółki Boba, bażant Bob, żabka, biedronka, motyl, ślimak, świetliki, ważka, ryba, żółw błotny |
| `winter` | Zimowe wzgórze | gile, bałwanek, zając, sikorka, foka, niedźwiedź polarny, renifer, lis polarny |
| `sea` | Morze | wieloryb, ośmiornica, delfin, konik morski, krab, rozgwiazda, żółw morski, pingwin |
| `faraway` | Daleka podróż (sawanna, dżungla, dawno temu) | słoń, żyrafa, lew, zebra, małpka, tygrys, flaming, papuga, panda, koala, dinozaury |

Pan Sowa jest przewodnikiem: zawsze czuwa i prowadzi przez wieczór. Edyta, bażant Bob i jego pszczółki to postacie
z kanału. Inne zwierzątka mogą się z nimi przyjaźnić.

## 2. Przebieg wieczoru (rozgałęziony)

1. **Zachód słońca:** Pan Sowa się budzi.
2. **Wybór:** Sowa pokazuje **2–3 śpiące zwierzątka** (duże obrazki) i pyta, komu pomożemy najpierw. Dziecko wybiera
   stuknięciem. Propozycje losuje ziarno dnia (data). Częściej trafiają zwierzątka, których dziecko jeszcze nie
   spotkało, i co najmniej jedno z innej krainy niż ostatnio.
3. **Historyjka zwierzątka:** jeden z **wariantów** (2–4 krótkie kroki, 1–3 min). Każdy krok to jedna mechanika
   z biblioteki (§3). Na koniec jest fakt, ziewnięcie, sen, a niebo ciemnieje o krok.
4. **Rozgałęzienie:** zasypiające zwierzątko poleca **2 przyjaciół** (pole `friends`, także z innych krain),
   np. „Mój przyjaciel jeżyk też jest śpiący… a może żabka?”. Dziecko wybiera, a Sowa może dorzucić trzecią opcję.
5. Kroki 3–4 powtarzają się **2 razy (krótko) albo 4 razy (długo)**. Ustawienie rodzica. Cały wieczór trwa
   8–10 minut (Bob, 2026-12-09; pomiary w `docs/RELEASE-1.0.md`).
   **Wyciszanie (Bob, 2026-12-09):** wieczór uspokaja się z każdym krokiem. Pierwsze zwierzątko może być najbardziej
   interaktywne, każde następne woli spokojniejsze warianty (głaskanie, otulanie, światełka, samo słuchanie) niż
   zagadki, a ostatnie i zakończenie nie wymagają wysiłku. Silnik liczy „wysiłek” wariantu z jego mechanik
   (`src/story/evening.ts`), więc treści nie trzeba zmieniać. Każdy krok robi też ekran cieplejszym i ciemniejszym,
   z mniejszą liczbą świetlików i wolniejszym ruchem, a muzyka jest cichsza i wolniejsza. Wielkie magiczne niebo
   jest nagrodą zakończenia.
6. **Zakończenie (zawsze spokojne):** liczenie owieczek z Edytą albo gwiazdy grają kołysankę (na zmianę).
   Potem aplikacja zasypia. Nie ma „jeszcze raz?”.

**Dolina Snów (mapa):** każde zwierzątko, któremu dziecko pomogło, śpi potem w swoim miejscu na mapie. Nowe
zwierzątka czekają w lekkiej mgiełce. Dolinę widać **tylko na początku wieczoru** (przed pierwszym zwierzątkiem),
nigdy po zakończeniu: bez etykiet „nowe!” i bez niczego, co woła „jeszcze jeden wieczór”. Po zakończeniu aplikacja
tylko zasypia (Bob, 2026-12-09). **Bez punktów, odznak,
serii dni i liczników.** Mgiełka nie jest kłódką: każde zwierzątko można spotkać w każdej chwili.

**Dla rodzica (strefa za bramką):** „Czego dziś się dowiedzieliśmy”, czyli fakty i umiejętności z dzisiejszego
wieczoru (kolory, liczenie do 5, zwierzęta nocne…). Zapisane tylko lokalnie.

## 3. Biblioteka mechanik (silnik implementuje każdą raz, scenariusze je parametryzują)

Każda mechanika działa stuknięciem **i** przeciągnięciem. Cele dotyku mają co najmniej 2 × 2 cm, a na ekranie jest
najwyżej 4 elementy do wyboru (2–3 dla 2+). **Nie da się przegrać.** Przy „złej” odpowiedzi zwierzątko łagodnie
mówi „hmm… może inny?” albo podpowiada, a po 2 próbach poprawna odpowiedź sama lekko świeci.

| mechanic | Co robi dziecko | `params` (najważniejsze) | Uczy |
|---|---|---|---|
| `tuck` | przeciąga przykrycie albo rekwizyt na zwierzątko | `item` (slug), `target` | dbanie, rutyna |
| `choose` | wybiera 1 z 2–4 (każdy wybór dobry), zwierzątko nazywa wybór | `options[]` (slug/kolor + linia) | kolory, nazwy |
| `find` | wskazuje właściwą rzecz (zagadka) | `question`, `options[]`, `answer`, `hint` | logika, wiedza |
| `count` | stuka N rzeczy (chowa, zbiera), głos liczy | `item`, `n` (1–5, długo do 10), `gender` | liczenie |
| `match` | dopasowuje pary: mama↔maluch, zwierzę↔domek, zwierzę↔jedzenie, kształt↔cień | `pairs[]` | skojarzenia |
| `sort` | rozdziela do 2 grup (duże/małe, kolor, dzień/noc, ciepło/zimno) | `groups[2]`, `items[]` | klasyfikacja |
| `sequence` | układa 3 obrazki w kolejności (jajko→kurczątko→kura, mały→duży) | `steps[3]` | kolejność, wzrost |
| `hide` | „Kto się schował?”, czyli zgaduje po uszach, ogonie albo cieniu | `peek` (część), `options[]`, `answer` | spostrzegawczość |
| `sound` | „Kto tak mówi?”, czyli słyszy dźwięk i wskazuje zwierzątko | `sound` (id), `options[]`, `answer` | dźwięki zwierząt |
| `stroke` | głaszcze palcem, zwierzątko się uspokaja | `strokes` (3–5) | czułość |
| `lights` | gasi albo zapala światełka (okna, świetliki, gwiazdy) | `items`, `n` | liczenie, noc |
| `memory` | 2–3 pary kart (tylko długo / 4+) | `pairs[]` | pamięć |
| `touch` | dotyka części samego zwierzątka na scenie (nosek, uszko, ogon, skrzydło, łapka, dziobek); z `n` > 1 każde dotknięcie to podskok i głos liczy | `part` (`nose`, `ear`, `tail`, `wing`, `paw`, `head`, `beak`, `body`), `n`, `at` [x, y] (gdy rig nie ma takiej części) | części ciała, liczenie |
| `say` | brak interakcji, zwierzątko mówi (fakt, ziewnięcie, dobranoc) | — | — |

**Rzeczy są tam, gdzie są naprawdę** (Bob, 2026-12-10): gwiazdki, świetliki, płatki śniegu, pszczółki i bąbelki w `lights` i `count` wiszą na niebie (w wodzie) obok zwierzątka, a nie w tacce na dole.

**Zagadka nie może być pusta** (Bob, 2026-12-10): bez obrazka dopasowanego do tego samego obrazka (koszyk `sort` nie jest żadną z rzeczy do rozłożenia, para `match` to relacja: mama–maluch, zwierzę–jedzenie, zwierzę–domek), a odpowiedź `find` nie stoi już na scenie (samo zwierzątko ani jego domek obok). Pilnuje tego walidator (`npm run check`): błąd dla wydania, ostrzeżenie dla reszty.

Nowa mechanika jest dozwolona tylko jako propozycja (`proposed_mechanics` w pliku krainy, z opisem). Scenariusz,
który z niej korzysta, dostaje `"needs": ["nazwa"]`.

## 4. Format pliku zwierzątka

Ścieżka: `content/scenarios/<region>/<animalId>.json` (UTF-8, wcięcie 2). Jeden plik na zwierzątko.

```json
{
  "id": "hedgehog",
  "region": "forest",
  "name": { "pl": "Jeżyk", "en": "Little hedgehog" },
  "art": { "library": "jez", "version": 4, "home": "lisc-jesienny", "channel": "hedgehog z odcinka bob-pszczoly-sen-zimowy" },
  "voice": "ciepły, cichy, dziecięcy; persona 'hedgehog' w personas.json",
  "age": "2+",
  "learning": ["seasons", "animals", "counting"],
  "friends": ["squirrel", "mouse", "owl"],
  "facts": [
    { "id": "hedgehog.fact.winter", "pl": "Jeże śpią całą zimę, aż do wiosny.", "en": "Hedgehogs sleep all winter, until spring.",
      "source": "https://…", "check": "pewne" }
  ],
  "variants": [
    {
      "id": "leaves",
      "title": { "pl": "Kołderka z liści", "en": "A blanket of leaves" },
      "age": "2+",
      "steps": [
        { "mechanic": "say", "lines": [ { "id": "hedgehog.leaves.1", "who": "hedgehog", "pl": "Brrr… zimno mi w nosek.", "en": "Brrr… my nose is cold." } ] },
        { "mechanic": "count", "params": { "item": "lisc-jesienny", "n": 3, "gender": "m" },
          "lines": [ { "id": "hedgehog.leaves.2", "who": "owl", "pl": "Przynieśmy jeżykowi trzy listki.", "en": "Let's bring the hedgehog three leaves." } ] },
        { "mechanic": "say", "fact": "hedgehog.fact.winter", "lines": [] }
      ],
      "sleep": { "pose": "zwinięty w kulkę w liściach", "lines": [ { "id": "hedgehog.leaves.gn", "who": "hedgehog", "pl": "Dobranoc… do wiosny!", "en": "Goodnight… see you in spring!" } ] },
      "needs": []
    }
  ],
  "assets": {
    "have": ["jez", "lisc-jesienny"],
    "missing": [ { "what": "jeż zwinięty w kulkę (pk-* do snu)", "why": "poza snu", "where": "kanał: HOG_BALL w bobSenZimowy.ts" } ]
  }
}
```

Zasady treści:
- **Każde zwierzątko ma 3 warianty** (zwierzęta z kanału i Pan Sowa mogą mieć 4–5). Warianty różnią się mechaniką
  i tym, czego uczą, np. jeden z liczeniem, jeden z zagadką albo dopasowaniem, jeden czuły (tuck, stroke).
- **Kwestie:** bardzo krótkie (3–8 słów, najwyżej 12), ciepłe, bez rozkazów i presji, bez form zależnych od płci
  dziecka („jest gotowe” zamiast „zrobiłeś”). Wołacz w pl tam, gdzie jest naturalny. Liczebniki w zgodzie z rodzajem
  (`gender`). Bez „kliknij”. Cała historyjka trwa najwyżej 2–3 minuty.
- **Fakty są prawdziwe i sprawdzone** (pole `source` to wiarygodne źródło: encyklopedia, park narodowy, muzeum
  przyrodnicze, uczelnia). Bez strasznych rzeczy (polowanie, zjadanie innych zwierząt, śmierć). W `check` wpisz
  `pewne` albo `do sprawdzenia` z krótkim powodem. Prosto powiedziana prawda, bez bajkowych przekłamań.
  Jeśli zwierzę śpi inaczej niż „w łóżku”, mówimy, jak naprawdę śpi (konie na stojąco, delfiny połową mózgu,
  wydry trzymają się za łapki, żyrafy krótko).
- **Główkowanie:** co najmniej 1 wariant na zwierzątko ma `find`, `hide`, `sound`, `match`, `sort` albo `sequence`.
  Poziom 2+ znaczy 2 opcje, 3+ znaczy 3, 4+ znaczy 4 lub `memory`.
- **ID kwestii** mają postać `<animalId>.<variantId>.<n>` (`gn` dla dobranoc). ID są unikalne w całej aplikacji
  i są jednocześnie nazwami nagrań.
- **Rysunki:** w `art.library` i `params` używaj slugów z `docs/scenarios/LIBRARY.md`. Czego brakuje, wpisz
  do `assets.missing`, a dorysuje to studio (trafi do kolejki biblioteki do oceny Boba).
- **Marka i manifest:** spokojnie, mądrze i prawdziwie, bez sztuczek. Żadnego „wróć jutro”, nagród ani pośpiechu.
- `friends`: 2–4 id, w tym co najmniej jedno z innej krainy, z sensownym powodem (sąsiedzi, podobny sen,
  ta sama pora roku).

Każda kraina ma też podsumowanie `docs/scenarios/<region>.md`: lista zwierzątek, tabela wariantów (mechanika i czego
uczy), brakujące rysunki, propozycje nowych mechanik, fakty `do sprawdzenia` i pytania do Boba.

## 5. Zmiany silnika

> Dopisane przez silnik (2026-12-08). Format z §4 obowiązuje dalej. Pliki krain zostały napisane z drobnymi
> różnicami, więc silnik **przyjmuje wszystkie warianty zapisu niżej** i przy budowaniu indeksu sprowadza je do
> jednego kształtu (`tools/scenarios/normalize.mjs` → `src/story/generated/`, typy `Canon*` w `src/story/types.ts`).
> Plików treści nikt nie musi poprawiać. `npm run scenarios` wypisuje przy każdym pliku linie `guess:`, czyli
> miejsca, które silnik musiał zinterpretować.

**Walidacja:** `npm run scenarios` (pełna, zapisuje indeks i rigi) albo `npm run scenarios:check` (tylko sprawdza,
jest w `npm run check`).
- **Błąd** (plik nie trafia do aplikacji): zły JSON, brak `id`/`region`/`name.pl|en`/`art.library`, brak grywalnego
  wariantu, kwestia bez `id`/`who`/`pl`/`en`, to samo `id` kwestii albo zwierzątka w dwóch plikach.
- **Ostrzeżenie** (plik działa): rysunek spoza `LIBRARY.md` (rysuje się miękka chmurka z podpisem), `friends`
  wskazujące zwierzątko, którego jeszcze nie ma, nieznana mechanika (wariant jest pomijany, aż silnik ją dostanie),
  brak parametru.

**Kanoniczny kształt kroku** (co silnik czyta po normalizacji):

| Pole | Znaczenie |
|---|---|
| `intro[]` | kwestie mówione na początku kroku (pytanie najpierw) |
| `options[]` | do 4 obrazków: `{key, slug?, animal?, color?, prop?, shadow?, label?, line?}` |
| `answers[]` | klucze dobrych odpowiedzi (`find`, `hide`; w `choose` każda jest dobra) |
| `hint`, `right[]`, `wrong[]` | podpowiedź po 2. próbie, reakcja na dobry i na zły wybór |
| `item`, `target`, `n`, `gender`, `strokes`, `mode` | jak w §3 |
| `pairs[[a, b]]`, `groups[2]`, `items[{…, group}]`, `steps[]` | `match`, `sort`, `sequence` |
| `peek` | `top` / `side` / `shadow` (`hide`) |

**Przyjmowane zapisy:**
- **Obrazek:** `"slug"`, `"idZwierzątka"` (rysuje się jego rysunek), `{slug}`, `{art}`, `{item}`, `{animal}`,
  `{shadow: slug}` (miękka sylwetka). Do tego opcjonalnie `color`, `label`, `line`.
- **Kolor:** `{color: "#hex" | "pink" | "różowy" …, name?, line?}`. Nazwy kolorów zamieniane są na tokeny marki.
  Kolory wybierane przed `tuck` z kocykiem rysują się jako złożone kocyki (jak w prototypie Edyty).
- **`tuck.item: "blanket-chosen"`** (także `"blanket"`, `"@choice"`): kocyk w kolorze wybranym w poprzednim `choose`.
  Kocyk rysuje silnik (`src/story/art/blanket.tsx`), to jedyny „slug” spoza biblioteki.
- **Pary (`match`, `memory`):** `[[a, b], …]` albo `[{a, b}, …]`. `match` pokazuje jedną parę naraz (pierwszy obrazek
  na górze, partner wśród 2–3 na dole), więc na ekranie są najwyżej 4 rzeczy. Najwyżej 3 pary.
- **Grupy (`sort`):** `["słowo-albo-slug", …]` albo `[{id, art|slug, label?}, …]`. Słowo, które nie jest
  rysunkiem, staje się podpisem koszyka.
- **Rzeczy do sortowania:** `[{art|slug, group}, …]`, `[[slug, group], …]` albo `["slug", …]`. Rzecz bez grupy
  pasuje do obu koszyków. Najwyżej 6 rzeczy.
- **`answer`:** tekst, lista (każda wymieniona odpowiedź jest dobra) albo numer opcji.
- **`question`, `hint`:** id kwestii z `lines` tego kroku albo pełna kwestia `{id, who, pl, en}`. `question`
  jako `{pl, en}` bez id dostaje id `<zwierzątko>.<wariant>.q<n>` (mówi Sowa). Zwykłe słowo (np. `"jedzenie"`) jest
  pomijane, a zamiast podpowiedzi mówi Sowa: „Popatrz, coś tu świeci.”
- **`line.on`:** `"right"`, `"wrong"` albo klucz opcji. Taka kwestia gra jako reakcja na ten wybór, nie na początku.
  `choose` bez kwestii przy opcjach, a z `lines` w liczbie opcje + 1: pierwsza to pytanie, kolejne to reakcje na
  opcje po kolei.
- **`hide.peek`:** uszy, rogi, grzebień, szyja, poroże, wąsy, kły itp. → wystaje góra obrazka zza chmurki; ogon,
  łapki, płetwa, skorupa, skrzydło itp. → wystaje bok; wszystko inne → miękki cień.
- **`art.stand_in`:** `"slug (opis)"`. Silnik rysuje ten slug, dopóki właściwego rysunku nie ma w bibliotece.
- **`needs`:** dowolny tekst, silnik go nie czyta (to notatka dla studia). Liczy się tylko to, czy silnik zna każdą
  mechanikę wariantu. `needs: ["sound:<id>"]` trafia do `sounds` wariantu na później.
- **`sound` → `find`:** dopóki nie ma plików dźwięków, „Kto tak mówi?” gra jako zagadka z obrazkami zwierząt.
- **`memory` → `find`:** dopóki nie ma gry w pary, gra jako „znajdź taki sam” (karta wzoru na górze).
- **`count` na częściach rysunku** (skrzydła ważki), `choose.mode: "bee_follows_choice"` i efekt `glow` świetlika:
  jeszcze nie ma. Silnik gra zwykły `count` / `choose`, a tryb ignoruje.
- **`lights.items`:** `star`/`gwiazda`, `swietlik`/`firefly`, `okno`/`window`, `latarenka`/`lantern` rysuje silnik.
  Inny slug pokazuje rysunek, który przygasa albo się rozjaśnia. `mode`: `off` (domyślnie, gasimy) albo `on`.

**Kwestie silnika** (te same zasady: id = nazwa nagrania): `sowa.hello`, `sowa.sunset`, `sowa.help`, `sowa.next`,
`sowa.friends`, `sowa.stars`, `sowa.watch`, `sowa.end`, `sowa.shh`, `hint.another` („Hmm… może inny?”),
`hint.look`, `edyta.count`, `edyta.goodnight` i liczebniki `count.<m|f|n>.<1–10>`. Fakt mówi Sowa, a nagranie
ma nazwę `id` faktu. Teksty są w `src/story/text.ts`.

**Głosy:** `assets/voice/<lang>/<idKwestii>.m4a`. `npm run scenarios` dopisuje je do indeksu. Dopóki nagrania nie ma,
kwestia pokazuje się w dymku.
