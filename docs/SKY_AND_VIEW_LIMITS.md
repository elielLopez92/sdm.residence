# Sky and view limits (v0.3)

## 1. View zone — the camera cannot leave the red rectangle

`src/map/config.js → viewZone` holds the four `[lat, lng]` corners you gave:

| corner       | lat, lng               |
| ------------ | ---------------------- |
| left top     | 32.419665, -117.099866 |
| right top    | 32.421455, -117.088056 |
| right bottom | 32.416755, -117.086461 |
| left bottom  | 32.415270, -117.098155 |

They are projected to the local meter frame and become a convex polygon (`core/zone.js`).
Everything is enforced in `CameraController` (framework-agnostic, so it ports to native):

- **Zoom out:** the maximum distance is the one at which the visible ground equals the zone's
  size (`maxDistance()`), recalculated for every screen shape. The residence view (Home) is
  always allowed, so on a narrow phone the limit can be slightly larger than the zone's depth.
- **Pan:** the target is clamped inside the polygon. The closer to max zoom-out, the more the
  whole visible rectangle (not only the center) must fit; at max zoom-out the map is centered.
  Zoomed in at the Home distance you can reach every point of the zone.
- Zooming out, rotating, focusing a point (clicking POIs / the Front Desk) and the 2D/3D switch
  all re-apply the clamp.

**Note — your coordinates cut the east end of the residence.** About 11 points of the blue line
(up to ≈ 100 m) and ≈ 17 houses lie east of your right edge, and interaction must stay possible
there. So the zone used is the **convex hull of your rectangle plus the residence outline**
(`includeResidence: true`). Set it to `false` to use exactly your rectangle (then the east part of
the residence would not be reachable).

In 3D with a strong tilt the far side of the screen shows ground beyond the zone, as any
perspective view does; there the sky and the haze take over.

## 2. Sky (3D view only)

`src/map/sky/`

| file             | what                                                               |
| ---------------- | ------------------------------------------------------------------ |
| `SkyDome.jsx`    | inside-out sphere + a tiny gradient shader (one pass, no textures) |
| `skyUniforms.js` | the uniforms shared with `MapEnvironment` (which animates them)    |
| `skyModel.js`    | pure: palette + weather → sky colors (`resolveSkyPalette`)         |

- **Gradient:** horizon haze → mid → zenith by view elevation. Night adds soft stars.
- **3D only:** the dome hides itself when the camera looks (almost) straight down, so the 2D
  view has no sky (`MIN_POLAR_FOR_SKY`).
- **Day / night:** colors live in `palette.js` (`skyZenith`, `skyMid`, `skyHorizon`,
  `skyOvercast`, `starVisibility`) and cross-fade with the same 450 ms tween as the map.
- **Ocean:** the fog color is the sky's horizon color, so distant ocean, beach and land melt
  into the horizon instead of ending in a hard edge. The fog now starts at 1.5× and ends at
  3.2× + 600 m of the camera distance. The traced ocean was also extended ≈ 11 km
  (`scripts/trace/source.mjs`, `npm run data:generate`) so the sea reaches the horizon.
  Tune the horizon color in `palette.js` if you want a deeper or paler sea line.
- **Cost:** one extra draw call; nothing is rendered continuously (`frameloop="demand"`).

### Weather-ready

`useAppStore` has `weather: { cloudCover }` (0 clear … 1 overcast) and `setWeather()`.
A future weather integration only needs:

```js
useAppStore.getState().setWeather({ cloudCover: 0.7 }); // greys the sky, hides the stars
useAppStore.getState().setTheme('night'); // sunrise / sunset
```

Sky, haze and stars cross-fade by themselves. To add more conditions (rain, fog, sunset
palette) extend `resolveSkyPalette` in `skyModel.js`; no other file changes.
