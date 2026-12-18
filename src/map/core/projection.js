// Pure functions (no React / three imports) so they can be reused by scripts,
// tests and a future React Native port.
//
// Local coordinate system used everywhere in the 3D scene (meters):
//   x → east      y → up      z → SOUTH   (so "north" is -z, which is "up" on screen
//   when the camera looks down with azimuth 0).

const METERS_PER_DEG_LAT = 110574;
const METERS_PER_DEG_LNG_EQUATOR = 111320;

/** Converts DMS (degrees, minutes, seconds, hemisphere) to decimal degrees. */
export function dmsToDecimal(deg, min, sec, hemisphere) {
  const value = deg + min / 60 + sec / 3600;
  return hemisphere === 'S' || hemisphere === 'W' ? -value : value;
}

/** Creates a projection around an origin (equirectangular: exact enough for < 5 km). */
export function createProjection(origin) {
  const cosLat = Math.cos((origin.lat * Math.PI) / 180);
  const kx = METERS_PER_DEG_LNG_EQUATOR * cosLat;

  return {
    origin,
    /** [lng, lat] → [x, z] in meters. */
    toLocal([lng, lat]) {
      return [(lng - origin.lng) * kx, (origin.lat - lat) * METERS_PER_DEG_LAT];
    },
    /** [x, z] in meters → [lng, lat]. */
    toLngLat([x, z]) {
      return [origin.lng + x / kx, origin.lat - z / METERS_PER_DEG_LAT];
    },
  };
}
