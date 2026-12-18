import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { insideZone } from '../core/zone.js';
import { MAP_CONFIG } from '../config.js';
import { mapData } from '../data/index.js';
import { CameraController, createControllerOptions } from './CameraController.js';

// generic camera behavior is tested on the plain residence-fit home (north up)...
const make = (config = { ...MAP_CONFIG, frontView: undefined }, size = [1200, 800]) => {
  const c = new CameraController(createControllerOptions(mapData, config));
  c.setViewport(...size);
  return c;
};
// ...and the street-level front view with the real config
const makeFront = (size) => make(MAP_CONFIG, size);

describe('CameraController', () => {
  it('frames the residence on start', () => {
    const c = make();
    expect(c.view.distance).toBeGreaterThan(MAP_CONFIG.limits.minDistance);
    expect(c.view.x).toBeCloseTo(mapData.residence.center[0]);
  });

  it('pans following the finger (drag right → map moves right → target moves west)', () => {
    const c = make();
    const x0 = c.goal.x;
    c.pan(100, 0);
    expect(c.goal.x).toBeLessThan(x0);
  });

  it('drag down moves the target north (-z) at azimuth 0', () => {
    const c = make();
    const z0 = c.goal.z;
    c.pan(0, 100);
    expect(c.goal.z).toBeLessThan(z0);
  });

  it('clamps zoom and tilt to the configured limits', () => {
    const c = make();
    for (let i = 0; i < 50; i++) c.zoom(0.5);
    expect(c.goal.distance).toBe(MAP_CONFIG.limits.minDistance);
    for (let i = 0; i < 80; i++) c.zoom(2);
    expect(c.goal.distance).toBe(c.maxDistance()); // limited by the view zone, never above the config cap
    expect(c.goal.distance).toBeLessThanOrEqual(MAP_CONFIG.limits.maxDistance);
    c.rotate(0, 10);
    expect(c.goal.polar).toBe(MAP_CONFIG.limits.maxPolar);
  });

  it('switches 2D ↔ 3D and remembers the tilt', () => {
    const c = make();
    c.rotate(0, -0.2);
    const tilt = c.goal.polar;
    c.setMode('2d');
    expect(c.goal.polar).toBe(0);
    c.rotate(0, 0.5); // ignored in 2D
    expect(c.goal.polar).toBe(0);
    c.setMode('3d');
    expect(c.goal.polar).toBe(tilt);
  });

  it('converges smoothly to the goal and reports when it stops', () => {
    const c = make();
    c.zoom(0.5);
    let frames = 0;
    while (c.update(1 / 60) && frames < 600) frames++;
    expect(frames).toBeGreaterThan(5);
    expect(frames).toBeLessThan(600);
    expect(c.view.distance).toBeCloseTo(c.goal.distance, 2);
  });

  it('keeps the target inside the bounds', () => {
    const c = make();
    c.pan(-1e6, -1e6);
    expect(c.goal.x).toBeLessThanOrEqual(c.bounds.maxX);
    expect(c.goal.z).toBeLessThanOrEqual(c.bounds.maxZ);
  });

  it('places the camera looking at the target', () => {
    const c = make();
    const camera = new PerspectiveCamera();
    c.applyTo(camera, null);
    expect(camera.position.y).toBeGreaterThan(0);
    expect(camera.position.z).toBeGreaterThan(c.view.z); // south of target at azimuth 0
  });

  it('notifies subscribers', () => {
    const c = make();
    let calls = 0;
    const off = c.subscribe(() => calls++);
    c.pan(10, 10);
    off();
    c.pan(10, 10);
    expect(calls).toBe(1);
  });

  describe('view zone (red rectangle)', () => {
    const inside = (c, x, z) => insideZone(c.zone, [x, z], 0.5);

    it('contains the whole residence, its center and the Front Desk', () => {
      const c = make();
      for (const p of mapData.residence.ring) expect(inside(c, p[0], p[1])).toBe(true);
      expect(inside(c, c.home.x, c.home.z)).toBe(true);
      for (const s of mapData.structures)
        expect(inside(c, s.placement.origin[0], s.placement.origin[1])).toBe(true);
    });

    it('cannot pan out of the zone, however far the user drags', () => {
      const c = make();
      for (const [dx, dy] of [
        [-4000, 0],
        [4000, 0],
        [0, 4000],
        [0, -4000],
        [3000, 3000],
      ]) {
        for (let i = 0; i < 6; i++) c.pan(dx, dy);
        expect(inside(c, c.goal.x, c.goal.z)).toBe(true);
      }
    });

    it('cannot zoom out farther than the zone, and the visible area then stays inside it', () => {
      const c = make();
      for (let i = 0; i < 80; i++) c.zoom(2);
      const max = c.maxDistance();
      expect(c.goal.distance).toBe(max);
      expect(max).toBeLessThan(MAP_CONFIG.limits.maxDistance);
      const k = 2 * Math.tan((45 * Math.PI) / 360);
      const hx = (max * k * 1.5) / 2; // viewport 1200 × 800
      const hz = (max * k) / 2;
      const { bbox } = c.zone;
      // the visible rectangle (azimuth 0) fits in the zone's bounding box (± the residence fit)
      expect(c.goal.x - hx).toBeGreaterThan(bbox.minX - 40);
      expect(c.goal.x + hx).toBeLessThan(bbox.maxX + 40);
      expect(c.goal.z - hz).toBeGreaterThan(bbox.minZ - 40);
      expect(c.goal.z + hz).toBeLessThan(bbox.maxZ + 40);
    });

    it('can always go home (residence fits) and focus a point inside the zone', () => {
      const c = make();
      for (let i = 0; i < 40; i++) c.zoom(2);
      c.goHome();
      expect(c.goal.distance).toBeLessThanOrEqual(c.maxDistance() + 1e-6);
      c.focus(-330, -20, 75);
      expect(c.goal.x).toBeCloseTo(-330, 0);
      c.focus(-9000, 9000, 75); // outside → clamped to the zone
      expect(inside(c, c.goal.x, c.goal.z)).toBe(true);
    });
  });

  describe('front view ("Center on the residence")', () => {
    const fd = mapData.structures.find((st) => st.id === 'front-desk');
    // structure-frame coordinates of the camera and its look direction
    const pose = (c) => {
      const cam = new PerspectiveCamera();
      c.applyTo(cam, null);
      const { origin, tangent, right } = fd.placement;
      const rel = [cam.position.x - origin[0], cam.position.z - origin[1]];
      const dir = new Vector3();
      cam.getWorldDirection(dir);
      return {
        along: rel[0] * tangent[0] + rel[1] * tangent[1],
        side: rel[0] * right[0] + rel[1] * right[1],
        height: cam.position.y,
        lookAlong: dir.x * tangent[0] + dir.z * tangent[1],
        lookSide: dir.x * right[0] + dir.z * right[1],
        lookDown: -dir.y,
      };
    };

    it('starts outside the gate, looking into the residence along the entrance road (web)', () => {
      const c = makeFront([1800, 936]);
      const p = pose(c);
      expect(p.along).toBeLessThan(-8); // street side of the gate line
      expect(p.along).toBeGreaterThan(-45); // ...but close to it
      expect(p.height).toBeGreaterThan(4);
      expect(p.height).toBeLessThan(15);
      expect(p.lookAlong).toBeGreaterThan(0.9); // looks inwards, along the road
      expect(Math.abs(p.lookSide)).toBeLessThan(0.1);
      expect(p.lookDown).toBeGreaterThan(0.2); // slightly down at the ground
    });

    it('keeps the camera axis between the Front Desk (left) and the road gate (right)', () => {
      const p = pose(makeFront([1800, 936]));
      // structure frame: tower axis at side ≈ -9.7, road axis at 0
      expect(p.side).toBeGreaterThan(-9.7);
      expect(p.side).toBeLessThan(0);
    });

    it('uses the phone preset on portrait screens (closer, looking down more)', () => {
      const web = pose(makeFront([1800, 936]));
      const phone = pose(makeFront([392, 850]));
      expect(phone.lookDown).toBeGreaterThan(web.lookDown);
      expect(phone.lookAlong).toBeGreaterThan(0.9);
      expect(phone.along).toBeLessThan(-8);
    });

    it('is the home view: goHome returns to it from anywhere, the short way round', () => {
      const c = makeFront([1800, 936]);
      const home = { ...c.goal };
      c.pan(300, -200);
      c.zoom(3);
      c.rotate(2.5, 0.1);
      c.goHome();
      for (const key of ['x', 'z', 'distance', 'polar'])
        expect(c.goal[key]).toBeCloseTo(home[key], 6);
      expect(Math.abs(c.goal.azimuth - home.azimuth)).toBeLessThan(Math.PI + 1e-9);
    });

    it('2D mode keeps the top view of the whole residence', () => {
      const c = makeFront([1800, 936]);
      c.setMode('2d');
      c.goHome();
      expect(c.goal.polar).toBe(0);
      expect(c.goal.x).toBeCloseTo(mapData.residence.center[0]);
      expect(c.goal.distance).toBeGreaterThan(200);
    });

    it('stays inside the zone and the zoom limits', () => {
      for (const size of [
        [1800, 936],
        [392, 850],
      ]) {
        const c = makeFront(size);
        expect(c.goal.distance).toBeGreaterThanOrEqual(MAP_CONFIG.limits.minDistance);
        expect(c.goal.polar).toBeLessThanOrEqual(MAP_CONFIG.limits.maxPolar);
        expect(insideZone(c.zone, [c.goal.x, c.goal.z], 0.5)).toBe(true);
      }
    });
  });
});
