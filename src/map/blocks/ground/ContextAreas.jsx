import { useEffect, useMemo } from 'react';
import { createFlatPolygonsGeometry } from '../../core/shapes.js';
import { noRaycast } from '../../core/noRaycast.js';
import { useMapData } from '../../data/index.js';
import { useMapMaterials } from '../../materials/useMapTheme.js';
import { RENDER_ORDER } from '../../materials/palette.js';

/** Parks OUTSIDE the residence (visual context). Parks inside are <GreenArea/> blocks. */
export function ContextAreas() {
  const { areas } = useMapData();
  const materials = useMapMaterials();
  const geometry = useMemo(
    () =>
      createFlatPolygonsGeometry(
        areas.filter((a) => a.kind === 'park' && !a.inResidence).map((a) => a.rings),
      ),
    [areas],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh
      geometry={geometry}
      material={materials.park}
      renderOrder={RENDER_ORDER.park}
      raycast={noRaycast}
    />
  );
}
