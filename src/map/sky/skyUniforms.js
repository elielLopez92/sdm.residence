import { Color } from 'three';

/** Creates the uniform set shared between the dome and <MapEnvironment/> (which animates it). */
export function createSkyUniforms(palette) {
  return {
    uZenith: { value: new Color(palette.skyZenith) },
    uMid: { value: new Color(palette.skyMid) },
    uHorizon: { value: new Color(palette.skyHorizon) },
    uStars: { value: palette.starVisibility },
  };
}
