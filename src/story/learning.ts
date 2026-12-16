/** The scenario `learning` tags in words for the grown-ups (tags differ a little between regions: synonyms merged). */
import type { Lang } from '@/i18n';

import { LEARNING } from './engine-i18n';

const SAME: Record<string, string> = {
  size: 'sizes', sequences: 'sequence', 'day and night': 'day-night', night: 'day-night', 'mother-baby': 'family', 'mothers and babies': 'family',
  observation: 'observing', spotting: 'observing', listening: 'sounds', slow: 'slow-fast', matching: 'memory', 'warm-cold': 'temperature', warmth: 'temperature',
};
const WORDS: Record<string, [string, string]> = {
  counting: ['liczenie', 'counting'], animals: ['zwierzęta', 'animals'], sounds: ['dźwięki zwierząt', 'animal sounds'], colors: ['kolory', 'colours'],
  winter: ['zima', 'winter'], family: ['mamy i maluchy', 'mothers and babies'], food: ['co jedzą zwierzęta', 'what animals eat'], seasons: ['pory roku', 'seasons'],
  sorting: ['sortowanie', 'sorting'], observing: ['spostrzegawczość', 'observing'], tracks: ['ślady', 'tracks'], sizes: ['duże i małe', 'big and small'],
  homes: ['domki zwierząt', 'animal homes'], 'day-night': ['dzień i noc', 'day and night'], sequence: ['kolejność', 'order'], birds: ['ptaki', 'birds'],
  memory: ['pamięć', 'memory'], sleep: ['jak śpią zwierzęta', 'how animals sleep'], shapes: ['kształty', 'shapes'], patterns: ['wzory', 'patterns'],
  friendship: ['przyjaźń', 'friendship'], habitats: ['gdzie mieszkają', 'habitats'], 'life cycle': ['jak rosną', 'how they grow'], nature: ['przyroda', 'nature'],
  trees: ['drzewa', 'trees'], quietness: ['cisza', 'quiet'], 'respect-for-animals': ['szacunek dla zwierząt', 'respect for animals'], water: ['woda', 'water'],
  temperature: ['ciepło i zimno', 'warm and cold'], mountains: ['góry', 'mountains'], balance: ['równowaga', 'balance'], 'black-white': ['czarne i białe', 'black and white'],
  'slow-fast': ['wolno i szybko', 'slow and fast'], history: ['dawno temu', 'long ago'], senses: ['zmysły', 'senses'], logic: ['logiczne myślenie', 'logic'],
};

export function learningWords(tags: string[], lang: Lang): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of tags) {
    const k = SAME[raw] ?? raw;
    if (seen.has(k)) continue;
    seen.add(k);
    const w = WORDS[k];
    out.push(w ? (lang === 'pl' ? w[0] : (LEARNING[k]?.[lang] ?? w[1])) : k.replace(/-/g, ' '));
  }
  return out;
}
