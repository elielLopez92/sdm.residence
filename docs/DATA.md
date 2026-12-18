# Map data

All data is plain GeoJSON in `src/map/data/` using **OpenStreetMap tags**:

| File                 | Geometry            | Tags used                                                                              |
| -------------------- | ------------------- | -------------------------------------------------------------------------------------- |
| `roads.geo.json`     | LineString          | `highway`, `name`, `ref`, `junction=roundabout`, `width`                               |
| `areas.geo.json`     | Polygon             | `natural=water/beach`, `leisure=park/garden/…`, `landuse=grass/forest`                 |
| `buildings.geo.json` | Polygon             | `building`, `height`, `building:levels`, `name`, `amenity`, `addr:*`, `residence:zone` |
| `trees.geo.json`     | Point               | `natural=tree`, `height`                                                               |
| `pois.geo.json`      | Point               | `name`, `name:en`, `description`, `description:en`, `x:icon`                           |
| `residence.geo.json` | Polygon (1 feature) | The **blue line**. Interaction / labels / icons exist only inside it                   |
| `meta.json`          | —                   | `origin {lat,lng}` (center), `bounds {west,east,north,south}`                          |

Coordinates are `[lng, lat]` (GeoJSON order). `origin` is `32°25'06.0"N 117°05'18.0"W`.

## Replace the starter data with real OpenStreetMap

1. Open <https://overpass-turbo.eu> and run (adjust the bbox: south, west, north, east):

   ```
   [out:json][timeout:60];
   ( way["highway"](32.410,-117.100,32.426,-117.078);
     way["building"](32.410,-117.100,32.426,-117.078);
     way["leisure"~"park|garden|playground|pitch"](32.410,-117.100,32.426,-117.078);
     way["landuse"~"grass|forest|recreation_ground"](32.410,-117.100,32.426,-117.078);
     way["natural"~"water|beach|sand|wood"](32.410,-117.100,32.426,-117.078);
     node["natural"="tree"](32.410,-117.100,32.426,-117.078);
     node["name"](32.410,-117.100,32.426,-117.078); );
   (._;>;); out body;
   ```

2. **Export → GeoJSON** (download) → save e.g. `baja-malibu.geojson`.
3. Run `npm run data:import -- baja-malibu.geojson` (optionally `--origin 32.41833,-117.08833`).
   This rewrites the layer files and `meta.json`; it keeps your `residence.geo.json`.
4. Check `src/map/data/residence.geo.json`: it is the blue-line polygon. Edit its coordinates,
   or draw it on <https://geojson.io> and paste the result.
5. `npm run dev`.

Notes for real data:

- Houses inside the blue line become interactive. Add `addr:street` / `addr:housenumber`
  (and optionally `residence:zone`) to buildings to get nice panels and zones; otherwise they
  are grouped in one `zona-general` zone.
- Real buildings usually have no height: it is derived from `building:levels` (3.2 m each) or
  defaults to 6 m.
- Trees: OSM often lacks them. Keep `trees.geo.json` from the starter data, or generate more.
- OSM data © OpenStreetMap contributors, ODbL — keep the attribution (the "i" button in the
  map already carries it).

## Regenerating the starter data

`scripts/trace/source.mjs` holds the hand-traced pixels of `map_target.png`;
`npm run data:generate` converts them to the GeoJSON files (deterministic, seeded).
It also generates the **house lots** along each street. Running it overwrites the files in
`src/map/data/`, so do not run it after replacing them with OSM data.

## Structures are applied on top of the data

`src/map/data/index.js` exports `mapData = applyStructures(baseMapData, structureDefs)`.
The Front Desk therefore **removes houses 4 and 5 of Sueños del Mar**, houses/buildings under its
footprint and nearby trees, and expands the residence boundary — all at load time, the GeoJSON
files stay untouched. With real OSM data (no such house numbers) it falls back to its
`anchor.lngLat`. See [STRUCTURES.md](STRUCTURES.md).

> Since v0.3 the traced coast/ocean are extended ≈ 11 km beyond the screenshot so the sea reaches the horizon (sky). With real OSM data make sure the ocean polygon reaches at least ~10 km offshore, or the fog (see docs/SKY_AND_VIEW_LIMITS.md) will show its edge.
