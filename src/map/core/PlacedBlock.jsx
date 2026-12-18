import { useMapData } from '../data/index.js';

/**
 * Places any custom block on the map. Position it with real coordinates (`lngLat`) or local
 * meters (`position: [x, z]`, x = east, z = south, origin = residence center coordinates).
 */
export function PlacedBlock({ Component, lngLat, position = [0, 0], rotation = 0, props }) {
  const data = useMapData();
  const [x, z] = lngLat ? data.projection.toLocal(lngLat) : position;
  return (
    <group position={[x, 0, z]} rotation-y={rotation}>
      <Component {...props} />
    </group>
  );
}
