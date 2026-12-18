import { useState } from 'react';
import { Color, DoubleSide, MeshBasicMaterial, MeshLambertMaterial } from 'three';
import { FLAT_KEYS, LIT_KEYS, PALETTES } from './palette.js';
import { useAppStore } from '../../store/useAppStore.js';
import { MapThemeContext } from './useMapTheme.js';

function createMaterials(palette) {
  const materials = {};
  for (const key of FLAT_KEYS) {
    // Ground layers are painted in `renderOrder` sequence without touching the depth buffer:
    // that removes z-fighting for good, whatever the camera distance.
    materials[key] = new MeshBasicMaterial({
      color: new Color(palette[key]),
      depthWrite: false,
      depthTest: false,
      side: DoubleSide,
    });
  }
  for (const key of LIT_KEYS) {
    materials[key] = new MeshLambertMaterial({
      color: new Color(palette[key]),
      flatShading: true,
      emissive: new Color(palette[key]),
      emissiveIntensity: palette.emissiveStrength,
    });
  }
  return materials;
}

/**
 * Owns the shared materials of the whole map. Blocks read them with `useMapMaterials()`;
 * <MapEnvironment/> animates their colors when the theme (day / night) changes.
 */
export function MapThemeProvider({ children }) {
  const theme = useAppStore((s) => s.theme);
  const [materials] = useState(() => createMaterials(PALETTES[theme]));
  const value = { theme, palette: PALETTES[theme], materials };
  return <MapThemeContext.Provider value={value}>{children}</MapThemeContext.Provider>;
}
