/// <reference types="jest" />
/**
 * Accessibility, statically: docs/E2E.md E2E-A11Y-01 (Reduce Motion is honoured by the moving parts) and the labels
 * behind E2E-A11Y-02/03 (every touchable has a role and a name; the names exist in every UI language).
 */
import en from '@/i18n/locales/en';
import pl from '@/i18n/locales/pl';

const fs = require('fs') as { readFileSync(p: string, enc: 'utf8'): string; readdirSync(p: string, o: { withFileTypes: true }): { name: string; isDirectory(): boolean }[] };
const path = require('path') as { join(...a: string[]): string; resolve(...a: string[]): string };
declare const __dirname: string;
const ROOT = path.resolve(__dirname, '../..');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8');
/** every file under a folder (paths relative to the app root) */
const walk = (dir: string): string[] =>
  fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));

/** every `<Tag …>` opening tag in a source (brace-aware, so `=>` and `{a > b}` inside props do not end it) */
function tags(src: string, tag: string): { at: number; text: string; body: string }[] {
  const out: { at: number; text: string; body: string }[] = [];
  let i = 0;
  while ((i = src.indexOf(`<${tag}`, i)) >= 0) {
    if (/\w/.test(src[i + tag.length + 1] ?? '')) {
      i++;
      continue;
    }
    let depth = 0;
    let j = i + tag.length + 1;
    for (; j < src.length; j++) {
      const c = src[j];
      if (c === '{') depth++;
      else if (c === '}') depth--;
      else if (c === '>' && depth === 0) break;
    }
    const text = src.slice(i, j + 1);
    const close = text.endsWith('/>') ? j + 1 : src.indexOf(`</${tag}>`, j);
    out.push({ at: src.slice(0, i).split('\n').length, text, body: src.slice(j + 1, Math.max(j + 1, close)) });
    i = j;
  }
  return out;
}

const TOUCHABLE_FILES = [
  'src/app/grown-ups.tsx',
  'src/components/parental-gate.tsx',
  'src/story/SowaScene.tsx',
  'src/story/ValleyScreen.tsx',
  'src/story/EveningScreen.tsx',
  'src/story/mechanics/FenceCount.tsx',
  'src/story/stage/Card.tsx',
];

describe('every touchable has a role and a name (E2E-A11Y-02, -03)', () => {
  it.each(TOUCHABLE_FILES)('%s', (f) => {
    const src = read(f);
    const ps = tags(src, 'Pressable');
    expect(ps.length).toBeGreaterThan(0);
    const bad = ps
      .filter((p) => !/accessible=\{false\}/.test(p.text))
      .filter((p) => !/accessibilityRole=/.test(p.text) || !(/accessibilityLabel=/.test(p.text) || /<(AppText|Text)\b/.test(p.body)))
      .map((p) => `${f}:${p.at}`);
    expect(bad).toEqual([]);
  });
  it('the gesture areas of the mechanics (stroke, touch, lights) are named buttons', () => {
    for (const f of ['src/story/mechanics/Stroke.tsx', 'src/story/mechanics/Touch.tsx', 'src/story/mechanics/Lights.tsx']) {
      const src = read(f);
      expect(src).toMatch(/testID="mech-\w+" accessibilityRole="button" accessibilityLabel=/);
    }
  });
  it('the owl, the grown-ups corner and the valley have names in every UI language', () => {
    for (const k of ['a11y.owl', 'a11y.grownups', 'a11y.valley', 'sowa.wakeHint', 'grownups.back', 'gate.cancel', 'gate.holdButton'] as const) {
      for (const loc of [pl, en]) expect((loc.strings[k] ?? '').trim().length).toBeGreaterThan(1);
    }
  });
});

describe('Reduce Motion is honoured (E2E-A11Y-01, code)', () => {
  it.each([
    ['src/feel/tilt.tsx', 'the tilt parallax'],
    ['src/feel/GoodnightSky.tsx', 'the goodnight sky'],
    ['src/story/mechanics/Sway.tsx', 'the swaying sky things'],
    ['src/story/stage/StoryAnimal.tsx', 'the animal on stage'],
  ])('%s (%s) reads useReducedMotion', (f) => {
    expect(read(f)).toMatch(/const reduced = useReducedMotion\(\);/);
  });
  it('the tilt follows Reduce Motion until the grown-ups choose, and their switch wins', () => {
    expect(read('src/feel/tilt.tsx')).toMatch(/const on = \(mem\.settings\.tilt \?\? !reduced\) && active/);
    expect(read('src/app/grown-ups.tsx')).toMatch(/const tiltOn = mem\.settings\.tilt \?\? !reducedMotion/);
  });

  it('Reduce Motion never collapses the goodnight timeline (every with… helper comes from engine/anim)', () => {
    // Reanimated's default ReduceMotion.System ends withTiming/withDelay at once → the screen was dark from the start
    expect(read('src/engine/anim.ts')).toMatch(/ReduceMotion\.Never/);
    const offenders = walk('src').filter((f) => /\.tsx?$/.test(f) && f !== 'src/engine/anim.ts').filter((f) =>
      /import[^;]*\bwith(Timing|Delay|Spring|Repeat|Sequence)\b[^;]*from 'react-native-reanimated'/.test(read(f)));
    expect(offenders).toEqual([]);
  });
});
