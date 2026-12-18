import { Color } from 'three';
import { FLAT_KEYS, LIT_KEYS } from './palette.js';

export const COLOR_KEYS = [...FLAT_KEYS, ...LIT_KEYS];
const SCENE_COLOR_KEYS = [
  'sunColor',
  'ambientColor',
  'hemiSky',
  'hemiGround',
  'skyZenith',
  'skyMid',
  'skyHorizon',
];
export const SCENE_NUMBER_KEYS = [
  'sunIntensity',
  'ambientIntensity',
  'hemiIntensity',
  'emissiveStrength',
  'starVisibility',
];

/** Palette (hex strings) → { colors: {key: Color}, numbers: {key: number} } */
export function snapshotTheme(palette) {
  return {
    colors: Object.fromEntries(
      [...COLOR_KEYS, ...SCENE_COLOR_KEYS].map((k) => [k, new Color(palette[k])]),
    ),
    numbers: Object.fromEntries(SCENE_NUMBER_KEYS.map((k) => [k, palette[k]])),
  };
}

export function cloneSnapshot(s) {
  return {
    colors: Object.fromEntries(Object.entries(s.colors).map(([k, c]) => [k, c.clone()])),
    numbers: { ...s.numbers },
  };
}

/** Interpolates two snapshots (t in 0..1). */
export function blendSnapshots(from, to, t) {
  const colors = {};
  for (const key of Object.keys(to.colors))
    colors[key] = new Color().lerpColors(from.colors[key], to.colors[key], t);
  const numbers = {};
  for (const key of SCENE_NUMBER_KEYS)
    numbers[key] = from.numbers[key] + (to.numbers[key] - from.numbers[key]) * t;
  return { colors, numbers };
}

/** Writes a snapshot into the shared materials, lights, sky, fog and scene background. */
export function applySnapshot(state, { materials, sun, ambient, hemi, scene, sky }) {
  for (const key of COLOR_KEYS) {
    const material = materials[key];
    material.color.copy(state.colors[key]);
    if (LIT_KEYS.includes(key)) {
      // emissive = color × strength → a soft "lit windows / moonlight" glow at night
      material.emissive.copy(state.colors[key]);
      material.emissiveIntensity = state.numbers.emissiveStrength;
    }
  }
  if (sun) {
    sun.color.copy(state.colors.sunColor);
    sun.intensity = state.numbers.sunIntensity;
  }
  if (ambient) {
    ambient.color.copy(state.colors.ambientColor);
    ambient.intensity = state.numbers.ambientIntensity;
  }
  if (hemi) {
    hemi.color.copy(state.colors.hemiSky);
    hemi.groundColor.copy(state.colors.hemiGround);
    hemi.intensity = state.numbers.hemiIntensity;
  }
  if (sky) {
    sky.uZenith.value.copy(state.colors.skyZenith);
    sky.uMid.value.copy(state.colors.skyMid);
    sky.uHorizon.value.copy(state.colors.skyHorizon);
    sky.uStars.value = state.numbers.starVisibility;
  }
  if (scene) {
    // the fog is the sky's horizon haze: distant ground and ocean melt into the sky
    if (scene.fog) scene.fog.color.copy(state.colors.skyHorizon);
    scene.background = state.colors.skyHorizon;
  }
}
