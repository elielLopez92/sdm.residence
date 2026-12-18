import { noRaycast } from '../../core/noRaycast.js';
import { useMapMaterials } from '../../materials/useMapTheme.js';
import { RENDER_ORDER } from '../../materials/palette.js';

/** Infinite-looking land plane (the base color of the map). */
export function Ground() {
  const materials = useMapMaterials();
  return (
    <mesh
      rotation-x={-Math.PI / 2}
      material={materials.land}
      renderOrder={RENDER_ORDER.land}
      raycast={noRaycast}
    >
      <planeGeometry args={[40000, 40000]} />
    </mesh>
  );
}
