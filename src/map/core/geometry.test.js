import { describe, expect, it } from 'vitest';
import {
  convexOverlap,
  createRng,
  obbCorners,
  pointAtLength,
  pointInPolygon,
  pointInPolygonTolerant,
  polygonArea,
  polygonCentroid,
  polylineLength,
  resample,
  smoothPolyline,
} from './geometry.js';

const square = [
  [0, 0],
  [10, 0],
  [10, 10],
  [0, 10],
];

describe('geometry', () => {
  it('detects points inside / outside a polygon', () => {
    expect(pointInPolygon([5, 5], square)).toBe(true);
    expect(pointInPolygon([15, 5], square)).toBe(false);
    expect(pointInPolygonTolerant([10.5, 5], square, 1)).toBe(true);
    expect(pointInPolygonTolerant([12, 5], square, 1)).toBe(false);
  });

  it('computes area and centroid', () => {
    expect(polygonArea(square)).toBe(100);
    expect(polygonCentroid(square)).toEqual([5, 5]);
  });

  it('measures and samples polylines', () => {
    const line = [
      [0, 0],
      [10, 0],
      [10, 10],
    ];
    expect(polylineLength(line)).toBe(20);
    const { point, tangent } = pointAtLength(line, 15);
    expect(point).toEqual([10, 5]);
    expect(tangent).toEqual([0, 1]);
    const resampled = resample(line, 5);
    expect(resampled[0]).toEqual([0, 0]);
    expect(resampled.at(-1)).toEqual([10, 10]);
    expect(resampled.length).toBe(5);
  });

  it('smooths a polyline keeping its end points', () => {
    const pts = [
      [0, 0],
      [20, 10],
      [40, 0],
    ];
    const out = smoothPolyline(pts, 2);
    expect(out[0]).toEqual([0, 0]);
    expect(out.at(-1)[0]).toBeCloseTo(40);
    expect(out.at(-1)[1]).toBeCloseTo(0);
    expect(out.length).toBeGreaterThan(10);
  });

  it('tests convex overlaps', () => {
    const a = obbCorners([0, 0], [1, 0], 10, 10);
    expect(convexOverlap(a, obbCorners([8, 0], [1, 0], 10, 10))).toBe(true);
    expect(convexOverlap(a, obbCorners([20, 0], [1, 0], 10, 10))).toBe(false);
    expect(convexOverlap(a, obbCorners([11, 0], [1, 0], 10, 10), 0)).toBe(false);
    expect(convexOverlap(a, obbCorners([11, 0], [1, 0], 10, 10), 2)).toBe(true);
  });

  it('has a deterministic RNG', () => {
    const a = createRng(7);
    const b = createRng(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});
