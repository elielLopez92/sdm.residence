import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute } from 'three';

/**
 * Builds ONE geometry holding many flat ribbons (roads, outlines) lying on the ground plane.
 * items: [{ points: [[x, z], ...], width: meters, closed?: boolean }]
 * Joints are mitered, so curves look continuous. Merging keeps draw calls to a minimum.
 */
export function createRibbonsGeometry(items) {
  const positions = [];
  const indices = [];

  for (const { points, width, closed = false } of items) {
    const n = points.length;
    if (n < 2) continue;
    const half = width / 2;
    const segCount = closed ? n : n - 1;

    // unit normals per segment
    const normals = [];
    for (let i = 0; i < segCount; i++) {
      const a = points[i];
      const b = points[(i + 1) % n];
      const dx = b[0] - a[0];
      const dz = b[1] - a[1];
      const len = Math.hypot(dx, dz) || 1;
      normals.push([-dz / len, dx / len]);
    }

    const base = positions.length / 3;
    for (let i = 0; i < n; i++) {
      const prev = closed ? normals[(i - 1 + segCount) % segCount] : normals[Math.max(0, i - 1)];
      const next = closed ? normals[i % segCount] : normals[Math.min(segCount - 1, i)];
      let nx = prev[0] + next[0];
      let nz = prev[1] + next[1];
      const nl = Math.hypot(nx, nz) || 1;
      nx /= nl;
      nz /= nl;
      const cos = Math.max(0.45, nx * next[0] + nz * next[1]); // miter limit
      const k = half / cos;
      const [px, pz] = points[i];
      positions.push(px + nx * k, 0, pz + nz * k, px - nx * k, 0, pz - nz * k);
    }
    for (let i = 0; i < segCount; i++) {
      const j = (i + 1) % n;
      const l0 = base + i * 2;
      const r0 = l0 + 1;
      const l1 = base + j * 2;
      const r1 = l1 + 1;
      indices.push(l0, r0, l1, r0, r1, l1);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(new Uint32BufferAttribute(indices, 1));
  return geometry;
}
