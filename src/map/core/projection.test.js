import { describe, expect, it } from 'vitest';
import { createProjection, dmsToDecimal } from './projection.js';

describe('projection', () => {
  it('converts the residence DMS coordinates (32°25\'06"N 117°05\'18"W)', () => {
    expect(dmsToDecimal(32, 25, 6, 'N')).toBeCloseTo(32.418333, 5);
    expect(dmsToDecimal(117, 5, 18, 'W')).toBeCloseTo(-117.088333, 5);
  });

  it('round-trips lng/lat ↔ local meters', () => {
    const projection = createProjection({ lat: 32.418333, lng: -117.088333 });
    expect(projection.toLocal([-117.088333, 32.418333])).toEqual([0, 0]);
    const [x, z] = projection.toLocal([-117.0875, 32.4175]);
    const [lng, lat] = projection.toLngLat([x, z]);
    expect(lng).toBeCloseTo(-117.0875, 8);
    expect(lat).toBeCloseTo(32.4175, 8);
  });

  it('uses x = east and z = south', () => {
    const projection = createProjection({ lat: 32.4, lng: -117.1 });
    const [x] = projection.toLocal([-117.099, 32.4]);
    const [, z] = projection.toLocal([-117.1, 32.401]);
    expect(x).toBeGreaterThan(0); // east
    expect(z).toBeLessThan(0); // north is -z
  });
});
