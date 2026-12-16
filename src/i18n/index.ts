/**
 * UI strings for the 17 Pastelki languages (same setup as Kolorowanki). The app speaks one of SUPPORTED: the grown-ups'
 * choice (memory settings.lang, src/app/grown-ups.tsx), otherwise the first supported device language
 * (expo-localization), otherwise English. pl and en are the originals, de es fr it pt nl are translated from them; the
 * other nine come later (docs/CONCEPT.md → languages).
 */
import { useLocales, type Locale as DeviceLocale } from 'expo-localization';
import { Platform, Settings } from 'react-native';

import de from './locales/de';
import en from './locales/en';
import es from './locales/es';
import fr from './locales/fr';
import it from './locales/it';
import nl from './locales/nl';
import pl from './locales/pl';
import pt from './locales/pt';
import { useMemory } from '@/story/memory';

import type { Key, Locale } from './types';

export type { Key, Locale };

export const LANGS = ['pl', 'en', 'de', 'es', 'fr', 'it', 'pt', 'nl', 'sv', 'tr', 'ja', 'zh', 'uk', 'cs', 'sk', 'ro', 'hu'] as const;
export type Lang = (typeof LANGS)[number];

/** TODO(17 languages): sv tr ja zh uk cs sk ro hu are still missing (de es fr it pt nl: the languages of Pasujki). */
export const LOCALES: Partial<Record<Lang, Locale>> = { pl, en, de, es, fr, it, pt, nl };

/**
 * The languages every story text carries: scenario lines, facts, names, the engine's lines, learning words, counting
 * words (Texts in src/story/types.ts requires them; tools/scenarios/build-index.mjs validates them). Add a language
 * here only when all of that exists in it — then, with its locale in LOCALES, it shows up in SUPPORTED by itself.
 */
export const STORY_LANGS: readonly Lang[] = ['pl', 'en', 'de', 'es', 'fr', 'it', 'pt', 'nl'];

/** the languages the app speaks end to end (UI + story): what the grown-ups can pick, what the device can get */
export const SUPPORTED: readonly Lang[] = LANGS.filter((l) => LOCALES[l] && STORY_LANGS.includes(l));

export const isLang = (x: string | null | undefined): x is Lang => !!x && (LANGS as readonly string[]).includes(x);
export const isSupported = (x: string | null | undefined): x is Lang => isLang(x) && SUPPORTED.includes(x);

/** a language's own name (Polski, English), from its locale */
export const langName = (lang: Lang) => LOCALES[lang]?.strings['lang.name'] ?? lang;

export function langFromLocales(locales: readonly DeviceLocale[]): Lang {
  for (const l of locales) {
    const code = l.languageCode?.toLowerCase();
    if (isSupported(code)) return code;
  }
  return 'en';
}

/** DEV only: `-dobranocLang pl` (launch argument) forces a language for screenshots */
const DEV_LANG = __DEV__ && Platform.OS === 'ios' ? (Settings.get('dobranocLang') as string | undefined) : undefined;

/** the app's language now: the grown-ups' choice, else (DEV launch argument, else) the device's; re-renders on change */
export function useLang(): Lang {
  const device = langFromLocales(useLocales());
  const chosen = useMemory().settings.lang;
  if (isSupported(chosen)) return chosen;
  return isSupported(DEV_LANG) ? DEV_LANG : device;
}

export type Vars = Record<string, string | number>;

export function translate(lang: Lang, key: Key, vars?: Vars): string {
  const raw = LOCALES[lang]?.strings[key] ?? en.strings[key];
  return raw.replace(/\{(\w+)\}/g, (_, k: string) => String(vars?.[k] ?? ''));
}

export const numberWord = (lang: Lang, n: number) => (LOCALES[lang] ?? en).numbers[n] ?? String(n);

export function useT() {
  const lang = useLang();
  return (key: Key, vars?: Vars) => translate(lang, key, vars);
}
