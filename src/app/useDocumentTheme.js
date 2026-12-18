import { useEffect } from 'react';
import { useAppStore } from '../store/useAppStore.js';

/** Mirrors theme + language on <html> (CSS variables, a11y, browser chrome color). */
export function useDocumentTheme() {
  const theme = useAppStore((s) => s.theme);
  const lang = useAppStore((s) => s.lang);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme === 'night' ? 'dark' : 'light';
    root.lang = lang;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'night' ? '#1b1f2b' : '#f3f2ee');
  }, [theme, lang]);
}
