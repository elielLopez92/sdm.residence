import { useEffect, useMemo } from 'react';
import { createFlatPolygonsGeometry } from '../../core/shapes.js';
import { noRaycast } from '../../core/noRaycast.js';
import { useMapData } from '../../data/index.js';
import { useMapMaterials } from '../../materials/useMapTheme.js';
import { RENDER_ORDER } from '../../materials/palette.js';

/** Ocean + beach (every `water` and `beach` area of the dataset). */
export function Coastline() {
  const { areas } = useMapData();
  const materials = useMapMaterials();

  const geometries = useMemo(
    () => ({
      water: createFlatPolygonsGeometry(
        areas.filter((a) => a.kind === 'water').map((a) => a.rings),
      ),
      beach: createFlatPolygonsGeometry(
        areas.filter((a) => a.kind === 'beach').map((a) => a.rings),
      ),
    }),
    [areas],
  );
  useEffect(() => () => Object.values(geometries).forEach((g) => g.dispose()), [geometries]);

  return (
    <group name="Coastline">
      <mesh
        geometry={geometries.water}
        material={materials.water}
        renderOrder={RENDER_ORDER.water}
        raycast={noRaycast}
      />
      <mesh
        geometry={geometries.beach}
        material={materials.beach}
        renderOrder={RENDER_ORDER.beach}
        raycast={noRaycast}
      />
    </group>
  );
}
