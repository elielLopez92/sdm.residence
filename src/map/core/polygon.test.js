import { describe, expect, it } from 'vitest';
import { polygonArea, pointInPolygon } from './geometry.js';
import {
  growQuad,
  nearestOnPolyline,
  polygonsOverlap,
  segmentIntersection,
  unionWithConvex,
} from './polygon.js';

const square = [
  [0, 0],
  [10, 0],
  [10, 10],
  [0, 10],
];

describe('polygon helpers', () => {
  it('finds the nearest point and direction on a polyline', () => {
    const line = [
      [0, 0],
      [10, 0],
      [10, 10],
    ];
    const n = nearestOnPolyline([4, 3], line);
    expect(n.point).toEqual([4, 0]);
    expect(n.tangent).toEqual([1, 0]);
    expect(n.s).toBe(4);
    expect(n.distance).toBe(3);
    expect(nearestOnPolyline([12, 6], line).tangent).toEqual([0, 1]);
  });

  it('intersects segments', () => {
    expect(segmentIntersection([0, 0], [10, 10], [0, 10], [10, 0]).point).toEqual([5, 5]);
    expect(segmentIntersection([0, 0], [1, 0], [0, 1], [1, 1])).toBeNull();
  });

  it('detects polygon overlaps (also contained and concave cases)', () => {
    const other = square.map(([x, z]) => [x + 8, z]);
    expect(polygonsOverlap(square, other)).toBe(true);
    expect(
      polygonsOverlap(
        square,
        other.map(([x, z]) => [x + 10, z]),
      ),
    ).toBe(false);
    expect(
      polygonsOverlap(square, [
        [4, 4],
        [6, 4],
        [6, 6],
        [4, 6],
      ]),
    ).toBe(true);
    const lShape = [
      [0, 0],
      [10, 0],
      [10, 2],
      [2, 2],
      [2, 10],
      [0, 10],
    ];
    expect(
      polygonsOverlap(lShape, [
        [5, 5],
        [8, 5],
        [8, 8],
        [5, 8],
      ]),
    ).toBe(false);
  });

  it('grows a quad outwards', () => {
    const grown = growQuad(square, 1);
    expect(polygonArea(grown)).toBeGreaterThan(polygonArea(square));
  });

  describe('unionWithConvex', () => {
    it('keeps the ring when the quad is already inside', () => {
      const quad = [
        [2, 2],
        [4, 2],
        [4, 4],
        [2, 4],
      ];
      expect(unionWithConvex(square, quad)).toBe(square);
    });

    it('adds the part of the quad that sticks out of one side', () => {
      const quad = [
        [8, 3],
        [14, 3],
        [14, 6],
        [8, 6],
      ];
      const ring = unionWithConvex(square, quad);
      expect(polygonArea(ring)).toBeCloseTo(100 + 4 * 3, 5);
      for (const p of quad) expect(pointInPolygon(p, ring) || p[0] === 14).toBe(true);
      expect(ring.some(([x, z]) => x === 14 && z === 3)).toBe(true);
    });

    it('works when the quad pokes out through a corner region of a concave ring', () => {
      const ring = [
        [0, 0],
        [20, 0],
        [20, 10],
        [12, 10],
        [12, 4],
        [8, 4],
        [8, 10],
        [0, 10],
      ];
      const quad = [
        [-4, 1],
        [4, 1],
        [4, 6],
        [-4, 6],
      ];
      const out = unionWithConvex(ring, quad);
      expect(polygonArea(out)).toBeCloseTo(polygonArea(ring) + 4 * 5, 5);
    });
  });
});
