# Custom 3D structures (Front Desk)

Besides the generated houses, the map can hold **hand-modeled structures** placed over it.
The first one is the **Front Desk** — the main entrance with the tower and the waterwheel
(photos in `docs/reference/front-desk/`).

![schematic](front-desk-schematic.png)

> The picture is a _schematic_ drawn from the model's own vertices (front elevation + plan view),
> not a render of the app.

## What is modeled

| Part         | File                          | Notes                                                                                                                                                                                      |
| ------------ | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tower        | `frontDesk/Tower.jsx`         | 5 × 5 m, 14 m, cream stucco, trim, 4 front windows (one with a grille), arched dark door, light panel, side windows, 2 antennas, 2 ceramic discs                                           |
| Waterwheel   | `frontDesk/Waterwheel.jsx`    | Ø 5 m (6 m with paddles), 2 rims, 12 spokes, 18 paddles, hub. Centered on the tower axis. Spins 3 s when selected                                                                          |
| Wheel pool   | `frontDesk/Waterwheel.jsx`    | Orange rounded curb (1.25 m) with stone coping, water (paddles dip in), dark floor, **2 grey rock pillars** carrying the axle (`buildWheelBase`)                                           |
| Logo sign    | `frontDesk/MonumentSign.jsx`  | Corten steel monument sign on the pool's end wall (faces the street), Sueños del Mar logo cut out of the plate, backlit at night                                                           |
| Arched wall  | `frontDesk/ArchWall.jsx`      | 8.5 m long, 4.5 m high, 3 arches, cream cap                                                                                                                                                |
| Entrance     | `frontDesk/EntranceGates.jsx` | 3 orange pillars (2.5 m, caps, medallions) + 2 sliding gates (right group), a **mirrored copy of the whole group on the left** of the tower column (`gates.left`), iron fence + end pillar |
| Planter      | `frontDesk/Planter.jsx`       | "Green area" between the pool and the gate: curved terracotta curb, hedge, 5 agaves, 2 shrubs                                                                                              |
| Street lamps | `frontDesk/StreetLamps.jsx`   | 2 lamps, 8.5 m, arm over the road                                                                                                                                                          |

Everything is merged into one mesh **per material** (≈ 25 draw calls for the whole structure),
uses the same shared day/night materials as the rest of the map (new palette keys: `stucco`,
`trim`, `terracotta`, `terracottaDeep`, `wood`, `iron`, `glass`, `hedge`, `plant`, `stone`, `rock`, `rockDark`, `corten`, `pool`, `lampPole`, `lampLight`) and has no textures, except the sign (below). At night the windows glow warm and the lamp
heads light up.

## Where it stands (and why)

`structures/structures.config.js`:

```js
anchor: {
  roadId: 'suenos-del-mar',
  replaceHouses: [{ street: 'Sueños del Mar', number: '4' }, { street: 'Sueños del Mar', number: '5' }],
  lngLat: [-117.0918333, 32.4185278],   // fallback
},
exactLngLat: [-117.0918333, 32.4185278], // 32°25'06.7"N 117°05'30.6"W
```

1. The two houses are found; their midpoint is projected onto the road → **where** along the
   road. The road tangent gives the **orientation**: The road tangent gives the **orientation**: +X goes into the
   residence and the street is at -X. The tower, arched wall, waterwheel pool and planter form
   one **cluster**, turned 90° to the left (`FRONT_DESK.cluster`) so it stands as a vertical column
   along the road, next to the orange pillars: arched wall on the inside (top), then the tower,
   then the wheel and the planter towards the street (bottom). The tower door faces the road.
2. Houses 4 and 5 are removed, plus any house or context building under the footprint, and the
   trees around it (here: houses 4 and 5 and one tree). If the footprint sticks out of the blue
   line, the line is expanded (`core/polygon.js → unionWithConvex`) so the whole structure is
   inside the residence, hence clickable. With the current trace it already fits, so the line
   did not change.
3. If real data has no such houses, `anchor.lngLat` is used instead.

**About the coordinates.** `32°25'06.7"N 117°05'30.6"W` falls ≈ 330 m west of the residence
center, ≈ 70 m outside my hand-traced blue line and ≈ 160 m west of where the gate is in the trace
(the trace is approximate, see CALIBRATION.md). The entrance in your screenshot is at the Sueños del Mar gate, where houses 4
and 5 are, so I anchored it there. The exact coordinates are kept in the config and shown in the
info panel. When you replace the traced data with real OSM data, delete `replaceHouses` and the
structure will be placed with `lngLat` (the exact coordinates) instead.

## Interaction

Click the tower, the wall, the gates, the wheel or the **Front Desk** icon → info panel, the
camera centers on it and the wheel spins for **3 seconds** (eased, then it stops; each click
spins it again). The map renders on demand, so nothing runs while the wheel is still.
Lamps and the planter are not clickable (`pickable={false}`).

## Tuning the model

All measures are in **`structures/frontDesk/dimensions.js`**, in meters, with the local frame
documented at the top (cluster frame: `-X` = front of the tower, `-Z` = wheel side, `+Y` up; `clusterToStructure` maps it to the structure frame). Examples:

```js
tower: { h: 14, w: 5, d: 5 }            // tower size
wheel: { radius: 2.5, paddles: 18 }     // wheel
archWall: { arches: 3, height: 4.5 }
gates: { closedLeafZ: -2.1, openLeaf: { x: 0.35, z: 6.3 } }  // which gate is open
```

If you make the structure larger, update `FRONT_DESK_BOUNDS` (the ground rectangle used to clear
houses/trees and expand the boundary). A unit test fails if the model leaves its bounds.
Colors: `materials/palette.js`. Spin length / turns: `frontDesk/spin.js` (`SPIN_MS ≤ 3000`).

## Adding another structure

1. Geometry builders returning `{ materialKey: geometry }` (see `frontDesk/geometry.js`) and
   small components using `<PartMeshes build={...} dims={...} />`.
2. A root component like `FrontDesk.jsx` (click → `select({ kind: 'structure', id })`).
3. Register its `type` in `structures/registry.js`.
4. Add an entry (anchor, bounds, bilingual name/description, facts) to `structures.config.js`.

The layer (`StructuresLayer`) is one line in `blocks/registry.js`; set `enabled: false` there, or
`enabled: false` on the structure's config entry, to remove everything.

### Moving the tower column

`FRONT_DESK.cluster = { rotationY, x, z }` in `dimensions.js`: `rotationY` is the turn (π/2 = 90° left,
0 = the old horizontal row), `x` slides the column along the road (+ = into the residence), `z` moves it
sideways (more negative = farther from the road). Update `FRONT_DESK_BOUNDS` if you move it far.

### The Corten steel logo sign

`MonumentSign.jsx` + `signTexture.js`. Two canvas textures are painted once at start-up (no image
download, works offline): a weathered rust plate with a folded edge, and a glow map. The logo comes
from `frontDesk/assets/logo-mask.png` (your `logo.png` converted to white-on-transparent; the original
is kept in `docs/reference/front-desk/logo.png`) and is **cut out** of the plate: by day you see the logo's
navy through it, at night the cut-out glows warm (backlit). To change the logo, replace
`logo-mask.png` with another white-on-transparent image; sign size/height are in `FRONT_DESK.sign`.

### The pool and the wheel

`FRONT_DESK.wheel` (hub height, position — `wheel.x` must equal `tower.cx` to stay centered on the
tower) and `FRONT_DESK.wheelBase` (pool size, water level, rock pillar size/offset). The paddles
reach down to ≈ 0.5 m, below the water level (0.95 m).

### The left gate

`FRONT_DESK.gates.left = { dz, mirror }`: `dz` slides the copy sideways, `mirror: true` makes its
open leaf slide away from the tower. Set `left: null` to remove it. There is no road drawn under it
(the map data only has the right lane).
