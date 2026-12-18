# Adding, removing and customizing blocks

## 1. Add a top-level block (e.g. a lighthouse, a wall, a sports field)

```jsx
// src/map/blocks/context/Wall.jsx
import { useMapMaterials } from '../../materials/useMapTheme.js';
import { RENDER_ORDER } from '../../materials/palette.js';
import { noRaycast } from '../../core/noRaycast.js';

export function Wall() {
  const materials = useMapMaterials();
  return (
    <mesh
      position={[0, 1.5, 0]}
      material={materials.context}
      renderOrder={RENDER_ORDER.buildings}
      raycast={noRaycast}
    >
      <boxGeometry args={[40, 3, 0.5]} />
    </mesh>
  );
}
```

Register it — one line in `src/map/blocks/registry.js`:

```js
{ id: 'wall', Component: Wall },
```

Remove a block: delete the line, or set `enabled: false`. Pass options with `props: {...}`.

## 2. Place a custom block with real coordinates

Edit `src/map/blocks/residence/residence.config.js`:

```js
customBlocks: [
  { id: 'gazebo-parque', Component: Gazebo, lngLat: [-117.0884, 32.41925], rotation: 0.3 },
  { id: 'pool', Component: Pool, position: [40, -25] },   // meters: x east, z south
],
```

`lngLat` can be pasted from Google/OSM (`[lng, lat]` order!). `Gazebo.jsx` in
`blocks/examples/` is a working example.

## 3. Hide a generated zone

`hiddenZones: ['atenea-a']` — zone ids are `data.zones[].id` (street id + side `a` / `b`).

## 4. New colors

Add the key to `PALETTES.day` **and** `PALETTES.night` in `materials/palette.js`, and to
`FLAT_KEYS` (unlit ground layers) or `LIT_KEYS` (lit objects). It is then available as
`materials.<key>` and is included in the day/night fade automatically.

## 5. New POI icon / kind

`pois.geo.json` → property `"x:icon": "myKind"`; add its SVG in `ui/poiIcons.jsx` and its
color in `ui/poiColors.js`.

## 6. Make a custom block clickable

Copy the handlers of `blocks/residence/House.jsx` (`onClick` with the `e.delta > 6` drag
guard, `select({...})`, `cameraBus.api?.focus(x, z, distance)`) and extend `InfoPanel.jsx`
with the new `selection.kind`.

## 7. Rules of thumb

- Anything that should NOT be pickable: `raycast={noRaycast}`.
- Many identical objects (≥ 50): use `<instancedMesh>` like `Trees.jsx`.
- Flat things on the ground: use a `RENDER_ORDER` layer, not a tiny `y` offset.
- Dispose geometries you create in `useMemo` with a `useEffect` cleanup.
