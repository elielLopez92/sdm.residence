import { dist, pointAtLength, pointInPolygon, polylineLength } from './geometry.js';

// Pure 2D polygon helpers on the ground plane ([x, z] pairs, meters).

/** Closest point of a polyline to `p` → { point, tangent, s (arc length), distance }. */
export function nearestOnPolyline(p, line) {
  let best = { distance: Infinity, point: line[0], tangent: [1, 0], s: 0 };
  let acc = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i];
    const b = line[i + 1];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    if (len > 0) {
      const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (len * len)));
      const q = [a[0] + dx * t, a[1] + dz * t];
      const d = dist(p, q);
      if (d < best.distance)
        best = { distance: d, point: q, tangent: [dx / len, dz / len], s: acc + len * t };
    }
    acc += len;
  }
  return best;
}

/** Intersection of segments a→b and c→d → { t, u, point } (t along a→b, u along c→d) or null. */
export function segmentIntersection(a, b, c, d) {
  const r = [b[0] - a[0], b[1] - a[1]];
  const s = [d[0] - c[0], d[1] - c[1]];
  const denom = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(denom) < 1e-12) return null;
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / denom;
  const u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / denom;
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  return { t, u, point: [a[0] + r[0] * t, a[1] + r[1] * t] };
}

/** True when two simple polygons share any area (works for concave polygons). */
export function polygonsOverlap(a, b) {
  for (let i = 0; i < a.length; i++) {
    const a1 = a[i];
    const a2 = a[(i + 1) % a.length];
    for (let j = 0; j < b.length; j++) {
      if (segmentIntersection(a1, a2, b[j], b[(j + 1) % b.length])) return true;
    }
  }
  return pointInPolygon(a[0], b) || pointInPolygon(b[0], a);
}

/** Axis-free "grow" of a convex quad outwards from its centroid by `margin` meters. */
export function growQuad(quad, margin) {
  const cx = quad.reduce((s, p) => s + p[0], 0) / quad.length;
  const cz = quad.reduce((s, p) => s + p[1], 0) / quad.length;
  return quad.map(([x, z]) => {
    const dx = x - cx;
    const dz = z - cz;
    const len = Math.hypot(dx, dz) || 1;
    return [x + (dx / len) * margin, z + (dz / len) * margin];
  });
}

function polylineMidpoint(points) {
  return pointAtLength(points, polylineLength(points) / 2).point;
}

/**
 * Union of a simple `ring` with a convex polygon `quad` that crosses its outline once
 * (enters and leaves). The ring portion that falls inside the quad is replaced by the part of
 * the quad outline that lies OUTSIDE the ring. Returns the same ring if the quad is already
 * fully inside, or the ring unchanged when there is no crossing.
 */
export function unionWithConvex(ring, quad) {
  if (quad.every((p) => pointInPolygon(p, ring))) return ring;

  const n = ring.length;
  const crossings = [];
  for (let i = 0; i < n; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % n];
    for (let e = 0; e < quad.length; e++) {
      const hit = segmentIntersection(a, b, quad[e], quad[(e + 1) % quad.length]);
      if (hit) crossings.push({ i, t: hit.t, edge: e, frac: hit.u, point: hit.point });
    }
  }
  crossings.sort((p, q) => p.i - q.i || p.t - q.t);

  // classify: entering the quad when the point just after the crossing is inside it
  const enters = (c) => {
    const a = ring[c.i];
    const b = ring[(c.i + 1) % n];
    const t = Math.min(1, c.t + 1e-4);
    return pointInPolygon([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], quad);
  };
  const entryIdx = crossings.findIndex(enters);
  if (entryIdx === -1) return ring;
  let exitIdx = -1;
  for (let k = 1; k <= crossings.length; k++) {
    const idx = (entryIdx + k) % crossings.length;
    if (!enters(crossings[idx])) {
      exitIdx = idx;
      break;
    }
  }
  if (exitIdx === -1) return ring;
  const entry = crossings[entryIdx];
  const exit = crossings[exitIdx];

  // the two ways around the quad outline from entry to exit
  const pos = (c) => c.edge + c.frac; // perimeter position in [0, 4)
  const sE = pos(entry);
  const sX = pos(exit);
  const m = quad.length;
  const forwardLen = (((sX - sE) % m) + m) % m;
  const backwardLen = (((sE - sX) % m) + m) % m;
  const forward = [];
  for (let k = 1; k <= m; k++) {
    const p = Math.floor(sE) + k;
    if (p - sE < forwardLen - 1e-9) forward.push(quad[p % m]);
  }
  const backward = [];
  for (let k = 0; k < m; k++) {
    const p = Math.ceil(sE) - 1 - k;
    if (sE - p < backwardLen - 1e-9) backward.push(quad[((p % m) + m) % m]);
  }
  const arcs = [
    [entry.point, ...forward, exit.point],
    [entry.point, ...backward, exit.point],
  ];
  const outside = arcs.find((arc) => !pointInPolygon(polylineMidpoint(arc), ring)) ?? arcs[0];

  // ring vertices that stay: from just after the exit, around, up to the entry edge (inclusive)
  const keptCount = ((entry.i - exit.i - 1 + n) % n) + 1;
  const kept = [];
  for (let k = 0; k < keptCount; k++) kept.push(ring[(exit.i + 1 + k) % n]);
  return [...kept, ...outside];
}
