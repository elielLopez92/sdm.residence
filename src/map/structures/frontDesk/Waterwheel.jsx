import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PartMeshes } from '../PartMeshes.jsx';
import { buildWheel, buildWheelBase } from './geometry.js';
import { SPIN_MS, spinAngle } from './spin.js';

/**
 * The wooden waterwheel. It is still by default (the map only renders on demand, which keeps
 * phones cool) and spins for 3 seconds at most each time `spinKey` changes.
 */
export function Waterwheel({ dims, spinKey }) {
  const { x, y, z } = dims.wheel;
  const invalidate = useThree((s) => s.invalidate);
  const wheel = useRef(null);
  const anim = useRef(null);
  const resting = useRef(0); // angle the wheel rests at between spins

  useEffect(() => {
    if (!spinKey) return;
    anim.current = { t0: performance.now() };
    invalidate();
  }, [spinKey, invalidate]);

  useFrame(() => {
    const a = anim.current;
    const node = wheel.current;
    if (!a || !node) return;
    const elapsed = performance.now() - a.t0;
    node.rotation.x = resting.current + spinAngle(elapsed);
    if (elapsed >= SPIN_MS) {
      resting.current = node.rotation.x;
      anim.current = null; // stop requesting frames
    } else {
      invalidate();
    }
  });

  const stable = useMemo(() => dims, [dims]);
  return (
    <group position={[x, y, z]}>
      <PartMeshes build={buildWheelBase} dims={stable} />
      <group ref={wheel}>
        <PartMeshes build={buildWheel} dims={stable} />
      </group>
    </group>
  );
}
