# Łąka i staw (`meadow`): podsumowanie

11 zwierzątek, 36 wariantów, 143 kwestie (pl + en). Pliki: `content/scenarios/meadow/<id>.json`. Pszczółki mają 5 wariantów, bażant Bob 4, reszta po 3. Każde zwierzątko ma co najmniej jeden wariant z główkowaniem (find, hide, sound, match, sort, sequence, memory).

## Zwierzątka

bees (pszczółki Boba), bob (bażant Bob), frog (żabka), ladybug (biedronka), butterfly (motyl), snail (pani Ślimak), firefly (świetlik), dragonfly (ważka), fish (rybka), turtle (żółw błotny), grasshopper (konik polny).
Kategoria rysunków: owady i robaczki, zwierzęta, natura. Kret nie powstał (brak rysunku, zob. niżej).

## Tabela wariantów

| Zwierzątko | Wariant | Wiek | Mechaniki | Czego uczy |
|---|---|---|---|---|
| Pszczółki | `home` Pszczółki wracają do ula | 2+ | count | counting, colors |
| Pszczółki | `colors` Które kwiatki lubią pszczółki? | 2+ | find | counting, colors |
| Pszczółki | `dance` Taniec pszczółki | 2+ | choose | counting, colors |
| Pszczółki | `honey` Skąd się bierze miód? | 3+ | sequence | counting, colors |
| Pszczółki | `queen` Kołderka dla ula | 4+ | memory, tuck | counting, colors |
| Bażant Bob | `tail` Kto za mną chodzi? | 2+ | hide | colors, animals |
| Bażant Bob | `moo` Sprawdzałem, czy uważacie | 2+ | sound, lights | colors, animals |
| Bażant Bob | `feathers` Ogon w trzech kolorach | 3+ | choose, tuck | colors, animals |
| Bażant Bob | `jar` Miód w słoikach? | 3+ | find, count | colors, animals |
| Żabka | `kum` Kto tak kumka? | 2+ | sound | animals, sounds |
| Żabka | `tadpole` Z kijanki żabka | 3+ | sequence | animals, sounds |
| Żabka | `dew` Krople dla żabki | 2+ | count, tuck | animals, sounds |
| Biedronka | `together` Biedronki razem | 2+ | count | counting, animals |
| Biedronka | `dots` Kto ma kropki? | 2+ | hide | counting, animals |
| Biedronka | `sort` Kropki albo paski | 4+ | sort, tuck | counting, animals |
| Motyl | `life` Z gąsienicy motyl | 3+ | sequence | life cycle, colors |
| Motyl | `colors` Motyle w kolorach | 3+ | choose | life cycle, colors |
| Motyl | `feet` Nóżki, które smakują | 2+ | match, tuck | life cycle, colors |
| Pani Ślimak | `peek` Kto wystaje z muszli? | 2+ | hide | animals, slow |
| Pani Ślimak | `house` Dom na plecach | 3+ | find | animals, slow |
| Pani Ślimak | `stroke` Pogłaszczę muszelkę | 2+ | stroke | animals, slow |
| Świetlik | `light` Zapalmy światełka | 2+ | lights | counting, day and night |
| Świetlik | `daynight` Dzień i noc | 3+ | sort | counting, day and night |
| Świetlik | `memory` Para świetlików | 4+ | memory, lights | counting, day and night |
| Ważka | `wings` Cztery skrzydełka | 2+ | count | counting, colors |
| Ważka | `hover` Ważka wisi w powietrzu | 3+ | find | counting, colors |
| Ważka | `colour` Błyszcząca ważka | 2+ | choose | counting, colors |
| Rybka | `count` Policzmy rybki | 2+ | count | counting, animals |
| Rybka | `eyes` Otwarte oczy | 3+ | find | counting, animals |
| Rybka | `home` Gdzie kto mieszka | 4+ | sort, tuck | counting, animals |
| Żółw błotny | `sun` Wygrzewanie na słońcu | 2+ | find | animals, seasons |
| Żółw błotny | `shell` Co to za skorupa? | 3+ | hide | animals, seasons |
| Żółw błotny | `winter` Sen w mule | 3+ | tuck, stroke | animals, seasons |
| Konik polny | `song` Kto tak gra? | 2+ | sound | sounds, counting |
| Konik polny | `jumps` Skok, skok, skok | 2+ | count | sounds, counting |
| Konik polny | `match` Co kto lubi | 4+ | match | sounds, counting |

Uczy (szczegółowo): liczenie (pszczółki do ula, biedronki, rybki, skoki, skrzydełka ważki, światełka), kolory (kwiaty pszczół, pióra Boba, motyle, ważka), kolejność (miód, kijanka, gąsienica), dźwięki (żaba, krowa, konik), kategorie (dzień/noc, woda/łąka, kropki/paski), pamięć (4+).

## Brakujące rysunki

- ikra żaby i kijanka (wariant `frog/tadpole`)
- ogon bażanta jako osobna część (`bob/tail`, kanał ma `pk-tail`)
- bażant śpiący na gałęzi z głową pod skrzydłem
- ślimak z wyciągniętymi czułkami do `hide`
- pojedyncze skrzydełko ważki do stukania (`dragonfly/wings`)
- trzcina lub sitowie jako miejsce snu ważki
- biedronki skulone w kupce, motyl ze złożonymi skrzydłami na liściu
- ul z kocykiem i wnętrze ula w nocy (jest `mala-pszczolka-w-ulu`, jedna sztuka)
- żółw błotny dokładnie (jest ogólny `turtle`), dno stawu z mułem
- kret (nowe zwierzątko, `mole`): brak rysunku w bibliotece, więc nie powstał plik
- Dopiski: wersje rysunków `snail`, `turtle` (v4) są w bibliotece, ale studio ma je ocenić pod kątem snu.

## Proponowane nowe mechaniki (`proposed_mechanics`)

- `glow` (animacja): światełko świetlika, miękkie świecenie i wygaszanie. Używa `firefly/light`, `firefly/memory`.
- `bee_follows_choice`: tryb `choose`, w którym pszczółka leci do wybranego kwiatka (`bees/dance`, `needs: bee_dance_animation`).
- `count` na części rysunku (stukanie w skrzydełka ważki, `needs: wazka_skrzydla_do_liczenia`).
- `find` z kilkoma poprawnymi odpowiedziami (`fish/eyes`: kot i kura zamykają oczy, `answer` jest listą). Alternatywa: zmienić pytanie na jedną odpowiedź.
- `hide` z `peek` jako częścią (ogon, czułki, kropki, skorupa). WORLD.md to przewiduje, ale potrzebne są wycinki rysunków.

## Odchylenia od formatu (do decyzji koordynatora)

- W liniach dodałem opcjonalne pole `"on": "<opcja>"` dla odpowiedzi na wybór konkretnej opcji (`choose`) i na dobrą lub złą odpowiedź (`find`: `"right"` lub `"wrong"`). WORLD.md mówi "options[] (slug/kolor + linia)", ale nie podaje, gdzie leży linia opcji.
- Opcje w `params.options` to obiekty `{"slug"|"color", ...}` albo gołe id zwierzątek (w `hide`, `sound`, `find`). Warto je ujednolicić w silniku.
- `count`: dodałem `target` (dokąd stukamy) i `note`.
- Id zwierząt z innych krain w `friends` są założone: `edyta`, `owl`, `hedgehog`, `rabbit`, `mouse`, `duck`, `beaver`. Koordynator niech je dopasuje do plików pozostałych krain.
- Dźwięki (`sound`): `cow`, `frog`, `grasshopper` (potrzebne nagrania).

## Fakty `do sprawdzenia`

- `bees.fact.night`: odpoczynek pszczół w ulu w nocy (kwestia z CONCEPT, brak źródła).
- `bob.fact.tail`: długi ogon samca (źródło do potwierdzenia).
- `frog.fact.croak`: kumkają głównie samce (można uprościć).
- `ladybug.fact.spots`: opis wzorków (zależny od gatunku).
- `butterfly.fact.nectar`: URL; `butterfly.fact.rest`: nocny odpoczynek motyla.
- `turtle.fact.shell`: wzrost skorupy; `turtle.fact.winter`: źródło zoo, dopasować zdanie do ADW.
- `grasshopper.fact.jump`, `grasshopper.fact.grass`: URL do podania.
- `dragonfly.fact.wings`: cztery skrzydła, wyszukiwarka nie powtórzyła wprost, przejrzeć stronę Britannica Kids.
- `bob.fact.roost`: pewne, ale GWCT zaznacza, że nie zawsze na drzewach, stąd słowo „często”.
- Źródła z wyszukiwarki nie zostały otwarte stronami (tylko wyniki wyszukiwania): przejrzeć linki przed nagraniem.

## Pytania do Bob(a)

1. Jakim gatunkiem biedronki mówimy?
   - a) Ogólna biedronka, bez liczby kropek (obecnie).
   - b) Biedronka siedmiokropka (7 kropek, można liczyć).
2. Czy żółw ma być żółwiem błotnym (jedyny rodzimy w Polsce), czy ogólnym żółwiem?
   - a) Żółw błotny, dorysować.
   - b) Ogólny żółw, bez nazwy gatunku.
   - c) Oba, żółw lądowy (`zolw-ladowy`) jako osobne zwierzątko.
3. Pomyłka Boba w wariantach `moo` i `jar` (krowa kwa-kwa, miód w słoikach) zostaje poprawiona w tej samej scenie. Czy w wieczornej aplikacji zostawiamy te pomyłki?
   - a) Tak, jak w kanale.
   - b) Tylko jedna na wieczór.
   - c) Bob nie myli się wcale w aplikacji.
4. Pani Ślimak i Bob: czy pani Ślimak ma mówić „Panie Bobie” także w aplikacji (kanonicznie z kanału)?
   - a) Tak, razem w jednym wariancie.
   - b) Osobno, bez odwołań.
5. Kret: rysować (kret, nowe zwierzątko łąki) czy pominąć?
   - a) Narysować i dopisać.
   - b) Pominąć, 11 wystarcza.
6. Biedronka, motyl, konik, świetlik, ważka, rybka, żółw, żabka nie mają person w `personas.json`. Jak z głosami?
   - a) Jeden wspólny cichy głos „łąki”.
   - b) Każde własny głos (jak jeżyk).
   - c) Te same głosy co kanał, bez nowych person.
