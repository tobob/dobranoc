/// <reference types="jest" />
/**
 * The stars' lullaby (src/story/starSong.ts): notes come out in the tune's rhythm however the stars are touched, a
 * bed blooms under the first star, the sky answers A G F after the last one, and nothing rings after the screen goes.
 */
import { ANSWER, BEAT_MS, StarSong, TUNE } from '@/story/starSong';

/** a fake clock and timer queue */
function rig() {
  let t = 0;
  const heard: { at: number; n: number; soft: boolean }[] = [];
  let beds = 0;
  const queue: { at: number; fn: () => void; id: number }[] = [];
  let id = 0;
  const song = new StarSong(
    (n, soft) => heard.push({ at: t, n, soft }),
    () => (beds += 1),
    () => t,
    (fn, ms) => {
      queue.push({ at: t + ms, fn, id: ++id });
      return id as unknown as ReturnType<typeof setTimeout>;
    },
    (cancelId) => {
      const k = queue.findIndex((q) => q.id === (cancelId as unknown as number));
      if (k >= 0) queue.splice(k, 1);
    },
  );
  const to = (ms: number) => {
    for (;;) {
      queue.sort((a, b) => a.at - b.at);
      const q = queue[0];
      if (!q || q.at > ms) break;
      queue.shift();
      t = q.at;
      q.fn();
    }
    t = ms;
  };
  return { song, heard, to, beds: () => beds, queued: () => queue.length };
}

describe('the stars sing the lullaby', () => {
  it('the tune is the lullaby opening C A G A C D C A and the answer A G F', () => {
    expect(TUNE.map((x) => x.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(TUNE.map((x) => x.beats)).toEqual([2, 1, 2, 1, 1, 1, 1, 3]);
    expect(ANSWER.map((x) => x.n)).toEqual([2, 3, 9]); // A4 G4 F4
  });

  it('a quick sweep (five stars in 0.4 s) comes out in the tune\'s rhythm, not as one jumble', () => {
    const r = rig();
    [0, 100, 200, 300, 400].forEach((ms) => {
      r.to(ms);
      r.song.tap();
    });
    r.song.answer();
    r.to(60_000);
    const notes = r.heard.map((h) => h.n);
    expect(notes).toEqual([1, 2, 3, 4, 5, 2, 3, 9]);
    const gaps = r.heard.slice(1).map((h, i) => h.at - r.heard[i]!.at);
    // each note starts no sooner than the previous one's length (C:2 A:1 G:2 A:1 C:1 …)
    expect(gaps.slice(0, 4)).toEqual([2 * BEAT_MS, 1 * BEAT_MS, 2 * BEAT_MS, 1 * BEAT_MS]);
    expect(r.heard.slice(5).every((h) => h.soft)).toBe(true); // the answer is quieter
    expect(r.heard.slice(0, 5).some((h) => h.soft)).toBe(false);
    expect(r.beds()).toBe(1); // the bed blooms once, under the first star
  });

  it('a slow child hears every note at the moment of the tap', () => {
    const r = rig();
    [0, 5000, 10_000].forEach((ms) => {
      r.to(ms);
      r.song.tap();
    });
    expect(r.heard.map((h) => [h.at, h.n])).toEqual([[0, 1], [5000, 2], [10_000, 3]]);
  });

  it('the answer waits for the last note to ring, then A G F come home', () => {
    const r = rig();
    r.song.tap();
    r.song.answer();
    r.to(60_000);
    expect(r.heard.map((h) => h.n)).toEqual([1, 2, 3, 9]);
    expect(r.heard[1]!.at).toBeGreaterThanOrEqual(2 * BEAT_MS);
  });

  it('more stars than notes keep to the last note instead of throwing', () => {
    const r = rig();
    for (let i = 0; i < 10; i++) r.song.tap();
    r.to(120_000);
    expect(r.heard).toHaveLength(10);
    expect(r.heard[9]!.n).toBe(8);
  });

  it('stop() cancels what is still queued', () => {
    const r = rig();
    r.song.tap();
    r.song.tap();
    r.song.stop();
    expect(r.heard).toHaveLength(1); // the second note was queued, not played
    expect(r.queued()).toBe(0); // …and now it is gone
    r.to(60_000);
    expect(r.heard).toHaveLength(1);
  });
});
