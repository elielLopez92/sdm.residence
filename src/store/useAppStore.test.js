import { beforeEach, describe, expect, it } from 'vitest';
import { useAppStore } from './useAppStore.js';

describe('app store', () => {
  beforeEach(() => {
    useAppStore.setState({ theme: 'day', lang: 'es', viewMode: '3d', selection: null });
  });

  it('toggles theme and persists it', () => {
    useAppStore.getState().toggleTheme();
    expect(useAppStore.getState().theme).toBe('night');
    expect(JSON.parse(localStorage.getItem('bm-residence-prefs')).theme).toBe('night');
  });

  it('toggles language and 2D/3D', () => {
    useAppStore.getState().toggleLang();
    expect(useAppStore.getState().lang).toBe('en');
    useAppStore.getState().toggleViewMode();
    expect(useAppStore.getState().viewMode).toBe('2d');
  });

  it('selects and clears', () => {
    useAppStore.getState().select({ kind: 'house', id: 'x' });
    expect(useAppStore.getState().selection).toEqual({ kind: 'house', id: 'x' });
    useAppStore.getState().clearSelection();
    expect(useAppStore.getState().selection).toBeNull();
  });
});
