// Splits ONE OpenStreetMap GeoJSON export into the layer files the app reads.
//
//   node scripts/import-osm.mjs path/to/export.geojson [--origin 32.41833,-117.08833] [--out src/map/data]
//
// Input: any GeoJSON FeatureCollection with raw OSM tags in `properties`
// (Overpass Turbo → Export → GeoJSON, or `osmtogeojson` output).
// `residence.geo.json` (the blue line) and the origin are kept from the existing data unless
// you pass --origin. See docs/DATA.md.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const input = args.find((a) => !a.startsWith('--'));
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
if (!input) {
  console.error(
    'Usage: node scripts/import-osm.mjs <export.geojson> [--origin lat,lng] [--out dir]',
  );
  process.exit(1);
}
const out = resolve(root, opt('out') ?? 'src/map/data');
mkdirSync(out, { recursive: true });

const ROAD = new Set([
  'motorway',
  'motorway_link',
  'trunk',
  'trunk_link',
  'primary',
  'primary_link',
  'secondary',
  'tertiary',
  'residential',
  'unclassified',
  'living_street',
  'service',
  'track',
  'footway',
  'path',
  'pedestrian',
  'cycleway',
  'steps',
]);
const isArea = (t) =>
  t.natural === 'water' ||
  t.natural === 'beach' ||
  t.natural === 'sand' ||
  t.natural === 'wood' ||
  ['park', 'garden', 'playground', 'pitch', 'recreation_ground'].includes(t.leisure) ||
  ['grass', 'forest', 'recreation_ground', 'village_green'].includes(t.landuse);

const layers = { roads: [], areas: [], buildings: [], trees: [], pois: [] };
const geo = JSON.parse(readFileSync(resolve(input), 'utf8'));
for (const f of geo.features ?? []) {
  const t = f.properties ?? {};
  const type = f.geometry?.type;
  if (!type) continue;
  if (/Line/.test(type) && ROAD.has(t.highway)) layers.roads.push(f);
  else if (/Polygon/.test(type) && (t.building || t.amenity === 'clubhouse'))
    layers.buildings.push(f);
  else if (/Polygon/.test(type) && isArea(t)) layers.areas.push(f);
  else if (type === 'Point' && t.natural === 'tree') layers.trees.push(f);
  else if (type === 'Point' && t.name) layers.pois.push(f);
}

const fc = (features) => JSON.stringify({ type: 'FeatureCollection', features }) + '\n';
const names = {
  roads: 'roads',
  areas: 'areas',
  buildings: 'buildings',
  trees: 'trees',
  pois: 'pois',
};
for (const [key, features] of Object.entries(layers))
  writeFileSync(resolve(out, `${names[key]}.geo.json`), fc(features));

// bounds + meta
let west = Infinity,
  south = Infinity,
  east = -Infinity,
  north = -Infinity;
const visit = (c) => {
  if (typeof c[0] === 'number') {
    west = Math.min(west, c[0]);
    east = Math.max(east, c[0]);
    south = Math.min(south, c[1]);
    north = Math.max(north, c[1]);
  } else c.forEach(visit);
};
for (const f of Object.values(layers).flat()) visit(f.geometry.coordinates);

const metaPath = resolve(out, 'meta.json');
const prev = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, 'utf8')) : {};
const [lat, lng] = (opt('origin') ?? '').split(',').map(Number);
const origin =
  Number.isFinite(lat) && Number.isFinite(lng)
    ? { lat, lng }
    : (prev.origin ?? { lat: (south + north) / 2, lng: (west + east) / 2 });
writeFileSync(
  metaPath,
  JSON.stringify(
    {
      name: prev.name ?? 'Residencia',
      origin,
      bounds: { west, east, north, south },
      source: `OpenStreetMap export (${input})`,
    },
    null,
    2,
  ) + '\n',
);

console.log(
  Object.entries(layers)
    .map(([k, v]) => `${k}: ${v.length}`)
    .join(' | '),
);
if (!existsSync(resolve(out, 'residence.geo.json'))) {
  console.warn(
    '! residence.geo.json (the blue line polygon) is missing — create it, see docs/DATA.md',
  );
}
