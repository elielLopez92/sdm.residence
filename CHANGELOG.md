# Changelog

## 0.5.0

- Profile: resident dashboard (ID + property, land payments donut 40/120, maintenance monthly history with filters), plain SVG, offline, ES/EN, light/dark, mobile-first. Sign out kept.
- Docs: `docs/PROFILE_DASHBOARD.md`.

## 0.4.0

- "Center on the residence" = street-level front view (`MAP_CONFIG.frontView`, web + mobile presets);
  2D mode keeps the top view.
- Login demo (`src/auth/`, `LoginOverlay`): hard-coded account, no persistence, no sign-up; logged-out map is
  locked (camera, clicks, hover, POIs, panels, nav, controls) except the day/night button; soft reveal on success;
  sign out in Profile.
- Map is full-bleed under the navigation (nav is an overlay; `--inset-left/bottom` position the controls).
- Tests: 87 → 103.

## 0.3.2

- Corten logo sign moved to the pool's END wall (the side facing the street = the front view of the
  residence) and resized to it (2.1 × 0.8 m); pool corners made tighter (`wheelBase.cornerRadius`) so
  that wall is flat. The long side wall is now plain orange.

## 0.3.1

- Waterwheel centered on the tower axis (was shifted to one side); column re-laid out so the pool,
  the planter ("green area") and the right gate sit side by side, as in your diagram.
- Mirrored copy of the orange pillars + iron gates on the left of the tower column (`gates.left`).
- Wheel now stands in an orange rounded pool with stone coping and water, carried by **two grey rock
  pillars** (replaces the orange posts and the old low wall).
- **Corten steel monument sign** with the Sueños del Mar logo cut out of the plate on the pool's front
  wall, backlit at night (`MonumentSign.jsx`, `signTexture.js`, `assets/logo-mask.png`).
- New palette keys `rock`, `rockDark`, `corten`, `pool`. Tests: 79 → 87.

## 0.3.0

- Camera limited to the red view zone (`MAP_CONFIG.viewZone`): max zoom-out and pan clamp
  (`core/zone.js`, `CameraController.maxDistance/clampPoint`). Zone includes the whole residence.
- Gradient sky dome for the 3D view (`src/map/sky/`), day/night cross-fade, stars at night, hidden
  in 2D; fog = horizon haze so the ocean melts into the sky; fog distances retuned.
- `weather` slice in the store (`setWeather`) + `resolveSkyPalette` for a future weather API.
- Ocean/beach traced polygons extended ≈ 11 km (regenerated data) so the sea reaches the horizon.
- Tests: 66 → 79.

## 0.2.2

- Rolled back the 180° rotation (v0.2.1): the Front Desk faces the street again.
- Tower, arched wall, waterwheel, planter and low wall are now one cluster turned 90° left
  (`FRONT_DESK.cluster`): a vertical column beside the road next to the orange pillars — arched wall
  inside, tower in the middle, wheel and planter towards the street; the tower door faces the road.
- Low wall moved to its own geometry (`buildLowWall`); `clusterToStructure` helper; bounds updated.
  Still replaces houses 4 and 5; now also 3 trees; blue line unchanged.

## 0.2.0

- Added the **Front Desk** 3D structure (tower, waterwheel with 3 s spin on select, arched wall,
  orange pillars, sliding gates, fence, planter, street lamps), anchored on the Sueños del Mar
  entrance road and replacing houses 4 and 5.
- New `src/map/structures/` module: config, pure placement (`applyStructures`), registry, layer.
- New pure helpers: `core/polygon.js` (nearest point on road, polygon overlap, union that expands
  the blue line).
- New palette keys for structures (day + night), `structure` selection kind and info panel.
- Removed the sample "Acceso principal" POI.
- The blue line is expanded automatically if a structure sticks out (not needed for the Front Desk).
- Tests: 41 → 66.

## 0.1.0

- Initial offline 3D residence map, navigation bar, day/night, ES/EN.
