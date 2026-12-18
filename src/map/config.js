// Central, framework-agnostic map settings.
export const MAP_CONFIG = {
  /**
   * Houses and POIs are only generated (and therefore clickable / labelled) INSIDE the
   * residence polygon (the blue line). Everything outside is visual context only.
   * See `buildMapData()` in src/map/data/index.js.
   */
  scope: 'residence',

  /** Initial camera (radians / meters). `distance` is refined to fit the residence on screen. */
  initialView: { polar: 0.92, azimuth: 0 },

  /**
   * The "Center on the residence" view (also the login backdrop): a perspective from the street,
   * outside the gate, looking INTO the residence with the Front Desk on the left.
   *   along     meters from the gate line into the residence (the point the camera looks at)
   *   side      meters across the road axis (negative = towards the Front Desk, positive = right)
   *   distance  camera ↔ target distance        polar  tilt (0 = top view, 1.3 = max, near-horizon)
   * `web` is used on landscape screens, `mobile` on portrait ones. 2D mode keeps the top view.
   */
  frontView: {
    structureId: 'front-desk',
    web: { along: 9, side: -4, distance: 29, polar: 1.3 },
    mobile: { along: 5, side: -8.3, distance: 33, polar: 1.15 },
  },

  limits: {
    minDistance: 28,
    maxDistance: 1500,
    maxPolar: 1.3, // ~75°, avoids looking at the horizon
  },

  /**
   * The only area the user can see/reach (the red rectangle). [lat, lng] corners, any order.
   * `includeResidence` widens it (convex hull) so the whole blue line always fits inside.
   * The camera cannot pan out of it and cannot zoom out farther than its size.
   */
  viewZone: {
    corners: [
      [32.419665, -117.099866], // left top
      [32.421455, -117.088056], // right top
      [32.416755, -117.086461], // right bottom
      [32.41527, -117.098155], // left bottom
    ],
    includeResidence: true,
  },

  showBoundary: true,
};
