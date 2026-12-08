/**
 * UI strings for the 17 Pastelki languages (same setup as Kolorowanki). The language follows the device
 * (expo-localization), otherwise English. Prototype: only pl and en exist (DRAFTS for Bob); the other 15 fall back to
 * English until the texts are approved and translated (docs/CONCEPT.md → languages). A grown-ups' override and a
 * second language come with the settings screen.
 */
import { useLocales, type Locale as DeviceLocale } from 'expo-localization';
import { Platform, Settings } from 'react-native';

import en from './locales/en';
import pl from './locales/pl';
import type { Key, Locale } from './types';

export type { Key, Locale };

export const LANGS = ['pl', 'en', 'de', 'es', 'fr', 'it', 'pt', 'nl', 'sv', 'tr', 'ja', 'zh', 'uk', 'cs', 'sk', 'ro', 'hu'] as const;
export type Lang = (typeof LANGS)[number];

/** TODO(17 languages): add the other 15 after Bob approves pl+en (auto-gate flow as for the channel). */
export const LOCALES: Partial<Record<Lang, Locale>> = { pl, en };

export const isLang = (x: string | null | undefined): x is Lang => !!x && (LANGS as readonly string[]).includes(x);

export function langFromLocales(locales: readonly DeviceLocale[]): Lang {
  for (const l of locales) {
    const code = l.languageCode?.toLowerCase();
    if (isLang(code)) return code;
  }
  return 'en';
}

/** DEV only: `-dobranocLang pl` (launch argument) forces a language for screenshots */
const DEV_LANG = __DEV__ && Platform.OS === 'ios' ? (Settings.get('dobranocLang') as string | undefined) : undefined;

export function useLang(): Lang {
  const device = langFromLocales(useLocales());
  return isLang(DEV_LANG) ? DEV_LANG : device;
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
