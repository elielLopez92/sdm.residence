# Baja Malibú · Residence Map

Offline 3D map of a residence (React 19 + React Three Fiber + Vite), with a responsive
navigation bar (Home · Chat · Club House · News · Profile).
Home shows a Mapbox / Apple-Maps-style 3D map built **only with Three.js** — no map SDK, no
tiles, no API keys, no costs. Front-end only.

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
