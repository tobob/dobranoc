# ASO: Dobranoc, zwierzątka (text side)

Last pass: 2026-12-16 (Claude). Texts live in `store.config.json` (App Store) and `store/play/listing/*.json` (Google Play). Screenshots and graphics are a separate job.

## How the text is built

- **Title** unchanged in every locale ("Dobranoc, zwierzątka" and "Dobranoc - <translation>", Bob-approved brand). Title words are never repeated in keywords.
- **Subtitle** = benefit ("calm", "sanft", "douces"...) + the top search phrase of the language ("bedtime stories", "bajki na dobranoc", "Gutenachtgeschichte" family, "histoires pour dormir", "cuentos para dormir", "favole per la nanna", "historinhas para dormir", "slaapverhaaltjes").
- **"Stories" is true:** the app calls its scenarios stories ("Bajki są teraz także po niemiecku..."), each animal is a short interactive story. We do NOT use "sleep sounds", "white noise", "meditation", "audiobook" or "baby" (age 2-6): the app does none of that.
- **Description:** the first line (visible without "more") is a hook with the main search phrase; the original Bob-approved intro sentence follows unchanged. "Calm by design" (the benefit: always ends, no scores, no wrong answer) now comes before "What's inside". One line added to the credits: Edyta and friends are known from the Pastelki channel on YouTube.
- **Play full description** = the App Store text without "free" in the parents' list, plus one natural "who is it for" sentence (Play indexes the full description; App Store does not).
- **Research caveat:** there is no public search-volume data; terms come from how parents phrase searches and competitor listings in each language. Check them in Apple Search Ads (keyword popularity, free with an account) before the next iteration.

## Cross-localisation (which keyword sets are indexed together)

Apple indexes more than one localisation per storefront. The ones that matter here:

| Storefront | Indexed localisations | Consequence |
|---|---|---|
| USA | en-US + es-MX | es-MX carries Spanish terms for US Hispanic parents; no word overlap with en-US. |
| Mexico | es-MX + en-US | es-MX uses Mexican vocabulary (kínder, borrego, arrullo, mimir). |
| UK | en-GB | en-GB is a full UK set (nursery, child), not a complement. |
| Poland, Germany, France, Italy, Spain, Netherlands, Portugal... | local + en-GB | en-GB adds English terms for expats/bilingual parents in those stores, so it deliberately differs from en-US (toddler is in en-GB keywords, kids in its subtitle). |
| Canada | en-CA + fr-CA | We have no en-CA: Canada (and Australia, no en-AU) fall back to the primary localisation. **Proposal:** add en-CA and en-AU (copy en-GB texts, AU/CA spelling) next time screenshots are uploaded. |
| Brazil / Portugal | pt-BR / pt-PT | pt-PT was a verbatim copy of pt-BR; it is now localised for Portugal (quinta, facto, aplicação, canção de embalar, mocho). |

es-MX words are not filled with English on purpose: in Mexico they would be wasted, and the US already gets a full English set from en-US.

## Keywords per locale (App Store, comma-joined, max 100)

| Locale | Subtitle | Keywords | Rationale |
|---|---|---|---|
| pl | Spokojne bajki na dobranoc | dzieci,usypianie,zasypianie,kołysanka,sen,gra,maluch,latka,przedszkolak,owieczka,sowa,edyta,pastelki | "bajki na dobranoc" via subtitle + title; "dla dzieci", "gry dla 2 latka", "usypianie dziecka" via keywords. "dzieci"/"latka" kept in the form people type (App Store does not stem Polish). Brand terms edyta/pastelki catch YouTube viewers. |
| en-US | Calm toddler bedtime stories | sleep,kid,lullaby,preschool,routine,sheep,counting,owl,interactive,storybook,night,game,relax,bed | Combines into "bedtime story", "toddler games", "kids sleep", "bedtime routine", "counting sheep", "interactive story". |
| en-GB | Calm bedtime stories for kids | toddler,sleep,lullaby,nursery,preschool,routine,sheep,counting,owl,storybook,night,game,relax,child | UK words (nursery) and "toddler" moved to keywords because "kids" is in the subtitle. |
| de-DE | Sanftes Einschlafen für Kinder | Gutenachtgeschichte,Geschichte,Schlafenszeit,Schlaflied,Kleinkind,Abendritual,Schaf,Eule,Spiel,Bett | German compounds are indexed as one word, so both "Gutenachtgeschichte" and "Geschichte" (with title "Gute Nacht") are listed. |
| fr-FR | Histoires douces pour dormir | enfant,coucher,sommeil,dodo,berceuse,bambin,maternelle,rituel,mouton,hibou,conte,soir,jeu,endormir | "histoire du soir", "histoire pour dormir enfant", "jeu enfant 2 ans", "faire dodo". |
| fr-CA | Histoires douces pour dormir | enfant,dodo,berceuse,bambin,garderie,préscolaire,rituel,mouton,hibou,conte,coucher,sommeil,jeu,soir | Quebec vocabulary: garderie, préscolaire instead of maternelle. |
| es-ES | Cuentos tranquilos para dormir | niño,nana,infantil,juego,oveja,búho,rutina,sueño,buenas,noches,peque,acostar,relajarse,cama,año | Spain: nana, infantil, peque; "cuentos para dormir niños", "juegos niños 2 años". |
| es-MX | Cuentos tranquilos para dormir | niño,arrullo,cuna,kínder,preescolar,juego,borrego,búho,rutina,sueño,buenas,noches,mimir,infantil | Mexico/US Hispanic: arrullo, "cuna" (for "canción de cuna"; "canción" dropped for length), kínder, borrego, "a mimir". |
| it | Favole dolci per la nanna | bambino,ninna,sonno,storia,gioco,asilo,pecora,gufo,rituale,calma,addormentarsi,sera,dormire,letto | "favole della buonanotte" (title has buonanotte), "ninna nanna" (nanna in subtitle + ninna), "giochi bambini". |
| pt-BR | Historinhas calmas para dormir | criança,sono,ninar,canção,infantil,jogo,ovelha,coruja,rotina,ritual,soninho,bichinho,história,cama | "historinha para dormir", "canção de ninar", "jogos infantis". |
| pt-PT | Histórias calmas para dormir | criança,sono,embalar,canção,infantil,jogo,ovelha,mocho,rotina,ritual,pré-escolar,adormecer,cama | Portugal: "canção de embalar", mocho, pré-escolar. |
| nl-NL | Rustig slapen met verhaaltjes | slaapverhaaltje,voorlezen,peuter,kleuter,bedtijd,slaapliedje,schaap,uil,ritueel,spelletje,kind,avond | "slaapverhaaltjes", "voorleesverhaaltje" (the parent reads the bubbles aloud, true), "peuter spelletjes". |

Rules checked by script: no word from the title or subtitle, no repeats, no "app", no competitor names, no spaces after commas, length at most 100.

## Google Play

Short descriptions (max 80, no "free", "no ads", "best", "new", emoji or call to action) now state the purpose and the mechanic: "A calm bedtime story for toddlers: your child puts sleepy animals to bed." and the equivalent in each language. The full description never repeats the short one.

New listing files: `fr-CA`, `es-419` (from the es-MX texts) and `pt-PT`, since the app UI has French, Spanish and Portuguese.

**Category:** Education (as in `store/play/console-answers.md`; Parenting is less visible to families).

**Tags (max 5, pick from the Console list):** Bedtime stories (or "Stories"), Toddlers / Preschool, Animals, Educational, Offline. If "Relaxation" or "Sleep" is offered for kids' apps, it can replace Offline.

## Promo text calendar (App Store, no review needed)

| When | Theme | Notes |
|---|---|---|
| Now to end of February | Winter: bullfinch, snowman, Arctic fox; snow sometimes drifts into the goodnight sky (Dec-Feb sky mood) | Live in all locales except pt-BR (summer in Brazil: "now in Portuguese" instead). "Now in German/French/..." is true once 1.0.3 is live. |
| Late Dec / New Year | Holiday travel: "works fully offline, on a plane or at grandma's" | Offline is true and a real holiday benefit. |
| January | "New year, calmer evenings": the 6 or 10 minute evening that always ends | Routine resolutions. |
| March-April | Spring: hedgehog, bees, snail, firefly | Do not mention snow after February (the snow sky leaves the deck). |
| Daylight saving changes (end of March, end of October) | "Light evenings make bedtime hard: a calm ritual that dims the world step by step" | Real parent pain point twice a year. |
| Summer | Sea animals: whale, octopus, seahorse; holidays offline | |
| Whenever recorded voices ship | "Now with voices in <language>" | Only when true. |

## Custom product pages (App Store) / custom store listings (Play)

1. **Pastelki YouTube viewers** (link from video descriptions and the channel): headline "Edyta the sheep from Pastelki, now at bedtime". Screenshots lead with Edyta's blanket and the sheep count. Play: a custom store listing for the same URL campaign. Measure with the `ct=` campaign links already used in the README.
2. **Winter** (Dec-Feb, for social posts and Apple Search Ads on "winter bedtime story"): snowman, bullfinch, Arctic fox, the snowy goodnight sky.
3. **Learning languages** (for bilingual families; ties in with the grown-ups' tip on picking another language): "Bedtime in 8 languages: the parent reads, the child hears new words". Show the language setting and a speech bubble in two languages. Honest wording: speech bubbles, no recorded voices yet.

## In-App Events

No event-worthy content drop right now (1.0.3 added languages, not content). Propose an event when one of these ships:
- **New animals** from the 66 written in `content/scenarios` (e.g. a winter batch: polar bear, reindeer, snowy owl) as a "Winter animals arrive" event, Dec-Jan.
- **Recorded voices** in a language ("Pan Sowa speaks Polish").
An event needs a real change in the app on the event date; do not run one for a seasonal sky alone.

## Experiments plan

App Store product page optimization (icon, screenshots, app preview only; text is not testable):
1. First screenshot: Pan Sowa choosing animals vs Edyta under the blanket vs the goodnight sky.
2. Screenshot captions: benefit-led ("Always ends in 6 or 10 minutes") vs story-led ("Help sleepy animals to bed").

Google Play store listing experiments (text is testable, run per language, Polish and English first):
1. Short description: mechanic-led (current, "your child puts sleepy animals to bed") vs benefit-led ("A 6 or 10 minute bedtime ritual that always ends calmly").
2. Feature graphic + first screenshot (with the graphics job).
3. Full description first line: story hook (current) vs parent problem ("Bedtime takes forever? A calm ritual that winds down step by step").

Run one test at a time, 50/50, at least 7 days and until Play shows a confident result; installs are low, so start with the biggest locale.

## Next ideas (not done)
- Title test: the Play title could carry a search word ("Dobranoc: bedtime stories"), but the name is Bob-approved and Play cannot A/B the title. Decide manually.
- Add en-CA and en-AU App Store localisations (see above).
