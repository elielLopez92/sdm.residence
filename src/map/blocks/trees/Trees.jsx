import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { IcosahedronGeometry, CylinderGeometry, Matrix4, Quaternion, Vector3, Euler } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { noRaycast } from '../../core/noRaycast.js';
import { useMapData } from '../../data/index.js';
import { useMapMaterials } from '../../materials/useMapTheme.js';
import { RENDER_ORDER } from '../../materials/palette.js';

/** Low-poly crown: three overlapping blobs, like the Mapbox 3D trees. */
function createCrownGeometry() {
  const blobs = [
    { r: 1, p: [0, 0, 0] },
    { r: 0.74, p: [0.62, 0.34, 0.2] },
    { r: 0.7, p: [-0.55, 0.52, -0.25] },
  ].map(({ r, p }) => {
    const g = new IcosahedronGeometry(r, 0);
    g.translate(...p);
    return g;
  });
  const merged = mergeGeometries(blobs, false);
  blobs.forEach((g) => g.dispose());
  return merged;
}

function createTrunkGeometry() {
  const g = new CylinderGeometry(0.14, 0.22, 1, 5);
  g.translate(0, 0.5, 0);
  return g;
}

const CROWN_KEYS = ['crownA', 'crownB', 'crownC'];
const tmpMatrix = new Matrix4();
const tmpQuat = new Quaternion();
const tmpEuler = new Euler();
const tmpPos = new Vector3();
const tmpScale = new Vector3();

function writeMatrix(mesh, index, x, y, z, rotY, sx, sy, sz) {
  tmpEuler.set(0, rotY, 0);
  tmpQuat.setFromEuler(tmpEuler);
  tmpPos.set(x, y, z);
  tmpScale.set(sx, sy, sz);
  tmpMatrix.compose(tmpPos, tmpQuat, tmpScale);
  mesh.setMatrixAt(index, tmpMatrix);
}

/** Every tree of the dataset in 4 instanced draw calls (3 crown colors + trunks). */
export function Trees() {
  const { trees } = useMapData();
  const materials = useMapMaterials();
  const crownRefs = [useRef(null), useRef(null), useRef(null)];
  const trunkRef = useRef(null);

  const geometries = useMemo(
    () => ({ crown: createCrownGeometry(), trunk: createTrunkGeometry() }),
    [],
  );
  useEffect(() => () => Object.values(geometries).forEach((g) => g.dispose()), [geometries]);

  const groups = useMemo(() => [0, 1, 2].map((v) => trees.filter((t) => t.variant === v)), [trees]);

  useLayoutEffect(() => {
    groups.forEach((group, v) => {
      const mesh = crownRefs[v].current;
      group.forEach((t, i) => {
        const crown = t.height * 0.27;
        writeMatrix(
          mesh,
          i,
          t.x,
          t.height * 0.6,
          t.z,
          (i * 2.399) % (Math.PI * 2),
          crown,
          crown * 0.95,
          crown,
        );
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
    trees.forEach((t, i) => {
      writeMatrix(
        trunkRef.current,
        i,
        t.x,
        0,
        t.z,
        0,
        t.height * 0.34,
        t.height * 0.45,
        t.height * 0.34,
      );
    });
    trunkRef.current.instanceMatrix.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groups, trees]);

  return (
    <group name="Trees">
      {groups.map((group, v) => (
        <instancedMesh
          key={CROWN_KEYS[v]}
          ref={crownRefs[v]}
          args={[geometries.crown, materials[CROWN_KEYS[v]], group.length]}
          renderOrder={RENDER_ORDER.trees}
          frustumCulled={false}
          raycast={noRaycast}
        />
      ))}
      <instancedMesh
        ref={trunkRef}
        args={[geometries.trunk, materials.trunk, trees.length]}
        renderOrder={RENDER_ORDER.trees}
        frustumCulled={false}
        raycast={noRaycast}
      />
    </group>
  );
}
