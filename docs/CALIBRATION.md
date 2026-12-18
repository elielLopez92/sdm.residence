# Calibrating the traced starter data

Everything is in `scripts/trace/source.mjs` (pixel coordinates of `docs/reference/map_target.png`,
size 1385 × 456).

| Setting                          | Effect                                                                                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `IMAGE.metersPerPixel`           | Global scale (now 0.7). Measure a known distance (e.g. the roundabout or the blue line length in Google Earth) and divide meters by pixels. |
| `RESIDENCE_CENTER_DMS`           | Real coordinates of the residence center (`32°25'06.0"N 117°05'18.0"W`). The centroid of the blue line is pinned here.                      |
| `RESIDENCE_PX`                   | The blue line vertices.                                                                                                                     |
| `ROADS_PX`                       | One entry per street: `pts` (pixels), `highway`, `name`, `lots: 'both'` to generate houses on both sides.                                   |
| `AREAS_PX`                       | Coast, beach width, parks.                                                                                                                  |
| `POIS_PX`, `CUSTOM_BUILDINGS_PX` | Icons and hand-placed buildings.                                                                                                            |

Workflow: edit → `npm run data:generate` → `npm run dev` (hot reload shows the result).
Tip: the generated lots are placeholders; for real lots use real OSM building footprints.

**Rotation / second reference point.** The trace assumes the screenshot is north-up (as Google
Maps is). If you provide a second known coordinate (e.g. the roundabout), set
`IMAGE.metersPerPixel` so the distance between both points matches.
