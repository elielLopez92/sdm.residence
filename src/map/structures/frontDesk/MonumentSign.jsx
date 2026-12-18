import { useEffect, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { RENDER_ORDER } from '../../materials/palette.js';
import { useMapMaterials, useMapTheme } from '../../materials/useMapTheme.js';
import logoMaskUrl from './assets/logo-mask.png?url';
import { createSignTextures, paintLogo } from './signTexture.js';

/**
 * Corten steel monument sign with the Sueños del Mar logo, mounted on the front wall of the
 * wheel pool (the end that faces the street). The logo is cut out of the rusted plate: navy
 * behind it by day, a warm backlight at night.
 * Lives in the cluster frame (the street is at -Z there).
 */
export function MonumentSign({ dims }) {
  const { wheel, wheelBase, sign } = dims;
  const { theme } = useMapTheme();
  const materials = useMapMaterials();
  const invalidate = useThree((s) => s.invalidate);
  const [textures] = useState(() => createSignTextures());

  useEffect(() => {
    if (!textures) return undefined;
    let alive = true;
    const img = new Image();
    img.onload = () => {
      if (!alive) return;
      paintLogo(textures, img);
      invalidate();
    };
    img.src = logoMaskUrl;
    return () => {
      alive = false;
    };
  }, [textures, invalidate]);

  useEffect(
    () => () => {
      textures?.map.dispose();
      textures?.emissiveMap.dispose();
    },
    [textures],
  );
  // the cut-out glows only at night (a prop → R3F re-renders the frame by itself)
  const glow = theme === 'night' ? 1.15 : 0;

  // the flat END wall of the pool that faces the street (-Z in the cluster frame)
  const endZ = wheel.z - wheelBase.length / 2;
  const plateY = sign.y;
  return (
    <group position={[wheel.x, 0, endZ]}>
      {/* dark steel backing frame, slightly bigger than the plate */}
      <mesh
        position={[0, plateY, -sign.thickness / 2]}
        material={materials.corten}
        renderOrder={RENDER_ORDER.buildings}
      >
        <boxGeometry
          args={[sign.width + sign.frame * 2, sign.height + sign.frame * 2, sign.thickness]}
        />
      </mesh>
      {/* the plate: faces -Z (the street / the front view of the residence) */}
      <mesh
        position={[0, plateY, -sign.thickness - 0.004]}
        rotation-y={Math.PI}
        renderOrder={RENDER_ORDER.buildings}
      >
        <planeGeometry args={[sign.width, sign.height]} />
        <meshLambertMaterial
          map={textures?.map ?? null}
          emissive="#ffe9c4"
          emissiveMap={textures?.emissiveMap ?? null}
          emissiveIntensity={glow}
        />
      </mesh>
    </group>
  );
}
