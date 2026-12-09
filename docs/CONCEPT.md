# Dobranoc, zwierzątka — koncepcja

> **Status: SZKIC do przeglądu przez Boba (2026-12-08).** Nic tu nie jest zatwierdzone. Wszystkie teksty pl/en to
> propozycje. Plan aplikacji Bob zaakceptował 2026-12-08 (rytuał, przebieg wieczoru, zwierzęta, bez monetyzacji,
> własny silnik animacji z filmów). Ten dokument rozpisuje go na ekrany, kwestie, rysunki i dźwięk.
> Prototyp jednej sceny („Edyta pod kocykiem”) jest w `src/scenes/edyta-blanket/`.

Spis: [1. Pomysł](#1-pomysł) · [1a. Nastrój](#1a-nastrój--feel) · [2. Wieczór ekran po ekranie](#2-wieczór-ekran-po-ekranie) ·
[3. Kwestie dla dziecka pl/en](#3-kwestie-dla-dziecka-pl--en) · [4. Głosy dla potoku](#4-lista-nagrań-dla-potoku-głosów) ·
[5. Rysunki i animacje](#5-rysunki-i-animacje) · [6. Muzyka](#6-kołysanka-i-dźwięk) · [7. Ustawienia rodzica](#7-ustawienia-rodzica) ·
[8. Prywatność i sklepy](#8-prywatność-i-sklepy--lista-kontrolna) · [9. MVP i później](#9-mvp-i-później) ·
[10. Silnik](#10-silnik-animacji) · [11. Pytania do Boba](#11-pytania-do-boba)

---

## 1. Pomysł

Spokojny rytuał przed snem dla dzieci 2–6 lat, na 5–10 minut. Pan Sowa budzi się o zachodzie słońca i prosi dziecko,
żeby pomogło położyć zwierzątka spać. Każde zwierzątko ma jedną prostą czynność i jeden prawdziwy fakt o tym, jak
śpi. Po każdym świat robi się trochę ciemniejszy. Na koniec liczenie owieczek z Edytą, kołysanka z gwiazd i aplikacja
sama „zasypia”.

- **To nie jest quiz.** Bez punktów, nagród, serii, „wróć jutro”, liczników czasu. Nie da się nic zrobić źle.
- **Nauka po cichu:** liczenie (pszczółki, owieczki), kolory (kocyk Edyty), zwierzęta i to, co robią w nocy.
- **Zawsze spokojne zakończenie** (manifest: bez sztuczek). Wieczór ma koniec, nie ma „jeszcze raz?”.
- **Za darmo, bez żadnej monetyzacji** (decyzja Boba). Wolno to mówić w tekstach publicznych („za darmo”, „bez reklam i bez
  zakupów w aplikacji”; Bob 2026-12-09, zastępuje dawny zakaz z BRAND §3).
- **Offline, bez uprawnień,** bez reklam, analityki, śledzenia i raportowania awarii. Dane dziecka zostają na
  urządzeniu (zapisujemy tylko ustawienia i datę ostatniego wieczoru, lokalnie).
- **17 języków,** głosy nagrane wcześniej w potoku głosów studia (bez TTS na urządzeniu).
- **Ruch i postaci jak na kanale:** własny silnik z filmów (Skia + Reanimated), te same rysunki z biblioteki Pastelek.

Odbiorca: dziecko w łóżku, z rodzicem obok, przy przyciemnionym ekranie. Wszystko da się zrobić bez czytania, jednym
palcem, stuknięciem albo przeciągnięciem (oba działają). Cele dotyku co najmniej 2 × 2 cm.

## 1a. Nastrój / Feel

Kierunek od Boba (2026-12-08): **jak dotykanie chmurki, jak bycie w środku chmury** — bardzo spokojnie i przyjemnie
dla oka. Zasady dla każdej sceny (w kodzie: `src/feel/`):

- **Półprzezroczystość:** mleczne, matowe warstwy (chmury, mgła nad horyzontem, „szronione” kafelki kocyków, dymek),
  miękkie rozmycie (Skia `BlurMask` na pojedynczych kształtach). Bez twardych krawędzi i obrysów tam, gdzie się da:
  wzgórza, chmury, światło i rekwizyty nie mają obrysu ink (kocyk ma tylko delikatny obrys 30 %).
- **Gradienty wszędzie:** niebo to trzy pastelowe przystanki, które powoli dryfują (kierunek gradientu przesuwa się
  w cyklu 23 s, środek oddycha w stronę `rose.tint`); radialne poświaty słońca, księżyca i dotyku; miękka winieta
  w kolorze `ink.deep`. Tylko tokeny marki (i ich mieszanki), niski kontrast, bez czystej czerni i bieli.
  Zmierzch: `plum.soft` → `rose.soft` → `peach.soft`; noc: `ink.soft` → `plum.soft` → `sky.soft`.
- **Oddychające otoczenie:** chmury puchną i maleją, poświaty i mgła lekko pulsują, odcień nieba dryfuje — na
  długich sinusach 4–8 s, **w rytmie oddechu postaci** z silnika: `worldBreath` ma okres 2× oddechu Edyty (≈ 5–7 s),
  więc co drugi wdech Edyty trafia w szczyt „wdechu” świata. Nic szybkiego ani skaczącego; sprężyny mocno tłumione
  (kocyk: tłumienie ≈ 0,87, poniżej 1 % przestrzału).
- **Promienie słońca na początku wieczoru:** kilka miękkich snopów światła (klin z gradientem, rozmyty, mieszanie
  `screen`), złote przechodzące w pastelowy zmierzch; słońce powoli chowa się za wzgórze i promienie gasną. Potem
  **światło księżyca** tak samo miękko (chłodne `plum.tint`). W promieniach wolno unoszą się drobinki kurzu
  (cząsteczki `motes`). **Stan prototypu:** słońce, poświata, chmury, mgła, gwiazdy, księżyc i drobinki działają;
  snopy promieni są w kodzie, ale na zrzutach prawie ich nie widać (jasny klin na jasnym niebie) — do dostrojenia
  (może shader zamiast klinów).
- **Miękka odpowiedź na dotyk:** w miejscu palca rozchodzi się ciepła poświata i otwiera się mała chmurka (1,4 s),
  bardzo lekka haptyka (iOS `selection` / `impact Soft`, Android `performAndroidHapticsAsync`). Żadnych wybuchów
  konfetti — iskierki przy otuleniu zostają tylko jako kilka cichych błysków (do decyzji, pytanie 12).
- **Postaci bez zmian:** Edyta i inne zwierzątka wyglądają i ruszają się dokładnie jak na kanale (obrys ink 4,
  płaskie wypełnienia — BRAND §9). Miękkość dotyczy otoczenia, światła, rekwizytów i interfejsu. To świadome
  odejście od BRAND §9 („bez gradientów i rozmyć”) dla tła tej aplikacji — do potwierdzenia przez Boba (pytanie 12).
- **Wydajność (60 fps na średnim telefonie):** zero `BackdropFilter` na pełnym ekranie; jedno `BlurMask` na kształt
  (4 chmury, 8 promieni, słońce, wzgórza); ścieżki liczone raz na rozmiar okna; co klatkę zmieniają się tylko
  gradienty, przezroczystości i transformacje. Jeśli na słabym Androidzie zabraknie klatek: chmury i promienie jako
  jeden shader (`RuntimeEffect`) zamiast kilku rozmytych kształtów.
- **Źródła technik:** samouczki Skii (rozmyte karty, poświata, gradienty) —
  https://shopify.github.io/react-native-skia/docs/tutorials, `enzomanuelmangano/demos`, „Make it Animated”.
  W prototypie **nie skopiowano kodu** z tych źródeł (wszystko napisane od zera na API Skii); jeśli kiedyś coś
  przeniesiemy, tylko na licencji MIT/Apache i z podaniem autora w pliku i w README.

## 2. Wieczór ekran po ekranie

Ekran dopasowuje się do okna (iOS 27 ma okna o zmiennym rozmiarze, iPad, obrót). Nic nie gra samo przed pierwszym
dotknięciem. Każde przejście to powolne wyciemnienie (ok. 1,2 s), nic nie miga.

| # | Ekran | Co widać | Co robi dziecko | Co się dzieje |
|---|---|---|---|---|
| 0 | **Zachód słońca** | Łąka z kanału w ciepłym świetle zachodu, słońce nisko, Pan Sowa śpi w dziupli drzewa. Delikatna poświata wokół Sowy (podpowiedź, oddycha powoli). | Stuka w Sowę. | Sowa otwiera oczy, przeciąga skrzydła. Pierwszy dźwięk dopiero teraz (wejście 1,2 s). |
| 1 | **Pan Sowa prosi o pomoc** | Sowa na gałęzi, słońce zachodzi za wzgórze. | Słucha; stuknięcie w Sowę przechodzi dalej (po 6 s samo). | Sowa: powitanie, „słońce idzie spać”, „pomożesz mi?”. Niebo przechodzi w zmierzch. |
| 2 | **Mój wieczór** (opcjonalny, włącza rodzic) | Cztery duże obrazki-karty: kąpiel, piżama, mycie zębów, nocnik/toaleta (rodzic wybiera, które). | Stuka kartę, gdy to już zrobione. | Karta odwraca się łagodnie i dostaje znaczek ✓ (nie nagrodę). Sowa nazywa czynność. Przejście dalej, gdy wszystkie odhaczone albo stuknięcie w Sowę („zrobimy później”). Bez ponaglania. |
| 3 | **Usypianie zwierzątek** (4 krótko / 6 długo) | Zwierzątko na łące albo w swoim domku; po każdym niebo ciemnieje o krok (welon ink rośnie), pojawia się kolejna gwiazda. | Jedna prosta czynność (tabela niżej). | Fakt o śnie zwierzątka, ziewnięcie, „dobranoc”, zwierzątko zasypia (oczy ‿) i zostaje na łące do końca wieczoru. |
| 4 | **Liczymy owieczki z Edytą** (5 krótko / 10 długo) | Edyta leży pod kocykiem, płotek na wzgórzu, owieczki czekają. | Stuka owieczkę (albo przeciąga ją przez płotek). | Owieczka przeskakuje płotek, głos liczy. Każda następna wolniej i ciszej (tempo animacji ×0,9, głośność −1,5 dB na krok). |
| 5 | **Gwiazdy grają kołysankę** | Ciemne niebo, 7–8 gwiazd. | Stuka gwiazdy w dowolnej kolejności. | Każda gwiazda gra **kolejną nutę melodii** (nie swoją stałą), więc zawsze powstaje ta sama kołysanka. Po ostatniej gwieździe ekran ciemnieje, kołysanka gra 1–3 min (ustawienie). |
| 6 | **Aplikacja zasypia** | Śpiący księżyc z kanału, wszystkie zwierzątka śpią, świetliki. | Nic nie musi. | „Dobranoc. Kolorowych snów.” Muzyka cichnie, ekran prawie czarny. Z blokadą do rana: kolejne otwarcie pokazuje śpiący księżyc i ciche „ćśś…”, do godziny porannej albo do bramki rodzica. |

Kolejność zwierzątek: inna każdego wieczoru (ziarno = data, więc ten sam wieczór po ponownym otwarciu wygląda tak
samo). Pan Sowa jest zawsze ostatni z grupy zwierzątek, bo zostaje na straży.

### 2a. Zwierzątka (MVP)

| Zwierzątko | Rysunek | Czynność dziecka | Fakt (sprawdzony, prostymi słowami) | Nauka |
|---|---|---|---|---|
| **Owca Edyta** — „Edyta pod kocykiem” (**prototyp**) | `sheep` v2 | Wybiera jeden z 3 kocyków (różowy, niebieski, żółty), Edyta nazywa kolor; przeciąga kocyk na Edytę (albo stuka kocyk). Sprężyste dopasowanie i lekka wibracja. | Owce śpią blisko siebie, w stadzie. Tak jest im cieplej i bezpieczniej. | kolory |
| **Jeżyk** | `hedgehog` v4 → śpiąca kulka `HOG_BALL` z odcinka „Sen zimowy” | Głaszcze go palcem po grzbiecie (kilka pociągnięć); jeżyk zwija się w kulkę w gnieździe z liści. | Jeże śpią całą zimę, aż do wiosny. | pory roku |
| **Pszczółki Boba** (z odcinków bażanta Boba) | `bee` v4, `beehive` v1 | Prowadzi pszczółki jedną po drugiej do ula (stuknięcie albo przeciągnięcie), głos liczy 1…3 (krótko) / 1…5 (długo). Skrzydełka bzyczą (silnik: `buzz`). | W nocy pszczoły odpoczywają w ulu, przytulone do siebie. | liczenie |
| **Wiewiórka** | `squirrel` v4, `orzech-laskowy` / `acorn` v3, `tree` | Przeciąga orzeszek do kryjówki pod mchem; wiewiórka wskakuje do gniazda na drzewie i zasypia, owinięta ogonem. | Wiewiórki chowają orzechy na zimę. Śpią w gnieździe z gałązek, okryte puszystym ogonem. | zwierzęta |
| **Pan Sowa** | `owl` v4 | Stuka Sowę: Sowa mruga, kręci głową, rozkłada skrzydła. Nie zasypia. | Sowy w nocy nie śpią. Śpią w dzień, a nocą czuwają. | dzień/noc |

Po każdym zwierzątku: ziewnięcie (usta otwierają się okrągło, głowa lekko w tył), opadające powieki (mina `sleepy`),
zamknięte oczy ‿, „dobranoc” od zwierzątka i od Sowy, krok ciemniej na niebie, jedna nowa gwiazda.

Uwaga do faktów: „Sowy czuwają nad lasem” to bajkowa rama. Prawda, którą mówimy: sowy są aktywne nocą. Nie mówimy
o polowaniu (myszy), żeby było łagodnie. Fakty do sprawdzenia przez Boba przed nagraniem głosów (manifest: „Mądrze
i prawdziwie”).

## 3. Kwestie dla dziecka (pl / en)

Zasady: bardzo krótko (Edyta 3–8 słów jak w `personas.json`), ciepło, bez rozkazów („kliknij!”), bez pytań
z presją, bez form zależnych od płci dziecka (zamiast „zrobiłeś/zrobiłaś” — „jest gotowe”). Wołacz w pl tam, gdzie
naturalny („Dobranoc, Edyto”). Imię Edyta zostaje Edyta we wszystkich językach (transliteracja w uk/ja/zh wg
`personas.json`). **Wszystko to SZKIC.**

ID = nazwa pliku nagrania (`assets/voice/<lang>/<id>.m4a`) i klucz w i18n.

### Pan Sowa (głos `sowa-michael`, domyślny głos Sowy od 2026-11-30)

| ID | pl | en |
|---|---|---|
| `sowa.hello` | Uuu-hu! Dobry wieczór! | Hoo-hoo! Good evening! |
| `sowa.sunset` | Słońce idzie spać. Zwierzątka też są śpiące. | The sun is going to bed. The animals are sleepy too. |
| `sowa.help` | Pomożesz mi utulić je do snu? | Will you help me tuck them in? |
| `sowa.myEvening` | Najpierw twój wieczór. Co już jest gotowe? | First, your evening. What's done already? |
| `sowa.bath` | Kąpiel — gotowe. | Bath time — done. |
| `sowa.pyjamas` | Piżamka — gotowe. | Pyjamas — done. |
| `sowa.teeth` | Ząbki umyte. | Teeth brushed. |
| `sowa.toilet` | Siusiu — gotowe. | Potty — done. |
| `sowa.later` | Dokończymy później. Chodźmy do zwierzątek. | We'll finish later. Let's go to the animals. |
| `sowa.next` | Kto jeszcze jest śpiący? | Who else is sleepy? |
| `sowa.night.edyta` | Dobranoc, Edyto. | Goodnight, Edyta. |
| `sowa.night.hedgehog` | Dobranoc, jeżyku. | Goodnight, little hedgehog. |
| `sowa.night.bees` | Dobranoc, pszczółki. | Goodnight, little bees. |
| `sowa.night.squirrel` | Dobranoc, wiewiórko. | Goodnight, squirrel. |
| `sowa.awake` | A ja nie śpię. Sowy w nocy czuwają. | I stay awake. Owls are up at night. |
| `sowa.watch` | Popilnuję lasu. Możesz spać spokojnie. | I'll watch over the forest. You can sleep tight. |
| `sowa.stars` | Dotknij gwiazdek. Zagrają kołysankę. | Touch the stars. They'll play a lullaby. |
| `sowa.end` | Dobranoc. Kolorowych snów. | Goodnight. Sweet dreams. |
| `sowa.shh` | Ćśś… Wszyscy już śpią. Do rana! | Shh… Everyone's asleep. See you in the morning! |

### Owca Edyta

| ID | pl | en |
|---|---|---|
| `edyta.sleepy` | Beee… Jestem śpiąca. | Baaa… I'm sleepy. |
| `edyta.which` | Jaki kocyk dziś wybierzemy? | Which blanket shall we pick tonight? |
| `edyta.color.pink` | Ooo! Różowy! | Ooh! Pink! |
| `edyta.color.blue` | Ooo! Niebieski! | Ooh! Blue! |
| `edyta.color.yellow` | Ooo! Żółty! | Ooh! Yellow! |
| `edyta.cover` | Przykryjesz mnie? | Will you tuck me in? |
| `edyta.fact` | Owce śpią blisko siebie. Tak jest cieplej. | Sheep sleep close together. It's warmer that way. |
| `edyta.yawn` | (ziewnięcie, bez słów) | (a yawn, no words) |
| `edyta.goodnight` | Dobranoc… | Goodnight… |
| `edyta.count` | Policzymy owieczki? | Shall we count the sheep? |
| `count.f.1` … `count.f.10` | jedna, dwie, trzy, cztery, pięć, sześć, siedem, osiem, dziewięć, dziesięć | one, two, three, four, five, six, seven, eight, nine, ten |

`count.f.*` w pl ma formę żeńską (owieczki, pszczółki). Nagrać spokojnie, z wydechem; aplikacja dodaje pauzy
i ścisza kolejne liczby.

Prototyp pokazuje w dymku placeholder („Różowy!”, „Dobranoc…”) zamiast głosu — w wydaniu dymka nie ma (dziecko nie
czyta), zostaje głos.

### Jeżyk, pszczółki, wiewiórka

| ID | pl | en |
|---|---|---|
| `hedgehog.stroke` | Pogłaszczesz mnie? | Will you stroke my back? |
| `hedgehog.nice` | Mmm… jak miło. | Mmm… that's nice. |
| `hedgehog.fact` | Jeże śpią całą zimę, aż do wiosny. | Hedgehogs sleep all winter, until spring. |
| `hedgehog.goodnight` | Dobranoc… do wiosny! | Goodnight… see you in spring! |
| `bees.home` | Bzz… Pszczółki wracają do ula. | Bzz… The bees are going home. |
| `bees.fact` | W nocy pszczoły odpoczywają w ulu. | At night bees rest in their hive. |
| `bees.goodnight` | Bzz… dobranoc. | Bzz… goodnight. |
| `squirrel.nut` | Schowam orzeszek na później. | I'll hide my nut for later. |
| `squirrel.fact` | Wiewiórki chowają orzechy na zimę. | Squirrels hide nuts for winter. |
| `squirrel.nest` | Mam ciepłe gniazdko. I puszysty ogon. | I have a warm nest. And a fluffy tail. |
| `squirrel.goodnight` | Dobranoc! | Goodnight! |

Głosy jeżyka i wiewiórki: do ustalenia z potokiem (pytanie 3). Jeżyk ma już charakter w `personas.json`.

## 4. Lista nagrań dla potoku głosów

- **Linie:** wszystkie ID z §3 — Sowa 19, Edyta 9 + 10 liczebników, jeżyk 4, pszczółki 3, wiewiórka 4 = **49 nagrań
  na język**, plus ziewnięcia i „mmm” jako dźwięki bez słów (1 komplet na postać, wspólny dla języków).
- **Języki (17):** pl en de es fr it pt nl sv tr ja zh uk cs sk ro hu.
- **Przebieg (jak dla kanału, decyzje Boba 2026-11-25 / 2026-12-01):**
  1. Bob zatwierdza teksty pl + en z tego dokumentu (dopiero wtedy).
  2. Tłumaczenia tekstów na 15 języków → automatyczna bramka tłumaczeń (`by: "auto-gate"`), pl i en Bob sprawdza sam.
  3. Głosy: pl + en najpierw, pozostałe 15 w nocnej kolejce. Postać zawsze tym samym głosem we wszystkich językach.
  4. Każde nagranie → `.m4a` (AAC, mono, 44,1 kHz), głos −18 LUFS, plus ścieżka ust (`lipsync.py`, jedna cyfra
     base36 na klatkę), którą silnik już umie czytać (`engine/face.ts` `lipsAt`).
- **Plik zlecenia:** `docs/voice-lines.json` (do wygenerowania z tej tabeli po akceptacji; format jak
  `kolorowanki/tools/voice`).
- **Liczebniki:** w de/fr/es/it/pt/ro/cs/sk/uk liczebnik „jeden/jedna” zależy od rodzaju — tłumacz dostaje
  kontekst „owieczki/pszczółki”.
- **Drugi język (ustawienie):** zwierzątko mówi „dobranoc” jeszcze raz w drugim języku → potrzebne tylko linie
  `*.goodnight` i `sowa.end` we wszystkich 17 językach (są już na liście).

## 5. Rysunki i animacje

Rysunki biorą się z biblioteki Pastelek (`/api/library`, MIT) i są zamieniane skryptem `tools/art/rig.mjs` na rig
dla silnika (te same części `pk-*`, ta sama kolejność rysowania). Nowe rysunki zlecamy w Pastelkach (zasada studia:
nie rysujemy osobno w aplikacji), a rysunki zrobione na potrzeby sceny trafiają do kolejki biblioteki do oceny Boba.

### Z biblioteki (już są)

| Co | Slug (wersja) | Części do animacji | Uwagi |
|---|---|---|---|
| Edyta | `sheep` v2 | głowa, oczy l/r + błyski, usta (uśmiech), nogi przód/tył | **użyta w prototypie**, identyczna z `_mascots/sheep.svg` kanału |
| Jeżyk | `hedgehog` v4 | do sprawdzenia | |
| Pszczółka | `bee` v4 | skrzydła jako `pk-arm-*` (bzyczenie `buzz` jest w silniku) | |
| Ul | `beehive` v1 | — | |
| Wiewiórka | `squirrel` v4 | ogon `pk-tail`? do sprawdzenia | |
| Pan Sowa | `owl` v4 | skrzydła `pk-arm-*`, głowa, oczy | ptak: bez uśmiechu (STYLE.md) |
| Orzeszek | `orzech-laskowy`, `acorn` v3 | — | |
| Drzewo, gniazdo | `tree`, `nest`, `domek-na-drzewie` | — | dziupla Sowy / gniazdo wiewiórki |
| Księżyc, gwiazda | `moon` v3, `star` v1 | — | na scenie używamy też księżyca i gwiazd z kanału (niżej) |
| Mój wieczór | `pizama`, `toothbrush`, `nocnik` | — | brak wanny — **do zlecenia** |
| Łóżko, poduszka, miś | `bed`, `pillow`, `teddy` | — | ekran końcowy (opcja) |
| Owieczki do liczenia | `lamb` (lub mniejsza `sheep`) | nogi | do decyzji: owieczki to stado Edyty czy jagnięta (pytanie 5) |

### Z kanału (rysunki w kodzie scen, port do aplikacji)

| Co | Źródło | Gdzie |
|---|---|---|
| Łąka z banera (niebo, dwa wzgórza) | BRAND §11, `MEADOW` w `src/constants/ui.ts` | tło każdej sceny (`src/feel/DuskMeadow.tsx`), wzgórza bez obrysu, z gradientem |
| Śpiący księżyc (półksiężyc z uśmiechem) | `bobSenZimowy.ts` `MOON` | **w prototypie** |
| Nieruchome gwiazdy | `bobSenZimowy.ts` `STARS` | w prototypie zamienione na miękkie punkty światła (Nastrój) |
| Jeż zwinięty w kulkę, śpiący | `bobSenZimowy.ts` `HOG_BALL` | scena jeżyka |
| Kępki trawy w wietrze | rytm podmuchów `gustAt` z odcinków o wietrze | **w prototypie** |
| Niebo, chmury, promienie, mgła, winieta, poświata dotyku | nowe, `src/feel/` (Nastrój §1a) | **w prototypie** |

### Nowe rysunki (do zlecenia w Pastelkach / do kolejki biblioteki)

- **Kocyk** w 3 kolorach (rose, sky, sun), złożony i rozłożony — w prototypie narysowany w kodzie w stylu biblioteki
  (`src/scenes/edyta-blanket/blanket.tsx`), do przeniesienia do biblioteki.
- Wanna (Mój wieczór), płotek (liczenie owieczek), gniazdo z liści dla jeżyka, kryjówka pod mchem dla orzeszka,
  świetlik (jako rysunek, obecnie to cząsteczka).
- Zachód słońca: słońce nisko nad wzgórzem (jest `sun` w bibliotece?), dziupla w drzewie dla Sowy.

### Animacje (silnik z filmów)

| Animacja | Stan |
|---|---|
| Życie w bezruchu: oddech, mrugnięcia (czasem podwójne), spojrzenia w bok, przenoszenie ciężaru, kołysanie głowy i ogona | **przeniesione** (`lifeIdle`, `blinkAt`, `glanceAt`) |
| Miny: radość ^^, zdziwienie, zamyślenie, senność, smutek, zawroty | **przeniesione** (`applyMood`, łuki radości); w prototypie: radość, senność |
| Zamknięte oczy we śnie ‿ | **nowe** w aplikacji (`sleepArc`), wzorem rysunków śpiących zwierząt z kanału |
| Otwarte usta (mowa, ziewnięcie) + język | **przeniesione** (`openMouth`); ziewnięcie w prototypie |
| Mowa zsynchronizowana z głosem | funkcja `lipsAt` jest, czeka na nagrania |
| Wzrok podąża za rzeczą | **przeniesione** (`gazeTo`) — Edyta patrzy na kocyki i na przeciągany kocyk |
| Skrzydła: bzyczenie, trzepot, machanie | **przeniesione** (`wingBeat`, `WINGS`) — nieużyte w prototypie |
| Wiatr: podmuchy dla trawy | **przeniesione** (`gustAt`, `flutterAt`) |
| Cząsteczki: iskierki, nutki | **przeniesione**; **nowe**: świetliki |
| Krzywe ruchu (`ease`, sprężyna) | **przeniesione** |

## 6. Kołysanka i dźwięk

- **Tylko własna muzyka** (Pastelki Muzyka / `frontend/src/video/music`) albo jasno licencjonowana (CC0 / własna
  licencja z umową). **Żadnych znanych melodii** — także ludowych kołysanek typu „Twinkle Twinkle” / „Ah vous
  dirai-je”, „Brahms”, „Aaa, kotki dwa” (część jest w domenie publicznej, ale każda aranżacja może być chroniona,
  a rozpoznawalna melodia nie pasuje do „naszej” kołysanki).
- MVP: **2 kołysanki** po ok. 3 min (pętla bez szwu 60–90 s), 62–72 BPM, pozytywka/celesta + miękki pad, bez
  perkusji. Melodia zaczyna się od 8 nut, które grają gwiazdy (ekran 5) — dziecko „buduje” początek kołysanki.
- Gwiazdy: 8 pojedynczych nut z tej samej barwy co melodia (pliki `star-1…8.m4a`), w skali pentatonicznej.
- Tło wieczoru: cichy pejzaż (świerszcze, wiatr w trawie) — własne nagranie albo synteza, bez pętli, które słychać.
- Efekty: ziewnięcie, „mmm”, bzyczenie, szelest liści, miękkie „pyk” przy dopasowaniu kocyka.
- Głośności (BRAND §13): muzyka ok. −21 dBFS RMS, ≤ 0,12 pod głosem, głos −18 LUFS; wszystko z limiterem; kolejne
  liczby i ostatnie minuty kołysanki coraz ciszej, wyciszenie 20 s na końcu.
- `expo-audio` z `microphonePermission: false`; dźwięk respektuje przełącznik wyciszenia. Kołysanka przy
  zablokowanym ekranie — pytanie 6.

## 7. Ustawienia rodzica

Za bramką rodzica (ta sama co w Kolorowankach i Pasujkach: przytrzymaj 3 s, potem mnożenie zapisane słowami).
Wejście: mały przycisk w rogu (w prototypie: trzy kropki w lewym górnym rogu).

| Ustawienie | Wartości | Domyślnie |
|---|---|---|
| Długość wieczoru | krótko (~5 min: 4 zwierzątka, 5 owieczek, kołysanka 1 min) / długo (~10 min: 6 zwierzątek, 10 owieczek, 3 min) | krótko |
| Mój wieczór | wył. / wł. + wybór kart (kąpiel, piżama, zęby, toaleta) | wył. |
| Kołysanka | 1 z 2 (MVP), „na zmianę” | na zmianę |
| Język aplikacji | jak w urządzeniu / jeden z 17 | jak w urządzeniu |
| Drugi język | wył. / jeden z 17 — „dobranoc” zwierzątek i Sowy jeszcze raz w drugim języku | wył. |
| Blokada do rana | wył. / wł. + godzina poranna (6:00, 6:30, 7:00, 7:30) | wył. |
| Wibracje | wł. / wył. | wł. |
| O aplikacji, prywatność, licencje, kod źródłowy | strony tekstowe (linki zewnętrzne tylko tutaj) | — |

Ruch: aplikacja respektuje systemowe „Ogranicz ruch” (słabsze życie postaci, bez cząsteczek). Ustawienia zapisane
lokalnie (`expo-sqlite/kv-store`, jak w Kolorowankach).

## 8. Prywatność i sklepy — lista kontrolna

- [ ] Zero zapytań sieciowych (sprawdzić proxy na buildzie release), wszystkie zasoby w paczce.
- [ ] Brak SDK: reklam, analityki (także expo-observe, PostHog, `PerformanceObserver` do analityki), crash
      reportingu (Sentry, Bugsnag, Firebase), atrybucji, RevenueCat, IAP.
- [ ] Brak uprawnień: mikrofon (`expo-audio` `microphonePermission: false`), lokalizacja, aparat, zdjęcia,
      powiadomienia. Android: `blockedPermissions` w `app.json` (już jest, także `VIBRATE` — haptyka na Androidzie
      idzie przez `performAndroidHapticsAsync`, które go nie potrzebuje) i `AD_ID`.
- [ ] iOS Privacy Manifest: `NSPrivacyTracking: false`, brak zbieranych danych, tylko powody API wymagane przez
      biblioteki (UserDefaults CA92.1 — sprawdzić raport po buildzie).
- [ ] App Store: kategoria **Kids, przedział 5 lat i mniej** (pytanie 7), App Privacy „Data Not Collected”, polityka
      prywatności pod URL (strona aplikacji), bramka rodzica przed każdym linkiem i ustawieniami.
- [ ] Google Play: program **Families**, grupy wiekowe „do 5 lat” (+ ew. 6–8), Data safety „brak zbierania i
      udostępniania”, IARC, zgodność z polityką Families (brak niezatwierdzonych SDK).
- [ ] Nowe konto Google Play wymaga weryfikacji i 12 testerów × 14 dni (zob. `docs/GOOGLE_PLAY_TESTERS.md`) — do
      zaplanowania wcześniej.
- [ ] Opisy w sklepach wg BRAND §3: spokojnie, konkretnie (wolno „za darmo” / „bez zakupów”, Bob 2026-12-09), ostatnia
      linijka = link do kodu (publiczne repo MIT). Dane kontaktowe do App Review tylko w App Store Connect, nigdy w
      `store.config.json`.
- [ ] Głosy syntezowane — powiedzieć o tym w opisie (BRAND §3), AI pomaga, człowiek zatwierdza.
- [ ] Dostępność: VoiceOver etykiety na przyciskach (są w prototypie), cele ≥ 2 cm, nic tylko kolorem albo tylko
      dźwiękiem.
- [ ] Lista z `studio/docs/RELEASE_CHECKLIST.md` i `STORE_REVIEW_LESSONS.md` przed pierwszym buildem.

## 9. MVP i później

**MVP (wersja 1.0):** ekrany 0–6, zwierzątka: Edyta, jeżyk, pszczółki, wiewiórka, Pan Sowa (5; „długo” = te same
z dłuższymi czynnościami, albo czekamy na 6. zwierzątko — pytanie 4), Mój wieczór, 2 kołysanki, ustawienia z §7,
17 języków (głosy), blokada do rana.

**Później:**
- zwierzątka sezonowe: zimą bałwanek / gile z odcinków zimowych, jesienią jeż szykujący liście, wiosną ptaszki
  w gnieździe, latem świetliki i żabka; bażant Bob jako gość;
- więcej kołysanek i pejzaży (deszcz, morze), wybór przez dziecko spośród 2 obrazków;
- więcej kolorów kocyka (zielony, fioletowy) i wzory (kropki, gwiazdki);
- „podróż” przez pory roku (scenografia zmienia się z kalendarzem urządzenia, offline);
- widżet / skrót „Dobranoc” dla rodzica; tryb „tylko kołysanka”;
- iPad: większe sceny z kilkoma zwierzątkami naraz; wersja na Androida po zweryfikowaniu konta.

## 10. Silnik animacji

Port silnika z filmów (`pastelki/frontend/src/video`) do `src/engine/` — szczegóły w README i komentarzach plików:

- `seeded.ts`, `ease.ts` — 1:1;
- `face.ts` — 1:1 (+ `sleepArc`);
- `life.ts` — `Parts`, `Pose`, `blinkAt`, `lifeIdle`, `gustAt`, `flutterAt`, `WINGS` (bez osi czasu: „bezruch” podaje
  scena);
- `particles.ts` + `ParticleLayer.tsx` — model emiterów i cząsteczek z kanału (`sparkles`, `notes`) + `fireflies`,
  `motes`; rysowane jako miękkie krążki (kształty iskierki/nutki z kanału jeszcze nie);
- `rig.ts` + `Character.tsx` — rysowanie obrazka z biblioteki z częściami `pk-*` w Skii (zamiast DOM-owego SVG
  z kanału): `partTransform`, `wingBeat`, `eyeShift`, łuki oczu, otwierane usta;
- `tools/art/rig.mjs` — SVG z biblioteki → rig (TypeScript);
- `acting.ts` (2026-12-08) — gra postaci według `LAYER_ANIMS` z kanału: przejście `walk` (nogi), `hop` (bez nóg)
  albo lot (skrzydła) przy wejściu i wyjściu, radosny podskok, ciekawskie przechylenie głowy, „hmm” (myślenie),
  ziewnięcie z głową w tył, powolne powieki, opadająca głowa i wolny oddech we śnie. Zasady: wyprzedzenie, podążanie
  i łagodne zgniecenie/rozciągnięcie (najwyżej 7 %), sprężyny mocno tłumione. Obrazek bez części rusza się cały.
  `life.ts` dostał przesuwanie ciężaru ciała, głowę za spojrzeniem, leniwy ogon, poruszenie skrzydeł i oddech we śnie.
  Rysunek się nie zmienia: ruszają się tylko transformacje i części `pk-*`.
- `lids.ts` (2026-12-08, Bob: „mrugnięcie nie może zgniatać oka”) — prawdziwe powieki: płaski kształt w kolorze
  twarzy/futra (ostatni wypełniony kształt pod środkiem oka), przycięty do kształtu oka (clip Skii), z zaokrągloną
  dolną krawędzią i linią ink na niej; zamknięte oko to miękki łuk ‿. Mrugnięcie wolne (0,13 s w dół, 0,2 s w górę),
  senne powieki opadają i drżą, ziewanie zaciska oczy powiekami.
- Nowe części (dodaje je agent biblioteki, konwerter i silnik już je obsługują): `pk-ear-l`/`pk-ear-r` (uszy drgają,
  stawiają się przy uwadze, opadają przy senności i podskakują z opóźnieniem), `pk-beak-top`/`pk-beak-bottom` albo
  `pk-beak` (dziób otwiera się na zawiasie u nasady przy mówieniu i ziewaniu), `pk-arm-l-tip`/`pk-arm-r-tip` (końce
  skrzydeł w grupie skrzydła, idą za uderzeniem z opóźnieniem). Pan Sowa leci seriami trzech uderzeń skrzydeł
  i szybuje; ciało buja się przeciwnie do skrzydeł.

Nie przeniesione (niepotrzebne w aplikacji albo na później): oś czasu, kamera i przejścia, nakładki tekstowe, montaż,
eksport wideo; spirale „dizzy” są w `face.ts`, ale bez rysowania.

## 11. Pytania do Boba

1. **Teksty pl/en z §3** — ton, długość, czy Sowa mówi „Uuu-hu!” (en „Hoo-hoo!”)? Czy „Siusiu — gotowe” jest OK,
   czy wolisz „Toaleta — gotowe”?
2. **Fakty z §2a** do potwierdzenia, zwłaszcza rama „sowy czuwają nad lasem” (bajkowo) i pszczoły „przytulone do
   siebie”.
3. **Głosy jeżyka i wiewiórki** — który głos z potoku? Edyta i Sowa jak na kanale?
4. **Szóste zwierzątko** dla wersji „długo” — propozycje: bażant Bob (gość, „Ja się wcale nie kładę spać! …ziew”),
   żabka, mysz polna. Czy na start wystarczy 5?
5. **Owieczki do liczenia** — stado Edyty (`sheep`, mniejsze) czy jagnięta (`lamb`)?
6. **Kołysanka przy zablokowanym ekranie** — grać dalej w tle (tryb audio w tle, trzeba to uzasadnić w review) czy
   trzymać ekran włączony i bardzo przyciemniony do końca kołysanki?
7. **Kategoria Kids** — przedział „5 lat i mniej” (2–6 wypada na granicy), czy „6–8”?
8. **Blokada do rana** — odblokowanie tylko bramką rodzica czy też automatycznie o godzinie porannej?
9. **Ikona i nazwa w sklepie** — „Dobranoc, zwierzątka” w pl; nazwa w en („Goodnight, Animals”?) i w innych
   językach tłumaczona czy wspólna? Ikona: Edyta pod kocykiem z księżycem?
10. **Strona aplikacji i polityka prywatności** — jak przy Kolorowankach (osobne repo `tobob/dobranoc-site` na GitHub
    Pages)?
11. **Kocyk w bibliotece** — czy rysunek kocyka z prototypu ma pójść do kolejki biblioteki (z wersjami kolorów)?
12. **Nastrój a BRAND** — miękkie gradienty, rozmycia i brak obrysów w tle łamią BRAND §9 (ilustracje bez gradientów
    i rozmyć). Czy to wyjątek tylko dla tej aplikacji (otoczenie i UI), a postaci zostają jak na kanale? I czy
    zostawić kilka cichych iskierek przy otuleniu kocykiem, czy tylko poświata?
