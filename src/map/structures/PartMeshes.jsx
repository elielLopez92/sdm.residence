import { useEffect, useMemo } from 'react';
import { noRaycast } from '../core/noRaycast.js';
import { useMapMaterials } from '../materials/useMapTheme.js';
import { RENDER_ORDER } from '../materials/palette.js';

/**
 * Renders the `{ materialKey: geometry }` map returned by a geometry builder:
 * one mesh per material, geometry built once and disposed on unmount.
 */
export function PartMeshes({ build, dims, pickable = true }) {
  const materials = useMapMaterials();
  const parts = useMemo(() => build(dims), [build, dims]);
  useEffect(() => () => Object.values(parts).forEach((g) => g.dispose()), [parts]);
  return (
    <>
      {Object.entries(parts).map(([key, geometry]) => (
        <mesh
          key={key}
          geometry={geometry}
          material={materials[key]}
          renderOrder={RENDER_ORDER.buildings}
          raycast={pickable ? undefined : noRaycast}
        />
      ))}
    </>
  );
}
