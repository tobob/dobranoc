/**
 * What a picture is called, in the child's language: the accessibility label of the story cards (Google Play test
 * feedback, 2026-12-17: a screen reader and uiautomator found the cards without names). An option's own label first,
 * then the animal's name, the engine prop's name, the library picture's name (src/story/generated PICTURE_NAMES,
 * from docs/scenarios/LIBRARY.md + content/picture-names.json), and the slug as the last resort.
 */
import { translate, type Key, type Lang } from '@/i18n';

import { CATALOG, PICTURE_NAMES } from './generated';
import { tx } from './text';
import type { Pic, Texts } from './types';

const ANIMAL_NAMES = new Map(CATALOG.map((c) => [c.id, c.name]));

export function picName(pic: Pic, lang: Lang): string {
  const own = tx(pic.label, lang);
  if (own) return own;
  if (pic.animal) {
    const n = tx(ANIMAL_NAMES.get(pic.animal), lang);
    if (n) return n;
  }
  if (pic.prop) return translate(lang, `a11y.prop.${pic.prop}` as Key);
  const slug = pic.slug ?? pic.key;
  const n = tx(PICTURE_NAMES[slug] as Partial<Texts> | undefined, lang) || tx(PICTURE_NAMES[pic.key] as Partial<Texts> | undefined, lang);
  return n || slug.replace(/-/g, ' ');
}
