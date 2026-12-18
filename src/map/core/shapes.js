import {
  BufferGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Shape,
  ShapeUtils,
  Uint32BufferAttribute,
  Vector2,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Flat filled polygons on the ground plane (water, parks, beach...).
 * polygons: [ [outerRing, ...holeRings], ... ] with rings as [[x, z], ...]
 */
export function createFlatPolygonsGeometry(polygons) {
  const positions = [];
  const indices = [];

  for (const rings of polygons) {
    const contour = rings[0].map(([x, z]) => new Vector2(x, z));
    const holes = rings.slice(1).map((r) => r.map(([x, z]) => new Vector2(x, z)));
    const faces = ShapeUtils.triangulateShape(contour, holes);
    const base = positions.length / 3;
    for (const v of [...contour, ...holes.flat()]) positions.push(v.x, 0, v.y);
    for (const [a, b, c] of faces) indices.push(base + a, base + b, base + c);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(new Uint32BufferAttribute(indices, 1));
  return geometry;
}

/** Extruded building from a footprint in local meters ([x, z] pairs). */
export function createBuildingGeometry(footprint, height) {
  // Shape lives in the XY plane; after rotateX(-90°) shape-y maps to -z, so feed it -z.
  const shape = new Shape(footprint.map(([x, z]) => new Vector2(x, -z)));
  const geometry = new ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
  geometry.rotateX(-Math.PI / 2);
  geometry.deleteAttribute('uv');
  geometry.clearGroups();
  return geometry;
}

/** Merges many buildings into one geometry (1 draw call for all context buildings). */
export function createMergedBuildings(buildings) {
  const geometries = buildings.map((b) => createBuildingGeometry(b.footprint, b.height));
  if (geometries.length === 0) return new BufferGeometry();
  const merged = mergeGeometries(geometries, false);
  geometries.forEach((g) => g.dispose());
  return merged;
}
