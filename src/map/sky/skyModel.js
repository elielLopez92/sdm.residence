import { Color } from 'three';

/**
 * Pure sky model: palette (day | night) + weather → the sky colors.
 *
 * WEATHER-READY: today the app is offline and uses DEFAULT_WEATHER. A future weather-API
 * integration only has to call `useAppStore.getState().setWeather({...})` (and `setTheme` for
 * sunrise / sunset) — the sky, the fog/haze and the stars follow automatically, with the same
 * smooth cross-fade as the day/night switch. Nothing else in the map needs to change.
 *
 *   cloudCover  0 (clear) … 1 (overcast): the sky tends to the palette's grey `skyOvercast`
 */
export const DEFAULT_WEATHER = { cloudCover: 0 };

const mix = (a, b, t) => `#${new Color(a).lerp(new Color(b), t).getHexString()}`;

/** Returns the palette with its sky entries adjusted to the weather (does not mutate). */
export function resolveSkyPalette(palette, weather = DEFAULT_WEATHER) {
  const c = Math.min(1, Math.max(0, weather.cloudCover ?? 0));
  if (c === 0) return palette;
  return {
    ...palette,
    // overcast skies are flatter: the top gets closest to the grey, the horizon keeps some light
    skyZenith: mix(palette.skyZenith, palette.skyOvercast, c * 0.9),
    skyMid: mix(palette.skyMid, palette.skyOvercast, c * 0.95),
    skyHorizon: mix(palette.skyHorizon, palette.skyOvercast, c * 0.7),
    // clouds hide the stars
    starVisibility: palette.starVisibility * (1 - c),
  };
}
