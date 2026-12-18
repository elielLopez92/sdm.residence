import { describe, expect, it } from 'vitest';
import { pointInPolygon, polygonArea } from '../core/geometry.js';
import { polygonsOverlap, segmentIntersection } from '../core/polygon.js';
import { baseMapData, mapData } from '../data/index.js';
import { toWorld } from './placement.js';
import { structureDefs } from './structures.config.js';
import { FRONT_DESK, FRONT_DESK_BOUNDS, clusterToStructure } from './frontDesk/dimensions.js';

const fd = mapData.structures.find((s) => s.id === 'front-desk');

describe('Front Desk placement', () => {
  it('exists and is anchored on the Sueños del Mar entrance road', () => {
    expect(fd).toBeTruthy();
    const road = mapData.roads.find((r) => r.id === 'suenos-del-mar');
    const d = Math.min(
      ...road.points.map((p) =>
        Math.hypot(p[0] - fd.placement.origin[0], p[1] - fd.placement.origin[1]),
      ),
    );
    expect(d).toBeLessThan(3);
  });

  it('replaces houses 4 and 5 of Sueños del Mar', () => {
    const base = baseMapData.houses.filter(
      (h) => h.street === 'Sueños del Mar' && ['4', '5'].includes(h.number),
    );
    expect(base).toHaveLength(2);
    expect(fd.placement.replacedHouseIds.sort()).toEqual(base.map((h) => h.id).sort());
    const left = mapData.houses.filter(
      (h) => h.street === 'Sueños del Mar' && ['4', '5'].includes(h.number),
    );
    expect(left).toHaveLength(0);
  });

  it('removes only what lies under the footprint (all other houses stay)', () => {
    const removed = baseMapData.houses.length - mapData.houses.length;
    expect(removed).toBeGreaterThanOrEqual(2);
    expect(removed).toBeLessThanOrEqual(5);
    for (const h of mapData.houses)
      expect(polygonsOverlap(h.footprint, fd.placement.footprint)).toBe(false);
    const total = mapData.zones.reduce((s, z) => s + z.houses.length, 0);
    expect(total).toBe(mapData.houses.length);
  });

  it('faces the street: +X goes into the residence and the tower column is on the LEFT (north side)', () => {
    const { origin, tangent, right } = fd.placement;
    const toCenter = [
      mapData.residence.center[0] - origin[0],
      mapData.residence.center[1] - origin[1],
    ];
    expect(tangent[0] * toCenter[0] + tangent[1] * toCenter[1]).toBeGreaterThan(0);
    // the tower (structure z < 0) is on the left of someone walking into the residence
    const [tx, tz] = clusterToStructure([FRONT_DESK.tower.cx, FRONT_DESK.tower.cz]);
    const tower = toWorld(fd.placement, [tx, tz]);
    const side = (tower[0] - origin[0]) * -right[0] + (tower[1] - origin[1]) * -right[1];
    expect(side).toBeGreaterThan(8);
    // the replaced houses were on that same (left) side
    const base = baseMapData.houses.filter((h) => fd.placement.replacedHouseIds.includes(h.id));
    for (const h of base) {
      expect(
        (h.center[0] - origin[0]) * -right[0] + (h.center[1] - origin[1]) * -right[1],
      ).toBeGreaterThan(0);
    }
  });

  it('keeps the whole footprint inside the (expanded) blue line', () => {
    for (const p of fd.placement.footprint) {
      const inside = pointInPolygon(p, mapData.residence.ring);
      const nearEdge = mapData.residence.ring.some(
        (q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.05,
      );
      expect(inside || nearEdge).toBe(true);
    }
    expect(mapData.residence.ring.length).toBeGreaterThanOrEqual(baseMapData.residence.ring.length);
  });

  it('clears trees around the structure', () => {
    for (const t of mapData.trees)
      expect(pointInPolygon([t.x, t.z], fd.placement.clearArea)).toBe(false);
  });

  it('records the surveyed coordinates and how far this trace is from them', () => {
    expect(fd.exactDms).toBe(`32°25'06.7"N 117°05'30.6"W`);
    const exact = fd.placement.exactLocal;
    expect(Math.abs(exact[0] + 329)).toBeLessThan(2); // ≈ 329 m west of the residence origin
    expect(Math.abs(exact[1] + 21.5)).toBeLessThan(2);
  });

  it('keeps the config and the local bounds consistent', () => {
    expect(structureDefs[0].bounds).toBe(FRONT_DESK_BOUNDS);
    expect(FRONT_DESK_BOUNDS.minX).toBeLessThan(0);
    expect(FRONT_DESK_BOUNDS.maxX).toBeGreaterThan(0);
  });
});

describe('expanded boundary', () => {
  it('stays a simple polygon (no self-intersections)', () => {
    const ring = mapData.residence.ring;
    const n = ring.length;
    for (let i = 0; i < n; i++) {
      for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue; // adjacent through the closing edge
        const hit = segmentIntersection(ring[i], ring[(i + 1) % n], ring[j], ring[(j + 1) % n]);
        expect(hit).toBeNull();
      }
    }
  });

  it('only grows (never loses area) and reports how much', () => {
    const grown = polygonArea(mapData.residence.ring) - polygonArea(baseMapData.residence.ring);
    expect(grown).toBeGreaterThanOrEqual(0);
    expect(grown).toBeLessThan(1500);
  });
});
