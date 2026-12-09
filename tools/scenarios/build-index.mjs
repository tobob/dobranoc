#!/usr/bin/env node
/**
 * Validates every content/scenarios/<region>/<animal>.json against docs/scenarios/WORLD.md §4 (+ §5 engine changes)
 * and writes src/story/generated/index.ts with static requires (Metro cannot glob).
 *
 *   node tools/scenarios/build-index.mjs          # validate + write the index (exit 1 when a file fails)
 *   node tools/scenarios/build-index.mjs --check  # validate only, write nothing
 *   node tools/scenarios/build-index.mjs --quiet  # only the summary and errors
 *
 * Errors leave the file OUT of the index (the app never sees a broken file): bad JSON, missing id/region/name/art,
 * no playable variant, malformed lines, a line id or animal id used twice.
 * Warnings keep the file in: a picture that is not in LIBRARY.md (drawn as a soft placeholder), friends that are
 * not written yet, a step with an unknown mechanic (its variant is skipped by the engine), missing params.
 *
 * It also indexes recorded voices: assets/voice/<lang>/<lineId>.m4a (src/story/voice.ts plays them).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { normalize } from './normalize.mjs';
import { ENGINE_PROPS, groupWords, isLine, isObj, LANGS, librarySlugs, linesIn, MECHANICS, REGIONS, ROOT, scenarioFiles, scenarioSlugs } from './lib.mjs';

const args = new Set(process.argv.slice(2));
const OUT_DIR = join(ROOT, 'src/story/generated');
const library = librarySlugs();

const files = scenarioFiles();
const parsed = [];
const report = [];

for (const f of files) {
  const errors = [];
  const warnings = [];
  let sc = null;
  try {
    sc = JSON.parse(readFileSync(f.path, 'utf8'));
  } catch (e) {
    errors.push(`JSON: ${e.message}`);
  }
  if (sc) {
    const base = f.rel.split('/').pop().replace(/\.json$/, '');
    if (!isObj(sc)) errors.push('not an object');
    else {
      if (typeof sc.id !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(sc.id)) errors.push('id: missing or not [a-z0-9-]');
      else if (sc.id !== base) warnings.push(`id "${sc.id}" ≠ file name "${base}"`);
      if (!REGIONS.includes(sc.region)) errors.push(`region "${sc.region}" is not one of ${REGIONS.join(', ')}`);
      else if (!f.dir.startsWith('_') && sc.region !== f.dir) warnings.push(`region "${sc.region}" ≠ folder "${f.dir}"`);
      if (!isObj(sc.name) || typeof sc.name.pl !== 'string' || typeof sc.name.en !== 'string') errors.push('name.pl / name.en missing');
      if (!isObj(sc.art) || typeof sc.art.library !== 'string') errors.push('art.library missing');
      if (sc.friends != null && !Array.isArray(sc.friends)) errors.push('friends: not a list');
      if (sc.facts != null && !Array.isArray(sc.facts)) errors.push('facts: not a list');
      const factIds = new Set((sc.facts ?? []).filter(isObj).map((x) => x.id));
      for (const fa of sc.facts ?? []) if (!isObj(fa) || typeof fa.id !== 'string' || typeof fa.pl !== 'string' || typeof fa.en !== 'string') errors.push(`fact malformed: ${JSON.stringify(fa).slice(0, 80)}`);
      if (!Array.isArray(sc.variants) || !sc.variants.length) errors.push('variants: none');
      else {
        const vids = new Set();
        let playable = 0;
        for (const v of sc.variants) {
          if (!isObj(v) || typeof v.id !== 'string') {
            errors.push('variant without id');
            continue;
          }
          if (vids.has(v.id)) errors.push(`variant id "${v.id}" twice`);
          vids.add(v.id);
          if (!Array.isArray(v.steps) || !v.steps.length) {
            errors.push(`variant ${v.id}: no steps`);
            continue;
          }
          let ok = true;
          v.steps.forEach((st, i) => {
            const where = `${v.id} step ${i + 1}`;
            if (!isObj(st) || typeof st.mechanic !== 'string') {
              errors.push(`${where}: no mechanic`);
              ok = false;
              return;
            }
            if (!MECHANICS.includes(st.mechanic)) {
              warnings.push(`${where}: unknown mechanic "${st.mechanic}" — variant skipped by the engine (needs: ${JSON.stringify(v.needs ?? [])})`);
              ok = false;
            }
            if (st.lines != null && (!Array.isArray(st.lines) || !st.lines.every(isLine))) errors.push(`${where}: lines must be [{id, who, pl, en}]`);
            if (st.fact != null && !factIds.has(st.fact)) warnings.push(`${where}: fact "${st.fact}" not in facts`);
            warnings.push(...paramWarnings(st).map((w) => `${where} (${st.mechanic}): ${w}`));
          });
          if (v.sleep?.lines != null && (!Array.isArray(v.sleep.lines) || !v.sleep.lines.every(isLine))) errors.push(`${v.id}: sleep.lines malformed`);
          if (ok) playable++;
        }
        if (!playable) errors.push('no playable variant');
      }
      for (const l of linesIn(sc)) {
        if (sc.id && !l.id.startsWith(`${sc.id}.`)) warnings.push(`line id "${l.id}" does not start with "${sc.id}."`);
      }
    }
  }
  parsed.push({ f, sc, errors, warnings });
}

// ── across files: animal ids, line ids, friends, pictures ──────────────────────────────────────────────────────
const animalIds = new Map();
const lineIds = new Map();
for (const p of parsed) {
  if (p.errors.length) continue;
  if (animalIds.has(p.sc.id)) p.errors.push(`animal id "${p.sc.id}" already used by ${animalIds.get(p.sc.id)}`);
  else animalIds.set(p.sc.id, p.f.rel);
}
for (const p of parsed) {
  if (p.errors.length) continue;
  const seen = new Set();
  for (const l of linesIn(p.sc)) {
    if (seen.has(l.id)) continue; // the same line object referenced twice in one file is fine (e.g. hint ids)
    seen.add(l.id);
    if (lineIds.has(l.id)) p.errors.push(`line id "${l.id}" already used in ${lineIds.get(l.id)}`);
    else lineIds.set(l.id, p.f.rel);
  }
}
// duplicate line ids inside one file (two different objects with one id)
for (const p of parsed) {
  if (p.errors.length || !p.sc) continue;
  const texts = new Map();
  for (const l of linesIn(p.sc)) {
    const t = `${l.pl}|${l.en}`;
    if (texts.has(l.id) && texts.get(l.id) !== t) p.errors.push(`line id "${l.id}" used for two different lines`);
    texts.set(l.id, t);
  }
}
for (const p of parsed) {
  if (p.errors.length) continue;
  const fr = p.sc.friends ?? [];
  if (fr.length < 2 || fr.length > 4) p.warnings.push(`friends: ${fr.length} (2–4 expected)`);
  const missing = fr.filter((x) => !animalIds.has(x));
  if (missing.length) p.warnings.push(`friends not written yet: ${missing.join(', ')}`);
  const labels = groupWords(p.sc);
  const unknown = [...scenarioSlugs(p.sc)].filter((s) => !library.has(s) && !animalIds.has(s) && !ENGINE_PROPS.has(s) && !labels.has(s));
  if (unknown.length) p.warnings.push(`pictures not in LIBRARY.md (soft placeholder): ${unknown.join(', ')}`);
}

function paramWarnings(st) {
  const p = isObj(st.params) ? st.params : {};
  const w = [];
  const need = (k) => p[k] == null && w.push(`params.${k} missing`);
  switch (st.mechanic) {
    case 'tuck': need('item'); break;
    case 'choose': need('options'); break;
    case 'find': case 'hide': case 'sound': need('options'); need('answer'); break;
    case 'count': need('item'); need('n'); if (p.n != null && (p.n < 1 || p.n > 10)) w.push('n outside 1…10'); break;
    case 'match': case 'memory': need('pairs'); break;
    case 'sort': need('groups'); need('items'); break;
    case 'sequence': need('steps'); break;
    case 'lights': need('n'); break;
  }
  if (Array.isArray(p.options) && p.options.length > 4) w.push(`${p.options.length} options (max 4, the engine shows the first 4)`);
  return w;
}

// ── voices ───────────────────────────────────────────────────────────────────────────────────────────────────
const voices = {};
const VOICE_DIR = join(ROOT, 'assets/voice');
if (existsSync(VOICE_DIR))
  for (const lang of readdirSync(VOICE_DIR).filter((l) => LANGS.includes(l)))
    for (const f of readdirSync(join(VOICE_DIR, lang)).filter((x) => x.endsWith('.m4a')).sort()) (voices[lang] ??= []).push(f.replace(/\.m4a$/, ''));

// ── report ───────────────────────────────────────────────────────────────────────────────────────────────────
let nErr = 0;
let nWarn = 0;
for (const p of parsed) {
  nErr += p.errors.length ? 1 : 0;
  nWarn += p.warnings.length;
  if (p.errors.length || (!args.has('--quiet') && p.warnings.length)) {
    console.log(`${p.errors.length ? '✗' : '·'} ${p.f.rel}`);
    p.errors.forEach((e) => console.log(`    error: ${e}`));
    if (!args.has('--quiet')) p.warnings.forEach((e) => console.log(`    warn:  ${e}`));
  }
  report.push({ file: p.f.rel, ok: !p.errors.length, errors: p.errors, warnings: p.warnings.length });
}
const ok = parsed.filter((p) => !p.errors.length);
const real = ok.filter((p) => !p.f.dir.startsWith('_'));
const variants = real.reduce((n, p) => n + p.sc.variants.length, 0);
console.log(
  `\n${files.length} files: ${ok.length} loaded (${real.length} animals, ${variants} variants; ${ok.length - real.length} engine samples), ` +
    `${nErr} failed, ${nWarn} warnings; ${Object.values(voices).reduce((n, v) => n + v.length, 0)} voice files`,
);

// ── normalise to the engine's canonical shape (WORLD.md §5) ─────────────────────────────────────────────────
const stand = (sc) => {
  if (library.has(sc.art.library)) return sc.art.library;
  const alt = typeof sc.art.stand_in === 'string' ? sc.art.stand_in.trim().split(/[\s(]/)[0] : '';
  return library.has(alt) ? alt : sc.art.library;
};
const animalCtx = new Map(ok.map((p) => [p.sc.id, { pic: stand(p.sc) }]));
const canon = ok.map((p) => {
  const { canon: c, guesses } = normalize(p.sc, { library, animals: animalCtx, stand });
  if (guesses.length && !args.has('--quiet')) {
    console.log(`~ ${p.f.rel}: ${guesses.length} interpreted`);
    guesses.forEach((g) => console.log(`    guess: ${g}`));
  }
  return { p, c, guesses };
});
const nGuess = canon.reduce((n, x) => n + x.guesses.length, 0);
const playable = canon.reduce((n, x) => n + x.c.variants.filter((v) => v.playable).length, 0);
console.log(`normalised: ${playable} playable variants, ${nGuess} interpretations (see "guess:" lines)`);

// ── the release set (content/release-1.0.json, docs/RELEASE-1.0.md): every listed animal and variant must exist, be
// playable, have real art (no stand_in) and no missing pictures (no soft placeholder clouds in a release)
const RELEASE_FILE = join(ROOT, 'content/release-1.0.json');
if (existsSync(RELEASE_FILE)) {
  const rel = [];
  let set = null;
  try {
    set = JSON.parse(readFileSync(RELEASE_FILE, 'utf8'));
  } catch (e) {
    rel.push(`JSON: ${e.message}`);
  }
  const hasMissing = (x) => (Array.isArray(x) ? x.some(hasMissing) : isObj(x) ? x.missing === true || Object.values(x).some(hasMissing) : false);
  let nv = 0;
  for (const [id, vids] of Object.entries(set?.animals ?? {})) {
    const x = canon.find((k) => k.c.id === id);
    if (!x) {
      rel.push(`${id}: no such animal (or its file failed)`);
      continue;
    }
    if (x.p.sc.art?.stand_in) rel.push(`${id}: drawn with a stand-in (art.stand_in), it cannot ship`);
    for (const vid of vids.length ? vids : x.c.variants.map((v) => v.id)) {
      const v = x.c.variants.find((k) => k.id === vid);
      nv++;
      if (!v) rel.push(`${id}.${vid}: no such variant`);
      else if (!v.playable) rel.push(`${id}.${vid}: not playable`);
      else if (hasMissing(v.steps)) rel.push(`${id}.${vid}: uses a picture that is not in the library (placeholder cloud)`);
    }
  }
  if (rel.length) {
    nErr += rel.length;
    console.log('✗ content/release-1.0.json');
    rel.forEach((e) => console.log(`    error: ${e}`));
  } else console.log(`release ${set.version}: ${Object.keys(set.animals).length} animals, ${nv} variants`);
}

if (!args.has('--check')) {
  const SC_DIR = join(OUT_DIR, 'scenarios');
  rmSync(SC_DIR, { recursive: true, force: true });
  mkdirSync(SC_DIR, { recursive: true });
  const pictures = new Set(['owl', 'sheep', 'lamb', 'moon', 'star']);
  const walk = (x) => {
    if (Array.isArray(x)) x.forEach(walk);
    else if (isObj(x)) {
      if (typeof x.slug === 'string' && !x.missing) pictures.add(x.slug);
      Object.values(x).forEach(walk);
    }
  };
  for (const { c } of canon) {
    writeFileSync(join(SC_DIR, `${c.id}.json`), JSON.stringify(c) + '\n');
    pictures.add(c.pic);
    if (c.home) pictures.add(c.home);
    walk(c.variants);
  }
  const catalog = canon.map(({ p, c }) => ({
    id: c.id, region: c.region, name: c.name, pic: c.pic, demo: p.f.dir.startsWith('_'), friends: c.friends, learning: c.learning,
    // stand-in art (art.stand_in): hidden in release builds until the real drawing exists (src/story/release.ts)
    ...(p.sc.art?.stand_in ? { standIn: true } : {}),
    // the mechanics of each variant (the evening's wind-down prefers calm ones later, src/story/evening.ts)
    variants: c.variants.filter((v) => v.playable).map((v) => ({ id: v.id, title: v.title, age: v.age, mech: v.steps.map((s) => s.mechanic) })),
  }));
  const loaders = canon.map(({ c }) => `  ${JSON.stringify(c.id)}: () => require(${JSON.stringify(`./scenarios/${c.id}.json`)}),`).join('\n');
  const rel = (p) => relative(OUT_DIR, p).split('\\').join('/');
  const voiceSrc = Object.entries(voices)
    .map(([lang, ids]) => `  ${lang}: {\n${ids.map((id) => `    ${JSON.stringify(id)}: require(${JSON.stringify(rel(join(VOICE_DIR, lang, `${id}.m4a`)))}),`).join('\n')}\n  },`)
    .join('\n');
  const ts = `// Generated by tools/scenarios/build-index.mjs from content/scenarios — do not edit. Run \`npm run scenarios\`.
import type { CanonScenario, CatalogEntry } from '../types';

/** every loaded animal, light (the full scenario loads on demand) */
export const CATALOG: CatalogEntry[] = ${JSON.stringify(catalog)};

/** the full, normalised scenario of an animal */
export const LOADERS: Record<string, () => CanonScenario> = {
${loaders}
};

/** recorded voices: lang → line id → asset */
export const VOICES: Record<string, Record<string, number>> = {
${voiceSrc}
};

/** the validator's verdict at generation time (failed files are not in CATALOG) */
export const REPORT = ${JSON.stringify({ files: files.length, loaded: ok.length, playable, failed: report.filter((r) => !r.ok).map((r) => ({ file: r.file, errors: r.errors })) })};
`;
  writeFileSync(join(OUT_DIR, 'index.ts'), ts);
  writeFileSync(join(OUT_DIR, 'pictures.json'), JSON.stringify([...pictures].sort(), null, 1) + '\n');
  console.log(`✓ src/story/generated/index.ts (+ ${canon.length} scenarios, ${pictures.size} pictures)`);
}
process.exit(nErr ? 1 : 0);
