import { bboxOf, pointInPolygon, polygonCentroid } from '../core/geometry.js';
import { nearestOnPolyline, polygonsOverlap, unionWithConvex } from '../core/polygon.js';

const TREE_CLEARANCE = 1.8; // meters around the structure with no trees

/** Local structure frame → world [x, z]. Local +X = tangent, local +Z = right of the heading. */
export function toWorld(placement, [lx, lz]) {
  const { origin, tangent, right } = placement;
  return [origin[0] + tangent[0] * lx + right[0] * lz, origin[1] + tangent[1] * lx + right[1] * lz];
}

/** Rotation (radians, around Y) that maps the local +X axis onto the road direction. */
const rotationY = (tangent) => -Math.atan2(tangent[1], tangent[0]);

const rectCorners = ({ minX, maxX, minZ, maxZ }) => [
  [minX, minZ],
  [maxX, minZ],
  [maxX, maxZ],
  [minX, maxZ],
];

/** Where and how a structure stands: anchor point on the road, orientation and footprint. */
export function computePlacement(data, def) {
  const road = data.roads.find((r) => r.id === def.anchor.roadId);
  if (!road) throw new Error(`[structures] road "${def.anchor.roadId}" not found for "${def.id}"`);

  const wanted = def.anchor.replaceHouses ?? [];
  const listed = data.houses.filter((h) =>
    wanted.some((w) => w.street === h.street && String(w.number) === String(h.number)),
  );
  let reference;
  if (listed.length) {
    reference = [
      listed.reduce((s, h) => s + h.center[0], 0) / listed.length,
      listed.reduce((s, h) => s + h.center[1], 0) / listed.length,
    ];
  } else if (def.anchor.lngLat) {
    reference = data.projection.toLocal(def.anchor.lngLat);
  } else {
    throw new Error(`[structures] no houses or lngLat to place "${def.id}"`);
  }

  const near = nearestOnPolyline(reference, road.points);
  const tangent = def.anchor.reverse ? [-near.tangent[0], -near.tangent[1]] : near.tangent;
  const right = [-tangent[1], tangent[0]];
  const base = { origin: near.point, tangent, right };

  return {
    ...base,
    rotationY: rotationY(tangent),
    footprint: rectCorners(def.bounds).map((p) => toWorld(base, p)),
    clearArea: rectCorners({
      minX: def.bounds.minX - TREE_CLEARANCE,
      maxX: def.bounds.maxX + TREE_CLEARANCE,
      minZ: def.bounds.minZ - TREE_CLEARANCE,
      maxZ: def.bounds.maxZ + TREE_CLEARANCE,
    }).map((p) => toWorld(base, p)),
    focus: def.focus ? toWorld(base, def.focus) : near.point,
    exactLocal: def.exactLngLat ? data.projection.toLocal(def.exactLngLat) : null,
    replacedHouseIds: listed.map((h) => h.id),
  };
}

/**
 * Pure post-processing of the map data: for every enabled structure
 *  - computes its placement (anchored on the road, aligned with it),
 *  - removes the houses it replaces + any house / context building under its footprint,
 *  - clears trees around it,
 *  - expands the residence boundary (the blue line) so it contains the whole structure.
 */
export function applyStructures(data, defs) {
  let out = { ...data, structures: [] };

  for (const def of defs.filter((d) => d.enabled !== false)) {
    const placement = computePlacement(out, def);
    const { footprint, clearArea } = placement;
    const replaced = new Set(placement.replacedHouseIds);

    const houses = out.houses.filter(
      (h) => !replaced.has(h.id) && !polygonsOverlap(h.footprint, footprint),
    );
    const kept = new Set(houses.map((h) => h.id));
    const zones = out.zones
      .map((z) => ({ ...z, houses: z.houses.filter((h) => kept.has(h.id)) }))
      .filter((z) => z.houses.length > 0);

    let residence = out.residence;
    if (def.expandBoundary) {
      const ring = unionWithConvex(out.residence.ring, footprint);
      residence = {
        ...out.residence,
        ring,
        bbox: bboxOf(ring),
        // keep the original center so the home view does not jump
        center: out.residence.center ?? polygonCentroid(ring),
      };
    }

    out = {
      ...out,
      houses,
      zones,
      contextBuildings: out.contextBuildings.filter(
        (b) => !polygonsOverlap(b.footprint, footprint),
      ),
      trees: out.trees.filter((t) => !pointInPolygon([t.x, t.z], clearArea)),
      residence,
      structures: [...out.structures, { ...def, placement }],
    };
  }
  return out;
}
