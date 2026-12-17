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

describe('names for screen readers (Google Play test feedback, 2026-12-17: uiautomator saw no app content)', () => {
  const LOCALE_FILES = ['pl', 'en', 'de', 'es', 'fr', 'it', 'pt', 'nl'];
  it('the new labels exist in every UI language', () => {
    const keys = ['a11y.hidden', 'a11y.prop.blanket', 'a11y.prop.star', 'a11y.prop.firefly', 'a11y.prop.window', 'a11y.prop.lantern', 'a11y.valleyAsleep', 'a11y.valleyNew', 'a11y.valleyHint', 'a11y.animal'];
    for (const l of LOCALE_FILES) {
      const src = read(`src/i18n/locales/${l}.ts`);
      for (const k of keys) expect([l, k, new RegExp(`['"]${k.replace(/\./g, '\\.')}['"]: ['"][^'"]{2,}`).test(src)]).toEqual([l, k, true]);
    }
  });
  it('every picture in the stories has a name in every story language', () => {
    const pictures = JSON.parse(read('src/story/generated/pictures.json')) as string[];
    const names = JSON.parse(read('content/picture-names.json')) as Record<string, Record<string, string>>;
    const missing = pictures.filter((s) => ['de', 'es', 'fr', 'it', 'pt', 'nl'].some((l) => !names[s]?.[l]?.trim()));
    expect(missing).toEqual([]);
  });
  it('story cards are named by their picture, and a hiding animal stays a riddle', () => {
    const card = read('src/story/stage/Card.tsx');
    expect(card).toMatch(/accessibilityLabel=\{a11y\}/);
    expect(card).toMatch(/picName\(pic, p\.lang\)/);
    expect(card).toMatch(/'a11y\.hidden'/);
    expect(read('src/story/stage/StoryPlayer.tsx')).toMatch(/testID="stage-animal"[\s\S]{0,200}accessibilityLabel=/);
    expect(read('src/story/stage/Bubble.tsx')).toMatch(/accessibilityLiveRegion="polite"/);
  });
});

describe('far away: every animal in its own habitat (Google Play test feedback, 2026-12-17)', () => {
  const HABITATS = ['savanna', 'eucalyptus', 'bamboo', 'rainforest', 'lagoon', 'prehistoric'];
  const dir = 'content/scenarios/faraway';
  const files = (fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }) as { name: string }[]).map((e) => e.name).filter((n) => n.endsWith('.json'));
  it.each(files)('%s names a known habitat', (f) => {
    const sc = JSON.parse(read(`${dir}/${f}`)) as { habitat?: string };
    expect(HABITATS).toContain(sc.habitat);
  });
  it('the koala is not on the savanna, the lion is', () => {
    expect((JSON.parse(read(`${dir}/koala.json`)) as { habitat: string }).habitat).toBe('eucalyptus');
    expect((JSON.parse(read(`${dir}/lion.json`)) as { habitat: string }).habitat).toBe('savanna');
  });
  it('the app and the generator know the same habitats', () => {
    expect(read('src/feel/Scenery.tsx')).toContain(`HABITATS = [${HABITATS.map((h) => `'${h}'`).join(', ')}]`);
    expect(read('tools/scenarios/lib.mjs')).toContain(`HABITATS = [${HABITATS.map((h) => `'${h}'`).join(', ')}]`);
  });
});

describe('no "who makes this sound?" steps without a sound (Bob, 2026-12-17)', () => {
  it('no scenario step plays an animal sound the app does not have', () => {
    const dirs = (fs.readdirSync(path.join(ROOT, 'content/scenarios'), { withFileTypes: true }) as { name: string; isDirectory(): boolean }[]).filter((e) => e.isDirectory());
    const bad: string[] = [];
    for (const d of dirs)
      for (const f of (fs.readdirSync(path.join(ROOT, 'content/scenarios', d.name), { withFileTypes: true }) as { name: string }[]).map((e) => e.name).filter((n) => n.endsWith('.json'))) {
        const sc = JSON.parse(read(`content/scenarios/${d.name}/${f}`)) as { variants: { id: string; steps: { mechanic: string }[]; needs?: string[] }[] };
        for (const v of sc.variants) {
          if (v.steps.some((s) => s.mechanic === 'sound') || (v.needs ?? []).some((n) => n.startsWith('sound:'))) bad.push(`${f}:${v.id}`);
          if (v.steps.length < 2) bad.push(`${f}:${v.id} (fewer than 2 steps)`);
        }
      }
    expect(bad).toEqual([]);
  });
});
