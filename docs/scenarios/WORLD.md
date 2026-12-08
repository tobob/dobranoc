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
5. Kroki 3–4 powtarzają się **3 razy (krótko) albo 5 razy (długo)**. Ustawienie rodzica.
6. **Zakończenie (zawsze spokojne):** liczenie owieczek z Edytą albo gwiazdy grają kołysankę (na zmianę).
   Potem aplikacja zasypia. Nie ma „jeszcze raz?”.

**Dolina Snów (mapa):** każde zwierzątko, któremu dziecko pomogło, śpi potem w swoim miejscu na mapie. Nowe
zwierzątka czekają w lekkiej mgiełce. Dziecko widzi, że jest jeszcze wiele do odkrycia. **Bez punktów, odznak,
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
| `say` | brak interakcji, zwierzątko mówi (fakt, ziewnięcie, dobranoc) | — | — |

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
