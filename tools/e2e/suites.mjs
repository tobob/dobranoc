/**
 * Headless e2e suites (docs/E2E.md): each one launches the DEV build in the simulator with launch arguments and
 * follows the probe history the app writes (src/story/e2e.ts, `dobranoc.e2e.log`). No UI driver is needed: the
 * DEV autoplay plays the mechanics (including one gentle wrong try where a mechanic has wrong answers).
 *
 *   { id, title, timeout (s), launches: [{ args, expect: [regex…], forbid?: [regex…] }] }
 *
 * `expect` regexes must match probe lines in this order (a line looks like `phase=story story=edyta.blanket done=0/2`).
 * Every launch also fails on `errors=[1-9]` (a console.error or an uncaught error). Launches after the first keep the
 * app's memory (no `-dobranocReset`) unless their args say otherwise.
 */
import { readFileSync } from 'node:fs';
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

/** one release story, auto-played to its end (E2E-VAR-*) */
function variantSuite(animal, variant) {
  const steps = storySteps(animal, variant);
  return {
    id: `var-${animal}.${variant}`,
    title: `${animal}.${variant} played to the end (${steps.join(' → ')})`,
    timeout: 150,
    launches: [
      {
        args: { dobranocReset: '1', dobranocAnimal: animal, dobranocVariant: variant },
        expect: [
          `story=${esc(animal)}\\.${esc(variant)}`,
          ...steps.map((m, i) => `step=${i + 1}:${m}`),
          'stage=sleep',
          'stage=beat',
          'stage=finished',
          // the sleepy animal recommends its friends
          `phase=choose .*by=${esc(animal)}|by=${esc(animal)}`,
        ],
      },
    ],
  };
}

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
    title: 'a whole short evening, auto-played: 2 animals → sheep (3 lambs) → goodnight sky dims (E2E-EVE-01, E2E-END-01, E2E-GN-01)',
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
        ],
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
];
