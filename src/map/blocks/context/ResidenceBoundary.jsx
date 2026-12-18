import { useEffect, useMemo } from 'react';
import { createRibbonsGeometry } from '../../core/ribbon.js';
import { noRaycast } from '../../core/noRaycast.js';
import { MAP_CONFIG } from '../../config.js';
import { useMapData } from '../../data/index.js';
import { useMapMaterials } from '../../materials/useMapTheme.js';
import { RENDER_ORDER } from '../../materials/palette.js';

/** The blue line that limits the residence. */
export function ResidenceBoundary() {
  const { residence } = useMapData();
  const materials = useMapMaterials();
  const geometry = useMemo(
    () => createRibbonsGeometry([{ points: residence.ring, width: 1.5, closed: true }]),
    [residence],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  if (!MAP_CONFIG.showBoundary) return null;
  return (
    <mesh
      geometry={geometry}
      material={materials.boundary}
      renderOrder={RENDER_ORDER.boundary}
      raycast={noRaycast}
    />
  );
}
