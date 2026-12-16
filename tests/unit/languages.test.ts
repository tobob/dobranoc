/// <reference types="jest" />
/** Every language the app offers (STORY_LANGS) carries every text of the release set: interface, stories, engine lines. */
import SET from '../../content/release-1.0.json';
import { COUNT, LEARNING, LINES, REGION_NAMES } from '../../src/story/engine-i18n';
import de from '../../src/i18n/locales/de';
import en from '../../src/i18n/locales/en';
import es from '../../src/i18n/locales/es';
import fr from '../../src/i18n/locales/fr';
import it_ from '../../src/i18n/locales/it';
import nl from '../../src/i18n/locales/nl';
import pt from '../../src/i18n/locales/pt';

// node's fs/path, typed by hand (the app has no @types/node)
const fs = require('fs') as {
  readFileSync(p: string, enc: 'utf8'): string;
  readdirSync(p: string, o: { withFileTypes: true }): { name: string; isDirectory(): boolean }[];
};
const path = require('path') as { join(...a: string[]): string; basename(p: string, ext: string): string };
declare const __dirname: string;

const LOCALES = { de, es, fr, it: it_, pt, nl } as const;
const ADDED = Object.keys(LOCALES) as (keyof typeof LOCALES)[];
const root = path.join(__dirname, '../../content/scenarios');
const files = fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory())
  .flatMap((d) => fs.readdirSync(path.join(root, d.name), { withFileTypes: true }).map((f) => path.join(root, d.name, f.name)));

function texts(x: unknown, out: Record<string, string>[] = []): Record<string, string>[] {
  if (Array.isArray(x)) x.forEach((y) => texts(y, out));
  else if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>;
    if (typeof o.pl === 'string' && typeof o.en === 'string') out.push(o as Record<string, string>);
    Object.values(o).forEach((y) => texts(y, out));
  }
  return out;
}

test('the release stories are translated into every story language', () => {
  const animals = SET.animals as Record<string, string[]>;
  const missing: string[] = [];
  for (const f of files) {
    const id = path.basename(f, '.json');
    if (!animals[id]) continue;
    const sc = JSON.parse(fs.readFileSync(f, 'utf8'));
    const variants = sc.variants.filter((v: { id: string }) => !animals[id]!.length || animals[id]!.includes(v.id));
    for (const t of texts([sc.name, sc.facts ?? [], variants]))
      for (const l of ADDED) if (!t[l]) missing.push(`${id} ${l}: ${t.en}`);
  }
  expect(missing).toEqual([]);
});

test('interface and engine texts exist in every story language', () => {
  for (const l of ADDED) {
    expect(Object.keys(LOCALES[l].strings).sort()).toEqual(Object.keys(en.strings).sort());
    expect(COUNT[l]).toHaveLength(11);
    for (const table of [LINES, REGION_NAMES, LEARNING]) for (const [key, t] of Object.entries(table)) expect([key, !!t[l]]).toEqual([key, true]);
  }
});

test('the app offers exactly these languages', () => {
  const src = fs.readFileSync(path.join(__dirname, '../../src/i18n/index.ts'), 'utf8');
  const list = /STORY_LANGS: readonly Lang\[\] = \[([^\]]*)\]/.exec(src)![1]!.match(/[a-z]{2}/g)!;
  expect(list.sort()).toEqual(['pl', 'en', ...ADDED].sort());
});
