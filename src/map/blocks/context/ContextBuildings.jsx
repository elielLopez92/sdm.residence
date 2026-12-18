import { useEffect, useMemo } from 'react';
import { createMergedBuildings } from '../../core/shapes.js';
import { noRaycast } from '../../core/noRaycast.js';
import { useMapData } from '../../data/index.js';
import { useMapMaterials } from '../../materials/useMapTheme.js';
import { RENDER_ORDER } from '../../materials/palette.js';

/** Buildings outside the residence: ONE merged, non-interactive mesh. */
export function ContextBuildings() {
  const { contextBuildings } = useMapData();
  const materials = useMapMaterials();
  const geometry = useMemo(() => createMergedBuildings(contextBuildings), [contextBuildings]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh
      geometry={geometry}
      material={materials.context}
      renderOrder={RENDER_ORDER.buildings}
      raycast={noRaycast}
    />
  );
}
