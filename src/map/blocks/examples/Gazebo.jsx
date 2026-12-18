import { noRaycast } from '../../core/noRaycast.js';
import { useMapMaterials } from '../../materials/useMapTheme.js';
import { RENDER_ORDER } from '../../materials/palette.js';

/**
 * EXAMPLE of a custom block: a small hexagonal gazebo.
 * Copy this file, change the geometry, register it in residence.config.js → customBlocks.
 */
export function Gazebo({ radius = 3.4 }) {
  const materials = useMapMaterials();
  const posts = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2;
    return [Math.cos(a) * radius * 0.85, Math.sin(a) * radius * 0.85];
  });
  return (
    <group name="Gazebo">
      <mesh
        position-y={0.2}
        material={materials.context}
        renderOrder={RENDER_ORDER.buildings}
        raycast={noRaycast}
      >
        <cylinderGeometry args={[radius, radius, 0.4, 6]} />
      </mesh>
      {posts.map(([x, z], i) => (
        <mesh
          key={i}
          position={[x, 1.9, z]}
          material={materials.houseA}
          renderOrder={RENDER_ORDER.buildings}
          raycast={noRaycast}
        >
          <boxGeometry args={[0.28, 3.2, 0.28]} />
        </mesh>
      ))}
      <mesh
        position-y={4.4}
        material={materials.accent}
        renderOrder={RENDER_ORDER.buildings}
        raycast={noRaycast}
      >
        <coneGeometry args={[radius * 1.15, 1.8, 6]} />
      </mesh>
    </group>
  );
}
