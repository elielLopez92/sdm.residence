import { describe, expect, it } from 'vitest';
import { clampToZone, convexHull, createZone, insideZone, zoneDepth } from './zone.js';

const square = [
  [0, 0],
  [100, 0],
  [100, 60],
  [0, 60],
];

describe('zone', () => {
  it('builds the convex hull and ignores interior / collinear points', () => {
    const hull = convexHull([...square, [50, 30], [50, 0]]);
    expect(hull).toHaveLength(4);
  });

  it('detects inside / outside for either winding', () => {
    for (const ring of [square, [...square].reverse()]) {
      const z = createZone(ring);
      expect(insideZone(z, [50, 30])).toBe(true);
      expect(insideZone(z, [150, 30])).toBe(false);
      expect(zoneDepth(z, [10, 30])).toBeCloseTo(10);
    }
  });

  it('clamps a point to the nearest edge', () => {
    const z = createZone(square);
    expect(clampToZone(z, [300, 30])).toEqual([100, 30]);
    const [x, y] = clampToZone(z, [-20, -20]);
    expect(Math.abs(x)).toBeLessThan(1e-9);
    expect(Math.abs(y)).toBeLessThan(1e-9);
  });

  it('shrinks by the visible footprint, never beyond the zone center', () => {
    const z = createZone(square);
    const [x] = clampToZone(z, [100, 30], { hx: 20, hz: 10, azimuth: 0, inset: 1 });
    expect(x).toBeCloseTo(80);
    // footprint bigger than the zone → collapses to the middle line, still feasible
    const [cx, cz] = clampToZone(z, [5, 5], { hx: 500, hz: 500, azimuth: 0, inset: 1 });
    expect(cx).toBeCloseTo(50);
    expect(cz).toBeCloseTo(30);
    // inset 0 → only the target must be inside
    expect(clampToZone(z, [100, 30], { hx: 20, hz: 10, inset: 0 })[0]).toBeCloseTo(100);
  });
});
