# Architecture

## The block model

The map is a **composition of independent blocks**. Each block is a React component in its own
file that reads shared data/materials through hooks and knows nothing about its siblings.
This mirrors `docs/reference/residence_architecture.png`:

```
MapView (<Canvas>)
├─ MapThemeProvider ── shared materials (day/night)
│   ├─ MapEnvironment   lights, fog, background, day↔night cross-fade
│   ├─ CameraRig        connects CameraController to the render loop
│   └─ MapScene         renders every enabled entry of blocks/registry.js
│        ├─ Ground · Coastline · ContextAreas · Roads
│        ├─ ContextBuildings · ResidenceBoundary
│        ├─ ResidenceZone ─────────────  ← "Residence Zone"
│        │    ├─ GreenArea  × n          ← "Green Area"
│        │    ├─ HousesZone × n          ← "Houses zone"
│        │    │     └─ House × n         ← house (interactive)
│        │    ├─ custom blocks (residence.config.js)
│        │    ├─ StreetLabels            (inside the blue line only)
│        │    └─ ResidencePois           (inside the blue line only)
│        ├─ Trees (instanced)
│        └─ StructuresLayer ───────────  custom 3D structures (structures/)
│             └─ FrontDesk ── Tower · ArchWall · EntranceGates · Waterwheel · Planter · StreetLamps
└─ MapControls · InfoPanel (plain DOM above the canvas)
```

Two levels of configuration:

| File                                           | Controls                                       |
| ---------------------------------------------- | ---------------------------------------------- |
| `src/map/blocks/registry.js`                   | Which top-level blocks exist (1 line each)     |
| `src/map/blocks/residence/residence.config.js` | Zones to hide + custom blocks placed by coords |

## Folders

```
src/
├─ app/            App shell: router, layout, theme sync
├─ components/nav/ NavBar (+ navItems.js: the 5 tabs)
├─ pages/          Home (map), Chat, ClubHouse, News, Profile
├─ i18n/           es.js · en.js · useI18n()
├─ store/          Zustand: theme, lang, 2D/3D, selection (persisted prefs)
└─ map/
   ├─ config.js    Limits, initial view, boundary on/off
   ├─ data/        *.geo.json  +  index.js (GeoJSON → render structures)
   ├─ core/        Pure helpers: projection, geometry, ribbons, shapes, label textures
   ├─ camera/      CameraController (no React) + CameraRig + cameraBus
   ├─ materials/   palette.js (day/night colors), theme provider, environment
   ├─ structures/  Front Desk + structures.config.js, placement.js (pure), registry.js
   ├─ blocks/      ground · roads · context · residence · trees · examples · registry.js
   └─ ui/          MapControls, InfoPanel, POI icons, map.css
scripts/           generate-sample-data.mjs · import-osm.mjs · trace/source.mjs
```

## Data flow

```
*.geo.json (lng/lat, OSM tags)
   └─ buildMapData()  [src/map/data/index.js — pure, unit-tested]
        • projects to local meters (x = east, z = south, y = up; origin = residence center)
        • classifies roads / areas, extrudes heights from `height` / `building:levels`
        • splits buildings: INSIDE the blue line → interactive `houses` (+ zones)
                            OUTSIDE → `contextBuildings` (merged, non-interactive)
        • flags POIs `inResidence`
   └─ useMapData()  → blocks
```

The "interaction only inside the residence" rule is enforced **at the data layer**: outside
buildings never become `House` components, labels/POIs are only emitted for items inside the
polygon, and every non-interactive mesh has `raycast={noRaycast}`.

## Rendering decisions (and why)

- **Ground layers use painter's order, not depth** (`renderOrder`, `depthTest: false`): no
  z-fighting at any zoom, and roads can't flicker over parks. See `materials/palette.js`.
- **Draw calls stay low**: all roads → ≈8 merged meshes; all context buildings → 1;
  trees → 4 instanced meshes (363 trees); only the ~100 interactive houses are separate meshes.
- **`frameloop="demand"`**: a frame is rendered only when something changes (camera moving,
  theme fade, hover). An idle map uses ~0 CPU/GPU — good for batteries.
- **`flat` canvas** (no tone mapping) so palette colors appear exactly as designed.
- **Day/night** blends ~30 shared materials in 450 ms (no re-creation of geometry).
- **Camera** (`CameraController`) is plain JS with damped zoom/rotate and direct-follow pan;
  it has unit tests and no React dependency (reusable in a future native port).
- **Labels** are canvas textures drawn with the bundled Inter font, lying on the ground
  (Apple-Maps-like), so there is no font download and no text library.
- **Map stays mounted** when you switch tabs (rendering is paused), so returning is instant.

## Conventions

JavaScript only · function components + hooks · no side effects in render ·
Prettier (`.prettierrc`) · ESLint flat config incl. `react-hooks` rules · Vitest for pure logic.
