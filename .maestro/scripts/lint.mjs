// Static checks the Maestro parser does not do (run by check-syntax.sh, from the app folder):
//  - runFlow `file:` / runScript paths exist (relative to the file that uses them)
//  - every `id:` selector names a testID the app has (src/**) or a probe field (src/story/E2EProbe.tsx); regex ids must match at least one
//  - ${VAR} used in a subflow without a default (`${VAR || ..}`) is passed by every caller via env (checked by name only)
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(join(process.cwd(), 'package.json'));
const yaml = require('js-yaml');

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const flows = walk('.maestro/flows').concat(walk('.maestro/subflows')).filter((f) => f.endsWith('.yaml'));

// ── the app's testIDs ────────────────────────────────────────────────────────────────────────────────────────────
const patterns = []; // regexes (a template `card-${x}` becomes /^card-.+$/)
for (const f of walk('src').filter((f) => /\.tsx?$/.test(f))) {
  const s = readFileSync(f, 'utf8');
  for (const m of s.matchAll(/testID=(?:"([^"]+)"|\{`([^`]+)`\}|\{([^}]+)\})/g)) {
    if (m[1]) patterns.push(new RegExp('^' + m[1].replace(/[.*+?^$()|[\]\\]/g, '\\$&') + '$'));
    else if (m[2]) patterns.push(new RegExp('^' + m[2].split(/\$\{[^}]*\}/).map((p) => p.replace(/[.*+?^$()|[\]\\]/g, '\\$&')).join('.*') + '$'));
    // {expr}: ids built by a conditional or a default (Card's `p.testID ?? card-<key>`, touch-target / -done): listed by hand below
  }
}
patterns.push(/^card-.+$/);
const probe = readFileSync('src/story/E2EProbe.tsx', 'utf8').match(/FIELDS[^=]*=\s*\[([^\]]+)\]/)?.[1].match(/'([^']+)'/g)?.map((x) => 'e2e-' + x.slice(1, -1)) ?? [];
const extra = ['touch-target', 'touch-target-done', 'light-0', 'light-0-on', 'light-3', 'light-3-on', 'setting-tilt-on', 'setting-lowpower-auto'];
const known = (id) => patterns.some((p) => p.test(id)) || probe.includes(id) || extra.includes(id);
if (!probe.length) throw new Error('could not read the probe fields from src/story/E2EProbe.tsx');
const samples = ['owl', 'grownups-corner', 'valley-button', 'valley-back', 'valley-squirrel', 'card-pink', 'card-bee', 'card-chosen', 'mech-stroke', 'mech-touch', 'mech-lights', 'touch-target', 'touch-target-done', 'fence-lamb', 'light-0', 'light-0-on', 'light-1', 'light-2', 'light-3', 'light-4', 'gate', 'gate-hold', 'gate-question', 'gate-cancel', 'gate-answer-12', 'grownups-screen', 'grownups-close', 'setting-reset', 'setting-music', 'setting-sounds', ...probe];

let bad = 0;
const fail = (f, msg) => { bad++; console.error(`${relative('.', f)}: ${msg}`); };

function visit(node, f, fn) {
  if (Array.isArray(node)) node.forEach((n) => visit(n, f, fn));
  else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) { fn(k, v); visit(v, f, fn); }
  }
}

const callerEnv = new Map(); // subflow path -> Set of env names given by callers
for (const f of flows) {
  const docs = yaml.loadAll(readFileSync(f, 'utf8'));
  const cmds = docs[1] ?? [];
  visit(cmds, f, (k, v) => {
    if (k === 'runFlow' && (typeof v === 'string' || v?.file)) {
      const file = typeof v === 'string' ? v : v.file;
      if (typeof file === 'string') {
        const p = resolve(dirname(f), file);
        if (!existsSync(p)) fail(f, `missing file ${file}`);
        const env = Object.keys(v?.env ?? {});
        if (!callerEnv.has(p)) callerEnv.set(p, []);
        callerEnv.get(p).push({ from: f, env });
      }
    }
    if (k === 'runScript') {
      const file = typeof v === 'string' ? v : v.file;
      if (!existsSync(resolve(dirname(f), file))) fail(f, `missing script ${file}`);
    }
    if (k === 'id' && typeof v === 'string') {
      const id = v.replace(/\$\{[^}]*\}/g, 'X');
      if (/[[\](){}*+?|\\.^$]/.test(id.replace(/\bX\b/g, ''))) {
        let re;
        try { re = new RegExp('^(?:' + id + ')$'); } catch { fail(f, `bad regex id ${v}`); return; }
        if (!samples.some((s) => re.test(s)) && !patterns.some((p) => samples.some((s) => p.test(s) && re.test(s)))) fail(f, `id regex ${v} matches no known testID`);
      } else if (id.includes('X')) {
        const re = new RegExp('^' + id.replace(/X/g, '.+') + '$');
        if (!samples.some((s) => re.test(s)) && !patterns.some((p) => p.source.replace(/[\\^$]/g, '').split('.+')[0] && id.startsWith(p.source.replace(/\\/g, '').replace(/^\^/, '').split('.+')[0]))) fail(f, `id ${v} is not a known testID pattern`);
      } else if (!known(id)) fail(f, `unknown testID ${v}`);
    }
  });
}
// env a subflow needs: ${NAME} (no default) must be passed by every caller
for (const [p, calls] of callerEnv) {
  if (!existsSync(p) || !p.endsWith('.yaml')) continue;
  const src = readFileSync(p, 'utf8');
  const need = new Set([...src.matchAll(/\$\{([A-Z][A-Z0-9_]*)\}/g)].map((m) => m[1]));
  for (const n of need) for (const c of calls) if (!c.env.includes(n)) {
    // a caller that is itself a subflow may pass the variable on from its own env: accept when the caller file mentions ${n}
    if (!readFileSync(c.from, 'utf8').includes('${' + n + '}')) fail(c.from, `${relative('.', p)} needs env ${n}`);
  }
}
if (bad) { console.error(`${bad} problem(s)`); process.exit(1); }
console.log(`lint: ${flows.length} files, ${patterns.length} testID patterns, ${probe.length} probe fields`);
