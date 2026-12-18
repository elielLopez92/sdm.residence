import { useState } from 'react';
import { Html, useCursor } from '@react-three/drei';
import { cameraBus } from '../../camera/cameraBus.js';
import { useAuthStore } from '../../../auth/useAuthStore.js';
import { useAppStore } from '../../../store/useAppStore.js';
import { POI_COLORS } from '../../ui/poiColors.js';
import { PoiIcon } from '../../ui/poiIcons.jsx';
import { ArchWall } from './ArchWall.jsx';
import { EntranceGates } from './EntranceGates.jsx';
import { MonumentSign } from './MonumentSign.jsx';
import { Planter } from './Planter.jsx';
import { StreetLamps } from './StreetLamps.jsx';
import { Tower } from './Tower.jsx';
import { Waterwheel } from './Waterwheel.jsx';
import { FRONT_DESK } from './dimensions.js';

/**
 * The Front Desk (main entrance): tower + waterwheel + arched wall + sliding gates + planter +
 * lamps. Placed by `structure.placement` (anchored on the entrance road). The tower / wheel / arched
 * wall column is turned 90° left and stands beside the pillars (FRONT_DESK.cluster).
 * Click it (or its icon) → info panel + the waterwheel spins for 3 s.
 */
export function FrontDesk({ structure }) {
  const { placement } = structure;
  const lang = useAppStore((s) => s.lang);
  const selected = useAppStore(
    (s) => s.selection?.kind === 'structure' && s.selection.id === structure.id,
  );
  const select = useAppStore((s) => s.select);
  const interactive = useAuthStore((s) => s.authed); // logged out = a picture, nothing reacts
  const [hoveredRaw, setHovered] = useState(false);
  const hovered = hoveredRaw && interactive;
  const [spinKey, setSpinKey] = useState(0);
  useCursor(hovered);

  const activate = () => {
    if (!interactive) return;
    select({ kind: 'structure', id: structure.id });
    setSpinKey((k) => k + 1);
    cameraBus.api?.focus(placement.focus[0], placement.focus[1], 75);
  };

  const { tower, cluster } = FRONT_DESK;
  return (
    <group
      name="FrontDesk"
      position={[placement.origin[0], 0, placement.origin[1]]}
      rotation-y={placement.rotationY}
      onClick={(e) => {
        if (!interactive || e.delta > 6) return; // a drag, not a click
        e.stopPropagation();
        activate();
      }}
      onPointerOver={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <EntranceGates dims={FRONT_DESK} />
      <StreetLamps dims={FRONT_DESK} />

      {/* tower, arched wall, wheel pool + sign, planter: one rotated column next to the pillars */}
      <group position={[cluster.x, 0, cluster.z]} rotation-y={cluster.rotationY}>
        <Tower dims={FRONT_DESK} />
        <ArchWall dims={FRONT_DESK} />
        <Waterwheel dims={FRONT_DESK} spinKey={spinKey} />
        <Planter dims={FRONT_DESK} />
        <MonumentSign dims={FRONT_DESK} />

        <Html
          position={[tower.cx, FRONT_DESK.labelY, tower.cz]}
          center
          zIndexRange={[20, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className={`poi${selected ? ' poi--active' : ''}`}>
            <button
              type="button"
              className="poi__icon"
              style={{ '--poi-color': POI_COLORS.gate }}
              aria-label={structure.name[lang]}
              onClick={activate}
            >
              <PoiIcon kind="gate" />
            </button>
            <span className="poi__label">{structure.name[lang]}</span>
          </div>
        </Html>
      </group>
    </group>
  );
}
