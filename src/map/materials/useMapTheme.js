import { createContext, useContext } from 'react';

export const MapThemeContext = createContext(null);

function useMapThemeContext() {
  const ctx = useContext(MapThemeContext);
  if (!ctx) throw new Error('Map hooks must be used inside <MapThemeProvider>');
  return ctx;
}

/** `{ theme: 'day' | 'night', palette }` */
export function useMapTheme() {
  const { theme, palette } = useMapThemeContext();
  return { theme, palette };
}

/** Shared three.js materials keyed by palette key (`materials.road`, `materials.houseA`, ...). */
export function useMapMaterials() {
  return useMapThemeContext().materials;
}
