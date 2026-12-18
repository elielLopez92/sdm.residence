import { useCallback } from 'react';
import { useAppStore } from '../store/useAppStore.js';
import es from './es.js';
import en from './en.js';

export const DICTIONARIES = { es, en };
export const LANGUAGES = Object.keys(DICTIONARIES);

const lookup = (dict, key) => key.split('.').reduce((node, part) => node?.[part], dict);

/** Pure translate function (Spanish is the fallback, then the key itself). */
export function translate(lang, key) {
  const value = lookup(DICTIONARIES[lang], key) ?? lookup(DICTIONARIES.es, key);
  return typeof value === 'string' ? value : key;
}

/** `const { t, lang, setLang } = useI18n(); t('nav.home')` */
export function useI18n() {
  const lang = useAppStore((s) => s.lang);
  const setLang = useAppStore((s) => s.setLang);
  const t = useCallback((key) => translate(lang, key), [lang]);
  return { t, lang, setLang };
}
