#!/usr/bin/env node
/**
 * Keep the bundled Pastelki pictures at the library's newest APPROVED version.
 *
 *   npm run sync-art -- --dry   # list bundled pictures older than the library's approved version (changes nothing)
 *   npm run sync-art            # copy the newer approved SVGs into tools/art/src, bump versions.json, regenerate rigs
 *   ... --refresh               # first rsync the published library into ~/.cache/pastelki-library (read-only, ssh janusz)
 *
 * Source = the library's PUBLISHED files only (janusz:/srv/pastelki/data/public, i.e. approved versions; pending
 * proposals never appear there), mirrored in PASTELKI_LIBRARY or ~/.cache/pastelki-library as <slug>/<slug>-v<n>.svg.
 * No requests to pastelki.club (the Mac shares Bob's IP; see README "Art").
 * A local file NEWER than the library (e.g. a proposal waiting for Bob, put here for testing) is never downgraded;
 * it is listed as "ahead" so nobody forgets it is not approved yet.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(ROOT, 'tools/art/src');
const VERSIONS = join(SRC, 'versions.json');
const CACHE = process.env.PASTELKI_LIBRARY ?? join(homedir(), '.cache/pastelki-library');
const dry = process.argv.includes('--dry');

if (process.argv.includes('--refresh')) {
  execFileSync('rsync', ['-a', "--include=*/", '--include=*.svg', '--exclude=*', 'janusz:/srv/pastelki/data/public/', `${CACHE}/`], { stdio: 'inherit' });
}
if (!existsSync(CACHE)) {
  console.error(`no library mirror at ${CACHE} — run with --refresh (needs ssh janusz)`);
  process.exit(2);
}
const ageH = (Date.now() - statSync(CACHE).mtimeMs) / 3.6e6;

const published = (slug) => {
  const dir = join(CACHE, slug);
  if (!existsSync(dir)) return 0;
  return Math.max(0, ...readdirSync(dir).map((f) => Number(new RegExp(`^${slug}-v(\\d+)\\.svg$`).exec(f)?.[1] ?? 0)));
};

const versions = JSON.parse(readFileSync(VERSIONS, 'utf8'));
const older = [], ahead = [], missing = [];
for (const [slug, mine] of Object.entries(versions)) {
  const theirs = published(slug);
  if (!theirs) missing.push(slug);
  else if (theirs > mine) older.push([slug, mine, theirs]);
  else if (theirs < mine) ahead.push([slug, mine, theirs]);
}

console.log(`library mirror: ${CACHE} (updated ${ageH.toFixed(1)} h ago${ageH > 24 ? ' — consider --refresh' : ''})`);
console.log(older.length ? `older than the library (${older.length}): ${older.map(([s, a, b]) => `${s} v${a}→v${b}`).join(', ')}` : 'all bundled pictures are at the approved version');
if (ahead.length) console.log(`ahead of the library, NOT approved yet (${ahead.length}): ${ahead.map(([s, a, b]) => `${s} v${a} (approved v${b})`).join(', ')}`);
if (missing.length) console.log(`not in the mirror (${missing.length}): ${missing.join(', ')}`);
if (dry || !older.length) process.exit(0);

for (const [slug, , theirs] of older) {
  copyFileSync(join(CACHE, slug, `${slug}-v${theirs}.svg`), join(SRC, `${slug}.svg`));
  versions[slug] = theirs;
}
writeFileSync(VERSIONS, JSON.stringify(versions, null, 1) + '\n');
execFileSync('node', [join(ROOT, 'tools/art/rig.mjs')], { stdio: 'inherit' });
console.log(`synced ${older.length} picture(s); run npm run check, then commit tools/art/src and src/art`);
