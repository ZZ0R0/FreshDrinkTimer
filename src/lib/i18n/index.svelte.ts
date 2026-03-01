// FreshDrinkTimer — i18n reactive store (Svelte 5 runes)
import type { Translations, LocaleCode } from './types.js';
import en from './en.js';

// All locales are lazy-loaded except English (default)
const localeLoaders: Record<LocaleCode, () => Promise<{ default: Translations }>> = {
  en: () => Promise.resolve({ default: en }),
  fr: () => import('./fr.js'),
  it: () => import('./it.js'),
  es: () => import('./es.js'),
  pt: () => import('./pt.js'),
  de: () => import('./de.js'),
  nl: () => import('./nl.js'),
  zh: () => import('./zh.js'),
  ru: () => import('./ru.js'),
  pl: () => import('./pl.js'),
};

// Reactive state
let currentLocale = $state<LocaleCode>('en');
let translations = $state<Translations>(en);

/** Get a translation by key, with optional placeholder substitution */
function t(key: keyof Translations, params?: Record<string, string | number>): string {
  let text = translations[key] ?? en[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(`{${k}}`, String(v));
    }
  }
  return text;
}

/** Set the active locale (async — loads the locale file) */
async function setLocale(code: LocaleCode): Promise<void> {
  if (code === currentLocale && translations !== en) return;
  try {
    const mod = await localeLoaders[code]();
    translations = mod.default;
    currentLocale = code;
  } catch (e) {
    console.warn(`Failed to load locale "${code}", falling back to English`, e);
    translations = en;
    currentLocale = 'en';
  }
}

/** Detect best locale from browser / system */
function detectLocale(): LocaleCode {
  try {
    const langs = navigator.languages ?? [navigator.language];
    for (const lang of langs) {
      const code = lang.split('-')[0].toLowerCase() as LocaleCode;
      if (code in localeLoaders) return code;
    }
  } catch { /* ignore */ }
  return 'en';
}

export const i18n = {
  get locale() { return currentLocale; },
  get translations() { return translations; },
  t,
  setLocale,
  detectLocale,
};
