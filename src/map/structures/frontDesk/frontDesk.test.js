import { Box3, Matrix4, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { LIT_KEYS, PALETTES } from '../../materials/palette.js';
import { FRONT_DESK, FRONT_DESK_BOUNDS, clusterToStructure } from './dimensions.js';
import {
  buildArchWall,
  buildEntrance,
  buildLamps,
  buildPlanter,
  buildTower,
  buildWheel,
  buildWheelBase,
} from './geometry.js';
import { SPIN_MS, SPIN_TURNS, spinAngle } from './spin.js';

const boxOf = (parts) => {
  const b = new Box3();
  for (const g of Object.values(parts)) {
    g.computeBoundingBox();
    b.union(g.boundingBox);
  }
  return b;
};

describe('Front Desk geometry', () => {
  it('builds every part as merged, non-empty geometries (few draw calls)', () => {
    let meshes = 0;
    for (const build of [
      buildTower,
      buildArchWall,
      buildEntrance,
      buildWheel,
      buildWheelBase,
      buildPlanter,
      buildLamps,
    ]) {
      const parts = build(FRONT_DESK);
      expect(Object.keys(parts).length).toBeGreaterThan(0);
      for (const g of Object.values(parts)) {
        expect(g.attributes.position.count).toBeGreaterThan(0);
        expect(Number.isFinite(g.attributes.position.array[0])).toBe(true);
        meshes++;
      }
    }
    expect(meshes).toBeLessThan(40);
  });

  it('the tower is ≈ 5 × 5 m and 14 m tall (plus cap and antennas)', () => {
    const b = boxOf(buildTower(FRONT_DESK));
    expect(b.max.y).toBeGreaterThan(14);
    expect(b.max.y).toBeLessThan(18.5);
    expect(b.min.y).toBeGreaterThanOrEqual(-0.01);
    expect(b.max.x - b.min.x).toBeLessThan(6.2);
  });

  it('keeps all static parts inside the declared footprint (so the boundary covers them)', () => {
    const { cluster } = FRONT_DESK;
    const toStructure = new Matrix4()
      .makeTranslation(cluster.x, 0, cluster.z)
      .multiply(new Matrix4().makeRotationY(cluster.rotationY));
    const b = new Box3();
    // cluster parts: authored in the cluster frame, turned/moved into the structure frame
    for (const build of [buildTower, buildArchWall, buildPlanter])
      b.union(boxOf(build(FRONT_DESK)).applyMatrix4(toStructure));
    const w = FRONT_DESK.wheel;
    b.union(
      boxOf(buildWheelBase(FRONT_DESK))
        .translate(new Vector3(w.x, w.y, w.z))
        .applyMatrix4(toStructure),
    );
    // wheel disc (rim + paddles) around its hub
    b.union(
      new Box3()
        .setFromCenterAndSize(
          new Vector3(w.x, w.y, w.z),
          new Vector3(1.2, 2 * (w.radius + w.paddleDepth), 2 * (w.radius + w.paddleDepth)),
        )
        .applyMatrix4(toStructure),
    );
    b.union(boxOf(buildEntrance(FRONT_DESK)));
    expect(b.min.x).toBeGreaterThanOrEqual(FRONT_DESK_BOUNDS.minX);
    expect(b.max.x).toBeLessThanOrEqual(FRONT_DESK_BOUNDS.maxX);
    expect(b.min.z).toBeGreaterThanOrEqual(FRONT_DESK_BOUNDS.minZ);
    expect(b.max.z).toBeLessThanOrEqual(FRONT_DESK_BOUNDS.maxZ);
  });

  it('stands the tower column on the left of the road, beside the pillars, front towards the road', () => {
    const { tower, gates, road } = FRONT_DESK;
    expect(gates.pillarsZ[0]).toBeLessThan(-road.halfWidth);
    expect(gates.pillarsZ[2]).toBeGreaterThan(road.halfWidth);
    expect(boxOf(buildEntrance(FRONT_DESK)).max.y).toBeGreaterThan(2.5); // pillars ≈ 2.5 m + cap
    // tower front-face centre and back-face centre, in the structure frame
    const front = clusterToStructure([tower.cx - tower.d / 2, tower.cz]);
    const back = clusterToStructure([tower.cx + tower.d / 2, tower.cz]);
    // the column is on the left of the road (z < 0), clear of the lane, and the front looks at the road
    expect(back[1]).toBeLessThan(front[1]);
    expect(front[1]).toBeLessThan(-road.halfWidth);
    // the planter + wheel are towards the street (x smaller) and the arched wall towards the inside
    const wheel = clusterToStructure([FRONT_DESK.wheel.x, FRONT_DESK.wheel.z]);
    const archMid = clusterToStructure([
      FRONT_DESK.archWall.x,
      (FRONT_DESK.archWall.z0 + FRONT_DESK.archWall.z1) / 2,
    ]);
    const towerC = clusterToStructure([tower.cx, tower.cz]);
    expect(wheel[0]).toBeLessThan(towerC[0]);
    expect(archMid[0]).toBeGreaterThan(towerC[0]);
    // the column sits right next to the pillar line (the wheel is level with it)
    expect(Math.abs(wheel[0] - gates.x)).toBeLessThan(3);
  });

  it('arched wall has three openings at ground level', () => {
    const wall = buildArchWall(FRONT_DESK).terracotta;
    expect(FRONT_DESK.archWall.arches).toBe(3);
    wall.computeBoundingBox();
    expect(wall.boundingBox.max.y).toBeCloseTo(FRONT_DESK.archWall.height, 1);
    // pier width = (length - 3 openings) / 4 > 0
    const L = FRONT_DESK.archWall.z1 - FRONT_DESK.archWall.z0;
    expect((L - 3 * FRONT_DESK.archWall.archWidth) / 4).toBeGreaterThan(0.3);
  });

  it('wheel is ≈ 5 m across (6 m with paddles) and its paddles dip into the pool water', () => {
    const b = boxOf(buildWheel(FRONT_DESK));
    const dia = b.max.y - b.min.y;
    expect(dia).toBeGreaterThan(5);
    expect(dia).toBeLessThan(6.4);
    const bottom = FRONT_DESK.wheel.y + b.min.y;
    expect(bottom).toBeGreaterThan(FRONT_DESK.wheelBase.floorH); // never through the floor
    expect(bottom).toBeLessThan(FRONT_DESK.wheelBase.waterY); // paddles are in the water
  });

  it('the wheel is centered on the tower axis (not shifted to one side)', () => {
    expect(FRONT_DESK.wheel.x).toBe(FRONT_DESK.tower.cx);
    const [wx, wz] = clusterToStructure([FRONT_DESK.wheel.x, FRONT_DESK.wheel.z]);
    const [tx, tz] = clusterToStructure([FRONT_DESK.tower.cx, FRONT_DESK.tower.cz]);
    expect(wz).toBeCloseTo(tz, 6); // same lateral position in the final plan
    expect(wx).toBeLessThan(tx); // and in front of (towards the street from) the tower
  });

  it('the wheel does not penetrate the tower', () => {
    const { tower, wheel } = FRONT_DESK;
    const { paddleDepth, radius } = wheel;
    const reach = radius + paddleDepth * 0.7; // paddles stick out ≈ 0.4 m
    expect(wheel.z + reach).toBeLessThanOrEqual(tower.cz - tower.w / 2 + 0.01);
  });
});

describe('wheel pool and rock pillars', () => {
  const b = FRONT_DESK.wheelBase;
  const parts = buildWheelBase(FRONT_DESK);

  it('is an orange curb with stone coping, water and grey rock pillars (no orange pillars)', () => {
    expect(Object.keys(parts).sort()).toEqual(['pool', 'rock', 'rockDark', 'stone', 'terracotta']);
    expect(parts).not.toHaveProperty('terracottaDeep');
  });

  it('two rock pillars reach the hub, one on each side of the wheel', () => {
    const rock = parts.rock;
    rock.computeBoundingBox();
    const hub = 0; // wheel-local
    expect(rock.boundingBox.max.y).toBeGreaterThan(hub - 0.7);
    // pillars sit either side of the wheel plane and clear the paddles
    const clear = FRONT_DESK.wheel.thickness / 2 + 0.07;
    expect(b.pillarOffset - b.pillarSize / 2).toBeGreaterThan(clear);
    // ...and inside the pool
    expect(b.pillarOffset + b.pillarSize / 2).toBeLessThan(b.width / 2 - b.wall);
    expect(rock.boundingBox.min.x).toBeLessThan(0);
    expect(rock.boundingBox.max.x).toBeGreaterThan(0);
  });

  it('the water is below the curb top and above the floor', () => {
    expect(b.waterY).toBeGreaterThan(b.floorH);
    expect(b.waterY).toBeLessThan(b.height);
    const pool = parts.pool;
    pool.computeBoundingBox();
    expect(pool.boundingBox.max.y - pool.boundingBox.min.y).toBeLessThan(0.1);
  });

  it('the Corten sign fits the flat end wall (street side), under the coping', () => {
    const { sign } = FRONT_DESK;
    const r = Math.min(b.cornerRadius, b.width / 2);
    expect(sign.width).toBeLessThan(b.width - 2 * r);
    expect(sign.y + sign.height / 2 + sign.frame).toBeLessThan(b.height);
    expect(sign.y - sign.height / 2 - sign.frame).toBeGreaterThan(0);
  });
});

describe('entrance gates', () => {
  it('has a mirrored copy of the gate group on the left (6 pillars + the fence end pillar)', () => {
    const parts = buildEntrance(FRONT_DESK);
    const withLeft = parts.terracottaDeep.attributes.position.count;
    const without = buildEntrance({ ...FRONT_DESK, gates: { ...FRONT_DESK.gates, left: null } })
      .terracottaDeep.attributes.position.count;
    expect(withLeft).toBeCloseTo(without * (7 / 4), 0); // 4 pillars → 7 pillars
  });

  it('the left group is clear of the pool, the planter and the tower', () => {
    const { gates, pillar } = FRONT_DESK;
    const zs = gates.pillarsZ.map((z) => (gates.left.mirror ? -z : z) + gates.left.dz);
    const rightMost = Math.max(...zs) + pillar.capSize / 2;
    // lateral (final plan z) extents of the pool and the tower
    const lat = (x) => clusterToStructure([x, 0])[1];
    const poolLeft = Math.min(
      lat(FRONT_DESK.wheel.x - FRONT_DESK.wheelBase.width / 2),
      lat(FRONT_DESK.wheel.x + FRONT_DESK.wheelBase.width / 2),
    );
    expect(rightMost).toBeLessThan(poolLeft);
    // sliding leaf of the left group opens away from the tower
    const open = (gates.left.mirror ? -gates.openLeaf.z : gates.openLeaf.z) + gates.left.dz;
    expect(open).toBeLessThan(Math.min(...zs));
  });
});

describe('materials', () => {
  it('every material key used by the model exists in the palette (day and night)', () => {
    for (const build of [
      buildTower,
      buildArchWall,
      buildEntrance,
      buildWheel,
      buildWheelBase,
      buildPlanter,
      buildLamps,
    ]) {
      for (const key of Object.keys(build(FRONT_DESK))) {
        expect(LIT_KEYS, key).toContain(key);
        expect(PALETTES.day[key], `day ${key}`).toMatch(/^#/);
        expect(PALETTES.night[key], `night ${key}`).toMatch(/^#/);
      }
    }
  });
});

describe('waterwheel spin', () => {
  it('starts at rest, never lasts more than 3 s and ends smoothly', () => {
    expect(SPIN_MS).toBeLessThanOrEqual(3000);
    expect(spinAngle(0)).toBe(0);
    expect(spinAngle(SPIN_MS)).toBeCloseTo(SPIN_TURNS * Math.PI * 2);
    expect(spinAngle(SPIN_MS * 5)).toBeCloseTo(SPIN_TURNS * Math.PI * 2); // clamped
    expect(spinAngle(-10)).toBe(0);
    // decelerating: last 100 ms move much less than the first 100 ms
    expect(spinAngle(3000) - spinAngle(2900)).toBeLessThan((spinAngle(100) - spinAngle(0)) / 10);
  });
});
