import { Color } from 'three';
import { describe, expect, it } from 'vitest';
import { PALETTES } from '../materials/palette.js';
import { DEFAULT_WEATHER, resolveSkyPalette } from './skyModel.js';

describe('sky model', () => {
  it('both themes define the sky colors and the star visibility', () => {
    for (const theme of ['day', 'night']) {
      for (const key of ['skyZenith', 'skyMid', 'skyHorizon', 'skyOvercast'])
        expect(PALETTES[theme][key], `${theme} ${key}`).toMatch(/^#[0-9a-f]{6}$/i);
      expect(typeof PALETTES[theme].starVisibility).toBe('number');
    }
    expect(PALETTES.day.starVisibility).toBe(0);
    expect(PALETTES.night.starVisibility).toBeGreaterThan(0);
  });

  it('clear weather leaves the palette untouched', () => {
    expect(resolveSkyPalette(PALETTES.day, DEFAULT_WEATHER)).toBe(PALETTES.day);
  });

  it('overcast moves the sky towards the grey and hides the stars', () => {
    const grey = new Color(PALETTES.night.skyOvercast);
    const dist = (hex) => {
      const c = new Color(hex);
      return Math.hypot(c.r - grey.r, c.g - grey.g, c.b - grey.b);
    };
    const cloudy = resolveSkyPalette(PALETTES.night, { cloudCover: 1 });
    expect(dist(cloudy.skyZenith)).toBeLessThan(dist(PALETTES.night.skyZenith));
    expect(cloudy.starVisibility).toBe(0);
    const half = resolveSkyPalette(PALETTES.night, { cloudCover: 0.5 });
    expect(half.starVisibility).toBeCloseTo(0.5);
  });

  it('cloudCover is clamped to 0…1', () => {
    expect(resolveSkyPalette(PALETTES.day, { cloudCover: 7 }).skyHorizon).toBe(
      resolveSkyPalette(PALETTES.day, { cloudCover: 1 }).skyHorizon,
    );
  });

  it('the horizon is the lightest stop in the day sky (haze), the zenith the darkest', () => {
    const l = (hex) => new Color(hex).getHSL({}).l;
    expect(l(PALETTES.day.skyHorizon)).toBeGreaterThan(l(PALETTES.day.skyMid));
    expect(l(PALETTES.day.skyMid)).toBeGreaterThan(l(PALETTES.day.skyZenith));
  });
});
