import meta from './meta.json';
import roadsGeo from './roads.geo.json';
import areasGeo from './areas.geo.json';
import buildingsGeo from './buildings.geo.json';
import treesGeo from './trees.geo.json';
import poisGeo from './pois.geo.json';
import residenceGeo from './residence.geo.json';
import {
  bboxOf,
  hashString,
  pointInPolygon,
  polygonArea,
  polygonCentroid,
} from '../core/geometry.js';
import { createProjection } from '../core/projection.js';
import { applyStructures } from '../structures/placement.js';
import { structureDefs } from '../structures/structures.config.js';

// ---------------------------------------------------------------------------------------
// OSM tag → renderer vocabulary. Data files use plain OpenStreetMap tags, so exports from
// Overpass / osmtogeojson can be dropped in (see docs/DATA.md).
// ---------------------------------------------------------------------------------------
const HIGHWAY_KIND = {
  motorway: 'motorway',
  motorway_link: 'motorway',
  trunk: 'motorway',
  trunk_link: 'motorway',
  primary: 'primary',
  primary_link: 'primary',
  secondary: 'primary',
  tertiary: 'primary',
  residential: 'residential',
  unclassified: 'residential',
  living_street: 'residential',
  service: 'service',
  track: 'service',
  footway: 'footway',
  path: 'footway',
  pedestrian: 'footway',
  cycleway: 'footway',
  steps: 'footway',
};
export const ROAD_WIDTH = {
  motorway: 30,
  primary: 9,
  residential: 7.5,
  service: 5.5,
  footway: 2.4,
};

function areaKind(tags = {}) {
  if (tags.natural === 'water' || tags.natural === 'bay' || tags.waterway === 'riverbank')
    return 'water';
  if (tags.natural === 'beach' || tags.natural === 'sand') return 'beach';
  if (
    ['park', 'garden', 'playground', 'pitch', 'recreation_ground'].includes(tags.leisure) ||
    ['grass', 'forest', 'recreation_ground', 'village_green'].includes(tags.landuse) ||
    ['wood', 'scrub', 'grassland'].includes(tags.natural)
  )
    return 'park';
  return null;
}

/** Drops the GeoJSON closing vertex. */
const openRing = (ring) => {
  const last = ring[ring.length - 1];
  const first = ring[0];
  return first[0] === last[0] && first[1] === last[1] ? ring.slice(0, -1) : ring;
};

function* polygonsOf(geometry) {
  if (!geometry) return;
  if (geometry.type === 'Polygon') yield geometry.coordinates;
  else if (geometry.type === 'MultiPolygon') yield* geometry.coordinates;
}

function* linesOf(geometry) {
  if (!geometry) return;
  if (geometry.type === 'LineString') yield geometry.coordinates;
  else if (geometry.type === 'MultiLineString') yield* geometry.coordinates;
}

function zoneInfo(tags) {
  const id =
    tags['residence:zone'] ??
    (tags['addr:street'] ? `calle-${tags['addr:street']}` : 'zona-general');
  const street = tags['addr:street'] ?? null;
  const side = /-([ab])$/.exec(id)?.[1]?.toUpperCase();
  return { id, name: street ? (side ? `${street} · ${side}` : street) : id };
}

/**
 * Pure function: GeoJSON (lng/lat) → render-ready structures in local meters.
 * Kept free of three.js so it can be unit-tested and reused by a React Native port.
 */
export function buildMapData({ meta, roads, areas, buildings, trees, pois, residence }) {
  const projection = createProjection(meta.origin);
  const project = (c) => projection.toLocal(c);

  const residenceRing = openRing(residence.features[0].geometry.coordinates[0]).map(project);
  const inResidence = (p) => pointInPolygon(p, residenceRing);

  // ---- roads -----------------------------------------------------------------------------
  const roadList = [];
  roads.features.forEach((f, fi) => {
    const kind = HIGHWAY_KIND[f.properties?.highway];
    if (!kind) return;
    for (const line of linesOf(f.geometry)) {
      const points = line.map(project);
      const closed =
        f.properties.junction === 'roundabout' ||
        (line.length > 3 &&
          line[0][0] === line[line.length - 1][0] &&
          line[0][1] === line[line.length - 1][1]);
      roadList.push({
        id: String(f.id ?? `road-${fi}`),
        name: f.properties.name ?? null,
        ref: f.properties.ref ?? null,
        kind,
        width: Number(f.properties.width) || ROAD_WIDTH[kind],
        closed,
        points: closed ? points.slice(0, -1) : points,
      });
    }
  });

  // ---- areas -----------------------------------------------------------------------------
  const areaList = [];
  areas.features.forEach((f, fi) => {
    const kind = areaKind(f.properties);
    if (!kind) return;
    for (const rings of polygonsOf(f.geometry)) {
      const projected = rings.map((r) => openRing(r).map(project));
      areaList.push({
        id: String(f.id ?? `area-${fi}`),
        kind,
        name: f.properties.name ?? null,
        rings: projected,
        centroid: polygonCentroid(projected[0]),
        inResidence: inResidence(polygonCentroid(projected[0])),
      });
    }
  });

  // ---- buildings: interactive houses (inside the blue line) vs. context --------------------
  const houses = [];
  const contextBuildings = [];
  buildings.features.forEach((f, fi) => {
    const t = f.properties ?? {};
    if (!t.building && !t.amenity) return;
    for (const rings of polygonsOf(f.geometry)) {
      const footprint = openRing(rings[0]).map(project);
      const center = polygonCentroid(footprint);
      const levels = Number(t['building:levels']) || null;
      const height = Number(t.height) || (levels ? levels * 3.2 + 0.6 : 6);
      const id = String(f.id ?? `bld-${fi}`);
      if (!inResidence(center)) {
        contextBuildings.push({ id, footprint, height });
        continue;
      }
      houses.push({
        id,
        footprint,
        center,
        height,
        levels,
        area: Math.round(polygonArea(footprint)),
        number: t['addr:housenumber'] ?? null,
        street: t['addr:street'] ?? null,
        name: t.name ?? null,
        amenity: t.amenity ?? null,
        zone: t.amenity ? 'amenities' : zoneInfo(t).id,
        variant: hashString(id) % 3,
      });
    }
  });

  const zoneMap = new Map();
  for (const h of houses) {
    if (!zoneMap.has(h.zone)) {
      const info = h.amenity
        ? { id: 'amenities', name: 'Amenidades' }
        : zoneInfo({ 'residence:zone': h.zone, 'addr:street': h.street });
      zoneMap.set(h.zone, { ...info, houses: [] });
    }
    zoneMap.get(h.zone).houses.push(h);
  }
  const zones = [...zoneMap.values()];

  // ---- trees -----------------------------------------------------------------------------
  const treeList = trees.features.map((f, i) => {
    const [x, z] = project(f.geometry.coordinates);
    return {
      id: `tree-${i}`,
      x,
      z,
      height: Number(f.properties?.height) || 7,
      variant: i % 3,
      inResidence: inResidence([x, z]),
    };
  });

  // ---- points of interest --------------------------------------------------------------
  const poiList = pois.features.map((f, i) => {
    const t = f.properties ?? {};
    const position = project(f.geometry.coordinates);
    return {
      id: String(f.id ?? `poi-${i}`),
      icon: t['x:icon'] ?? 'pin',
      name: { es: t.name ?? '', en: t['name:en'] ?? t.name ?? '' },
      description: { es: t.description ?? '', en: t['description:en'] ?? t.description ?? '' },
      position,
      inResidence: inResidence(position),
    };
  });

  // ---- camera limits (rectangle covered by the traced area) ----------------------------
  const sw = project([meta.bounds.west, meta.bounds.south]);
  const ne = project([meta.bounds.east, meta.bounds.north]);

  return {
    meta,
    projection,
    residence: {
      ring: residenceRing,
      bbox: bboxOf(residenceRing),
      center: polygonCentroid(residenceRing),
    },
    roads: roadList,
    areas: areaList,
    houses,
    zones,
    contextBuildings,
    trees: treeList,
    pois: poiList,
    bounds: {
      minX: Math.min(sw[0], ne[0]),
      maxX: Math.max(sw[0], ne[0]),
      minZ: Math.min(sw[1], ne[1]),
      maxZ: Math.max(sw[1], ne[1]),
    },
  };
}

export const baseMapData = buildMapData({
  meta,
  roads: roadsGeo,
  areas: areasGeo,
  buildings: buildingsGeo,
  trees: treesGeo,
  pois: poisGeo,
  residence: residenceGeo,
});

/** Final data: the base map + custom 3D structures (Front Desk...) applied over it. */
export const mapData = applyStructures(baseMapData, structureDefs);

/** Hook-shaped accessor: blocks call this so data can become async/remote later without edits. */
export function useMapData() {
  return mapData;
}
