// Pure 2D geometry helpers on the ground plane. Points are [x, z] pairs in meters.

export const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Ray-casting point in polygon test. `ring` is an array of [x, z]. */
export function pointInPolygon(point, ring) {
  const [px, pz] = point;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i];
    const [xj, zj] = ring[j];
    if (zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export function distToSegment(p, a, b) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len2 = dx * dx + dz * dz;
  let t = len2 === 0 ? 0 : ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dz));
}

export function distToPolyline(p, line) {
  let best = Infinity;
  for (let i = 0; i < line.length - 1; i++)
    best = Math.min(best, distToSegment(p, line[i], line[i + 1]));
  return best;
}

/** Inside the polygon, or closer to its outline than `tolerance` meters. */
export function pointInPolygonTolerant(point, ring, tolerance = 0) {
  if (pointInPolygon(point, ring)) return true;
  if (tolerance <= 0) return false;
  return distToPolyline(point, [...ring, ring[0]]) <= tolerance;
}

export function polygonArea(ring) {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  }
  return Math.abs(a) / 2;
}

export function polygonCentroid(ring) {
  let a = 0;
  let cx = 0;
  let cz = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    a += f;
    cx += (ring[j][0] + ring[i][0]) * f;
    cz += (ring[j][1] + ring[i][1]) * f;
  }
  if (a === 0) return ring[0];
  return [cx / (3 * a), cz / (3 * a)];
}

export function polylineLength(line) {
  let len = 0;
  for (let i = 0; i < line.length - 1; i++) len += dist(line[i], line[i + 1]);
  return len;
}

/** Point + unit tangent at arc-length `s` along a polyline. */
export function pointAtLength(line, s) {
  let acc = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const seg = dist(line[i], line[i + 1]);
    if (acc + seg >= s || i === line.length - 2) {
      const t = seg === 0 ? 0 : Math.min(1, Math.max(0, (s - acc) / seg));
      const a = line[i];
      const b = line[i + 1];
      const dx = seg === 0 ? 1 : (b[0] - a[0]) / seg;
      const dz = seg === 0 ? 0 : (b[1] - a[1]) / seg;
      return { point: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], tangent: [dx, dz] };
    }
    acc += seg;
  }
  return { point: line[0], tangent: [1, 0] };
}

/**
 * Centripetal-ish Catmull-Rom smoothing → evenly spaced polyline.
 * Used by the sample-data generator so hand-traced roads look like real curves.
 */
export function smoothPolyline(points, spacing = 4) {
  if (points.length < 3) return resample(points, spacing);
  const out = [];
  const get = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    const steps = Math.max(2, Math.ceil(dist(p1, p2) / (spacing * 0.75)));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 *
          (2 * p1[0] +
            (-p0[0] + p2[0]) * t +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 *
          (2 * p1[1] +
            (-p0[1] + p2[1]) * t +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(points[points.length - 1]);
  return resample(out, spacing);
}

/** Re-samples a polyline at a (roughly) constant spacing, keeping first and last point. */
export function resample(line, spacing) {
  const total = polylineLength(line);
  if (total === 0) return line.slice();
  const n = Math.max(1, Math.round(total / spacing));
  const out = [];
  for (let i = 0; i <= n; i++) out.push(pointAtLength(line, (total * i) / n).point);
  return out;
}

/** Extends a polyline beyond its ends along the end tangents. */
export function extendPolyline(line, { start = 0, end = 0 } = {}) {
  const out = line.slice();
  if (start > 0) {
    const [a, b] = [line[0], line[1]];
    const d = dist(a, b) || 1;
    out.unshift([a[0] + ((a[0] - b[0]) / d) * start, a[1] + ((a[1] - b[1]) / d) * start]);
  }
  if (end > 0) {
    const [a, b] = [line[line.length - 1], line[line.length - 2]];
    const d = dist(a, b) || 1;
    out.push([a[0] + ((a[0] - b[0]) / d) * end, a[1] + ((a[1] - b[1]) / d) * end]);
  }
  return out;
}

/** Oriented rectangle corners. `u` is the unit direction of the width axis. */
export function obbCorners(center, u, width, depth) {
  const v = [-u[1], u[0]];
  const hw = width / 2;
  const hd = depth / 2;
  return [
    [center[0] - u[0] * hw - v[0] * hd, center[1] - u[1] * hw - v[1] * hd],
    [center[0] + u[0] * hw - v[0] * hd, center[1] + u[1] * hw - v[1] * hd],
    [center[0] + u[0] * hw + v[0] * hd, center[1] + u[1] * hw + v[1] * hd],
    [center[0] - u[0] * hw + v[0] * hd, center[1] - u[1] * hw + v[1] * hd],
  ];
}

/** Separating-axis overlap test between two convex quads (with optional `gap`). */
export function convexOverlap(a, b, gap = 0) {
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p1 = poly[i];
      const p2 = poly[(i + 1) % poly.length];
      const nx = p2[1] - p1[1];
      const nz = p1[0] - p2[0];
      const len = Math.hypot(nx, nz) || 1;
      let minA = Infinity;
      let maxA = -Infinity;
      let minB = Infinity;
      let maxB = -Infinity;
      for (const p of a) {
        const d = (p[0] * nx + p[1] * nz) / len;
        minA = Math.min(minA, d);
        maxA = Math.max(maxA, d);
      }
      for (const p of b) {
        const d = (p[0] * nx + p[1] * nz) / len;
        minB = Math.min(minB, d);
        maxB = Math.max(maxB, d);
      }
      if (maxA + gap < minB || maxB + gap < minA) return false;
    }
  }
  return true;
}

export function bboxOf(points) {
  let minX = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxZ = -Infinity;
  for (const [x, z] of points) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  }
  return { minX, maxX, minZ, maxZ };
}

/** Small deterministic PRNG (mulberry32) so generated scenes are stable between runs. */
export function createRng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
