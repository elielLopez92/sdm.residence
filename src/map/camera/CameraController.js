import { MathUtils } from 'three';
import { clampToZone, createZone } from '../core/zone.js';
import { toWorld } from '../structures/placement.js';

const { clamp, degToRad } = MathUtils;
const TAU = Math.PI * 2;

/**
 * Framework-agnostic orbit/pan/zoom controller for a map-like camera (no React).
 *
 *   x, z        ground point the camera looks at (meters)
 *   distance    camera ↔ target distance
 *   polar       0 = straight down (2D) … maxPolar = tilted towards the horizon
 *   azimuth     rotation around the vertical axis (0 = north up)
 *
 * `goal` is what the user asked for, `view` is what is rendered (exponentially damped).
 * Gestures: 1 finger / left mouse = pan · right mouse / Ctrl / Shift = rotate + tilt ·
 * wheel / pinch = zoom · 2 fingers twist = rotate · 2 fingers vertical = tilt.
 */
export class CameraController {
  constructor({ home, zone, limits, fov = 45 }) {
    // home: { x, z, polar, azimuth, size: { width, depth }, front?: { web, mobile } }
    // `front` = the street-level perspective used by "Center on the residence" (see config.js)
    this.home = home;
    this.zone = zone; // convex view zone (core/zone.js): the camera never leaves it
    this.bounds = zone.bbox;
    this.limits = limits;
    this.fov = fov;
    this.viewport = { width: 1, height: 1 };
    this.mode = '3d';
    this.tilt3d = home.front ? home.front.web.polar : home.polar;
    this.touched = false;

    this.goal = { x: home.x, z: home.z, distance: 400, polar: home.polar, azimuth: home.azimuth };
    this.view = { ...this.goal };
    this.listeners = new Set();
    this.invalidate = () => {};
    this.pointers = new Map();
    this.multi = null;
  }

  // ---- subscriptions -----------------------------------------------------------------------
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit() {
    for (const listener of this.listeners) listener(this.view);
  }

  kick() {
    this.invalidate();
  }

  setInvalidate(invalidate) {
    this.invalidate = invalidate;
  }

  // ---- viewport / framing -------------------------------------------------------------------
  setViewport(width, height) {
    this.viewport = { width: Math.max(1, width), height: Math.max(1, height) };
    if (!this.touched) this.fitHome(true);
  }

  /** Distance that shows the whole residence for the current aspect ratio and tilt. */
  fitDistance() {
    const aspect = this.viewport.width / this.viewport.height;
    const k = 2 * Math.tan(degToRad(this.fov) / 2);
    const { width, depth } = this.home.size;
    const cosP = Math.max(0.35, Math.cos(this.mode === '2d' ? 0 : this.tilt3d));
    const need = Math.max((width * 1.3) / (k * aspect), (depth * 1.4 * cosP) / k);
    return clamp(need, this.limits.minDistance * 3, 1300);
  }

  /**
   * Farthest zoom-out: the visible ground may not be larger than the view zone (so the user
   * only ever sees the zone), but the whole residence must always fit (home view).
   */
  maxDistance() {
    const aspect = this.viewport.width / this.viewport.height;
    const k = 2 * Math.tan(degToRad(this.fov) / 2);
    const { bbox } = this.zone;
    const zoneFit = Math.min((bbox.maxX - bbox.minX) / (k * aspect), (bbox.maxZ - bbox.minZ) / k);
    const home = Math.min(this.fitDistance(), this.limits.maxDistance);
    return clamp(Math.max(zoneFit, home), this.limits.minDistance, this.limits.maxDistance);
  }

  /** Keeps a ground point inside the zone; the closer to max zoom-out, the more of the view must fit. */
  clampPoint(x, z, distance = this.view.distance, azimuth = this.view.azimuth) {
    const aspect = this.viewport.width / this.viewport.height;
    const k = 2 * Math.tan(degToRad(this.fov) / 2);
    const home = this.fitDistance();
    const max = this.maxDistance();
    const inset = max > home ? clamp((distance - home) / (max - home), 0, 1) : 0;
    const [cx, cz] = clampToZone(this.zone, [x, z], {
      hx: (distance * k * aspect) / 2,
      hz: (distance * k) / 2,
      azimuth,
      inset,
    });
    return { x: cx, z: cz };
  }

  /** Re-applies the zone to the goal (after zoom / rotate). */
  clampGoal() {
    const { x, z } = this.clampPoint(
      this.goal.x,
      this.goal.z,
      this.goal.distance,
      this.goal.azimuth,
    );
    this.goal.x = x;
    this.goal.z = z;
  }

  /**
   * Where "home" is for the current mode and screen: the street-level front view in 3D (phone
   * preset on portrait screens), or the whole residence seen from above in 2D.
   */
  homePose() {
    const { home } = this;
    if (home.front && this.mode === '3d') {
      return this.viewport.width < this.viewport.height ? home.front.mobile : home.front.web;
    }
    return {
      x: home.x,
      z: home.z,
      distance: this.fitDistance(),
      polar: this.mode === '2d' ? 0 : this.tilt3d,
      azimuth: 0,
    };
  }

  fitHome(snap = false) {
    const pose = this.homePose();
    this.goal.x = pose.x;
    this.goal.z = pose.z;
    this.goal.distance = clamp(pose.distance, this.limits.minDistance, this.maxDistance());
    // turn the short way round
    this.goal.azimuth = pose.azimuth + Math.round((this.goal.azimuth - pose.azimuth) / TAU) * TAU;
    this.goal.polar = pose.polar;
    if (this.mode === '3d') this.tilt3d = pose.polar;
    if (snap) Object.assign(this.view, this.goal);
    this.emit();
    this.kick();
  }

  metersPerPixel() {
    return (2 * this.view.distance * Math.tan(degToRad(this.fov) / 2)) / this.viewport.height;
  }

  // ---- commands (used by gestures AND by the UI buttons) --------------------------------
  pan(dx, dy) {
    this.touched = true;
    const { view, goal } = this;
    const s = this.metersPerPixel();
    const cosP = Math.max(0.3, Math.cos(view.polar));
    const fx = -Math.sin(view.azimuth);
    const fz = -Math.cos(view.azimuth);
    const rx = Math.cos(view.azimuth);
    const rz = -Math.sin(view.azimuth);
    const next = this.clampPoint(
      goal.x - rx * dx * s + (fx * dy * s) / cosP,
      goal.z - rz * dx * s + (fz * dy * s) / cosP,
    );
    goal.x = next.x;
    goal.z = next.z;
    // panning follows the finger exactly (no damping lag)
    view.x = goal.x;
    view.z = goal.z;
    this.emit();
    this.kick();
  }

  zoom(factor) {
    this.touched = true;
    this.goal.distance = clamp(
      this.goal.distance * factor,
      this.limits.minDistance,
      this.maxDistance(),
    );
    this.clampGoal(); // zooming out recenters so the view never leaves the zone
    this.kick();
  }

  rotate(deltaAzimuth, deltaPolar = 0) {
    this.touched = true;
    this.goal.azimuth += deltaAzimuth;
    if (this.mode === '3d' && deltaPolar !== 0) {
      this.goal.polar = clamp(this.goal.polar + deltaPolar, 0.05, this.limits.maxPolar);
      this.tilt3d = this.goal.polar;
    }
    this.clampGoal();
    this.kick();
  }

  setMode(mode) {
    if (mode === this.mode) return;
    this.mode = mode;
    this.goal.polar = mode === '2d' ? 0 : this.tilt3d;
    this.kick();
  }

  resetNorth() {
    this.goal.azimuth = Math.round(this.goal.azimuth / TAU) * TAU;
    this.kick();
  }

  goHome() {
    this.touched = false;
    this.fitHome(false);
  }

  /** Smoothly centers a ground point, zooming in if the camera is farther than `distance`. */
  focus(x, z, distance = 90) {
    this.touched = true;
    this.goal.distance = clamp(
      Math.min(this.goal.distance, distance),
      this.limits.minDistance,
      this.maxDistance(),
    );
    this.goal.x = x;
    this.goal.z = z;
    this.clampGoal();
    this.kick();
  }

  // ---- per-frame ---------------------------------------------------------------------------
  /** Advances the damped view. Returns `true` while it is still moving. */
  update(dt) {
    const { view, goal } = this;
    const k = 1 - Math.exp(-dt * 9);
    let moving = false;
    const step = (key, eps) => {
      const diff = goal[key] - view[key];
      if (Math.abs(diff) > eps) {
        view[key] += diff * k;
        moving = true;
      } else {
        view[key] = goal[key];
      }
    };
    step('x', 0.01);
    step('z', 0.01);
    step('polar', 0.0005);
    step('azimuth', 0.0005);

    const logDiff = Math.log(goal.distance) - Math.log(view.distance);
    if (Math.abs(logDiff) > 0.0005) {
      view.distance = Math.exp(Math.log(view.distance) + logDiff * k);
      moving = true;
    } else {
      view.distance = goal.distance;
    }
    if (moving) this.emit();
    return moving;
  }

  applyTo(camera, scene) {
    const { x, z, distance, polar, azimuth } = this.view;
    const sp = Math.sin(Math.max(polar, 1e-4));
    camera.position.set(
      x + distance * sp * Math.sin(azimuth),
      distance * Math.cos(polar),
      z + distance * sp * Math.cos(azimuth),
    );
    camera.lookAt(x, 0, z);
    const near = Math.max(0.8, distance * 0.03);
    if (Math.abs(camera.near - near) > 1e-3) {
      camera.near = near;
      camera.far = 24000;
      camera.updateProjectionMatrix();
    }
    if (scene?.fog) {
      // haze: far ground / ocean melt into the sky's horizon color, so the ends of the data
      // (coast, plane edge) are never visible
      scene.fog.near = distance * 1.5;
      scene.fog.far = distance * 3.2 + 600;
    }
  }

  // ---- DOM gestures ----------------------------------------------------------------------
  attach(element, invalidate) {
    this.invalidate = invalidate;
    const { pointers } = this;

    const multiMetrics = () => {
      const [a, b] = [...pointers.values()];
      return {
        dist: Math.hypot(b.x - a.x, b.y - a.y) || 1,
        angle: Math.atan2(b.y - a.y, b.x - a.x),
        cy: (a.y + b.y) / 2,
      };
    };

    const onMove = (e) => {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      p.x = e.clientX;
      p.y = e.clientY;

      if (pointers.size >= 2 && this.multi) {
        const m = multiMetrics();
        this.zoom(this.multi.dist / m.dist);
        let dAngle = m.angle - this.multi.angle;
        if (dAngle > Math.PI) dAngle -= TAU;
        if (dAngle < -Math.PI) dAngle += TAU;
        this.rotate(dAngle, -(m.cy - this.multi.cy) * 0.005);
        this.multi = m;
      } else if (p.rotate) {
        this.rotate(dx * 0.006, -dy * 0.005);
      } else {
        this.pan(dx, dy);
      }
    };

    const onUp = (e) => {
      pointers.delete(e.pointerId);
      this.multi = pointers.size >= 2 ? multiMetrics() : null;
      if (pointers.size === 0) {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      }
    };

    const onDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return;
      pointers.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
        rotate: e.button === 2 || e.ctrlKey || e.shiftKey || e.metaKey,
      });
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
      if (pointers.size === 2) this.multi = multiMetrics();
    };

    const onWheel = (e) => {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : 1;
      this.zoom(Math.exp(e.deltaY * unit * (e.ctrlKey ? 0.01 : 0.0015)));
    };
    const onContextMenu = (e) => e.preventDefault();

    element.addEventListener('pointerdown', onDown);
    element.addEventListener('wheel', onWheel, { passive: false });
    element.addEventListener('contextmenu', onContextMenu);

    return () => {
      element.removeEventListener('pointerdown', onDown);
      element.removeEventListener('wheel', onWheel);
      element.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      pointers.clear();
      this.multi = null;
    };
  }
}

/**
 * Street-level "front view" presets (world coordinates) from the anchor structure's placement:
 * the camera looks along the entrance road, into the residence, from outside the gate.
 */
function createFrontView(data, config) {
  const cfg = config.frontView;
  const structure = cfg && data.structures?.find((s) => s.id === cfg.structureId);
  if (!structure) return undefined;
  const { placement } = structure;
  // forward (screen up) at azimuth a is (-sin a, -cos a): make it the road direction (into the residence)
  const azimuth = Math.atan2(-placement.tangent[0], -placement.tangent[1]);
  const pose = ({ along, side, distance, polar }) => {
    const [x, z] = toWorld(placement, [along, side]);
    return { x, z, distance, polar, azimuth };
  };
  return { web: pose(cfg.web), mobile: pose(cfg.mobile) };
}

/** Builds the controller options from the processed map data. */
export function createControllerOptions(data, config) {
  const { residence, projection } = data;
  const { corners, includeResidence } = config.viewZone;
  const ring = corners.map(([lat, lng]) => projection.toLocal([lng, lat]));
  if (includeResidence) ring.push(...residence.ring);
  return {
    home: {
      x: residence.center[0],
      z: residence.center[1],
      polar: config.initialView.polar,
      azimuth: config.initialView.azimuth,
      size: {
        width: residence.bbox.maxX - residence.bbox.minX,
        depth: residence.bbox.maxZ - residence.bbox.minZ,
      },
      front: createFrontView(data, config),
    },
    zone: createZone(ring),
    limits: config.limits,
  };
}
