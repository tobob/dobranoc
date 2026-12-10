/**
 * Headless e2e suites (docs/E2E.md): each one launches the DEV build in the simulator with launch arguments and
 * follows the probe history the app writes (src/story/e2e.ts, `dobranoc.e2e.log`). No UI driver is needed: the
 * DEV autoplay plays the mechanics (including one gentle wrong try where a mechanic has wrong answers).
 *
 *   { id, title, timeout (s), nightly?, launches: [{ args, expect: [regex…], must?: [regex…], forbid?: [regex…],
 *     before?({ kvRead, kvWrite }), check?({ lines, probe, prev, kvRead, rss }) → error text | undefined }] }
 *
 * `expect` regexes must match probe lines in this order (a line looks like `phase=story story=edyta.blanket done=0/2`).
 * Every launch also fails on `errors=[1-9]` (a console.error or an uncaught error), `badLine=` (a line without text in
 * the app's language) and `stall=` (a freeze > 500 ms, E2E-PERF-01). Launches after the first keep the app's memory (no
 * `-dobranocReset`) unless their args say otherwise. `before` runs with the app stopped (e.g. to break its store),
 * `check` once the expectations are met (`prev` = the earlier launches of the suite, with their `lines`).
 * `nightly` suites (dev-*) run only with `--all` or a filter that names them.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RELEASE = JSON.parse(readFileSync(join(ROOT, 'content/release-1.0.json'), 'utf8')).animals;
const scenario = (id) => JSON.parse(readFileSync(join(ROOT, 'src/story/generated/scenarios', `${id}.json`), 'utf8'));

/** the base every launch gets (the runner adds -RCT_jsLocation and -dobranocE2E 1) */
export const BASE = { dobranocDate: '2026-12-10', dobranocLang: 'pl', dobranocNoHMR: '1', dobranocRelease: '1', dobranocFast: '6', dobranocPace: '0.5' };

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** the steps a story plays: the variant's steps plus the engine's goodnight star (EveningScreen withRitual) */
export function storySteps(animal, variant) {
  const v = scenario(animal).variants.find((x) => x.id === variant);
  const mech = v.steps.map((s) => s.mechanic);
  if (mech[mech.length - 1] !== 'lights') mech.push('lights');
  return mech;
}

/** one story, auto-played to its end: a release story (E2E-VAR-01…33), the same in English (E2E-VAR-34), or a DEV
 * story outside the release (E2E-VAR-36, nightly) */
function variantSuite(animal, variant, kind = 'var') {
  const steps = storySteps(animal, variant);
  const extra = kind === 'en' ? { dobranocLang: 'en' } : kind === 'dev' ? { dobranocRelease: '0', dobranocFast: '10' } : {};
  return {
    id: `${kind}-${animal}.${variant}`,
    title: `${animal}.${variant}${kind === 'en' ? ' in English' : kind === 'dev' ? ' (DEV, not in the release)' : ''} played to the end (${steps.join(' → ')})`,
    timeout: 150,
    nightly: kind === 'dev',
    launches: [
      {
        args: { dobranocReset: '1', dobranocAnimal: animal, dobranocVariant: variant, ...extra },
        must: kind === 'en' ? ['lang=en', 'said=\\d+:'] : [],
        expect: [
          `story=${esc(animal)}\\.${esc(variant)}`,
          ...steps.map((m, i) => `step=${i + 1}:${m}`),
          'stage=sleep',
          // Pan Sowa (DEV owl.* stories) stays awake to watch over the valley: no falling-asleep beat
          ...(animal === 'owl' ? [] : ['stage=beat']),
          'stage=finished',
          // the sleepy animal recommends its friends
          `phase=choose .*by=${esc(animal)}|by=${esc(animal)}`,
        ],
      },
    ],
  };
}


// ── stream A suites (docs/E2E.md: END, EVE, MEM, DAY, LIFE, GN, HINT, PERF, AUDIO, STAB) ─────────────────────────

const SCEN = readdirSync(join(ROOT, 'src/story/generated/scenarios')).map((f) => scenario(f.replace(/\.json$/, '')));
const REGION = Object.fromEntries(SCEN.map((s) => [s.id, s.region]));
/** every playable variant outside the release set (E2E-VAR-36) */
const DEV_VARIANTS = SCEN.flatMap((s) => s.variants.filter((v) => v.playable && !(RELEASE[s.id] ?? []).includes(v.id)).map((v) => [s.id, v.id]));

/** ms since launch of the first probe line matching re (after line index `from`), or undefined */
const msOf = (lines, re, from = 0) => {
  const l = lines.slice(from).find((x) => new RegExp(re).test(x));
  return l ? Number(l.split(' ')[0]) : undefined;
};
/** the `said=<n>:count.<g>.<k>` numbers in order */
const counted = (lines, g = 'f') => lines.flatMap((l) => [...l.matchAll(new RegExp(`said=\\d+:count\\.${g}\\.(\\d+)`, 'g'))].map((m) => Number(m[1])));
/** the values a field took, in order */
const values = (lines, k) => lines.flatMap((l) => [...l.matchAll(new RegExp(`(?:^|\\s)${k}=(.*?)(?= \\w+=|$)`, 'g'))].map((m) => m[1]));
const memOf = (kvRead) => {
  try {
    return JSON.parse(kvRead('dobranoc.memory.v1') || '{}');
  } catch {
    return {};
  }
};
const optionsOf = (lines) => (values(lines, 'options').filter((v) => v !== '-')[0] ?? '').split(',').filter(Boolean);

/** sheep ending with a fixed flock: exactly N lambs, counted 1…N (gender f) (E2E-END-02) */
function sheepSuite(n) {
  return {
    id: `end-sheep-${n}`,
    title: `sheep ending with ${n} lambs: exactly ${n} hop, counted 1…${n} (E2E-END-02)`,
    timeout: 150,
    launches: [
      {
        args: { dobranocReset: '1', dobranocEnding: 'sheep', dobranocLambs: String(n) },
        expect: [`phase=ending.*lambs=${n}|lambs=${n}`, 'step=1:count', ...Array.from({ length: n }, (_, i) => `said=\\d+:count\\.f\\.${i + 1}$|said=\\d+:count\\.f\\.${i + 1} `), 'stage=finished', 'phase=goodnight'],
        check: ({ lines }) => {
          const c = counted(lines);
          const want = Array.from({ length: n }, (_, i) => i + 1);
          return c.join() === want.join() ? undefined : `counted ${c.join(',')} instead of ${want.join(',')}`;
        },
      },
    ],
  };
}

/** a story or an ending opened without autoplay: the little hand shows on its first mechanic (E2E-HINT-03) */
function idleSuite(mech, animal, variant, n, dev = false) {
  return {
    id: `idle-${mech}`,
    title: `${mech}: ${animal}.${variant} step ${n}, nobody touches: the little hand shows (E2E-HINT-03)`,
    timeout: 90,
    launches: [
      {
        args: { dobranocReset: '1', dobranocAnimal: animal, dobranocVariant: variant, dobranocAuto: 'none', ...(dev ? { dobranocRelease: '0' } : {}) },
        expect: [`story=${esc(animal)}\\.${esc(variant)}`, `step=${n}:${mech}`, 'stage=mech', 'hand=1'],
      },
    ],
  };
}
function idleEnding(mech, ending) {
  return {
    id: `idle-${mech}`,
    title: `${ending} ending without autoplay: the little hand shows on the ${mech === 'fence' ? 'waiting lambs' : 'first star'} (E2E-HINT-03)`,
    timeout: 90,
    launches: [
      {
        args: { dobranocReset: '1', dobranocEnding: ending, dobranocAuto: 'none' },
        expect: [`phase=ending`, `step=1:${mech === 'fence' ? 'count' : 'lights'}`, 'stage=mech', 'hand=1'],
      },
    ],
  };
}

const evening = (more = {}) => ({ dobranocReset: '1', dobranocAuto: 'evening', dobranocLambs: '3', ...more });

const MORE = [
  ...[3, 4, 5, 6, 7, 8, 9].map(sheepSuite),
  {
    id: 'end-sheep-bounds',
    title: 'a flock outside 3…9 (2, 10) is ignored: the default 4 lambs (short) (E2E-END-02 bounds)',
    timeout: 300,
    launches: ['2', '10'].map((n) => ({
      args: { dobranocReset: '1', dobranocEnding: 'sheep', dobranocLambs: n },
      expect: ['phase=ending', 'step=1:count', 'stage=finished', 'phase=goodnight'],
      forbid: [`lambs=${n}`],
      check: ({ lines }) => (counted(lines).join() === '1,2,3,4' ? undefined : `-dobranocLambs ${n}: counted ${counted(lines).join(',')} instead of 1,2,3,4`),
    })),
  },
  {
    id: 'end-stars',
    title: 'stars ending: 5 stars light in order 1…5, then the wing, Pan Sowa stays awake (E2E-END-05)',
    timeout: 150,
    launches: [
      {
        args: { dobranocReset: '1', dobranocEnding: 'stars' },
        expect: ['phase=ending.*ending=stars|ending=stars', 'step=1:lights', ...[0, 1, 2, 3, 4].map((i) => `lit=${i + 1}/5#${i}`), 'step=2:touch', 'stage=sleep', 'stage=finished', 'phase=goodnight'],
        forbid: ['litSkip='],
        check: ({ lines }) => (counted(lines).join() === '1,2,3,4,5' ? undefined : `counted ${counted(lines).join(',')}`),
      },
    ],
  },
  {
    id: 'end-stars-order',
    title: 'stars ending, the autoplay touches star 5 first: nothing lights, then 1…5 in order (E2E-END-05/06 ordered)',
    timeout: 150,
    launches: [
      {
        args: { dobranocReset: '1', dobranocEnding: 'stars', dobranocAutoOrder: 'wrong' },
        expect: ['ending=stars', 'step=1:lights', 'litSkip=4', ...[0, 1, 2, 3, 4].map((i) => `lit=${i + 1}/5#${i}`), 'step=2:touch', 'stage=finished', 'phase=goodnight'],
        forbid: ['lit=1/5#4'],
      },
    ],
  },
  {
    id: 'evening-long',
    title: 'a long evening: 4 animals, then the ending and the goodnight sky (E2E-EVE-02)',
    timeout: 600,
    launches: [
      {
        args: evening({ dobranocLength: 'long' }),
        expect: ['done=0/4', 'phase=story', 'done=1/4', 'done=2/4', 'done=3/4', 'done=4/4', 'phase=ending', 'phase=goodnight', 'night=dim'],
        check: ({ lines }) => {
          const st = [...new Set(values(lines, 'story').filter((v) => v !== '-'))];
          return st.length === 4 && new Set(st.map((x) => x.split('.')[0])).size === 4 ? undefined : `stories ${st.join(', ')}`;
        },
      },
    ],
  },
  ...[
    ['short', 270, 480, 900],
    ['long', 480, 720, 1100],
  ].map(([len, lo, hi, timeout]) => ({
    id: `timing-${len}`,
    title: `a ${len} evening at a child's pace (pace 2.5, real waits) lasts ${lo / 60}–${hi / 60} min to the dim (E2E-EVE-04)`,
    timeout,
    launches: [
      {
        args: { dobranocReset: '1', dobranocAuto: 'evening', dobranocLength: len, dobranocFast: '1', dobranocPace: '2.5' },
        expect: ['phase=sunset', 'phase=ending', 'phase=goodnight', 'night=dim'],
        check: ({ lines }) => {
          const s = (msOf(lines, 'night=dim') - msOf(lines, 'phase=sunset')) / 1000;
          console.log(`  timing-${len}: ${Math.floor(s / 60)} min ${Math.round(s % 60)} s (${values(lines, 'lambs').filter((v) => v !== '-').join('') || 'stars'} lambs)`);
          return s >= lo && s <= hi ? undefined : `the evening took ${Math.round(s)} s, not ${lo}–${hi} s`;
        },
      },
    ],
  })),
  {
    id: 'evening-one',
    title: 'DEV -dobranocAnimals 1: one animal, then straight to the ending (E2E-EVE-06)',
    timeout: 300,
    launches: [
      {
        args: evening({ dobranocAnimals: '1' }),
        expect: ['done=0/1', 'phase=story', 'stage=finished', 'done=1/1', 'phase=ending', 'phase=goodnight', 'night=dim'],
        check: ({ lines }) => (new Set(values(lines, 'story').filter((v) => v !== '-')).size === 1 ? undefined : 'more than one story'),
      },
    ],
  },
  {
    id: 'mem-relaunch-asleep',
    title: 'killed after the first animal fell asleep, relaunched the same evening: it stays asleep (memory, not offered again) (E2E-MEM-05)',
    timeout: 300,
    launches: [
      { args: evening(), expect: ['phase=story', 'stage=finished', 'done=1/2'] },
      {
        args: { dobranocAuto: 'choose' },
        expect: ['phase=sunset', 'phase=choose options='],
        check: ({ lines, prev, kvRead }) => {
          const first = values(prev[0].lines, 'story').find((v) => v !== '-').split('.')[0];
          const mem = memOf(kvRead);
          const tonight = (mem.tonight?.animals ?? []).map((a) => a.id);
          if (mem.tonight?.date !== '2026-12-10' || !tonight.includes(first)) return `tonight in memory: ${JSON.stringify(mem.tonight)}, expected ${first}`;
          if (!mem.met?.[first]) return `${first} not in met`;
          if (optionsOf(lines).includes(first)) return `Pan Sowa offers ${first} again, already asleep tonight (options ${optionsOf(lines)})`;
          return undefined;
        },
      },
    ],
  },
  {
    id: 'mem-past-midnight',
    title: 'at 00:30 the next day it is still yesterday\'s evening (same date, same offer); at 06:30 a new one (E2E-MEM-06)',
    timeout: 200,
    launches: [
      { args: { dobranocReset: '1', dobranocAuto: 'choose' }, expect: ['phase=choose options='], must: ['date=2026-12-10 '] },
      {
        args: { dobranocReset: '1', dobranocAuto: 'choose', dobranocDate: '2026-12-11', dobranocTime: '00:30' },
        expect: ['phase=choose options='],
        must: ['date=2026-12-10 '],
        check: ({ lines, prev }) => (optionsOf(lines).join() === optionsOf(prev[0].lines).join() ? undefined : `offer ${optionsOf(lines)} ≠ ${optionsOf(prev[0].lines)}`),
      },
      { args: { dobranocReset: '1', dobranocAuto: 'choose', dobranocDate: '2026-12-11', dobranocTime: '06:30' }, expect: ['phase=choose options='], must: ['date=2026-12-11 '] },
    ],
  },
  {
    id: 'mem-corrupt',
    title: 'a broken memory store (garbage, wrong types) at launch: the app starts fresh, no crash (E2E-MEM-07)',
    timeout: 300,
    launches: ['garbage{{', 'null', '[1,2]', '42', '{"met":null,"settings":null}', '{"met":{"cat":{"variants":null}},"settings":{"length":7},"tonight":{"date":"2026-12-10","animals":null},"lastEnding":"x"}'].map((bad) => ({
      before: ({ kvWrite }) => {
        kvWrite('dobranoc.memory.v1', bad);
        kvWrite('dobranoc.power.v1', 'zzz');
      },
      args: { dobranocAuto: 'evening', dobranocAnimals: '1', dobranocLambs: '3' },
      expect: ['phase=sunset', 'phase=choose options=', 'phase=story', 'stage=finished', 'phase=ending'],
    })),
  },
  {
    id: 'days-7',
    title: 'seven evenings on seven days: endings alternate, lands rotate, mostly new animals (E2E-DAY-02)',
    timeout: 300,
    launches: [10, 11, 12, 13, 14, 15, 16].map((d, k) => ({
      args: { ...evening(), ...(k ? { dobranocReset: '0' } : {}), dobranocDate: `2026-12-${d}` },
      expect: ['phase=choose', 'phase=ending', 'night=dim'],
      must: [`date=2026-12-${d} `],
      // about variety, not frames (perf-evening and soak watch the freezes): 7 evenings × 90 s on a busy Mac
      allow: ['stall='],
      check: ({ lines, prev }) => {
        if (k < 6) return undefined;
        const all = [...prev.map((p) => p.lines), lines];
        const endings = all.map((ls) => values(ls, 'ending').filter((v) => v !== '-').pop());
        for (let i = 1; i < endings.length; i++) if (endings[i] === endings[i - 1]) return `endings do not alternate: ${endings.join(', ')}`;
        const animals = all.flatMap((ls) => [...new Set(values(ls, 'story').filter((v) => v !== '-').map((v) => v.split('.')[0]))]);
        const distinct = new Set(animals).size;
        console.log(`  days-7: endings ${endings.join(' ')}; ${distinct} different animals in ${animals.length}: ${animals.join(' ')}`);
        if (distinct < 10) return `only ${distinct} different animals in 14: ${animals.join(', ')}`;
        // Pan Sowa's first offer always has an animal from another land than the last one of the evening before
        for (let i = 1; i < all.length; i++) {
          const before = animals[2 * i - 1];
          const offer = optionsOf(all[i]);
          if (!offer.some((a) => REGION[a] !== REGION[before])) return `evening ${i + 1}: offer ${offer} all from ${REGION[before]} (the land of ${before})`;
        }
        return undefined;
      },
    })),
  },
  {
    id: 'life-kill-relaunch',
    title: 'killed mid-story, relaunched: the same evening starts again at sunset with the same offer (E2E-LIFE-06)',
    timeout: 200,
    launches: [
      { args: evening(), expect: ['phase=choose options=', 'phase=story', 'stage=mech'] },
      {
        args: { dobranocAuto: 'choose' },
        expect: ['phase=sunset.*done=0/2|phase=sunset', 'sowa=awake', 'phase=choose options='],
        check: ({ lines, prev }) => (optionsOf(lines).join() === optionsOf(prev[0].lines).join() ? undefined : `offer ${optionsOf(lines)} ≠ ${optionsOf(prev[0].lines)} before the kill`),
      },
    ],
  },
  {
    id: 'goodnight-timing',
    title: 'the goodnight sky at real speed: dims at 56 s over 30 s, no stall (E2E-GN-02)',
    timeout: 140,
    launches: [
      {
        args: { dobranocReset: '1', dobranocAuto: 'goodnight', dobranocFast: '1' },
        expect: ['phase=goodnight', 'night=dim'],
        check: ({ lines }) => {
          const s = (msOf(lines, 'night=dim') - msOf(lines, 'phase=goodnight')) / 1000;
          return s >= 84 && s <= 90 ? undefined : `dimmed after ${s} s, expected 86 s (56 + 30)`;
        },
      },
    ],
  },
  idleSuite('tuck', 'bear', 'pillow', 2, true),
  idleSuite('stroke', 'edyta', 'wool', 2),
  idleSuite('touch', 'cat', 'nap', 2),
  idleSuite('count', 'bees', 'home', 2),
  idleSuite('find', 'bees', 'colors', 2),
  idleSuite('hide', 'cat', 'ears', 1),
  idleSuite('match', 'arcticfox', 'seasons', 2),
  idleSuite('sort', 'firefly', 'daynight', 2),
  idleSuite('sequence', 'dinosaur', 'jajko', 2, true),
  idleSuite('lights', 'firefly', 'light', 2),
  idleEnding('fence', 'sheep'),
  idleEnding('stars', 'stars'),
  {
    id: 'perf-evening',
    title: 'a short evening: ≤ 1 % long frames (> 50 ms), no freeze > 500 ms (E2E-PERF-01)',
    timeout: 300,
    launches: [
      {
        args: evening(),
        expect: ['phase=goodnight', 'night=dim', 'perf='],
        check: ({ lines }) => {
          const all = values(lines, 'perf');
          const last = all.pop() ?? '';
          const m = /(\d+)\/(\d+)\/(\d+)ms/.exec(last);
          if (!m) return `no perf sample (${last})`;
          const share = Number(m[1]) / Math.max(1, Number(m[2]));
          console.log(`  perf-evening: ${m[1]} long of ${m[2]} frames (${(share * 100).toFixed(2)} %), worst ${m[3]} ms`);
          return share <= 0.01 ? undefined : `${(share * 100).toFixed(1)} % long frames`;
        },
      },
    ],
  },
  {
    id: 'audio-scenes',
    title: 'the music scenes over an evening: sunset bed → dusk → story → night → lullaby (E2E-AUDIO-02)',
    timeout: 300,
    launches: [
      {
        args: evening(),
        // the second (later) story already has the night piece, and the ending keeps it
        expect: ['music=sunset', 'sowa=awake', 'music=dusk', 'phase=story', 'music=story', 'phase=choose', 'music=dusk', 'phase=story', 'music=night', 'phase=ending', 'phase=goodnight', 'music=lullaby', 'night=dim'],
        check: ({ lines }) => {
          const i = lines.findIndex((l) => /phase=ending/.test(l));
          const j = lines.findIndex((l) => /phase=goodnight/.test(l));
          const during = values(lines.slice(i, j), 'music');
          return during.every((m) => m === 'night') ? undefined : `music during the ending: ${during.join(', ')}`;
        },
      },
    ],
  },
  {
    id: 'gpu-fallback',
    title: 'no GPU (DEV -dobranocNoGpu): the calm plain-view night, lullaby, the grown-ups still open (E2E-STAB-04)',
    timeout: 90,
    launches: [
      { args: { dobranocReset: '1', dobranocNoGpu: '1' }, expect: ['gpu=fallback', 'music=lullaby'], forbid: ['gpu=ok'], check: ({ probe }) => (probe.music === 'lullaby' ? undefined : `music ${probe.music} in the fallback`) },
      { args: { dobranocNoGpu: '1', dobranocScreen: 'grown-ups' }, expect: ['gpu=fallback', 'screen=/grown-ups'] },
    ],
  },
  {
    id: 'soak',
    title: 'eight evenings back to back in one process (next day after each dim): no errors, no freeze, memory stable (E2E-STAB-03)',
    timeout: 1500,
    launches: [
      {
        // React DevTools off: in DEV its backend keeps every Skia node it has seen (src/story/e2e.ts), a release has no DevTools
        args: { ...evening(), dobranocSoak: '8', dobranocNoDevTools: '1' },
        expect: [...[1, 2, 3, 4, 5, 6, 7, 8].map((k) => `soak=${k}/8`), 'night=dim'],
        check: ({ lines, rss }) => {
          // the JS heap at each evening's start (after the first) and the app's resident memory
          const heap = values(lines, 'heap').map(Number).filter(Boolean);
          const early = heap.slice(0, Math.ceil(heap.length / 4));
          const late = heap.slice(-Math.ceil(heap.length / 4));
          const avg = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
          const r0 = avg(rss.slice(5, 25));
          const r1 = avg(rss.slice(-20));
          console.log(`  soak: JS heap ${avg(early).toFixed(1)} → ${avg(late).toFixed(1)} MB (max ${Math.max(...heap)}), RSS ${r0.toFixed(0)} → ${r1.toFixed(0)} MB (max ${Math.max(...rss)})`);
          if (avg(late) > avg(early) * 1.5 + 10) return `JS heap grows: ${avg(early).toFixed(1)} → ${avg(late).toFixed(1)} MB`;
          if (r0 && r1 > r0 * 1.5 + 100) return `resident memory grows: ${r0.toFixed(0)} → ${r1.toFixed(0)} MB`;
          return undefined;
        },
      },
    ],
  },
];

export const SUITES = [
  {
    id: 'start-choose',
    title: 'first launch: Pan Sowa dozes with the hint, wakes, offers 2–3 animals (E2E-START-01…04, E2E-CHOICE-01)',
    timeout: 60,
    launches: [
      {
        args: { dobranocReset: '1', dobranocAuto: 'choose' },
        expect: ['launch', 'sowa=asleep', 'sowa=awake', 'phase=choose options=[a-z-]+,[a-z-]+(,[a-z-]+)? by=owl'],
        must: ['phase=sunset'],
      },
    ],
  },
  {
    id: 'idle-hand',
    title: 'a story waits for the child: the little hand shows after a quiet while (E2E-HINT-01)',
    timeout: 60,
    launches: [
      {
        args: { dobranocReset: '1', dobranocAnimal: 'edyta', dobranocVariant: 'blanket', dobranocAuto: 'none' },
        expect: ['story=edyta\\.blanket', 'step=2:choose', 'stage=mech', 'hand=1'],
      },
    ],
  },
  {
    id: 'evening-short',
    title: 'a whole short evening, auto-played: 2 animals → sheep (3 lambs) → goodnight sky dims; the screen kept on from waking Pan Sowa to the dim (E2E-EVE-01, E2E-END-01, E2E-GN-01, E2E-LIFE-07)',
    timeout: 300,
    launches: [
      {
        args: { dobranocReset: '1', dobranocAuto: 'evening', dobranocLambs: '3' },
        expect: [
          'phase=choose',
          'phase=story',
          'stage=beat',
          'stage=finished',
          'phase=choose',
          'phase=story',
          'stage=finished',
          'phase=ending.*ending=sheep.*lambs=3|phase=ending.*lambs=3',
          'phase=goodnight',
          'night=dim',
          // the screen may sleep again once the goodnight sky has sunk to dark
          'keep=0',
        ],
        // the screen is kept on through the evening (from waking Pan Sowa), never on the sunset screen before that
        check: ({ lines }) => {
          const on = lines.findIndex((l) => /keep=1/.test(l));
          const woke = lines.findIndex((l) => /sowa=awake/.test(l));
          if (on < 0) return 'the screen was never kept on';
          if (woke < 0 || on < woke) return 'the screen was kept on before Pan Sowa woke';
          return undefined;
        },
      },
    ],
  },
  {
    id: 'evening-alternates',
    title: 'two evenings on two days: sheep, then stars; the second evening keeps the memory (E2E-MEM-03, E2E-DAY-01)',
    timeout: 500,
    launches: [
      {
        args: { dobranocReset: '1', dobranocAuto: 'evening', dobranocLambs: '3' },
        expect: ['phase=ending', 'night=dim'],
        // the first evening ever ends with the sheep
        must: ['ending=sheep'],
      },
      {
        args: { dobranocDate: '2026-12-11', dobranocAuto: 'evening' },
        expect: ['phase=ending', 'night=dim'],
        must: ['ending=stars'],
      },
    ],
  },
  ...Object.entries(RELEASE).flatMap(([a, vs]) => vs.map((v) => variantSuite(a, v))),
  ...MORE,
  ...Object.entries(RELEASE).flatMap(([a, vs]) => vs.map((v) => variantSuite(a, v, 'en'))),
  ...DEV_VARIANTS.map(([a, v]) => variantSuite(a, v, 'dev')),
];
