import { useEffect, useMemo } from 'react';
import { createFlatPolygonsGeometry } from '../../core/shapes.js';
import { noRaycast } from '../../core/noRaycast.js';
import { useMapMaterials } from '../../materials/useMapTheme.js';
import { RENDER_ORDER } from '../../materials/palette.js';

/** A park / garden inside the residence ("Green Area" block of the architecture diagram). */
export function GreenArea({ area }) {
  const materials = useMapMaterials();
  const geometry = useMemo(() => createFlatPolygonsGeometry([area.rings]), [area]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh
      name={`GreenArea-${area.id}`}
      geometry={geometry}
      material={materials.park}
      renderOrder={RENDER_ORDER.park}
      raycast={noRaycast}
    />
  );
}
