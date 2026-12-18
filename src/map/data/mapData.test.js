import { describe, expect, it } from 'vitest';
import { pointInPolygon } from '../core/geometry.js';
import { mapData } from './index.js';

describe('map data (GeoJSON → render structures)', () => {
  it('loads every layer', () => {
    expect(mapData.roads.length).toBeGreaterThan(10);
    expect(mapData.houses.length).toBeGreaterThan(30);
    expect(mapData.contextBuildings.length).toBeGreaterThan(10);
    expect(mapData.trees.length).toBeGreaterThan(50);
    expect(mapData.areas.some((a) => a.kind === 'water')).toBe(true);
    expect(mapData.areas.some((a) => a.kind === 'beach')).toBe(true);
  });

  it('is centered on the residence coordinates (32°25\'06"N 117°05\'18"W)', () => {
    expect(mapData.meta.origin.lat).toBeCloseTo(32.418333, 4);
    expect(mapData.meta.origin.lng).toBeCloseTo(-117.088333, 4);
    expect(Math.abs(mapData.residence.center[0])).toBeLessThan(5);
    expect(Math.abs(mapData.residence.center[1])).toBeLessThan(5);
  });

  it('only exposes interactive houses INSIDE the blue line', () => {
    for (const house of mapData.houses) {
      expect(pointInPolygon(house.center, mapData.residence.ring)).toBe(true);
    }
    for (const b of mapData.contextBuildings) {
      const cx = b.footprint.reduce((s, p) => s + p[0], 0) / b.footprint.length;
      const cz = b.footprint.reduce((s, p) => s + p[1], 0) / b.footprint.length;
      expect(pointInPolygon([cx, cz], mapData.residence.ring)).toBe(false);
    }
  });

  it('only keeps visible POIs inside the residence', () => {
    expect(mapData.pois.length).toBeGreaterThan(0);
    for (const poi of mapData.pois) expect(poi.inResidence).toBe(true);
  });

  it('groups houses into zones that cover all of them', () => {
    const total = mapData.zones.reduce((sum, z) => sum + z.houses.length, 0);
    expect(total).toBe(mapData.houses.length);
    expect(mapData.zones.every((z) => z.id && z.name)).toBe(true);
  });

  it('classifies roads', () => {
    const kinds = new Set(mapData.roads.map((r) => r.kind));
    expect(kinds.has('motorway')).toBe(true);
    expect(kinds.has('residential')).toBe(true);
    expect(mapData.roads.some((r) => r.closed)).toBe(true); // roundabout
  });

  it('has bilingual POI names', () => {
    for (const poi of mapData.pois) {
      expect(poi.name.es).toBeTruthy();
      expect(poi.name.en).toBeTruthy();
    }
  });
});
