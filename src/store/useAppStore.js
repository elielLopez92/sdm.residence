import { create } from 'zustand';

import { DEFAULT_WEATHER } from '../map/sky/skyModel.js';

const STORAGE_KEY = 'bm-residence-prefs';

function readPrefs() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {};
  }
}

function writePrefs(prefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    /* storage unavailable (private mode, blocked...) — preferences just won't persist */
  }
}

const systemTheme = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches
    ? 'night'
    : 'day';

const systemLang = () =>
  typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('en')
    ? 'en'
    : 'es';

const saved = readPrefs();

/**
 * Global UI state (small on purpose).
 *  - theme: 'day' | 'night'
 *  - lang: 'es' | 'en'
 *  - viewMode: '3d' | '2d'
 *  - weather: { cloudCover } — drives the sky; today a constant, later fed by a weather API
 *  - selection: { kind: 'house' | 'poi', id } | null
 */
export const useAppStore = create((set, get) => ({
  theme: saved.theme ?? systemTheme(),
  lang: saved.lang ?? systemLang(),
  viewMode: '3d',
  weather: DEFAULT_WEATHER,
  selection: null,

  setTheme: (theme) => {
    set({ theme });
    writePrefs({ ...readPrefs(), theme });
  },
  toggleTheme: () => get().setTheme(get().theme === 'day' ? 'night' : 'day'),

  setLang: (lang) => {
    set({ lang });
    writePrefs({ ...readPrefs(), lang });
  },
  toggleLang: () => get().setLang(get().lang === 'es' ? 'en' : 'es'),

  setWeather: (weather) => set({ weather: { ...get().weather, ...weather } }),

  setViewMode: (viewMode) => set({ viewMode }),
  toggleViewMode: () => set({ viewMode: get().viewMode === '3d' ? '2d' : '3d' }),

  select: (selection) => set({ selection }),
  clearSelection: () => set({ selection: null }),
}));
