import { useEffect, useMemo } from 'react';
import { createLabelTexture } from '../../core/labelTexture.js';
import { noRaycast } from '../../core/noRaycast.js';
import { useMapData } from '../../data/index.js';
import { useMapTheme } from '../../materials/useMapTheme.js';
import { RENDER_ORDER } from '../../materials/palette.js';
import { useFontReady } from '../../ui/useFontReady.js';
import { computeStreetLabels } from './labels.js';

const LABEL_HEIGHT = 4.2; // meters

/** Street names lying on the ground, only for streets inside the residence. */
export function StreetLabels() {
  const data = useMapData();
  const { palette } = useMapTheme();
  const fontReady = useFontReady();

  const labels = useMemo(() => computeStreetLabels(data), [data]);
  // `fontReady` is a dependency on purpose: textures are redrawn once Inter has loaded
  const textured = useMemo(
    () =>
      labels.map((l) => ({
        ...l,
        ...createLabelTexture(l.text, { fill: palette.labelFill, halo: palette.labelHalo }),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [labels, palette, fontReady],
  );
  useEffect(() => () => textured.forEach((l) => l.texture.dispose()), [textured]);

  return (
    <group name="StreetLabels">
      {textured.map((l) => (
        <group key={l.id} position={[l.position[0], 0.2, l.position[1]]} rotation-y={-l.angle}>
          <mesh rotation-x={-Math.PI / 2} renderOrder={RENDER_ORDER.label} raycast={noRaycast}>
            <planeGeometry args={[LABEL_HEIGHT * l.aspect, LABEL_HEIGHT]} />
            <meshBasicMaterial
              map={l.texture}
              transparent
              depthTest={false}
              depthWrite={false}
              fog={false}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
