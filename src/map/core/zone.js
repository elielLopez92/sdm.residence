// Pure helpers for the camera "view zone": a convex polygon (meters) the user may not leave.

const dot = (a, b) => a[0] * b[0] + a[1] * b[1];

/** Convex hull (Andrew's monotone chain). Returns CCW points in a y-up sense of [x, z]. */
export function convexHull(points) {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (pts.length < 3) return pts;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const build = (list) => {
    const h = [];
    for (const p of list) {
      while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop();
      h.push(p);
    }
    h.pop();
    return h;
  };
  return [...build(pts), ...build([...pts].reverse())];
}

/**
 * Builds a zone from a convex ring. Every edge becomes a half-plane
 * `dot(n, p - a) >= 0` (n = inward normal, `extent` = width of the zone along n).
 */
export function createZone(ring) {
  const hull = convexHull(ring);
  const area2 = hull.reduce((s, p, i) => {
    const q = hull[(i + 1) % hull.length];
    return s + (p[0] * q[1] - q[0] * p[1]);
  }, 0);
  const sign = area2 >= 0 ? 1 : -1;
  const edges = hull.map((a, i) => {
    const b = hull[(i + 1) % hull.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    // inward normal: rotate the edge direction by +90° (CCW polygon) or -90° (CW)
    const n = [(-(b[1] - a[1]) / len) * sign, ((b[0] - a[0]) / len) * sign];
    const extent = Math.max(...hull.map((v) => dot(n, [v[0] - a[0], v[1] - a[1]])));
    return { a, n, extent };
  });
  const xs = hull.map((p) => p[0]);
  const zs = hull.map((p) => p[1]);
  const bbox = {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minZ: Math.min(...zs),
    maxZ: Math.max(...zs),
  };
  const centroid = [
    hull.reduce((s, p) => s + p[0], 0) / hull.length,
    hull.reduce((s, p) => s + p[1], 0) / hull.length,
  ];
  return { ring: hull, edges, bbox, centroid };
}

/** Distance of `p` inside the zone (negative = outside) to its nearest edge. */
export function zoneDepth(zone, p) {
  return Math.min(...zone.edges.map((e) => dot(e.n, [p[0] - e.a[0], p[1] - e.a[1]])));
}

export const insideZone = (zone, p, eps = 1e-6) => zoneDepth(zone, p) >= -eps;

/**
 * Moves `p` into the zone. `half` = { hx, hz } is the half size of the visible ground rectangle
 * and `azimuth` the camera rotation: the zone is shrunk by the footprint's support along every
 * edge normal so the *visible area* (not only the target) stays inside. `inset` (0…1) scales
 * that shrink: 0 = only the target must stay inside, 1 = the whole view must.
 * The margin of an edge never exceeds half the zone's width along it, so it stays feasible.
 */
export function clampToZone(zone, p, { hx = 0, hz = 0, azimuth = 0, inset = 0 } = {}) {
  const rx = [Math.cos(azimuth), -Math.sin(azimuth)];
  const fz = [-Math.sin(azimuth), -Math.cos(azimuth)];
  const margins = zone.edges.map((e) => {
    const support = Math.abs(dot(e.n, rx)) * hx + Math.abs(dot(e.n, fz)) * hz;
    return Math.min(support * inset, e.extent / 2);
  });
  const out = [p[0], p[1]];
  for (let pass = 0; pass < 6; pass++) {
    let moved = false;
    zone.edges.forEach((e, i) => {
      const d = dot(e.n, [out[0] - e.a[0], out[1] - e.a[1]]);
      if (d < margins[i]) {
        out[0] += e.n[0] * (margins[i] - d);
        out[1] += e.n[1] * (margins[i] - d);
        moved = true;
      }
    });
    if (!moved) break;
  }
  return out;
}
