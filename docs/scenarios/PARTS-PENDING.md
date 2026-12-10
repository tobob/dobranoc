# Części do animacji czekające na Boba (2026-12-08)

> **Stan 2026-12-10 (przegląd przed 1.0):** wszystkie 80 obrazków, których używa zestaw wydania 1.0 (17 zwierzątek,
> 33 warianty, ich domki, rekwizyty i obrazki silnika), są **zatwierdzone i opublikowane** w bibliotece w tej samej
> wersji co w `tools/art/src/versions.json` (sprawdzone z `janusz:/srv/pastelki/data/public`, czyli tylko wersje
> z werdyktem „ok”; pliki identyczne poza końcowym znakiem nowej linii). Dotyczy też niżej opisanych owl v6 (skrzydła),
> cat v6, snowman v5, lis-polarny-zima v3, lis-polarny-latem v3 i zaspa-z-norka v1. Tabele poniżej to historia.
> W bibliotece są nowsze wersje dwóch obrazków spoza wydania: `giraffe` v6 i `tygrys` v2 (`npm run sync-art -- --dry`).

Uszy (`pk-ear-l`, `pk-ear-r`, w `pk-head`), dzioby (`pk-beak-top` + `pk-beak-bottom`, małe/hakowate: jeden `pk-beak`),
brakujące skrzydło kogut (`pk-arm-r`). Wygląd bez zmian (raster 512 px, resvg). Każdy rysunek jest w kolejce
„Do oceny” (pastelki.club/admin/ocena) jako NOWA WERSJA `[revise]`, oczekuje na Boba; stara wersja zostaje na żywo.

Pliki dla aplikacji są już w `tools/art/src/<slug>.svg`, a `versions.json` wskazuje nowe numery (rigów nie generowałem).
Dopóki Bob nie zatwierdzi, na pastelki.club/files/ te numery wersji istnieją jako oczekujące, a publicznie działa stara wersja.

## Rysunki z aplikacji Dobranoc (70)

| slug | wersja | nowe części | różnica pikseli 512 px (>24/255) |
|---|---|---|---|
| bazant | v3 → v4 | pk-beak-bottom, pk-beak-top | 0.0050% (max 63/255) |
| bear | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| bird | v5 → v6 | pk-beak-bottom, pk-beak-top | 0.0080% (max 50/255) |
| cat | v4 → v5 | pk-ear-l, pk-ear-r | 0.0088% (max 52/255) |
| chick | v4 → v5 | pk-beak-bottom, pk-beak-top | 0.0019% (max 37/255) |
| cielatko | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| dog | v7 → v8 | pk-ear-r | 0.0000% (max 0/255) |
| duck | v4 → v5 | pk-beak-bottom, pk-beak-top | 0.0038% (max 63/255) |
| duckling | v4 → v5 | pk-beak-bottom, pk-beak-top | 0.0050% (max 48/255) |
| dzieciol-duzy | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0000% (max 15/255) |
| dzik | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| flamingo | v4 → v5 | pk-beak | 0.0000% (max 0/255) |
| fox | v6 → v7 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| gil-samica | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0015% (max 63/255) |
| gil | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0015% (max 63/255) |
| giraffe | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| hen | v4 → v5 | pk-beak-bottom, pk-beak-top | 0.0061% (max 66/255) |
| horse | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| jezyk | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kangur | v5 → v6 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kangurek-w-woreczku | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kangurek-z-mama | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| koala-maluch | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| koala | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kogut | v5 → v6 | pk-arm-r, pk-beak-bottom, pk-beak-top | 0.0015% (max 37/255) |
| kos | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0046% (max 80/255) |
| kot-drzemie | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kozlatko | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kroliczek | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| krowa | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kurczatko-w-skorupce | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0069% (max 49/255) |
| lamb | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| lew | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| lis-polarny-latem | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| lis-polarny-zima | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| malpka | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| maluch-pandy | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| maly-lew | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| mewa | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0053% (max 63/255) |
| mlode-lisiatko | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| mlody-slon | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| mouse | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| osiolek | v6 → v7 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| owl | v4 → v5 | pk-beak-bottom, pk-beak-top | 0.0015% (max 35/255) |
| panda | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| papuga-ara | v1 → v2 | pk-beak | 0.0000% (max 0/255) |
| pardwa-latem | v1 → v2 | pk-beak | 0.0000% (max 0/255) |
| pardwa-zima | v1 → v2 | pk-beak | 0.0000% (max 0/255) |
| parrot | v4 → v5 | pk-beak | 0.0000% (max 0/255) |
| pig | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| pingwin | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0080% (max 58/255) |
| pingwinek-na-lodzie | v7 → v8 | pk-beak-bottom, pk-beak-top | 0.0023% (max 41/255) |
| pingwinek-z-kokardka | v7 → v8 | pk-beak-bottom, pk-beak-top | 0.0084% (max 39/255) |
| prosiaczek | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| puppy | v7 → v8 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| rabbit | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| renifer | v1 → v2 | pk-ear-l | 0.0000% (max 0/255) |
| sarna | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| sheep | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| sikora-bogatka | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0034% (max 80/255) |
| slon | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| squirrel | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| wrobel | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0046% (max 87/255) |
| wydra-morska | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zajac | v3 → v4 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zebra-2 | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zebra | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zrebaczek | v5 → v6 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zyrafa-maluch-z-kokardka | v5 → v6 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zyrafka-w-szaliku | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |

## Pozostałe zwierzęta i ptaki z biblioteki (61, nie używane w Dobranoc, tylko w kolejce)

| slug | wersja | nowe części | różnica pikseli 512 px (>24/255) |
|---|---|---|---|
| alpaka | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| bazancica-w-gniezdzie | v1 → v2 | pk-beak | 0.0000% (max 0/255) |
| bobr | v3 → v4 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| bocian | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0065% (max 64/255) |
| bocian-bialy | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0084% (max 71/255) |
| buzka-jeza | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-kaczki | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0050% (max 31/255) |
| buzka-konia | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-kota | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-kozki | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-krolika | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-misia | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-pandy | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-psa | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-slonia | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-swinki | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-tygrysiatka | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| buzka-wilka | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| calf | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| chomik | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| cow | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| crow | v2 → v3 | pk-beak-bottom, pk-beak-top | 0.0069% (max 70/255) |
| dzieciol | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0053% (max 80/255) |
| elephant | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| golab | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0053% (max 70/255) |
| golabek-w-gniezdzie | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0034% (max 37/255) |
| hipopotam | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| jaskolka-dymowka | v1 → v2 | pk-beak | 0.0000% (max 0/255) |
| jednorozec | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| jemioluszka | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0046% (max 87/255) |
| kaczka-krzyzowka | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0015% (max 54/255) |
| kaczka-na-stawie | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0015% (max 48/255) |
| kaczuszka-z-mama | v4 → v5 | pk-beak-bottom, pk-beak-top | 0.0023% (max 41/255) |
| kapibara | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kapibara-2 | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kitten | v4 → v5 | pk-ear-l, pk-ear-r | 0.0103% (max 52/255) |
| kot-idzie | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| kotek-ze-skarpetka | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| labedz | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0015% (max 70/255) |
| lion | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| lisek-na-spacerze | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| maly-pies-szczeniak-z-pilka | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| maly-pterodaktyl | v3 → v4 | pk-beak-bottom, pk-beak-top | 0.0072% (max 80/255) |
| mazurek | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0046% (max 87/255) |
| monkey | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| nosorozec | v2 → v3 | pk-ear-r | 0.0000% (max 0/255) |
| owieczka-po-strzyzeniu | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| pelikan | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0034% (max 64/255) |
| penguin | v2 → v3 | pk-beak-bottom, pk-beak-top | 0.0011% (max 34/255) |
| piskle-w-jajku | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0069% (max 52/255) |
| pluszowy-zajac | v2 → v3 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| reniferek-buzka | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| rodzinka-kaczek | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0076% (max 63/255) |
| sojka | v1 → v2 | pk-beak-bottom, pk-beak-top | 0.0000% (max 10/255) |
| sowa-buzka | v1 → v2 | pk-beak-bottom, pk-beak-top, pk-ear-l, pk-ear-r | 0.0008% (max 48/255) |
| tiger | v4 → v5 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| tygrys | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| wilk | v3 → v4 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zajac-buzka | v1 → v2 | pk-ear-l, pk-ear-r | 0.0000% (max 0/255) |
| zolna | v1 → v2 | pk-beak | 0.0000% (max 0/255) |
| zuraw | v3 → v4 | pk-beak-bottom, pk-beak-top | 0.0076% (max 80/255) |

## ⚠️ Propozycja ze ZMIANĄ WYGLĄDU (wymaga OK Boba): sowa `owl`, wypełnione skrzydła

- Pliki: `docs/scenarios/proposals/owl-wings.svg`, podgląd przed/po: `docs/scenarios/proposals/owl-wings-before-after.png`.
- Skrzydła jako wypełnione kształty (#875E41, cień brązu ×0,88), obrys 4 #4B4453, przy ramieniu; lotki w
  zagnieżdżonych `pk-arm-l-tip` / `pk-arm-r-tip`. Zbudowane na wersji z częściami (owl v5).
- 2026-12-09: Bob zatwierdził części v5; propozycja WYSŁANA jako **owl v6** do kolejki „Do oceny” (oczekuje na jego OK).
  Jest już w `tools/art/src/owl.svg` (versions.json: 6) i w rigach. `npm run sync-art -- --dry` pokazuje ją jako
  „ahead of the library”, dopóki Bob jej nie zatwierdzi.
- Uwaga: `pk-arm-l-tip` jest zagnieżdżone w `pk-arm-l` i oba pasują do `^pk-arm-l` (rig.mjs, scene.ts kanału), więc
  lotki dostają ruch skrzydła dwa razy (złożony obrót). Sprawdzić w podglądzie, czy to ma wyglądać jak „dogięcie” lotek.
- Giraffe v5 (części) Bob oznaczył „popraw” (uwagi do samego rysunku); w aplikacji jest v5, zatwierdzona w bibliotece nie.

## ⚠️ Kot `cat` v6 — poprawione uszy (2026-12-09, czeka na OK Boba)

- Bob: „uszy kota do poprawy”. W v5 uszy były wycięte z sylwetki głowy (obrys ucha kończył się na krawędzi głowy, pod
  spodem prosta krawędź głowy z obrysem), więc przy ruchu uszu wychodziły kanty, szpary i kreska u nasady; jasne
  wnętrze było krzywym trójkątem wchodzącym na czoło.
- v6: uszy ZA głową (STYLE.md: uszy z tyłu), pełny obrys 4, zaokrąglona nasada schowana w głowie, jasne wnętrze
  #F9C69C dopasowane do kształtu ucha; głowa z okrągłą górą (jak lis, miś, kot-drzemie); błysk przesunięty do środka.
  Oś obrotu ucha (Character/partPivot) wypada teraz wewnątrz głowy, więc ucho od −9° do +16° nie odkleja się.
- Wysłane `engine/revise.py drawing cat` → kolejka „Do oceny” jako v6 (oczekuje). W aplikacji już v6
  (`sync-art --dry` pokazuje „ahead”).

## ⚠️ Bałwanek `snowman` v5 — rysunek gotowy do animacji (2026-12-10, czeka na OK Boba)

- Bob (2026-12-10, `docs/FEEDBACK.md` 1–2): bałwanek „strasznie niedociągnięty”, szalik na nim wyglądał słabo.
- v5: osobne rączki-patyki (`pk-arm-l`, `pk-arm-r`, machają), głowa razem z kapeluszem w jednej grupie (`pk-head`,
  kapelusz kiwa się z głową), oczy (`pk-eye-l`, `pk-eye-r`, z powiekami) i buzia (`pk-mouth`); własny szalik
  narysowany pod głową, więc szalik zakładany w historyjce leży dokładnie na nim (aplikacja chowa stary pod nowym).
- W kolejce „Do oceny” (pastelki.club/admin/ocena) jako nowa wersja v5, oczekuje na Boba; publicznie działa v4.
  W aplikacji już v5 (`tools/art/src/snowman.svg`, `versions.json`: 5), `sync-art --dry` pokazuje „ahead”.

## ⚠️ Lis polarny `lis-polarny-zima` v3 i nowa `zaspa-z-norka` v1 (2026-12-10, czekają na OK Boba)

- Bob: lis miał długi cienki szpiczasty pysk, nogi jak płaskie słupki, kanciaste ciało. v3 narysowany od nowa:
  okrągła głowa 3/4 (dwoje oczu, powieki), krótki zaokrąglony pyszczek z ciemnym noskiem, małe zaokrąglone uszy
  (różowe wnętrze), okrągłe siedzące ciało, krótkie przednie łapki z okrągłymi stopkami (bliższa macha), duży puszysty
  ogon obok (obraca się u nasady). Kotwice w src/art/anchors.ts (nos, nasada ogona, barki łapek, szyja, koc, kolana).
- Wysłane `engine/revise.py drawing lis-polarny-zima` → „Do oceny” (oczekuje). W aplikacji już v3.
- Nowy dom lisa zamiast `osniezony-szczyt` (góra wyglądała na malutką przy lisie): `zaspa-z-norka` — zaspa z ciemnym
  wejściem do norki, kategoria „Domki i miejsca”; wysłana `POST /api/engine/import` (status review, oczekuje).
  Rysowana większa niż zwykły dom (`HOME_SCALE` 1.45 w src/art/anchors.ts), rośnie w lewo, za lisem.
  Scenariusz `arcticfox` trzeba przełączyć na `"home": "zaspa-z-norka"` (właściciel plików scenariuszy).

## ⚠️ Lis polarny latem `lis-polarny-latem` v3 (2026-12-10, czeka na OK Boba)

- Bob: „tak jak zimowego, popraw brązowego”. Ten sam rysunek co `lis-polarny-zima` v3 (kształty, poza, części pk-*,
  wspólne kotwice ARCTIC_FOX w src/art/anchors.ts), tylko letnie futro: szarobrązowy #9A8676 grzbiet i głowa, kremowy
  #EADFD2 pyszczek, pierś i przednie łapki, ciemniejszy ogon #8A7666.
- Wysłane `engine/revise.py drawing lis-polarny-latem` → „Do oceny” (oczekuje). W aplikacji już v3.
