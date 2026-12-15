/**
 * The stars' lullaby (Bob, 2026-12-15, from a parent: "playing on the stars doesn't make the pretty lullaby people
 * count on"). Before, each tapped star rang its note at the instant of the tap: a quick sweep of the finger stacked
 * five notes into one jumble, a slow child got five lonely pings, and the tune stopped on a hanging note.
 *
 * Now the stars SING the tune in ITS rhythm, however they are touched: tap n plays note n of the lullaby's opening
 * (C A G A C D C A, tools/audio/music.mjs LULLABY.A1) not before the previous note has had its length — a fast sweep
 * queues the notes and they come out as the melody; a slow tap rings at once. A soft F-major bed blooms under the
 * first star, and when the last star is lit the sky answers A G F (the tune's own cadence, the resting note F is
 * `star-9`) so the phrase always ends like a lullaby, never on a hanging note. Notes are our music box
 * (`sfx('star', { n })`, the timbre of the lullaby that follows), not the glassy `light` twinkle.
 */
/** the tune: star-n file and its length in beats (LULLABY.A1 = C5:2 A4:1 | G4:2 A4:1 | C5:1 D5:1 C5:1 | A4:3) */
export const TUNE: readonly { n: number; beats: number }[] = [
  { n: 1, beats: 2 },
  { n: 2, beats: 1 },
  { n: 3, beats: 2 },
  { n: 4, beats: 1 },
  { n: 5, beats: 1 },
  { n: 6, beats: 1 },
  { n: 7, beats: 1 },
  { n: 8, beats: 3 },
];
/** the sky's answer after the last star: A4 G4 F4 (star-2, star-3, star-9) */
export const ANSWER: readonly { n: number; beats: number }[] = [
  { n: 2, beats: 1 },
  { n: 3, beats: 1 },
  { n: 9, beats: 3 },
];
/** one beat (ms): a little faster than the lullaby itself, a child's pace */
export const BEAT_MS = 720;
/** quiet time before the sky answers (ms), so the last star is heard on its own first */
const ANSWER_GAP = 120;

/** the notes of a tune played so far, queued in melody time (pure: `play` and `later` are injected for the tests) */
export class StarSong {
  private i = 0;
  private free = 0; // when the next note may start (ms, same clock as `now`)
  private started = false;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  constructor(
    /** the sounds: `sfx('star', { n, volume })` and `sfx('star-pad')` (injected: this file knows no audio, so jest can run it) */
    private readonly play: (n: number, soft: boolean) => void,
    private readonly bed: () => void,
    private readonly now: () => number = Date.now,
    private readonly later: (fn: () => void, ms: number) => ReturnType<typeof setTimeout> = setTimeout,
    private readonly cancel: (id: ReturnType<typeof setTimeout>) => void = clearTimeout,
  ) {}

  private note(n: number, beats: number, soft = false, gap = 0) {
    const t = this.now();
    const at = Math.max(t, this.free + gap);
    this.free = at + beats * BEAT_MS;
    const wait = at - t;
    if (wait <= 4) this.play(n, soft);
    else {
      const id = this.later(() => {
        this.timers.delete(id);
        this.play(n, soft);
      }, wait);
      this.timers.add(id);
    }
  }

  /** a star was lit: its note of the tune (the tune is eight notes long; more stars keep to the last note's pitch) */
  tap(): void {
    if (!this.started) {
      this.started = true;
      this.bed();
    }
    const note = TUNE[Math.min(this.i, TUNE.length - 1)]!;
    this.i += 1;
    this.note(note.n, note.beats);
  }

  /** the last star is lit: the sky answers and the phrase comes home to F */
  answer(): void {
    ANSWER.forEach((a, k) => this.note(a.n, a.beats, true, k === 0 ? ANSWER_GAP : 0));
  }

  /** the screen goes away: nothing may ring after it */
  stop(): void {
    this.timers.forEach((id) => this.cancel(id));
    this.timers.clear();
  }
}
