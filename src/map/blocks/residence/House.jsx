import { useEffect, useMemo, useState } from 'react';
import { useCursor } from '@react-three/drei';
import { createBuildingGeometry } from '../../core/shapes.js';
import { polygonCentroid } from '../../core/geometry.js';
import { cameraBus } from '../../camera/cameraBus.js';
import { useMapMaterials } from '../../materials/useMapTheme.js';
import { RENDER_ORDER } from '../../materials/palette.js';
import { useAuthStore } from '../../../auth/useAuthStore.js';
import { useAppStore } from '../../../store/useAppStore.js';

const ROOF_THICKNESS = 0.35;
const ROOF_OVERHANG = 1.07;

function createRoofGeometry(footprint, height) {
  const c = polygonCentroid(footprint);
  const scaled = footprint.map(([x, z]) => [
    c[0] + (x - c[0]) * ROOF_OVERHANG,
    c[1] + (z - c[1]) * ROOF_OVERHANG,
  ]);
  const geometry = createBuildingGeometry(scaled, ROOF_THICKNESS);
  geometry.translate(0, height, 0);
  return geometry;
}

/**
 * One interactive house (a block). Only houses INSIDE the residence reach this component,
 * so click / hover / selection never happens outside the blue line.
 */
export function House({ house }) {
  const materials = useMapMaterials();
  const select = useAppStore((s) => s.select);
  const selected = useAppStore((s) => s.selection?.kind === 'house' && s.selection.id === house.id);
  const interactive = useAuthStore((s) => s.authed); // logged out = a picture, nothing reacts
  const [hoveredRaw, setHovered] = useState(false);
  const hovered = hoveredRaw && interactive;
  useCursor(hovered);

  const body = useMemo(() => createBuildingGeometry(house.footprint, house.height), [house]);
  const roof = useMemo(() => createRoofGeometry(house.footprint, house.height), [house]);
  useEffect(
    () => () => {
      body.dispose();
      roof.dispose();
    },
    [body, roof],
  );

  const base = house.amenity
    ? materials.amenity
    : [materials.houseA, materials.houseB, materials.houseC][house.variant];
  const wallMaterial = selected ? materials.houseSelected : hovered ? materials.houseHover : base;
  const roofMaterial = selected
    ? materials.houseSelected
    : hovered
      ? materials.houseHover
      : materials.roof;

  const handlers = {
    onClick: (e) => {
      if (!interactive || e.delta > 6) return; // it was a drag, not a click
      e.stopPropagation();
      select({ kind: 'house', id: house.id });
      cameraBus.api?.focus(house.center[0], house.center[1], 95);
    },
    onPointerOver: (e) => {
      if (!interactive) return;
      e.stopPropagation();
      setHovered(true);
    },
    onPointerOut: () => setHovered(false),
  };

  return (
    <group name={`House-${house.id}`}>
      <mesh
        geometry={body}
        material={wallMaterial}
        renderOrder={RENDER_ORDER.buildings}
        {...handlers}
      />
      <mesh
        geometry={roof}
        material={roofMaterial}
        renderOrder={RENDER_ORDER.buildings}
        {...handlers}
      />
    </group>
  );
}
