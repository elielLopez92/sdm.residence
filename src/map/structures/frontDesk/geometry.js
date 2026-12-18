import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  IcosahedronGeometry,
  Shape,
  TorusGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createRng } from '../../core/geometry.js';

// Pure geometry builders for the Front Desk (no React). Every builder returns
// `{ [materialKey]: BufferGeometry }` — one merged geometry per material, so the whole
// structure costs only a handful of draw calls. Local frame: see dimensions.js.

const HALF_PI = Math.PI / 2;

/** Collects geometries per material key and merges them at the end. */
function createCollector() {
  const lists = {};
  return {
    add(key, geometry) {
      (lists[key] ??= []).push(geometry);
    },
    build() {
      const out = {};
      for (const [key, list] of Object.entries(lists)) {
        const prepared = list.map((g) => {
          const flat = g.index ? g.toNonIndexed() : g;
          flat.deleteAttribute('uv');
          flat.clearGroups();
          return flat;
        });
        out[key] = mergeGeometries(prepared, false);
        prepared.forEach((g) => g.dispose());
        list.forEach((g) => g.dispose());
      }
      return out;
    },
  };
}

/** Box with its BASE at `y`, centered on (x, z). */
const box = (w, h, d, x, y, z) => new BoxGeometry(w, h, d).translate(x, y + h / 2, z);

/** Vertical cylinder with its base at `y`. */
const column = (rTop, rBottom, h, x, y, z, segments = 8) =>
  new CylinderGeometry(rTop, rBottom, h, segments).translate(x, y + h / 2, z);

/** Extrudes a (u, v) shape so u → local Z (lateral), v → Y (up) and depth → +X from `x`. */
function extrudeFacade(shape, depth, x, z0, curveSegments = 10) {
  const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments });
  g.rotateY(-HALF_PI); // shape x → local Z, extrusion → -X
  g.translate(x + depth, 0, z0);
  return g;
}

/** A pillar of the gate: shaft + cap + top block (+ medallion on the street side). */
function addPillar(c, p, x, z, { medallion = true } = {}) {
  c.add('terracottaDeep', box(p.size, p.height, p.size, x, 0, z));
  c.add('terracotta', box(p.capSize, p.capHeight, p.capSize, x, p.height, z));
  c.add('terracotta', box(p.topSize, p.topHeight, p.topSize, x, p.height + p.capHeight, z));
  if (medallion) {
    const m = new CylinderGeometry(p.medallionRadius, p.medallionRadius, 0.06, 14);
    m.rotateZ(HALF_PI); // axis → X
    m.translate(x - p.size / 2 - 0.02, p.medallionY, z);
    c.add('iron', m);
  }
}

/** A sliding gate leaf: frame + vertical bars. `cx`,`cz` = center of the leaf on the ground. */
function addGateLeaf(c, g, cx, cz) {
  const { leafWidth: w, leafHeight: h, leafBottom: y0, barSpacing } = g;
  c.add('iron', box(0.06, 0.09, w, cx, y0, cz)); // bottom rail
  c.add('iron', box(0.06, 0.09, w, cx, y0 + h - 0.09, cz)); // top rail
  c.add('iron', box(0.05, 0.06, w, cx, y0 + h * 0.5, cz)); // middle rail
  const bars = Math.floor(w / barSpacing) + 1;
  for (let i = 0; i < bars; i++) {
    const z = cz - w / 2 + (i * w) / (bars - 1);
    c.add('iron', box(0.04, h, 0.04, cx, y0, z));
  }
}

/** 3 pillars + 2 sliding leaves. `mirror` flips it left↔right, `dz` moves it sideways. */
function addGateGroup(c, d, { mirror = false, dz = 0 } = {}) {
  const { pillar, gates } = d;
  const mz = (z) => (mirror ? -z : z) + dz;
  for (const z of gates.pillarsZ) addPillar(c, pillar, gates.x, mz(z));
  addGateLeaf(c, gates, gates.x, mz(gates.closedLeafZ));
  addGateLeaf(c, gates, gates.openLeaf.x, mz(gates.openLeaf.z));
}

// ---------------------------------------------------------------------------------------------
// Entrance: 3 orange pillars + two sliding gates (right of the tower column), a mirrored copy
// on its left, and the fence closing the right side
// ---------------------------------------------------------------------------------------------
export function buildEntrance(d) {
  const c = createCollector();
  const { pillar, gates, fence } = d;

  addGateGroup(c, d);
  if (gates.left) addGateGroup(c, d, gates.left);

  // iron fence running right of the open gate, closed by one more pillar
  const length = fence.z1 - fence.z0;
  const bars = Math.floor(length / fence.barSpacing) + 1;
  for (let i = 0; i < bars; i++) {
    c.add(
      'iron',
      box(0.04, fence.height, 0.04, fence.x, 0.05, fence.z0 + (i * length) / (bars - 1)),
    );
  }
  c.add('iron', box(0.05, 0.07, length, fence.x, 0.12, (fence.z0 + fence.z1) / 2));
  c.add('iron', box(0.05, 0.07, length, fence.x, fence.height - 0.05, (fence.z0 + fence.z1) / 2));
  addPillar(c, pillar, fence.x, fence.endPillarZ);

  return c.build();
}

// ---------------------------------------------------------------------------------------------
// Arched wall (3 arches) with cream cap
// ---------------------------------------------------------------------------------------------
export function buildArchWall(d) {
  const c = createCollector();
  const w = d.archWall;
  const length = w.z1 - w.z0;
  const pier = (length - w.arches * w.archWidth) / (w.arches + 1);

  const shape = new Shape();
  shape.moveTo(0, 0);
  for (let i = 0; i < w.arches; i++) {
    const x0 = pier + i * (w.archWidth + pier);
    const x1 = x0 + w.archWidth;
    shape.lineTo(x0, 0);
    shape.lineTo(x0, w.archSpring);
    shape.absarc((x0 + x1) / 2, w.archSpring, w.archWidth / 2, Math.PI, 0, true);
    shape.lineTo(x1, 0);
  }
  shape.lineTo(length, 0);
  shape.lineTo(length, w.height);
  shape.lineTo(0, w.height);
  c.add('terracotta', extrudeFacade(shape, w.thickness, w.x, w.z0, 12));

  // cream cap along the top
  c.add(
    'trim',
    box(
      w.thickness + w.capOverhang * 2,
      w.capHeight,
      length + w.capOverhang * 2,
      w.x + w.thickness / 2,
      w.height,
      (w.z0 + w.z1) / 2,
    ),
  );
  return c.build();
}

// ---------------------------------------------------------------------------------------------
// Tower: stucco body, trim, windows with grille, arched door, antennas, ornaments
// ---------------------------------------------------------------------------------------------
function addFrontWindow(c, frontX, cz, win) {
  const z = cz + win.dz;
  c.add('trim', box(0.1, win.h + 0.26, win.w + 0.26, frontX - 0.01, win.y - 0.13, z)); // frame
  c.add('glass', box(0.1, win.h, win.w, frontX - 0.04, win.y, z)); // glass
  if (win.grille) {
    for (let i = 0; i <= 3; i++) {
      c.add('iron', box(0.04, win.h, 0.04, frontX - 0.12, win.y, z - win.w / 2 + (i * win.w) / 3));
    }
    for (let i = 0; i <= 2; i++) {
      c.add('iron', box(0.04, 0.04, win.w, frontX - 0.12, win.y + (i * win.h) / 2 - 0.02, z));
    }
  }
}

function addSideWindow(c, faceZ, outward, cx, win) {
  const x = cx + win.dx;
  c.add('trim', box(win.w + 0.26, win.h + 0.26, 0.1, x, win.y - 0.13, faceZ + outward * 0.01));
  c.add('glass', box(win.w, win.h, 0.1, x, win.y, faceZ + outward * 0.04));
}

export function buildTower(d) {
  const c = createCollector();
  const t = d.tower;
  const frontX = t.cx - t.d / 2; // street-facing face
  const leftZ = t.cz - t.w / 2;
  const rightZ = t.cz + t.w / 2;

  c.add('stucco', box(t.d, t.h, t.w, t.cx, 0, t.cz)); // body
  c.add('trim', box(t.d + 0.3, 0.6, t.w + 0.3, t.cx, 0, t.cz)); // plinth
  c.add('trim', box(t.d + 0.2, 0.18, t.w + 0.2, t.cx, t.ledgeY, t.cz)); // mid ledge
  c.add('trim', box(t.d + 0.6, 0.45, t.w + 0.6, t.cx, t.h, t.cz)); // cap

  for (const w of t.frontWindows) addFrontWindow(c, frontX, t.cz, w);
  for (const w of t.sideWindows) {
    addSideWindow(c, leftZ, -1, t.cx, w);
    addSideWindow(c, rightZ, 1, t.cx, w);
  }

  // light recessed panel
  const p = t.panel;
  c.add('trim', box(0.06, p.h, p.w, frontX - 0.015, p.y, t.cz + p.dz));

  // arched dark door at the base
  const door = new Shape();
  const r = t.door.w / 2;
  door.moveTo(0, 0);
  door.lineTo(t.door.w, 0);
  door.lineTo(t.door.w, t.door.h - r);
  door.absarc(r, t.door.h - r, r, 0, Math.PI, false);
  door.lineTo(0, 0);
  c.add('iron', extrudeFacade(door, 0.12, frontX - 0.1, t.cz + t.door.dz - r, 12));

  // antennas
  for (const a of t.antennas)
    c.add('lampPole', column(0.045, 0.06, a.h, t.cx + a.dx, t.h + 0.45, t.cz + a.dz, 5));

  // small ceramic ornaments near the top
  for (const o of t.ornaments) {
    const disc = new CylinderGeometry(0.24, 0.24, 0.06, 12);
    disc.rotateZ(HALF_PI);
    disc.translate(frontX - 0.03, o.y, t.cz + o.dz);
    c.add('wood', disc);
  }
  return c.build();
}

// ---------------------------------------------------------------------------------------------
// Waterwheel: rotating part (rims, spokes, paddles, hub) is centered on the origin, axis = X
// ---------------------------------------------------------------------------------------------
export function buildWheel(d) {
  const c = createCollector();
  const w = d.wheel;
  const sides = [-w.thickness / 2, w.thickness / 2];

  for (const sx of sides) {
    const rim = new TorusGeometry(w.radius, 0.1, 6, 40);
    rim.rotateY(HALF_PI);
    rim.translate(sx, 0, 0);
    c.add('wood', rim);
    const inner = new TorusGeometry(w.radius * 0.42, 0.07, 5, 24);
    inner.rotateY(HALF_PI);
    inner.translate(sx, 0, 0);
    c.add('wood', inner);
    for (let i = 0; i < w.spokes; i++) {
      const spoke = new BoxGeometry(0.09, w.radius * 2 * 0.99, 0.09);
      spoke.rotateX((i * Math.PI) / w.spokes);
      spoke.translate(sx, 0, 0);
      c.add('wood', spoke);
    }
  }
  for (let i = 0; i < w.paddles; i++) {
    const paddle = new BoxGeometry(w.thickness + 0.14, w.paddleDepth, 0.12);
    paddle.translate(0, w.radius + w.paddleDepth * 0.35, 0);
    paddle.rotateX((i / w.paddles) * Math.PI * 2);
    c.add('wood', paddle);
  }
  const hub = new CylinderGeometry(0.32, 0.32, w.thickness + 0.5, 12);
  hub.rotateZ(HALF_PI);
  c.add('wood', hub);
  return c.build();
}

/** A pillar of stacked irregular grey rock blocks (low-poly "rubble" look). */
function addRockPillar(c, x, yBase, height, size, rng) {
  const courses = Math.max(3, Math.round(height / 0.45));
  const ch = height / courses;
  const jitter = () => (rng() - 0.5) * 0.1;
  for (let i = 0; i < courses; i++) {
    const block = box(
      size * (0.9 + rng() * 0.14),
      ch * (0.93 + rng() * 0.09),
      size * (0.9 + rng() * 0.14),
      x + jitter(),
      yBase + i * ch,
      jitter(),
    );
    c.add(rng() < 0.5 ? 'rock' : 'rockDark', block);
  }
  c.add('rockDark', box(size * 1.2, 0.12, size * 1.2, x, yBase + height, 0)); // capstone
}

/**
 * The pool the wheel stands in, local to the wheel center (axis = X): an orange curb with a stone
 * coping, a dark floor, the water, and the two grey rock pillars that carry the axle.
 */
export function buildWheelBase(d) {
  const c = createCollector();
  const w = d.wheel;
  const b = d.wheelBase;
  const y0 = -w.y; // ground level in wheel-local coordinates
  const innerL = b.length - 2 * b.wall;
  const innerW = b.width - 2 * b.wall;
  const r = Math.min(b.cornerRadius, b.width / 2);
  const rIn = Math.max(0.2, r - b.wall);
  const long = (geometry) => geometry.rotateY(HALF_PI); // pools are authored long along X

  // curb (ring) + coping
  const ring = roundedRect(b.length, b.width, r);
  ring.holes.push(roundedRect(innerL, innerW, rIn));
  c.add('terracotta', long(slab(ring, b.height, 0, y0, 0)));

  const coping = roundedRect(b.length + 2 * b.copingOver, b.width + 2 * b.copingOver, r + 0.08);
  coping.holes.push(roundedRect(innerL - 0.12, innerW - 0.12, Math.max(0.2, rIn - 0.06)));
  c.add('stone', long(slab(coping, b.copingH, 0, y0 + b.height, 0)));

  // floor + water
  c.add('rockDark', long(slab(roundedRect(innerL, innerW, rIn), b.floorH, 0, y0, 0)));
  c.add(
    'pool',
    long(slab(roundedRect(innerL + 0.02, innerW + 0.02, rIn), 0.02, 0, y0 + b.waterY, 0)),
  );

  // the two rock pillars, one on each side of the wheel, up to the hub
  const rng = createRng(7);
  const yBase = y0 + b.floorH;
  const height = 0.3 - yBase;
  for (const sx of [-b.pillarOffset, b.pillarOffset])
    addRockPillar(c, sx, yBase, height, b.pillarSize, rng);
  return c.build();
}

// ---------------------------------------------------------------------------------------------
// Planter: terracotta curb, hedge, agaves and shrubs
// ---------------------------------------------------------------------------------------------
function roundedRect(length, width, radius) {
  const hl = length / 2;
  const hw = width / 2;
  const r = Math.min(radius, hw);
  const s = new Shape();
  s.moveTo(-hl + r, -hw);
  s.lineTo(hl - r, -hw);
  s.absarc(hl - r, -hw + r, r, -HALF_PI, 0, false);
  s.lineTo(hl, hw - r);
  s.absarc(hl - r, hw - r, r, 0, HALF_PI, false);
  s.lineTo(-hl + r, hw);
  s.absarc(-hl + r, hw - r, r, HALF_PI, Math.PI, false);
  s.lineTo(-hl, -hw + r);
  s.absarc(-hl + r, -hw + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Extrudes a ground shape (x, y→z) upwards from `y`. */
function slab(shape, height, x, y, z) {
  const g = new ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 8 });
  g.rotateX(-HALF_PI);
  g.translate(x, y, z);
  return g;
}

export function buildPlanter(d) {
  const c = createCollector();
  const p = d.planter;
  // the planter is long along Z: build it long along X and rotate a quarter turn
  const curb = slab(roundedRect(p.length, p.width, p.width / 2), p.curbHeight, 0, 0, 0);
  const hedge = slab(
    roundedRect(p.length - 0.9, p.width - 0.9, (p.width - 0.9) / 2),
    p.hedgeHeight,
    0,
    p.curbHeight,
    0,
  );
  curb.rotateY(HALF_PI);
  hedge.rotateY(HALF_PI);
  curb.translate(p.x, 0, p.z);
  hedge.translate(p.x, 0, p.z);
  c.add('terracotta', curb);
  c.add('hedge', hedge);

  const top = p.curbHeight + p.hedgeHeight;
  // agaves: spiky cones
  const agaves = [-0.4, -0.21, 0.03, 0.22, 0.39]; // fractions of the length
  agaves.forEach((f, i) => {
    const dz = f * p.length;
    const cone = new ConeGeometry(0.4 + (i % 2) * 0.1, 0.85, 6);
    cone.translate(p.x + (i % 2 ? 0.35 : -0.35), top + 0.42, p.z + dz);
    c.add('plant', cone);
  });
  // rounded shrubs
  [-0.3, 0.13].forEach((f, i) => {
    const dz = f * p.length;
    const shrub = new IcosahedronGeometry(0.62 - i * 0.08, 0);
    shrub.translate(p.x + (i ? -0.3 : 0.25), top + 0.4, p.z + dz);
    c.add('hedge', shrub);
  });
  return c.build();
}

// ---------------------------------------------------------------------------------------------
// Street lamps
// ---------------------------------------------------------------------------------------------
export function buildLamps(d) {
  const c = createCollector();
  for (const l of d.lamps) {
    c.add('lampPole', column(0.18, 0.22, 0.5, l.x, 0, l.z, 8));
    c.add('lampPole', column(0.07, 0.1, l.height, l.x, 0.5, l.z, 6));
    const armLen = 2.2;
    c.add('lampPole', box(0.08, 0.08, armLen, l.x, l.height + 0.2, l.z + (l.arm * armLen) / 2));
    c.add('lampPole', box(0.5, 0.14, 0.95, l.x, l.height + 0.24, l.z + l.arm * armLen));
    c.add('lampLight', box(0.42, 0.05, 0.8, l.x, l.height + 0.2, l.z + l.arm * armLen));
  }
  return c.build();
}
