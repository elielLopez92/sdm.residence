// ---------------------------------------------------------------------------------------------
// FRONT DESK — all measures in METERS (estimated from the photos: tower ≈ 5 × 5 m and ≈ 14 m,
// gate pillars ≈ 2.5 m, waterwheel ≈ 5 m across). Change a number here and the model follows.
//
// STRUCTURE FRAME (plan view, road runs "up" into the residence, the street is at the bottom):
//   +X  into the residence, along the entrance road (Sueños del Mar)       (up)
//   -X  towards the street                                                  (down)
//   +Z  to the RIGHT        -Z  to the LEFT                                 (right / left)
//   +Y  up
// The gate line (the 3 orange pillars) crosses the road at X = 0; the road centerline is Z = 0.
//
// CLUSTER FRAME: tower, arched wall, waterwheel + pool and planter are authored in their own
// frame (front of the tower = -X, wheel/planter in front, arched wall to the right of the tower,
// wheel pool in front of the tower, centered on its axis; arched wall behind it). `FRONT_DESK.cluster` then turns that group
// 90° to the left and moves it next to the pillars, as a vertical column beside the road
// (arched wall at the top/inside, wheel + planter at the bottom/street), the tower door facing
// the road. See `clusterToStructure` and docs/STRUCTURES.md.
// ---------------------------------------------------------------------------------------------

export const FRONT_DESK = {
  road: { halfWidth: 3.75 },

  // ---- orange gate pillars (3 across the two lanes) ------------------------------------------
  pillar: {
    size: 0.95,
    height: 2.5,
    capSize: 1.22,
    capHeight: 0.2,
    topSize: 0.62,
    topHeight: 0.16,
    medallionRadius: 0.26,
    medallionY: 1.7,
  },
  gates: {
    x: 0,
    pillarsZ: [-4.2, 0, 4.2],
    leafWidth: 3.2,
    leafHeight: 1.9,
    leafBottom: 0.12,
    barSpacing: 0.2,
    // left lane gate is closed, right lane gate is slid open (as in the photos)
    closedLeafZ: -2.1,
    openLeaf: { x: 0.35, z: 6.3 },
    // a mirrored copy of the whole gate group on the LEFT side of the tower column
    // (dz = lateral offset of its center; mirrored so its open leaf slides away from the tower)
    left: { dz: -16.6, mirror: true },
  },
  fence: { x: 0, z0: 8.0, z1: 12.4, height: 1.6, barSpacing: 0.2, endPillarZ: 13.0 },

  // ---- arched wall next to the gate -----------------------------------------------------------
  archWall: {
    x: 0.5,
    thickness: 0.6,
    z0: -11.4,
    z1: -4.7,
    height: 4.5,
    arches: 3,
    archWidth: 1.7,
    archSpring: 2.0,
    capHeight: 0.28,
    capOverhang: 0.14,
  },

  // ---- the tower ----------------------------------------------------------------------------
  tower: {
    cx: 3.0, // center (forward)
    cz: -13.9, // center (lateral): right next to the arched wall
    d: 5, // depth along X
    w: 5, // width along Z
    h: 14,
    ledgeY: 9.6,
    antennas: [
      { dx: -1.9, dz: -1.9, h: 3.4 },
      { dx: 1.9, dz: 1.9, h: 2.4 },
    ],
    // windows on the FRONT face (dz = offset from tower center, y = bottom of the window)
    frontWindows: [
      { dz: -1.1, y: 10.4, w: 1.0, h: 1.5 },
      { dz: 1.1, y: 10.4, w: 1.0, h: 1.5, grille: true },
      { dz: -1.2, y: 6.2, w: 0.8, h: 1.7 },
      { dz: 1.2, y: 5.2, w: 0.8, h: 1.5 },
    ],
    panel: { dz: -0.9, y: 1.3, w: 1.3, h: 2.8 }, // light recessed panel
    door: { dz: 0.9, w: 1.1, h: 2.5 }, // arched dark door at the base
    // windows on the two SIDE faces (dx = offset along the face)
    sideWindows: [
      { dx: 0, y: 10.4, w: 1.0, h: 1.5 },
      { dx: 0, y: 6.2, w: 0.8, h: 1.7 },
    ],
    ornaments: [
      { dz: -1.9, y: 12.7 },
      { dz: 1.9, y: 13.1 },
    ],
  },

  // ---- waterwheel (axis along X), centered on the tower axis, standing in its pool ------------
  wheel: {
    x: 3.0, // = tower.cx: the wheel is centered on the tower, not shifted to one side
    y: 3.5, // hub height
    z: -19.8,
    radius: 2.5,
    thickness: 0.56,
    paddles: 18,
    paddleDepth: 0.55,
    spokes: 6, // diameters → 12 spokes
  },

  // ---- the orange pool the wheel stands in (rounded curb + water + 2 grey rock pillars) -------
  wheelBase: {
    length: 6.8, // along the wheel's plane
    width: 3.4, // across it
    cornerRadius: 0.55, // small, so the end wall (facing the street) is flat enough for the sign
    wall: 0.42,
    height: 1.25, // curb top
    floorH: 0.2,
    waterY: 0.95,
    copingH: 0.1,
    copingOver: 0.08,
    pillarSize: 0.7, // the two rock pillars that carry the axle
    pillarOffset: 0.85, // from the wheel plane
  },

  // ---- Corten steel monument sign on the END wall of the pool, the one facing the street (Sueños del Mar logo) --------
  sign: { width: 2.1, height: 0.8, y: 0.66, thickness: 0.07, frame: 0.06 },

  // ---- curved planter ("green area") between the pool and the gate --------------------------
  planter: { x: -0.3, z: -19.8, length: 6.8, width: 2.4, curbHeight: 0.45, hedgeHeight: 0.5 },

  // ---- street lamps (arm points to the road) -------------------------------------------------
  lamps: [
    { x: 9, z: -5.4, height: 8.5, arm: 1 },
    { x: 15, z: 5.6, height: 8.5, arm: -1 },
  ],

  // ---- how the cluster (tower, arched wall, wheel pool, planter) sits in the structure ----
  // rotationY = +π/2 turns it 90° to the left (viewed from above); x/z move it.
  cluster: { rotationY: Math.PI / 2, x: 18.5, z: -6.7 },

  // ---- the "Front Desk" label icon floats above the tower -------------------------------------
  labelY: 17,
};

/** Cluster-frame ground point [x, z] → structure-frame [x, z] (rotation about Y, then offset). */
export function clusterToStructure([x, z], cluster = FRONT_DESK.cluster) {
  const c = Math.cos(cluster.rotationY);
  const s = Math.sin(cluster.rotationY);
  return [x * c + z * s + cluster.x, -x * s + z * c + cluster.z];
}

/**
 * Ground rectangle (local frame) that the structure occupies. Houses / trees / buildings
 * inside are removed and the residence boundary is expanded to contain it.
 * (Lamps stand just outside, along the road.)
 */
export const FRONT_DESK_BOUNDS = { minX: -5.4, maxX: 14.4, minZ: -25.2, maxZ: 14.2 };

/** Pivot used to center the camera when the structure is selected (local frame). */
export const FRONT_DESK_FOCUS = [4, -9];
