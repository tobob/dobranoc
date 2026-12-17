/**
 * Shared helpers for the scenario tools (build-index.mjs, tools/art/rig.mjs): reading the content files, the
 * library inventory (docs/scenarios/LIBRARY.md) and the pictures a scenario uses.
 * The rules mirror the runtime normalisers in src/story/params.ts — keep the two in step.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const CONTENT = join(ROOT, 'content/scenarios');

export const REGIONS = ['farm', 'forest', 'meadow', 'winter', 'sea', 'faraway'];
/** far away: the animal's habitat, the background behind it (src/feel/Scenery.tsx HABITATS, keep the two in step) */
export const HABITATS = ['savanna', 'eucalyptus', 'bamboo', 'rainforest', 'lagoon', 'prehistoric'];
export const MECHANICS = ['say', 'tuck', 'choose', 'find', 'count', 'match', 'sort', 'sequence', 'hide', 'sound', 'stroke', 'lights', 'memory', 'touch'];
export const LANGS = ['pl', 'en', 'de', 'es', 'fr', 'it', 'pt', 'nl', 'sv', 'tr', 'ja', 'zh', 'uk', 'cs', 'sk', 'ro', 'hu'];

/** colours an option may name instead of a picture (src/story/params.ts COLORS) */
export const COLOR_WORDS = new Set([
  'pink', 'rose', 'blue', 'yellow', 'green', 'red', 'purple', 'violet', 'orange', 'white', 'brown', 'grey', 'gray', 'black',
  'różowy', 'niebieski', 'żółty', 'zielony', 'czerwony', 'fioletowy', 'pomarańczowy', 'biały', 'brązowy', 'szary', 'czarny',
]);
/** props the engine draws itself (no library picture needed) */
export const ENGINE_PROPS = new Set(['blanket', 'blanket-chosen', 'kocyk', '@choice', 'star', 'gwiazda', 'window', 'okno', 'firefly', 'swietlik', 'świetlik', 'lantern', 'latarenka']);
/** hide `peek` values (a part, not a picture) */
export const PEEKS = new Set(['ears', 'tail', 'shadow', 'head', 'paws', 'legs', 'eyes', 'nose', 'back', 'uszy', 'ogon', 'cień', 'cien']);

/** `touch` parts (src/story/types.ts TOUCH_PARTS) and the words authors may use for them */
export const TOUCH_PARTS = {
  nose: 'nose', nos: 'nose', nosek: 'nose', snout: 'nose', ear: 'ear', ears: 'ear', ucho: 'ear', uszko: 'ear', uszy: 'ear',
  tail: 'tail', ogon: 'tail', ogonek: 'tail', wing: 'wing', wings: 'wing', skrzydlo: 'wing', 'skrzydło': 'wing', skrzydelko: 'wing', 'skrzydełko': 'wing',
  paw: 'paw', paws: 'paw', 'łapka': 'paw', lapka: 'paw', head: 'head', 'głowa': 'head', glowa: 'head', beak: 'beak', 'dziób': 'beak', dziob: 'beak', dziobek: 'beak',
  body: 'body', whole: 'body', brzuszek: 'body',
};

/** Every scenario file: content/scenarios/<dir>/<id>.json (dirs starting with "_" are the engine's samples). */
export function scenarioFiles() {
  if (!existsSync(CONTENT)) return [];
  const out = [];
  for (const dir of readdirSync(CONTENT).sort()) {
    const d = join(CONTENT, dir);
    if (!statSync(d).isDirectory()) continue;
    for (const f of readdirSync(d).sort()) if (f.endsWith('.json')) out.push({ dir, path: join(d, f), rel: relative(ROOT, join(d, f)) });
  }
  return out;
}

/** slug → version from the library inventory (lines like "- hedgehog (jeż / hedgehog) v4") */
export function librarySlugs() {
  const md = readFileSync(join(ROOT, 'docs/scenarios/LIBRARY.md'), 'utf8');
  const out = new Map();
  for (const m of md.matchAll(/^- ([a-z0-9][a-z0-9-]*) \(.*\) v(\d+)\s*$/gm)) out.set(m[1], Number(m[2]));
  return out;
}

export const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
export const isLine = (x) => isObj(x) && typeof x.id === 'string' && typeof x.who === 'string' && typeof x.pl === 'string' && typeof x.en === 'string';

/** every line object anywhere in a value (step lines, option lines, question lines…) */
export function linesIn(x, out = []) {
  if (Array.isArray(x)) x.forEach((v) => linesIn(v, out));
  else if (isObj(x)) {
    if (isLine(x)) out.push(x);
    for (const v of Object.values(x)) if (typeof v === 'object') linesIn(v, out);
  }
  return out;
}

/** the picture an option-like value names (a slug string or an object with slug/art/item), null for colours */
function optionSlug(o) {
  if (typeof o === 'string') return o;
  if (isObj(o)) {
    for (const k of ['slug', 'art', 'item', 'picture', 'animal']) if (typeof o[k] === 'string') return o[k];
  }
  return null;
}

/**
 * The picture names a step's params use (option lists, items, pairs, steps, groups). Colours, engine props and
 * `peek` parts are left out. Names may be library slugs or animal ids (an animal is drawn with its own picture).
 */
export function stepSlugs(step) {
  const p = isObj(step?.params) ? step.params : {};
  const out = [];
  const add = (v) => {
    const s = optionSlug(v);
    if (s && !COLOR_WORDS.has(s.toLowerCase()) && !ENGINE_PROPS.has(s)) out.push(s);
  };
  for (const k of ['item', 'target', 'slug', 'basket', 'home']) if (typeof p[k] === 'string') add(p[k]);
  for (const k of ['options', 'steps', 'items', 'groups', 'cards']) if (Array.isArray(p[k])) p[k].forEach(add);
  if (typeof p.items === 'string') add(p.items);
  if (Array.isArray(p.pairs))
    for (const pr of p.pairs) {
      if (Array.isArray(pr)) pr.forEach(add);
      else if (isObj(pr)) for (const k of ['a', 'b', 'left', 'right', 'from', 'to', 'mama', 'baby']) if (pr[k] != null) add(pr[k]);
      else add(pr);
    }
  return out;
}

/** sort groups written as plain words ("kropki", "w wodzie"): labels, or pictures when the library has them */
export function groupWords(sc) {
  const out = new Set();
  for (const v of Array.isArray(sc?.variants) ? sc.variants : [])
    for (const st of Array.isArray(v?.steps) ? v.steps : [])
      for (const g of Array.isArray(st?.params?.groups) ? st.params.groups : []) if (typeof g === 'string') out.add(g);
  return out;
}

/** every picture a scenario needs: its own, its home and its steps' */
export function scenarioSlugs(sc) {
  const out = new Set();
  if (typeof sc?.art?.library === 'string') out.add(sc.art.library);
  if (typeof sc?.art?.home === 'string') out.add(sc.art.home);
  for (const v of Array.isArray(sc?.variants) ? sc.variants : []) for (const st of Array.isArray(v?.steps) ? v.steps : []) stepSlugs(st).forEach((s) => out.add(s));
  return out;
}
