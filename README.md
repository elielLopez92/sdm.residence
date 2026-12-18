# Baja Malibú · Residence Map

Offline 3D map of a residence (React 19 + React Three Fiber + Vite), with a responsive
navigation bar (Home · Chat · Club House · News · Profile).
Home shows a Mapbox / Apple-Maps-style 3D map built **only with Three.js** — no map SDK, no
tiles, no API keys, no costs. Front-end only.

![reference](docs/reference/mapbox3D_closer_example.jpeg)

## Quick start

```bash
nvm use            # Node ≥ 22.12 (.nvmrc says 23)
npm install        # the ONLY step that needs internet (downloads packages once)
npm run dev        # http://localhost:5173
```

| Command                 | What it does                                            |
| ----------------------- | ------------------------------------------------------- |
| `npm run dev`           | Dev server with hot reload                              |
| `npm run build`         | Production build in `dist/` (static files)              |
| `npm run preview`       | Serves `dist/` locally (http://localhost:4173)          |
| `npm run lint`          | ESLint                                                  |
| `npm run format`        | Prettier (write) · `format:check` to verify             |
| `npm test`              | Vitest (41 tests)                                       |
| `npm run check`         | lint + format check + tests + build                     |
| `npm run data:generate` | Regenerates the starter map data from the traced source |
| `npm run data:import`   | Imports a real OpenStreetMap GeoJSON export             |

### Offline

After `npm install` nothing needs internet: the Inter font is bundled (`@fontsource`), there
are no map tiles, CDNs or analytics. The map geometry lives in `src/map/data/*.geo.json`.
I verified the production build makes **zero external requests**.
`dist/` can be copied to any static host, opened behind a firewall, or wrapped for mobile.

## What you get

- **3D map** centered on `32°25'06.0"N 117°05'18.0"W`: ocean, beach, toll road 1D,
  Cam. Vecinal, Sueños del Mar + roundabout, Atenea, the Papantla / Pilapan / Palenque block,
  the blocks west of the toll road, parks, trees, houses, and the blue residence boundary.
- **Navigation**: drag = pan · right-drag / Ctrl-drag = rotate + tilt · wheel = zoom ·
  touch: 1 finger pan, pinch zoom, twist rotate, 2-finger vertical swipe tilt.
  Buttons: day/night, ES/EN, 2D/3D, recenter, zoom ±, compass.
- **Front Desk**: a hand-modeled 3D entrance (tower, waterwheel, arched wall, orange pillars,
  sliding gates, planter, lamps) at the Sueños del Mar gate — click it and the wheel spins for
  3 s. See [docs/STRUCTURES.md](docs/STRUCTURES.md).
- **Interaction only inside the blue line** — houses (click → info panel), icons, labels.
  Everything outside is visual context (see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)).
- **Day / night** with a short color cross-fade, **ES / EN** UI (simple i18n).
- **Responsive nav**: bottom bar on phones, side rail on desktop, sliding pill animation
  (`transform` only) that respects `prefers-reduced-motion`.

## Honest notes (please read)

1. **The geometry is a hand-traced starter dataset, not surveyed data.** I could not download
   OpenStreetMap from my environment, so I traced roads, the boundary, parks and the coast
   from `map_target.png` and georeferenced them to your coordinates at ≈0.7 m/pixel.
   Positions are close but approximate. House lots (96 inside the boundary) are **generated**
   along the traced streets — they are _not_ the real lots. Street names that were not
   readable in the screenshot are not shown; extra streets are named "Privada …" in
   `scripts/trace/source.mjs` and are not labelled. See [docs/DATA.md](docs/DATA.md) to replace
   everything with real OSM data in minutes, and [docs/CALIBRATION.md](docs/CALIBRATION.md) to
   fine-tune the trace.
2. The 5 POIs (gate, club house, park, playground, roundabout) are **sample content**:
   rename / move / delete them in `src/map/data/pois.geo.json`.
3. Tested here on Node 22.23 (Vite 8 requires ≥ 20.19 / 22.12) with headless Chromium
   (software WebGL). I did **not** test on a real iOS/Android device.
4. Bundle: the map chunk is ≈1.1 MB (≈280 kB gzip) because it contains Three.js.
   Other tabs load without it.

## What changed in v0.2 — Front Desk

- New 3D structure at the entrance, replacing generated houses 4 and 5 of Sueños del Mar.
- The structure fits inside the existing blue line, so the boundary did not need to grow (the
  automatic expansion is built in for when it does). One tree under it was cleared.
- The sample "Acceso principal" icon was removed (the Front Desk icon replaces it).
- **Not verified in a browser this round** (you asked me not to run the app): lint, 66 unit tests
  and the production build pass, and I checked the layout against your photos with a
  front-elevation / plan drawing of the geometry ([docs/front-desk-schematic.png](docs/front-desk-schematic.png)).
  Please check the first run visually; proportions are estimates from the photos and are
  adjustable in `src/map/structures/frontDesk/dimensions.js`.
- Your coordinates `32°25'06.7"N 117°05'30.6"W` fall ≈ 330 m west of the residence center and
  outside my hand-traced boundary, so I anchored the structure at houses 4–5 (where your red
  square is). Details in [docs/STRUCTURES.md](docs/STRUCTURES.md).

## What changed in v0.4 — front view + login

- **Center on the residence** now gives a street-level perspective from outside the gate looking inward
  (Front Desk on the left), with a phone preset. It is also the login backdrop.
- **Login** (demo, front-end only): `lgeliel92@gmail.com` / `helloworld`. Logged out, the map is locked on that
  view with only the day/night button; after login everything fades in smoothly. Sign out is in Profile.
- Not verified in a browser (as requested): lint, 103 tests and the build pass; camera numbers are estimates
  from your screenshots. See [docs/LOGIN_AND_FRONT_VIEW.md](docs/LOGIN_AND_FRONT_VIEW.md).

## What changed in v0.3.1 — Front Desk details

- Wheel centered on the tower; mirrored gate group on the left; wheel pool with water and two grey
  rock pillars; **Corten steel monument sign with the logo** on the pool's street-facing end wall (backlit at night).
- Not verified in a browser (as requested): lint, 87 tests and the build pass. The sign texture is drawn
  at runtime on a canvas, so please check how it looks on the first run. See [docs/STRUCTURES.md](docs/STRUCTURES.md).

## What changed in v0.3 — view limits and sky

- The camera is limited to your red zone (zoom-out and panning) — and, because your coordinates
  cut the east end of the residence, the zone is widened to include the whole blue line.
- New gradient **sky** in 3D (hidden in 2D), day/night aware, blended with the ocean through the
  horizon haze, and ready for a weather API (`setWeather`). The traced ocean now extends to the
  horizon.
- **Not verified in a browser** (as requested): lint, 79 unit tests and the build pass, but the
  sky shader and colors have not been seen on screen. Colors are in `palette.js`
  (`sky*`). Details: [docs/SKY_AND_VIEW_LIMITS.md](docs/SKY_AND_VIEW_LIMITS.md).

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — folders, data flow, render pipeline, performance
- [docs/ADDING_BLOCKS.md](docs/ADDING_BLOCKS.md) — add / remove / customize map blocks
- [docs/STRUCTURES.md](docs/STRUCTURES.md) — the Front Desk and how to add more structures
- [docs/LOGIN_AND_FRONT_VIEW.md](docs/LOGIN_AND_FRONT_VIEW.md) — front-view camera, login demo, OAuth hook
- [docs/SKY_AND_VIEW_LIMITS.md](docs/SKY_AND_VIEW_LIMITS.md) — view zone, sky, weather hook
- [docs/DATA.md](docs/DATA.md) — data format, replacing it with OpenStreetMap
- [docs/CALIBRATION.md](docs/CALIBRATION.md) — tuning the traced starter data
- [docs/MOBILE.md](docs/MOBILE.md) — Android / iOS paths (Capacitor / PWA / React Native)
- Profile dashboard: see [docs/PROFILE_DASHBOARD.md](docs/PROFILE_DASHBOARD.md).
- Publishing: see [docs/DEPLOY_GITHUB_PAGES.md](docs/DEPLOY_GITHUB_PAGES.md).
