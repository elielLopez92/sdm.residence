import { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PALETTES } from './palette.js';
import { useAppStore } from '../../store/useAppStore.js';
import { SkyDome } from '../sky/SkyDome.jsx';
import { createSkyUniforms } from '../sky/skyUniforms.js';
import { resolveSkyPalette } from '../sky/skyModel.js';
import { useMapMaterials, useMapTheme } from './useMapTheme.js';
import { applySnapshot, blendSnapshots, cloneSnapshot, snapshotTheme } from './themeTween.js';

const DURATION_MS = 450;

/**
 * Lights, fog, background and the day/night cross-fade.
 * The cross-fade only touches ~30 shared materials, so it stays cheap on mobile GPUs.
 */
export function MapEnvironment() {
  const { theme } = useMapTheme();
  const materials = useMapMaterials();
  const invalidate = useThree((s) => s.invalidate);
  const scene = useThree((s) => s.scene);
  const weather = useAppStore((s) => s.weather);
  const [skyUniforms] = useState(() =>
    createSkyUniforms(resolveSkyPalette(PALETTES[theme], weather)),
  );

  const sun = useRef(null);
  const ambient = useRef(null);
  const hemi = useRef(null);
  const shown = useRef(null); // snapshot currently displayed
  const tween = useRef(null);

  // Runs on mount and on every theme change.
  useEffect(() => {
    const to = snapshotTheme(resolveSkyPalette(PALETTES[theme], weather));
    const targets = {
      materials,
      scene,
      sun: sun.current,
      ambient: ambient.current,
      hemi: hemi.current,
      sky: skyUniforms,
    };
    if (!shown.current) {
      shown.current = to;
      applySnapshot(to, targets);
    } else {
      tween.current = { from: cloneSnapshot(shown.current), to, t0: performance.now() };
    }
    invalidate();
  }, [theme, weather, materials, scene, skyUniforms, invalidate]);

  useFrame(() => {
    const tw = tween.current;
    if (!tw) return;
    const k = Math.min(1, (performance.now() - tw.t0) / DURATION_MS);
    const eased = k * k * (3 - 2 * k);
    shown.current = blendSnapshots(tw.from, tw.to, eased);
    applySnapshot(shown.current, {
      materials,
      scene,
      sun: sun.current,
      ambient: ambient.current,
      hemi: hemi.current,
      sky: skyUniforms,
    });
    if (k >= 1) tween.current = null;
    invalidate();
  });

  return (
    <>
      <fog attach="fog" args={[PALETTES[theme].skyHorizon, 400, 3000]} />
      <SkyDome uniforms={skyUniforms} />
      <ambientLight ref={ambient} />
      <hemisphereLight ref={hemi} />
      <directionalLight ref={sun} position={[-180, 320, 140]} />
    </>
  );
}
