/**
 * Lines: a recorded voice when there is one (assets/voice/<lang>/<lineId>.m4a, indexed by npm run scenarios), and
 * until voices exist a soft speech bubble with the text (the release has voices and no bubble: the child does not
 * read). expo-audio, no microphone; the voice follows the device's mute switch (playsInSilentMode false).
 *
 *   const speech = useSpeech(lang);   await speech.say(lines);   <Bubble speech={speech} />
 */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';

import { music, out } from '@/audio';
import type { Lang } from '@/i18n';

import { VOICES } from './content';
import { fast, reportLine } from './e2e';
import { tx } from './text';
import type { CanonLine } from './types';

let modeSet = false;
function audioMode() {
  if (modeSet) return;
  modeSet = true;
  setAudioModeAsync({ playsInSilentMode: false, shouldPlayInBackground: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
}

export const voiceOf = (lang: Lang, id: string): number | undefined => VOICES[lang]?.[id];

/**
 * How long a line takes when there is no recording yet: the pace of a calm bedtime voice (≈ 13 characters a second
 * plus a breath; the Pastelki voices read 11–15), so the bubbles — and the DEV timing report — last as long as the
 * recorded evening will.
 */
export const readMs = (text: string) => Math.max(1500, 700 + 75 * text.length);

export interface Said {
  line: CanonLine;
  text: string;
  n: number;
}

export interface Speech {
  said: Said | null;
  say: (lines: CanonLine[]) => Promise<void>;
  /** stop talking (a pick interrupts a question) */
  hush: () => void;
}

/**
 * `onTalk(who, seconds)` tells the stage who talks for how long (the mouth moves). `alive()` = the stage is still
 * there; every wait resolves early once it is gone or hushed.
 */
export function useSpeech(lang: Lang, onTalk?: (who: string, seconds: number) => void, speed = 1): Speech {
  const [said, setSaid] = useState<Said | null>(null);
  const player = useRef<AudioPlayer | null>(null);
  const token = useRef(0);
  const n = useRef(0);
  const wake = useRef<(() => void) | null>(null);
  const ducked = useRef(false); // the music is lowered while a recorded voice talks
  useEffect(() => {
    const t = token;
    return () => {
      t.current++;
      wake.current?.();
      if (ducked.current) music.duck((ducked.current = false));
      try {
        player.current?.remove();
      } catch {
        // already gone
      }
    };
  }, []);

  const hush = useCallback(() => {
    token.current++;
    wake.current?.();
    if (ducked.current) music.duck((ducked.current = false));
    try {
      player.current?.pause();
    } catch {
      // nothing playing
    }
    setSaid(null);
  }, []);

  const say = useCallback(
    async (lines: CanonLine[]) => {
      const my = ++token.current;
      for (const line of lines) {
        if (token.current !== my) return;
        const text = tx(line, lang);
        if (!text) continue;
        n.current++;
        setSaid({ line, text, n: n.current });
        reportLine(line, text, lang); // DEV e2e probe (no-op unless -dobranocE2E 1)
        const src = voiceOf(lang, line.id);
        // (DEV `-dobranocFast` shortens it for the e2e suites)
        let ms = fast(readMs(text)) / speed;
        if (src != null) {
          audioMode();
          try {
            // keep the audio session up between lines, like the sfx and music players (no deactivate/activate stalls)
            if (!player.current) player.current = createAudioPlayer(src, { keepAudioSessionActive: true });
            else player.current.replace(src);
            player.current.volume = out(1);
            player.current.play();
            if (!ducked.current) music.duck((ducked.current = true));
            // wait for the real length once it is known
            await new Promise((r) => setTimeout(r, 120));
            const d = player.current.duration;
            if (d > 0) ms = fast(d * 1000 + 250);
          } catch {
            // the bubble carries it
          }
        }
        onTalk?.(line.who, Math.max(0.6, (ms - 400) / 1000));
        await new Promise<void>((resolve) => {
          const id = setTimeout(resolve, ms);
          wake.current = () => {
            clearTimeout(id);
            resolve();
          };
        });
        wake.current = null;
        if (ducked.current) music.duck((ducked.current = false));
      }
      if (token.current === my) setSaid(null);
    },
    [lang, onTalk, speed],
  );

  return { said, say, hush };
}
