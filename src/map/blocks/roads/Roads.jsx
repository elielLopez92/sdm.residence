import { useEffect, useMemo } from 'react';
import { createRibbonsGeometry } from '../../core/ribbon.js';
import { noRaycast } from '../../core/noRaycast.js';
import { useMapData } from '../../data/index.js';
import { useMapMaterials } from '../../materials/useMapTheme.js';
import { RENDER_ORDER } from '../../materials/palette.js';

const CASING_EXTRA = 1.5; // meters added to the road width for the outline
// draw order inside the road layer: smaller roads first so bigger roads cover the junctions
const FILL_ORDER = { footway: 5.0, service: 5.1, residential: 5.1, primary: 5.2, motorway: 5.3 };

const casingOf = (kind) =>
  kind === 'motorway' ? 'motorwayCasing' : kind === 'footway' ? null : 'roadCasing';
const fillOf = (kind) =>
  kind === 'motorway' ? 'motorway' : kind === 'footway' ? 'footway' : 'road';

/** Every road of the dataset, merged into a handful of meshes (outline pass + fill pass). */
export function Roads() {
  const { roads } = useMapData();
  const materials = useMapMaterials();

  const layers = useMemo(() => {
    const kinds = [...new Set(roads.map((r) => r.kind))];
    const out = [];
    for (const kind of kinds) {
      const items = roads.filter((r) => r.kind === kind);
      const casingKey = casingOf(kind);
      if (casingKey) {
        out.push({
          key: `${kind}-casing`,
          material: casingKey,
          order: RENDER_ORDER.roadCasing,
          geometry: createRibbonsGeometry(
            items.map((r) => ({
              points: r.points,
              width: r.width + CASING_EXTRA,
              closed: r.closed,
            })),
          ),
        });
      }
      out.push({
        key: `${kind}-fill`,
        material: fillOf(kind),
        order: FILL_ORDER[kind],
        geometry: createRibbonsGeometry(
          items.map((r) => ({ points: r.points, width: r.width, closed: r.closed })),
        ),
      });
      if (kind === 'motorway') {
        out.push({
          key: 'motorway-median',
          material: 'motorwayMedian',
          order: 5.4,
          geometry: createRibbonsGeometry(items.map((r) => ({ points: r.points, width: 1.1 }))),
        });
      }
    }
    return out;
  }, [roads]);

  useEffect(() => () => layers.forEach((l) => l.geometry.dispose()), [layers]);

  return (
    <group name="Roads">
      {layers.map((l) => (
        <mesh
          key={l.key}
          geometry={l.geometry}
          material={materials[l.material]}
          renderOrder={l.order}
          raycast={noRaycast}
        />
      ))}
    </group>
  );
}
