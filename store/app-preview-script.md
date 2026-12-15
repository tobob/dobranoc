# Dobranoc, zwierzątka (Goodnight, little animals): recording scripts (App Store)

Two recordings for the first release (1.0.0, 2026-12):

- **A. App Preview** (the video on the app's App Store page, 15–30 s, portrait, iPhone 6.9"). Optional, but it helps
  parents see the calm pace. Two language versions: **pl** (the app in Polish) and **en-US** (in English).
- **B. Recording for App Review** (an attachment in App Review Information). Apple asks for it with the first submission
  (Sunset 2026-11-03, Kolorowanki 2026-11-20; `studio/docs/STORE_REVIEW_LESSONS.md`). Kids category: it must show
  the parental gate and the grown-ups' area. Bob records it on his iPhone, from the TestFlight build.

Rules for both (BRAND §3, §17; Guideline 2.3.4): only real footage from the app, no phone frame, no hands, no
voice-over. We promise nothing: version 1.0 has **speech bubbles with text, not voices** (Bob's decision 2026-12-10), so in the video
and captions there is no "listen" or "Mr Owl tells". No exclamation marks, counters, "download now".

The app's on-screen lines quoted below are in Polish, as they appear in the Polish version, with an English gloss in parentheses.

---

## A. App Preview (15–30 s, portrait)

### Apple requirements (checked 2026-12-10, developer.apple.com → App preview specifications)

| | |
|---|---|
| Size for iPhone 6.9" (and 6.5") | **886 × 1920** (portrait). 1080 × 1920 is the size for the 5.5" iPhone with a Home button: **not** for the 6.9" slot. |
| iPad 13" (optional) | 1200 × 1600 (portrait) |
| Length | 15–30 s (we aim for **28 s**) |
| Frame rate | max. 30 fps (constant **30 fps**) |
| Video | H.264, progressive, High Profile up to level 4.0, about 10–12 Mb/s (or ProRes 422 HQ in .mov) |
| Audio | stereo, AAC 256 kb/s, 44.1 or 48 kHz, all tracks enabled |
| File | .mp4, .mov or .m4v, max. 500 MB |
| Poster frame | chosen in ASC; I suggest 0:10 (Edyta under her blanket) |

### Shot plan, second by second (28 s)

Music throughout the video: the app's own music (`assets/audio/music/`), fading in and out gently. Captions
(optional, 3–5 words, Nunito 800, cream text `#FFFCF6` with a soft shadow, in the top ⅓ of the frame, fading in
and out over 0.4 s, only on shots 1, 3, 5, 6). The video works without captions too.

| Time | Shot | What is visible (the real app screen) | Caption pl | Caption en |
|---|---|---|---|---|
| 0:00–0:04 | **1. Waking Mr Owl** (Pan Sowa) | Sunset, Pan Sowa dozing on a branch, under him "Dotknij Pana Sowy, żeby go obudzić" ("Tap Mr Owl to wake him up") and a little hand. A tap: the owl opens his eyes, stretches his wings, bubble "Uuu-hu! Dobry wieczór!" ("Hoo-hoo! Good evening!"). | Spokojny wieczór z Panem Sową | A calm evening with Mr Owl |
| 0:04–0:08 | **2. Choosing an animal** | Bubble "Komu dziś pomożemy zasnąć?" ("Who shall we help fall asleep tonight?"), 2–3 cards of sleepy animals; the card of Edyta the sheep is chosen and flies off onto the stage. | (no caption) | (no caption) |
| 0:08–0:13 | **3. Tucking in with a blanket** | Edyta picks the colour of the blanket, the blanket travels onto her under a finger (drag), Edyta yawns and closes her eyes. | Kocyk dla owcy Edyty | A blanket for Edyta |
| 0:13–0:17 | **4. Mr Owl's wing** | The "stars" ending: bubble "Dotknij mojego skrzydła. Pomacham ci na dobranoc." ("Touch my wing. I will wave goodnight to you."), touching the wing, the owl waves: "Uu-hu! Pa, pa." ("Hoo-hoo! Bye, bye.") | (no caption) | (no caption) |
| 0:17–0:22 | **5. Sheep over the fence** | The "sheep" ending: the sheep hop one by one over the wooden fence next to Edyta and fall asleep on the other side. | Liczymy owieczki | Counting sheep |
| 0:22–0:28 | **6. Goodnight sky** | The night sky rises over the meadow (nebula, stars, a sleeping moon), bubble "Dobranoc. Kolorowych snów." ("Goodnight. Sweet dreams."), the screen slowly dims to darkness. | Wieczór, który ma koniec | An evening that ends |

Shots 4 and 5 are two different endings (the app alternates between them), so they come from two recordings.
That is fine: the video is an edit of real screen recordings. Transitions: a short 0.3 s cross-fade, no effects.
We do not speed up the picture (no `-dobranocFast` or `setpts`): long moments are shortened by cutting.

### Recording in the simulator (DEV build, no tapping)

In the simulator on this Mac taps do not work, so every scene is played by the DEV build's autoplay with launch
arguments (`src/app/index.tsx`, `src/story/e2e.ts`). One simulator, iPhone 17 Pro Max (screen 1320 × 2868, the same
aspect ratio as 886 × 1920). The DEV build in the simulator plays silently (`-dobranocSound 1` turns the sound on for listening, but
`simctl recordVideo` does not record sound anyway), so the music is added at the edit from the app's files.

Do **not** add `-dobranocE2E 1` (it shows small test-probe texts in the bottom-left corner). Without it DEV may
show a yellow LogBox bar with a warning: record such a shot again.

```bash
cd ~/.openclaw/workspace/studio/apps/dobranoc
UDID=$(xcrun simctl create "Dobranoc Preview" com.apple.CoreSimulator.SimDeviceType.iPhone-17-Pro-Max)   # once
xcrun simctl boot $UDID && xcrun simctl bootstatus $UDID -b
xcrun simctl install $UDID ~/Library/Developer/Xcode/DerivedData/Dobranoczwierzatka-*/Build/Products/Debug-iphonesimulator/Dobranoczwierzatka.app
xcrun simctl ui $UDID appearance dark
xcrun simctl status_bar $UDID override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3
npx expo start --port 8099 &          # Metro (without CI=1)

LANG_APP=pl                            # then en for the en-US version
COMMON="-RCT_jsLocation localhost:8099 -dobranocRelease 1 -dobranocNoHMR 1 -dobranocReset 1 -dobranocDate 2026-12-10 -dobranocLang $LANG_APP -dobranocPace 2"

rec() {  # rec <name> <seconds> <arguments…>: records from the app start
  local name=$1 secs=$2; shift 2
  xcrun simctl terminate $UDID com.tobob.dobranoc 2>/dev/null
  xcrun simctl io $UDID recordVideo --codec=h264 --force "store/preview/raw-$LANG_APP-$name.mp4" & local pid=$!
  sleep 1
  xcrun simctl launch $UDID com.tobob.dobranoc $COMMON "$@"
  sleep "$secs"; kill -INT $pid; wait $pid
}
mkdir -p store/preview
rec 1-wake    40 -dobranocAuto choose                                  # waking and the cards (shots 1–2)
rec 3-tuck    90 -dobranocAnimal edyta -dobranocVariant blanket        # Edyta's blanket (shot 3)
rec 4-wing    80 -dobranocEnding stars                                 # the stars and the wing (shot 4)
rec 5-sheep   60 -dobranocEnding sheep -dobranocLambs 4                # the sheep (shot 5)
rec 6-sky    100 -dobranocAuto goodnight                               # the sky until it dims (shot 6)
```

`-dobranocPace 2` is the autoplay pace (seconds between "taps"): 1.5–2.5 looks like a calm child. When the Mac
is busy and the recording stutters, close the other simulators and record again (see `--lag` in `tools/e2e/shots.mjs`).
Raw recordings are large (up to 0.5 GB): `store/preview/` does not go into the repo (it is in `.gitignore`),
and after the edit only the finished file stays.

### Editing and encoding (ffmpeg)

1. In the raw recordings find the start and end of each shot (QuickTime or `ffplay`) and write the times into
   `store/preview/cuts-$LANG_APP.txt` in the format `file start length` (e.g. `raw-pl-3-tuck.mp4 21.5 5.3`). Shot
   lengths: **4.3 / 4.3 / 5.3 / 4.3 / 5.3 / 6.0 s** (each 0.3 s longer for the cross-fade; 28.0 s in total).
2. Each shot: scale to 886 px width, crop to 1920 px height (1320 × 2868 → 886 × 1926 → 886 × 1920),
   a constant 30 fps:

```bash
i=0; while read f ss t; do i=$((i+1))
  ffmpeg -y -ss $ss -t $t -i store/preview/$f \
    -vf "scale=886:-2:flags=lanczos,crop=886:1920,fps=30,format=yuv420p" -an \
    -c:v libx264 -profile:v high -level:v 4.0 -b:v 11M -maxrate 12M -bufsize 24M \
    store/preview/clip-$LANG_APP-$i.mp4
done < store/preview/cuts-$LANG_APP.txt
```

3. Joining with a 0.3 s cross-fade (the `xfade` filter) and the app's music (e.g. `dusk-1.m4a` for shots 1–3, `lullaby-1.m4a`
   from 0:17), a 1 s fade-in and a 2.5 s fade-out:

```bash
ffmpeg -y -i store/preview/clip-$LANG_APP-1.mp4 -i store/preview/clip-$LANG_APP-2.mp4 -i store/preview/clip-$LANG_APP-3.mp4 \
  -i store/preview/clip-$LANG_APP-4.mp4 -i store/preview/clip-$LANG_APP-5.mp4 -i store/preview/clip-$LANG_APP-6.mp4 \
  -i assets/audio/music/dusk-1.m4a -i assets/audio/music/lullaby-1.m4a -filter_complex "
  [0][1]xfade=transition=fade:duration=0.3:offset=4.0[a];
  [a][2]xfade=transition=fade:duration=0.3:offset=8.0[b];
  [b][3]xfade=transition=fade:duration=0.3:offset=13.0[c];
  [c][4]xfade=transition=fade:duration=0.3:offset=17.0[d];
  [d][5]xfade=transition=fade:duration=0.3:offset=22.0,format=yuv420p[v];
  [6]atrim=0:17.3,afade=t=in:d=1,afade=t=out:st=15.8:d=1.5[m1];
  [7]atrim=0:11.2,afade=t=in:d=1.2,afade=t=out:st=8.7:d=2.5,adelay=16800|16800[m2];
  [m1][m2]amix=inputs=2:normalize=0,volume=0.9,aresample=48000[au]" \
  -map "[v]" -map "[au]" -t 28 -r 30 \
  -c:v libx264 -profile:v high -level:v 4.0 -b:v 11M -maxrate 12M -bufsize 24M -pix_fmt yuv420p \
  -c:a aac -b:a 256k -ac 2 -ar 48000 -movflags +faststart \
  store/preview/dobranoc-preview-$LANG_APP-886x1920.mp4
```

   (the `xfade` offset = the length of the video joined so far minus 0.3 s: 4.3 → 4.0; 8.3 → 8.0; 13.3 → 13.0; 17.3 → 17.0;
   22.3 → 22.0; the end at 28.0 s. Recalculate for other shot lengths.)
4. Captions (optional): `drawtext` with the Nunito font (`sites/dobranoc-site/assets/fonts/`, converted to .ttf)
   or in iMovie / Final Cut. Text ≥ 1/12 of the shorter side (≥ 74 px at 886 px), ≤ 5 words, nothing in the bottom 15 %.
5. Check: `ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,profile,sample_rate,channels:format=duration,size store/preview/dobranoc-preview-pl-886x1920.mp4`
   → h264 High, 886 × 1920, 30/1, aac 48000 stereo, 15 ≤ duration ≤ 30 s, size ≤ 500 MB. Watch the whole thing with sound.

### Upload

ASC → the app → version 1.0.0 → language (Polish, then English (U.S.)) → the "App Previews and Screenshots" section →
iPhone 6.9" → drag the file to the first place (before the screenshots) → set the poster frame. Apple processes the video
in up to a few hours. For the iPad (1200 × 1600) the same plan from an iPad Pro 13" simulator, or no video (the screenshots are enough).

---

## B. Recording for App Review (Bob, a real iPhone)

Goal: Apple sees the app on a physical device with the current iOS, from launch, the whole main flow,
**the parental gate and the grown-ups' area** (Kids, Guideline 1.3 and 5.1.4). The app has no permissions, so there are
no system dialogs to show (worth saying in the note, it is already there).

### Preparation

1. Install the TestFlight build (the same one that goes to review).
2. Settings → Control Center: add "Screen Recording" if it is not there.
3. Turn on "Do Not Disturb" (no notifications on the recording). Medium brightness. Sound on (the mute switch
   off), so that the music can be heard.
4. Close the app in the app switcher (the recording should start from launch).
5. Evening length: "Short" ("Krótko", the default), then the whole evening takes about 6 min. The recording may be long; for ASC it
   has to be reduced anyway (below). The falling-asleep moments can be sped up with a tap.

### Order (about 6–8 min)

1. Control Center → Screen Recording (3, 2, 1) → go back to the home screen → **launch the app** with the "Dobranoc" icon.
2. **Sunset:** show that nothing plays loudly (just a quiet night). Tap Mr Owl (Pan Sowa). Bubbles: read them
   (not necessarily aloud).
3. **Choice:** tap one card (e.g. Edyta the sheep). Go through the whole little story: the play (e.g. the blanket), the fact, the yawn,
   falling asleep (a tap speeds it up).
4. **Second animal:** choose a card, go through the story. Deliberately give one answer wrong twice: the gentle
   hint is visible (a glow and a little hand), no penalty.
5. **The ending** (sheep, or the stars and Mr Owl's wing) and **the goodnight sky**. Wait until the screen starts
   to dim (about 20–30 s is enough; no need to go to the end).
6. Close the app in the switcher, open it again (a new evening from sunset, tonight's animals are asleep).
7. Tap **the moon in the top-right corner**: Dolina Snów (Valley of Dreams, the map of animals). Go back.
8. **The parental gate:** tap **the three dots in the top-left corner** → "Dla dorosłych" ("For grown-ups") → **hold** the button
   "Przytrzymaj" ("Hold") for 3 seconds → the question in words ("Ile to jest siedem razy cztery?", "How much is seven times four?") → **a wrong answer first**:
   the app returns to the evening (this shows a child will not get through). Once more: three dots → hold →
   **the right answer**.
9. **The grown-ups' area:** scroll slowly through the whole list: "Czego dziś się dowiedzieliśmy" ("What we learned tonight"), "Język / Language", "Długość
   wieczoru" ("Evening length"), "Dźwięk" ("Sound"), "Ruch przy przechylaniu" ("Tilt motion"), "Oszczędny tryb" ("Power-saving mode"), "Zacznij od nowa" ("Start over", tap once: it shows
   "Na pewno? Dotknij jeszcze raz" ("Sure? Tap once more"), do not confirm), "Jak to działa" ("How it works"), "O aplikacji i prywatność" ("About and privacy", the address of the policy
   and the code as plain text, no links). Show that nothing opens a browser.
10. "Wróć" ("Back") → the evening. Stop the recording (the red bar at the top → Stop). The video is in Photos.

### Reducing it for the attachment (≤ 10 MB via Chrome, the store-release skill)

AirDrop to the Mac, then two-pass (width 600 px, about 360 kb/s; at 8 min this comes to about 22 MB, so either
harder, or trim the repeated falling-asleep moments):

```bash
IN=~/Downloads/ScreenRecording.mov; OUT=~/Downloads/dobranoc-review.mp4
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
BR=$(python3 -c "print(int(9.0*8*1024/$DUR - 48))")k   # video bitrate, so that the whole thing is < 9.5 MB
ffmpeg -y -i "$IN" -vf scale=600:-2 -c:v libx264 -b:v $BR -pass 1 -an -f mp4 /dev/null && \
ffmpeg -y -i "$IN" -vf scale=600:-2 -c:v libx264 -b:v $BR -pass 2 -c:a aac -b:a 48k -ac 1 -movflags +faststart "$OUT"
ls -lh "$OUT"
```

The attachment: ASC → version 1.0.0 → App Review Information → Attachment. The note for App Review (`store.config.json`)
already announces this recording in the first line.
