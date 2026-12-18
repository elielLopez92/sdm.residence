import { describe, expect, it } from 'vitest';
import { createRibbonsGeometry } from './ribbon.js';
import {
  createBuildingGeometry,
  createFlatPolygonsGeometry,
  createMergedBuildings,
} from './shapes.js';

const footprint = [
  [0, 0],
  [10, 0],
  [10, 8],
  [0, 8],
];

describe('three.js geometry builders', () => {
  it('extrudes a building upwards (y up, footprint stays on x/z)', () => {
    const g = createBuildingGeometry(footprint, 6);
    g.computeBoundingBox();
    expect(g.boundingBox.min.y).toBeCloseTo(0);
    expect(g.boundingBox.max.y).toBeCloseTo(6);
    expect(g.boundingBox.min.x).toBeCloseTo(0);
    expect(g.boundingBox.max.x).toBeCloseTo(10);
    expect(g.boundingBox.min.z).toBeCloseTo(0);
    expect(g.boundingBox.max.z).toBeCloseTo(8);
  });

  it('merges many buildings into one geometry', () => {
    const g = createMergedBuildings([
      { footprint, height: 3 },
      { footprint: footprint.map(([x, z]) => [x + 20, z]), height: 5 },
    ]);
    g.computeBoundingBox();
    expect(g.boundingBox.max.x).toBeCloseTo(30);
    expect(g.boundingBox.max.y).toBeCloseTo(5);
  });

  it('builds flat polygons on the ground plane', () => {
    const g = createFlatPolygonsGeometry([[footprint]]);
    expect(g.index.count).toBe(6);
    g.computeBoundingBox();
    expect(g.boundingBox.max.y).toBe(0);
  });

  it('builds a ribbon with the requested width', () => {
    const g = createRibbonsGeometry([
      {
        points: [
          [0, 0],
          [10, 0],
        ],
        width: 4,
      },
    ]);
    g.computeBoundingBox();
    expect(g.boundingBox.min.z).toBeCloseTo(-2);
    expect(g.boundingBox.max.z).toBeCloseTo(2);
    expect(g.index.count).toBe(6);
  });

  it('closes a ribbon loop', () => {
    const loop = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ];
    const g = createRibbonsGeometry([{ points: loop, width: 1, closed: true }]);
    expect(g.index.count).toBe(4 * 6);
  });
});
