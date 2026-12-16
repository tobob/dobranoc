/**
 * Texts in the child's language. Scenario texts of the release set carry STORY_LANGS (src/i18n); a missing language falls back to English, Polish falls back to nothing else.
 */
import type { Lang } from '@/i18n';

import { COUNT, LINES } from './engine-i18n';

import type { CanonLine, Gender, Texts } from './types';

export function tx(t: Partial<Texts> | undefined | null, lang: Lang): string {
  if (!t) return '';
  return t[lang] ?? (lang === 'pl' ? t.pl : t.en) ?? t.en ?? t.pl ?? '';
}

/** the engine's own lines (ids = recording names, docs/CONCEPT.md §3; SZKIC for Bob like everything else) */
const L = (id: string, who: string, pl: string, en: string): CanonLine => ({ ...LINES[id], id, who, pl, en });
export const ENGINE_LINES = {
  hello: L('sowa.hello', 'owl', 'Uuu-hu! Dobry wieczór!', 'Hoo-hoo! Good evening!'),
  sunset: L('sowa.sunset', 'owl', 'Słońce idzie spać. Zwierzątka też są śpiące.', 'The sun is going to bed. The animals are sleepy too.'),
  help: L('sowa.help', 'owl', 'Komu dziś pomożemy zasnąć?', 'Who shall we help to sleep tonight?'),
  next: L('sowa.next', 'owl', 'Kto jeszcze jest śpiący?', 'Who else is sleepy?'),
  friends: L('sowa.friends', 'owl', 'Przyjaciele też są śpiący…', 'Some friends are sleepy too…'),
  another: L('hint.another', 'owl', 'Hmm… może inny?', 'Hmm… maybe another one?'),
  look: L('hint.look', 'owl', 'Popatrz, coś tu świeci.', 'Look, something is glowing.'),
  yes: L('hint.yes', 'owl', 'Tak!', 'Yes!'),
  sheep: L('edyta.count', 'edyta', 'Policzymy owieczki?', 'Shall we count the sheep?'),
  stars: L('sowa.stars', 'owl', 'Dotknij gwiazdek. Zagrają kołysankę.', "Touch the stars. They'll play a lullaby."),
  wing: L('sowa.wing', 'owl', 'Dotknij mojego skrzydła. Pomacham ci na dobranoc.', "Touch my wing. I'll wave goodnight to you."),
  wave: L('sowa.wave', 'owl', 'Uu-hu! Pa, pa.', 'Hoo-hoo! Bye-bye.'),
  wingWhere: L('sowa.wing.where', 'owl', 'Skrzydło mam z boku.', 'My wing is at my side.'),
  watch: L('sowa.watch', 'owl', 'Popilnuję lasu. Możesz spać spokojnie.', "I'll watch over the forest. You can sleep tight."),
  star: L('sowa.star', 'owl', 'Zapalmy gwiazdkę na dobranoc.', "Let's light a star for goodnight."),
  // the same ritual underwater, where no star shines: a glowing jellyfish (the sea's stories)
  glow: L('sowa.glow', 'owl', 'Niech meduza zaświeci na dobranoc.', "Let's make the jellyfish glow for goodnight."),
  end: L('sowa.end', 'owl', 'Dobranoc. Kolorowych snów.', 'Goodnight. Sweet dreams.'),
  shh: L('sowa.shh', 'owl', 'Ćśś… Wszyscy już śpią.', "Shh… Everyone's asleep."),
} as const;

/** a fact as the owl tells it (the fact id is its recording name) */
export const factLine = (f: { id: string } & Texts): CanonLine => ({ ...f, who: 'owl' });

const PL_NUM: Record<Gender, string[]> = {
  m: ['zero', 'jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć'],
  f: ['zero', 'jedna', 'dwie', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć'],
  n: ['zero', 'jedno', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć'],
};
const EN_NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

/** a counting word as a line (`count.<gender>.<n>`, recorded once per language) */
export function countLine(n: number, g: Gender): CanonLine {
  const more = Object.fromEntries(Object.entries(COUNT).map(([lang, words]) => [lang, `${words[n] ?? n}…`]));
  return { ...more, id: `count.${g}.${n}`, who: 'owl', pl: `${PL_NUM[g][n] ?? n}…`, en: `${EN_NUM[n] ?? n}…` };
}
