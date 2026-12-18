// Generates the starter OpenStreetMap-style GeoJSON files in src/map/data/ from the
// hand-traced screenshot source (scripts/trace/source.mjs). Fully offline and deterministic.
//
//   npm run data:generate
//
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  bboxOf,
  convexOverlap,
  createRng,
  distToPolyline,
  extendPolyline,
  obbCorners,
  pointAtLength,
  pointInPolygon,
  polygonCentroid,
  polylineLength,
  smoothPolyline,
} from '../src/map/core/geometry.js';
import { createProjection, dmsToDecimal } from '../src/map/core/projection.js';
import * as T from './trace/source.mjs';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../src/map/data');
const S = T.IMAGE.metersPerPixel;
const rng = createRng(20261128);

// ---------------------------------------------------------------------------------------
// pixel → local meters → lng/lat
// ---------------------------------------------------------------------------------------
const pxCenter = polygonCentroid(T.RESIDENCE_PX);
const toM = ([x, y]) => [(x - pxCenter[0]) * S, (y - pxCenter[1]) * S];
const proj = createProjection({
  lat: dmsToDecimal(...T.RESIDENCE_CENTER_DMS.lat),
  lng: dmsToDecimal(...T.RESIDENCE_CENTER_DMS.lng),
});
const r7 = (n) => Math.round(n * 1e7) / 1e7;
const ll = (m) => proj.toLngLat(m).map(r7);
const closeRing = (ring) => [...ring, ring[0]];

const residence = T.RESIDENCE_PX.map(toM);
const inResidence = (p) => pointInPolygon(p, residence);
const imageRect = {
  minX: toM([0, 0])[0],
  maxX: toM([T.IMAGE.width, 0])[0],
  minZ: toM([0, 0])[1],
  maxZ: toM([0, T.IMAGE.height])[1],
};

// ---------------------------------------------------------------------------------------
// roads
// ---------------------------------------------------------------------------------------
const roads = T.ROADS_PX.map((r) => {
  let pts = smoothPolyline(r.pts.map(toM), 4);
  if (r.extendM) pts = extendPolyline(pts, { start: r.extendM[0], end: r.extendM[1] });
  return { ...r, pts, width: r.width ?? T.ROAD_WIDTH[r.highway] };
});

// roundabout ring (closed loop) + central island
{
  const c = toM(T.ROUNDABOUT.center);
  const ring = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    ring.push([
      c[0] + Math.cos(a) * T.ROUNDABOUT.ringRadiusM,
      c[1] + Math.sin(a) * T.ROUNDABOUT.ringRadiusM,
    ]);
  }
  ring.push(ring[0]);
  roads.push({
    id: T.ROUNDABOUT.id,
    highway: 'residential',
    junction: 'roundabout',
    pts: ring,
    width: 6.5,
  });
}

// ---------------------------------------------------------------------------------------
// areas
// ---------------------------------------------------------------------------------------
const coast = T.AREAS_PX.coast;
const oceanRing = [...coast, [-20000, 16000], [-20000, -16000]].map(toM);
const beachRing = [
  ...coast,
  ...coast.map(([x, y]) => [x + T.AREAS_PX.beachWidthPx, y]).reverse(),
].map(toM);
const areas = [
  {
    id: 'oceano',
    tags: { natural: 'water', water: 'sea', name: 'Océano Pacífico' },
    ring: oceanRing,
  },
  { id: 'playa', tags: { natural: 'beach' }, ring: beachRing },
  ...T.AREAS_PX.parks.map((p) => ({
    id: p.id,
    tags: { leisure: 'park', ...(p.name ? { name: p.name } : {}) },
    ring: p.ring.map(toM),
  })),
];
{
  const c = toM(T.ROUNDABOUT.center);
  const ring = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ring.push([
      c[0] + Math.cos(a) * T.ROUNDABOUT.islandRadiusM,
      c[1] + Math.sin(a) * T.ROUNDABOUT.islandRadiusM,
    ]);
  }
  areas.push({ id: 'glorieta-isla', tags: { leisure: 'garden' }, ring });
}
const blockedAreas = areas.filter((a) => a.id !== 'glorieta-isla');

// ---------------------------------------------------------------------------------------
// collision helpers
// ---------------------------------------------------------------------------------------
const roadBoxes = roads.map((r) => {
  const b = bboxOf(r.pts);
  const pad = r.width / 2 + 6;
  return { r, minX: b.minX - pad, maxX: b.maxX + pad, minZ: b.minZ - pad, maxZ: b.maxZ + pad };
});

function nearRoad(p, clearance) {
  for (const { r, minX, maxX, minZ, maxZ } of roadBoxes) {
    if (p[0] < minX || p[0] > maxX || p[1] < minZ || p[1] > maxZ) continue;
    if (distToPolyline(p, r.pts) < r.width / 2 + clearance) return true;
  }
  return false;
}

const placed = []; // { corners, bbox }
const bboxOfCorners = (c) => bboxOf(c);
function overlapsPlaced(corners, gap) {
  const bb = bboxOfCorners(corners);
  for (const o of placed) {
    if (
      bb.maxX + gap < o.bb.minX ||
      bb.minX - gap > o.bb.maxX ||
      bb.maxZ + gap < o.bb.minZ ||
      bb.minZ - gap > o.bb.maxZ
    )
      continue;
    if (convexOverlap(corners, o.corners, gap)) return true;
  }
  return false;
}
const inBlockedArea = (p) => blockedAreas.some((a) => pointInPolygon(p, a.ring));

// ---------------------------------------------------------------------------------------
// buildings
// ---------------------------------------------------------------------------------------
const buildings = [];

// 1) hand-placed buildings
for (const b of T.CUSTOM_BUILDINGS_PX) {
  const center = toM(b.px);
  // align with the closest road tangent (Sueños del Mar)
  const road = roads.find((r) => r.id === 'suenos-del-mar');
  const L = polylineLength(road.pts);
  let best = { d: Infinity, t: [1, 0] };
  for (let s = 0; s < L; s += 3) {
    const { point, tangent } = pointAtLength(road.pts, s);
    const d = Math.hypot(point[0] - center[0], point[1] - center[1]);
    if (d < best.d) best = { d, t: tangent };
  }
  const corners = obbCorners(center, best.t, b.widthM, b.depthM);
  placed.push({ corners, bb: bboxOfCorners(corners) });
  buildings.push({
    ring: corners,
    tags: {
      building: 'yes',
      amenity: b.amenity,
      name: b.name,
      height: b.height,
      'building:levels': b.levels,
    },
    id: b.id,
  });
}

// 2) automatic frontage lots
const counters = new Map(); // street → number of houses (for house numbers)
const zoneCounters = new Map();
for (const road of roads.filter((r) => r.lots)) {
  const L = polylineLength(road.pts);
  const half = road.width / 2;
  const streetName = road.name ?? road.alias ?? road.id;
  for (let s = 10; s < L - 10; s += 15.5) {
    const { point, tangent } = pointAtLength(road.pts, s + (rng() - 0.5) * 2);
    const nrm = [-tangent[1], tangent[0]];
    for (const side of [1, -1]) {
      const w = 10 + rng() * 2.5;
      const d = 11.5 + rng() * 3;
      const off = half + 4 + d / 2 + rng() * 1.5;
      const center = [point[0] + nrm[0] * side * off, point[1] + nrm[1] * side * off];
      if (
        center[0] < imageRect.minX + 6 ||
        center[0] > imageRect.maxX - 6 ||
        center[1] < imageRect.minZ + 6 ||
        center[1] > imageRect.maxZ - 6
      )
        continue;
      const corners = obbCorners(center, tangent, w, d);
      const pts = [center, ...corners];
      if (pts.some((p) => nearRoad(p, 2.2))) continue;
      if (inBlockedArea(center)) continue;
      const inside = inResidence(center);
      if (corners.some((c) => inResidence(c) !== inside)) continue; // never straddle the blue line
      if (overlapsPlaced(corners, 1.2)) continue;
      placed.push({ corners, bb: bboxOfCorners(corners) });

      const zone = `${road.id}-${side === 1 ? 'a' : 'b'}`;
      const props = { building: 'house' };
      if (inside) {
        const n = (zoneCounters.get(zone) ?? 0) + 1;
        zoneCounters.set(zone, n);
        const total = (counters.get(streetName) ?? 0) + 1;
        counters.set(streetName, total);
        const levels = rng() < 0.55 ? 2 : 1;
        Object.assign(props, {
          'building:levels': levels,
          height: levels === 2 ? 7.4 : 4.2,
          'addr:street': streetName,
          'addr:housenumber': String(total),
          'residence:zone': zone,
        });
      } else {
        const levels = 1 + Math.floor(rng() * 3);
        Object.assign(props, {
          building: 'yes',
          'building:levels': levels,
          height: 3.4 * levels + 0.6,
        });
      }
      buildings.push({ ring: corners, tags: props, id: `${zone}-${buildings.length}` });
    }
  }
}

// ---------------------------------------------------------------------------------------
// trees
// ---------------------------------------------------------------------------------------
const trees = [];
const smallBox = (p) => obbCorners(p, [1, 0], 4, 4);
function canPlantTree(p, minRoadClearance) {
  if (nearRoad(p, minRoadClearance)) return false;
  const box = smallBox(p);
  if (overlapsPlaced(box, 0.5)) return false;
  for (const t of trees) if (Math.hypot(t.p[0] - p[0], t.p[1] - p[1]) < 5.5) return false;
  return true;
}
const addTree = (p) => trees.push({ p, h: 5 + rng() * 4.5 });

// parks: dart throwing inside each park polygon
for (const park of areas.filter((a) => a.tags.leisure === 'park')) {
  const bb = bboxOf(park.ring);
  const insideRes = inResidence(polygonCentroid(park.ring));
  const attempts = insideRes ? 2600 : 900;
  let planted = 0;
  const cap = insideRes ? 190 : 70;
  for (let i = 0; i < attempts && planted < cap; i++) {
    const p = [bb.minX + rng() * (bb.maxX - bb.minX), bb.minZ + rng() * (bb.maxZ - bb.minZ)];
    if (
      p[0] < imageRect.minX ||
      p[0] > imageRect.maxX ||
      p[1] < imageRect.minZ ||
      p[1] > imageRect.maxZ
    )
      continue;
    if (!pointInPolygon(p, park.ring) || rng() > 0.55) continue;
    if (canPlantTree(p, 1.8)) {
      addTree(p);
      planted++;
    }
  }
}

// street trees + yard trees inside the residence
for (const road of roads.filter(
  (r) => r.lots && inResidence(r.pts[Math.floor(r.pts.length / 2)]),
)) {
  const L = polylineLength(road.pts);
  for (let s = 12; s < L - 12; s += 15 + rng() * 6) {
    const { point, tangent } = pointAtLength(road.pts, s);
    const nrm = [-tangent[1], tangent[0]];
    for (const side of [1, -1]) {
      if (rng() > 0.55) continue;
      const off = road.width / 2 + 2.1;
      const p = [point[0] + nrm[0] * side * off, point[1] + nrm[1] * side * off];
      if (!inResidence(p) || inBlockedArea(p)) continue;
      if (canPlantTree(p, 1.4)) addTree(p);
    }
  }
}
for (const b of buildings.filter((b) => b.tags['residence:zone'])) {
  if (rng() > 0.45) continue;
  const c = polygonCentroid(b.ring);
  const dir = [b.ring[1][0] - b.ring[0][0], b.ring[1][1] - b.ring[0][1]];
  const len = Math.hypot(...dir) || 1;
  const v = [-dir[1] / len, dir[0] / len];
  const sign = rng() < 0.5 ? 1 : -1;
  const p = [c[0] + v[0] * sign * 10.5, c[1] + v[1] * sign * 10.5];
  if (inResidence(p) && !inBlockedArea(p) && canPlantTree(p, 1.4)) addTree(p);
}

// ---------------------------------------------------------------------------------------
// points of interest
// ---------------------------------------------------------------------------------------
const poiTags = {
  gate: { barrier: 'gate' },
  clubhouse: { amenity: 'clubhouse' },
  park: { leisure: 'park' },
  playground: { leisure: 'playground' },
  roundabout: { junction: 'roundabout' },
};

// ---------------------------------------------------------------------------------------
// write GeoJSON
// ---------------------------------------------------------------------------------------
const fc = (features) => ({ type: 'FeatureCollection', features });
const feature = (geometry, properties, id) => ({
  type: 'Feature',
  ...(id ? { id } : {}),
  properties,
  geometry,
});

mkdirSync(OUT, { recursive: true });
const write = (name, data) => writeFileSync(resolve(OUT, name), JSON.stringify(data) + '\n');

write(
  'roads.geo.json',
  fc(
    roads.map((r) =>
      feature(
        { type: 'LineString', coordinates: r.pts.map(ll) },
        {
          highway: r.highway,
          ...(r.name ? { name: r.name } : {}),
          ...(r.ref ? { ref: r.ref } : {}),
          ...(r.junction ? { junction: r.junction } : {}),
          width: r.width,
        },
        r.id,
      ),
    ),
  ),
);
write(
  'areas.geo.json',
  fc(
    areas.map((a) =>
      feature({ type: 'Polygon', coordinates: [closeRing(a.ring).map(ll)] }, a.tags, a.id),
    ),
  ),
);
write(
  'buildings.geo.json',
  fc(
    buildings.map((b) =>
      feature({ type: 'Polygon', coordinates: [closeRing(b.ring).map(ll)] }, b.tags, b.id),
    ),
  ),
);
write(
  'trees.geo.json',
  fc(
    trees.map((t) =>
      feature(
        { type: 'Point', coordinates: ll(t.p) },
        { natural: 'tree', height: Math.round(t.h * 10) / 10 },
      ),
    ),
  ),
);
write(
  'pois.geo.json',
  fc(
    T.POIS_PX.map((p) =>
      feature(
        { type: 'Point', coordinates: ll(toM(p.px)) },
        {
          name: p.name,
          'name:en': p.name_en,
          description: p.desc,
          'description:en': p.desc_en,
          'x:icon': p.kind,
          ...poiTags[p.kind],
        },
        p.id,
      ),
    ),
  ),
);
write(
  'residence.geo.json',
  fc([
    feature(
      { type: 'Polygon', coordinates: [closeRing(residence).map(ll)] },
      { name: 'Baja Malibú', landuse: 'residential' },
      'residencia',
    ),
  ]),
);
write('meta.json', {
  name: 'Baja Malibú',
  origin: proj.origin,
  bounds: {
    west: ll([imageRect.minX, 0])[0],
    east: ll([imageRect.maxX, 0])[0],
    north: ll([0, imageRect.minZ])[1],
    south: ll([0, imageRect.maxZ])[1],
  },
  source:
    'Hand-traced from map_target.png (starter dataset). Replace with OpenStreetMap data, see docs/DATA.md',
  metersPerPixel: S,
});

const insideHouses = buildings.filter((b) => b.tags['residence:zone']).length;
console.log(
  `roads: ${roads.length} | areas: ${areas.length} | buildings: ${buildings.length} (${insideHouses} houses inside the residence) | trees: ${trees.length}`,
);
