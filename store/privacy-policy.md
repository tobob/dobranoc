# Polityka prywatności aplikacji (SZKIC dla Boba, 2026-12-10)

Tekst do opublikowania na stronie aplikacji przed zgłoszeniem do sklepu, w miejscu zdania „Polityka prywatności
aplikacji pojawi się tutaj przed jej wydaniem” (`studio/sites/dobranoc-site`, teksty w `tools/build.mjs`, strony
`/privacy/` i `/en/privacy/`). To są adresy z `store.config.json` → `privacyPolicyUrl`. Skrót tego tekstu jest
w aplikacji: strefa dorosłych → „O aplikacji i prywatność”. Wzór: polityka Kolorowanek (`kolorowanki-site/privacy`).

Przed publikacją sprawdzić, czy nadal prawdziwe: brak sieci (`tests/unit/offline-privacy.test.ts`), brak uprawnień,
klucze pamięci w `src/story/memory.ts`, `src/audio/settings.ts`, `src/engine/power.ts`.

---

## Polski

**Polityka prywatności aplikacji Dobranoc, zwierzątka**
Ostatnia aktualizacja: <data publikacji>

Dobranoc, zwierzątka to spokojna aplikacja na dobranoc dla małych dzieci, którą tworzy tobob („my”). Ta polityka
opisuje, jak aplikacja obchodzi się z informacjami.

**W skrócie:** aplikacja nie zbiera, nie wysyła i nie udostępnia żadnych danych osobowych. Działa całkowicie offline.

**Co zbieramy.** Nic. Aplikacja nie ma kont ani logowania, reklam, analityki, śledzenia, raportowania awarii ani
zewnętrznych bibliotek, które zbierają dane. Nie łączy się z internetem, więc nigdy nie dostajemy żadnych informacji
o Tobie, Twoim dziecku ani Twoim urządzeniu.

**Co zostaje na urządzeniu.** Żeby wieczory były urozmaicone, aplikacja zapisuje niewiele danych **tylko na Twoim
urządzeniu**: ustawienia ze strefy dorosłych (długość wieczoru, język, muzyka i odgłosy, ruch przy przechylaniu,
oszczędny tryb), które zwierzątka dziecko już spotkało, ostatnią krainę i ostatnie zakończenie oraz fakty
z dzisiejszego wieczoru (do „Czego dziś się dowiedzieliśmy”). Nie mamy do nich dostępu. „Zacznij od nowa” w strefie
dorosłych kasuje spotkane zwierzątka i dzisiejsze fakty, a usunięcie aplikacji kasuje wszystko. Jeśli korzystasz
z kopii zapasowej urządzenia (np. iCloud albo Google), tą kopią zarządza Apple albo Google na Twoim koncie, według
swoich zasad prywatności.

**Czujnik ruchu.** Ustawienie „Ruch przy przechylaniu” lekko przesuwa niebo, gdy przechylasz urządzenie. Aplikacja
czyta wtedy czujnik ruchu na bieżąco, tylko gdy jest otwarta, i niczego z niego nie zapisuje. To ustawienie można
wyłączyć; przy systemowym „Ogranicz ruch” jest zawsze wyłączone.

**Uprawnienia.** Aplikacja nie prosi o dostęp do mikrofonu, aparatu, zdjęć, kontaktów ani lokalizacji i nie wysyła
powiadomień. Dźwięk wycisza przełącznik wyciszenia i nie gra w tle.

**Dzieci.** Aplikacja jest przeznaczona dla dzieci w wieku 2–6 lat. Ponieważ nie zbiera żadnych danych osobowych, nie
potrzebuje i nie prosi o dane dziecka ani rodzica. Ustawienia i wszystkie informacje dla dorosłych są za bramką
rodzicielską. Aplikacja nie ma żadnych linków prowadzących poza nią. Stosujemy się do wymagań COPPA, RODO (także
art. 8) i brytyjskiego Age Appropriate Design Code.

**Firmy trzecie.** Nie udostępniamy danych nikomu, bo ich nie mamy. Aplikację pobiera się z App Store albo Google
Play; informacjami o pobraniu zarządzają Apple i Google według swoich zasad. Obrazki pochodzą z biblioteki Pastelki
(pastelki.club) i są wbudowane w aplikację, więc podczas zabawy nic nie jest stamtąd pobierane.

**Twoje prawa i usuwanie danych.** Nie przechowujemy żadnych danych o Tobie, więc po naszej stronie nie ma czego
udostępnić, poprawić ani usunąć. Dane zapisane na urządzeniu usuniesz przyciskiem „Zacznij od nowa” albo usuwając
aplikację.

**Zmiany.** Jeśli aplikacja kiedyś zmieni sposób obchodzenia się z informacjami, zaktualizujemy tę stronę i datę
powyżej przed wydaniem takiej wersji.

**Kontakt.** tobob — github.com/tobob/dobranoc/issues

---

## English

**Privacy policy of the Dobranoc, zwierzątka app**
Last updated: <publication date>

Dobranoc, zwierzątka (Goodnight, little animals) is a calm bedtime app for young children, made by tobob ("we"). This
policy explains how the app handles information.

**Short version:** the app does not collect, send or share any personal data. It works completely offline.

**What we collect.** Nothing. The app has no accounts or sign-in, no advertising, no analytics, no tracking, no crash
reporting and no third-party libraries that collect data. It makes no internet connections, so we never receive any
information about you, your child or your device.

**What stays on the device.** To keep the evenings varied, the app saves a small amount of data **only on your
device**: the settings from the grown-ups' area (evening length, language, music and sound effects, move with tilt,
low-power mode), which animals your child has met, the last land and the last ending, and tonight's facts (for "What
we learned tonight"). We can't access it. "Start over" in the grown-ups' area clears the animals met and tonight's
facts, and deleting the app deletes everything. If you use your device's own backup (for example iCloud or Google
backup), that copy is managed by Apple or Google under your account and their privacy policies.

**Motion sensor.** The "Move with tilt" setting shifts the sky slightly when you tilt the device. While the app is
open, it reads the motion sensor in real time and stores nothing from it. You can switch it off, and it is always off
with the system's Reduce Motion setting.

**Permissions.** The app doesn't ask for access to your microphone, camera, photos, contacts or location, and doesn't
send notifications. Its sound follows the silent switch and never plays in the background.

**Children.** The app is designed for children aged 2–6. Because it collects no personal information, it doesn't
need, and doesn't ask for, a child's or parent's personal details. The settings and all information for adults are
behind a parental gate. The app has no links that lead out of it. We follow the requirements of the Children's Online
Privacy Protection Act (COPPA), the GDPR (including Article 8) and the UK Age Appropriate Design Code.

**Third parties.** We don't share data with anyone, because we don't have any. The app is downloaded through the App
Store or Google Play; Apple and Google handle download information under their own privacy policies. The pictures
come from the Pastelki library (pastelki.club) and are built into the app, so nothing is downloaded from there while
your child plays.

**Your rights and deletion.** As we hold no data about you, there is nothing to access, correct or delete on our side.
To remove the data stored on your device, use "Start over" or delete the app.

**Changes.** If the app ever changes how it handles information, we'll update this page and the date above before
releasing that version.

**Contact.** tobob — github.com/tobob/dobranoc/issues
